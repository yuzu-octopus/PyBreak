import type { Gadget } from './types';

/**
 * Registry for gadget discovery and filtering.
 * Maintains a flat list of all gadgets and a map indexed by goal type
 * for efficient lookup during chain resolution.
 */
export class GadgetRegistry {
  private gadgets: Gadget[] = [];
  private byGoal: Map<string, Gadget[]> = new Map();

  /**
   * Register a single gadget. Updates both the flat list and the goal index.
   */
  register(gadget: Gadget): void {
    this.gadgets.push(gadget);
    const goal = gadget.produces;
    if (!this.byGoal.has(goal)) {
      this.byGoal.set(goal, []);
    }
    this.byGoal.get(goal)!.push(gadget);
  }

  /**
   * Register multiple gadgets at once.
   */
  registerAll(gadgets: Gadget[]): void {
    for (const gadget of gadgets) {
      this.register(gadget);
    }
  }

  /**
   * Get all gadgets that produce the given goal type.
   * Returns empty array if none found.
   */
  getByGoal(goalType: string): Gadget[] {
    return this.byGoal.get(goalType) ?? [];
  }

  /**
   * Get all registered gadgets (flat list).
   */
  getAll(): Gadget[] {
    return this.gadgets;
  }

  /**
   * Filter the registry to only include gadgets compatible with the given
   * Python version. Mutates the registry state — gadgets incompatible with
   * the version are removed. Rebuilds the goal index after filtering.
   */
  filterByVersion(version: string): void {
    const parsed = parseVersionTuple(version);

    this.gadgets = this.gadgets.filter((g) => {
      if (g.minPython && compareVersionTuples(parsed, parseVersionTuple(g.minPython)) < 0) {
        return false;
      }
      if (g.maxPython && compareVersionTuples(parsed, parseVersionTuple(g.maxPython)) > 0) {
        return false;
      }
      return true;
    });

    // Rebuild the byGoal index from the filtered list
    this.byGoal = new Map();
    for (const gadget of this.gadgets) {
      const goal = gadget.produces;
      if (!this.byGoal.has(goal)) {
        this.byGoal.set(goal, []);
      }
      this.byGoal.get(goal)!.push(gadget);
    }
  }
}

/**
 * Parse a version string into a numeric tuple for comparison.
 * "3.10.1" -> [3, 10, 1]
 */
export function parseVersionTuple(v: string): number[] {
  return v.split('.').map(Number);
}

/**
 * Compare two version tuples. Returns:
 *   < 0 if a < b
 *   0   if a === b
 *   > 0 if a > b
 */
export function compareVersionTuples(a: number[], b: number[]): number {
  const len = Math.max(a.length, b.length);
  for (let i = 0; i < len; i++) {
    const diff = (a[i] ?? 0) - (b[i] ?? 0);
    if (diff !== 0) return diff;
  }
  return 0;
}
