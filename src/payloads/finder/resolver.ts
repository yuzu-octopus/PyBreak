import type { Gadget, ChainResult, ResolveOptions } from './types';
import { GadgetRegistry, compareVersionTuples, parseVersionTuple } from './registry';

/**
 * Recursive chain resolver that finds the shortest valid gadget chains
 * for a given goal type.
 *
 * Algorithm (Typhon-inspired bypassMAIN):
 * 1. Collect candidate gadgets for the target goal
 * 2. Recursively resolve each gadget's dependencies
 * 3. Build cartesian product of all dependency variants
 * 4. Score by payload length, dep count, then gadget priority
 * 5. Deduplicate and memoize results per goal type
 */

export class ChainResolver {
  private registry: GadgetRegistry;
  private memo: Map<string, ChainResult[]>;

  constructor(registry: GadgetRegistry) {
    this.registry = registry;
    this.memo = new Map();
  }

  /**
   * Resolve gadget chains for the given options.
   * Returns results sorted by score (best first), deduplicated.
   */
  resolve(options: ResolveOptions): ChainResult[] {
    this.memo.clear();
    return this.resolveGoal(options.goalType, options, 0);
  }

  /**
   * Recursively resolve a specific goal type.
   * Uses memoization to avoid repeated work for the same goal.
   */
  private resolveGoal(
    goalType: string,
    options: ResolveOptions,
    depth: number,
  ): ChainResult[] {
    // Depth limit check
    if (depth >= options.maxDepth) {
      return [];
    }

    // NOTE: Memo key is intentionally goalType-only (no depth).
    // This is a combinatorial guard rail: deep recursion resolves
    // many sub-goals, caching the SLICED subset prevents 4M+ chain
    // explosion from cartesian product blowup. Including depth in
    // the key would defeat this protection.
    if (this.memo.has(goalType)) {
      return this.memo.get(goalType)!;
    }

    const candidates = this.registry.getByGoal(goalType);

    // Sort candidates by suitability for the current mode
    // Normal mode: lower priority + shorter templates first (shortest payloads)
    // Extensive mode: higher priority + longer templates first (max indirection)
    candidates.sort((a, b) => {
      if (options.extensiveMode) {
        const prioDiff = b.priority - a.priority;
        if (prioDiff !== 0) return prioDiff;
        return b.template.length - a.template.length;
      }
      const prioDiff = a.priority - b.priority;
      if (prioDiff !== 0) return prioDiff;
      return a.template.length - b.template.length;
    });

    const results: ChainResult[] = [];

    for (const gadget of candidates) {
      // Runtime limitation check
      if (gadget.check && !gadget.check(options.limitations)) {
        continue;
      }

      // Python version compatibility check
      if (!this.isVersionCompatible(gadget, options.pythonVersion)) {
        continue;
      }

      // Resolve each dependency recursively
      const depResults: Record<string, ChainResult[]> = {};
      let failed = false;

      for (const [varName, depGoalType] of Object.entries(gadget.requires)) {
        const deps = this.resolveGoal(depGoalType, options, depth + 1);
        if (deps.length === 0) {
          // Dependency cannot be satisfied — skip this gadget
          failed = true;
          break;
        }
        depResults[varName] = deps;
      }

      if (failed) continue;

      // Build chains from cartesian product of all dependency variants
      const chains = this.buildChains(gadget, depResults, options);
      for (let ci = 0; ci < chains.length; ci++) {
        results.push(chains[ci]);
      }
    }

    // Sort by composite score (lower is better in normal mode, higher is better in extensive)
    if (options.extensiveMode) {
      results.sort((a, b) => this.scoreCompareExtensive(a, b));
    } else {
      results.sort((a, b) => this.scoreCompare(a, b));
    }

    // Deduplicate by payload string, preserving sort order
    const seen = new Set<string>();
    const deduped: ChainResult[] = [];
    for (const r of results) {
      if (!seen.has(r.payload)) {
        seen.add(r.payload);
        deduped.push(r);
      }
    }

    // Cache the SLICED version so subsequent calls get the same limited results
    // In extensive mode, keep 5x more variants for maximal output diversity
    const sliceCount = options.extensiveMode ? options.maxResults * 5 : options.maxResults;
    const sliced = deduped.slice(0, sliceCount);
    this.memo.set(goalType, sliced);
    return sliced;
  }

