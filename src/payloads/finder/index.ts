import type { LimitationState } from '../../types/index';
import type { ChainResult, ResolveOptions } from './types';
import { GadgetRegistry } from './registry';
import { ChainResolver } from './resolver';
import { registerAllGadgets } from './gadgets/index';
import { applyTechniquesToChain } from './techniqueApplier';

// Re-export classes
export { GadgetRegistry } from './registry';
export { ChainResolver } from './resolver';

// Re-export functions
export { applyTechniques, getAvailableTechniques, applyTechniquesToChain } from './techniqueApplier';
export { registerAllGadgets } from './gadgets/index';

// Re-export types
export type { Gadget, ChainResult, ResolveOptions, Technique } from './types';

/**
 * Resolve gadget chains that deliver the user's code as a payload,
 * given the current limitation constraints.
 *
 * This is the main entry point for the Typhon-style finder engine.
 * It creates a fresh registry, populates it with all built-in gadgets,
 * and runs the recursive chain resolver.
 *
 * @param userCode The Python code to execute within the jail
 * @param limitations Current limitation constraints
 * @param settings Depth limit, max results, and target Python version
 * @returns Array of ChainResult sorted by score (best first)
 */
export function findGadgetChain(
  userCode: string,
  limitations: LimitationState,
  settings: { depth: number; maxResults: number; pythonVersion: string },
): ChainResult[] {
  const registry = new GadgetRegistry();
  registerAllGadgets(registry);

  const resolver = new ChainResolver(registry);

  const options: ResolveOptions = {
    goalType: 'execute',
    userCode,
    limitations,
    depth: 0,
    maxDepth: settings.depth,
    maxResults: settings.maxResults,
    pythonVersion: settings.pythonVersion,
  };

  const chains = resolver.resolve(options);

  // Apply technique diversity: for each raw chain, produce variants
  // with bypass transforms (TabReplace, ChrJoin, DotEscape, etc.)
  // and encoding wraps (Base64, Hex) applied on top.
  const diversified: ChainResult[] = [];
  for (const chain of chains) {
    diversified.push(chain);
    const variants = applyTechniquesToChain(chain, limitations);
    diversified.push(...variants);
  }

  // Re-sort by composite score (same formula as ChainResolver.scoreCompare)
  diversified.sort((a, b) => {
    const sa = a.length * 10000 + a.depCount * 100 + a.priority;
    const sb = b.length * 10000 + b.depCount * 100 + b.priority;
    return sa - sb;
  });

  return diversified.slice(0, settings.maxResults);
}