  /**
   * Build concrete chains from a gadget and its resolved dependencies.
   * Produces the cartesian product of all dependency variants.
   */
  private buildChains(
    gadget: Gadget,
    depResults: Record<string, ChainResult[]>,
    options: ResolveOptions,
  ): ChainResult[] {
    const depKeys = Object.keys(gadget.requires);

    // No dependencies: single chain with just this gadget
    if (depKeys.length === 0) {
      const payload = this.fillTemplate(gadget.template, {}, options);
      return [{
        payload,
        technique: `Gadget Chain: ${gadget.id}`,
        chain: [gadget.id],
        length: payload.length,
        depCount: 0,
        priority: gadget.priority,
      }];
    }

    // Build the cartesian product of all dependency result arrays
    const depArrays = depKeys.map((k) => depResults[k]);
    const combos = cartesianProduct(depArrays);
    const chains: ChainResult[] = [];

    for (const combo of combos) {
      // Map each dependency key to its selected variant
      const depMap: Record<string, ChainResult> = {};
      for (let i = 0; i < depKeys.length; i++) {
        depMap[depKeys[i]] = combo[i];
      }

      // Substitute dependency payloads into the template
      const substitutions: Record<string, string> = {};
      for (const key of depKeys) {
        substitutions[key] = depMap[key].payload;
      }

      const payload = this.fillTemplate(gadget.template, substitutions, options);

      // Build the flattened chain list (root gadget first, then deps)
      const allChain = [gadget.id];
      let totalDepCount = depKeys.length;
      for (const key of depKeys) {
        allChain.push(...depMap[key].chain);
        totalDepCount += depMap[key].depCount;
      }

      chains.push({
        payload,
        technique: `Gadget Chain: ${gadget.id}`,
        chain: allChain,
        length: payload.length,
        depCount: totalDepCount,
        priority: gadget.priority,
      });
    }

    return chains;
  }

  /**
   * Fill a gadget template with dependency substitutions and user code.
   * Replaces {varName} with resolved dep payloads and {userCode} with input.
   */
  private fillTemplate(
    template: string,
    substitutions: Record<string, string>,
    options: ResolveOptions,
  ): string {
    let result = template;
    for (const [key, value] of Object.entries(substitutions)) {
      result = result.replaceAll(`{${key}}`, value);
    }
    result = result.replaceAll('{userCode}', JSON.stringify(options.userCode));
    return result;
  }

  /**
   * Check whether a gadget is compatible with the target Python version.
   */
  private isVersionCompatible(gadget: Gadget, version: string): boolean {
    const parsed = parseVersionTuple(version);

    if (gadget.minPython) {
      const min = parseVersionTuple(gadget.minPython);
      if (compareVersionTuples(parsed, min) < 0) return false;
    }
    if (gadget.maxPython) {
      const max = parseVersionTuple(gadget.maxPython);
      if (compareVersionTuples(parsed, max) > 0) return false;
    }
    return true;
  }

  /**
   * Compare two ChainResults by composite score.
   * Lower score = better. Score = length * 10000 + depCount * 100 + priority.
   */
  private scoreCompare(a: ChainResult, b: ChainResult): number {
    const scoreA = a.length * 10000 + a.depCount * 100 + a.priority;
    const scoreB = b.length * 10000 + b.depCount * 100 + b.priority;
    return scoreA - scoreB;
  }

  /**
   * Extensive mode: higher score = better.
   * Prefers LONGEST payloads (most convoluted, hardest to filter),
   * most dependency indirections, and highest priority (most indirect paths).
   * Score = length * 10000 + depCount * 100 + priority (higher wins).
   */
  private scoreCompareExtensive(a: ChainResult, b: ChainResult): number {
    const scoreA = a.length * 10000 + a.depCount * 100 + a.priority;
    const scoreB = b.length * 10000 + b.depCount * 100 + b.priority;
    return scoreB - scoreA;
  }
}

/**
 * Cartesian product of multiple arrays.
 * cartesianProduct([[a1,a2],[b1,b2]]) => [[a1,b1],[a1,b2],[a2,b1],[a2,b2]]
 */
function cartesianProduct<T>(arrays: T[][]): T[][] {
  if (arrays.length === 0) return [[]];

  return arrays.reduce<T[][]>(
    (acc, curr) => {
      const result: T[][] = [];
      for (const a of acc) {
        for (const c of curr) {
          result.push([...a, c]);
        }
      }
      return result;
    },
    [[]],
  );
}
