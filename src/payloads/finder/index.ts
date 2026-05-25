import type { LimitationState } from '../../types/index';
import type { ChainResult } from './types';
import { applyTechniquesToChain } from './techniqueApplier';
import { DirectRCEStrategy } from './strategies/directRCE';
import { EnvManipStrategy } from './strategies/envManip';
import { InteractiveStrategy } from './strategies/interactive';
import { DecoratorChainStrategy } from './strategies/decoratorChain';
import { GadgetResolverStrategy } from './strategies/gadgetResolver';
import { NonParenCallsStrategy } from './strategies/nonParenCalls';
import { FormatStringStrategy } from './strategies/formatString';
import type { SolverStrategy } from './strategies/types';

// Re-export existing classes
export { GadgetRegistry } from './registry';
export { ChainResolver } from './resolver';

// Re-export existing functions
export { getAvailableTechniques, applyTechniquesToChain } from './techniqueApplier';
export { registerAllGadgets } from './gadgets/index';

// Re-export existing types
export type { Gadget, ChainResult, ResolveOptions, Technique } from './types';

// Re-export new strategy types
export type { SolverStrategy } from './strategies/types';

/**
 * Resolve gadget chains that deliver the user's code as a payload,
 * given the current limitation constraints.
 *
 * Uses a multi-strategy approach (Typhon-style bypassMAIN):
 * 1. Direct RCE — self-contained Python one-liners (help(), breakpoint(), open()-based, etc.)
 * 2. Environment manipulation — PYTHONINSPECT, BROWSER+antigravity
 * 3. Recursive gadget resolver — existing Typhon-style chain resolution
 * 4. Decorator chain — Python @decorator syntax bypassing ()[]=
 * 5. Non-paren calls — Python syntactic techniques ([] subscript, `in` keyword, etc.)
 * 6. Format string — Python f-string expression evaluation (Python 3.6+)
 * 7. Interactive — help pager / pdb escapes (only when stdin available)
 *
 * Each strategy produces raw chains. Bypass techniques are applied centrally
 * to all results. Final results are deduplicated, sorted by length, and
 * sliced to the requested count.
 *
 * @param userCode The Python code to execute within the jail
 * @param limitations Current limitation constraints
 * @param settings Depth limit, max results, target Python version, and optional interactive flag
 * @returns Array of ChainResult sorted by payload length (shortest first)
 */
export function findGadgetChain(
  userCode: string,
  limitations: LimitationState,
  settings: { depth: number; maxResults: number; pythonVersion: string; interactive?: boolean; goalType?: string; extensiveMode?: boolean },
): ChainResult[] {
  const extensiveMode = settings.extensiveMode ?? false;
  const strategies: SolverStrategy[] = [
    new DirectRCEStrategy(),
    new EnvManipStrategy(),
    new GadgetResolverStrategy({
      depth: settings.depth,
      maxResults: settings.maxResults * 2,
      pythonVersion: settings.pythonVersion,
      goalType: settings.goalType ?? 'execute',
      extensiveMode,
    }),
    new DecoratorChainStrategy(),
    new NonParenCallsStrategy(),
    new FormatStringStrategy(),
  ];

  // Add interactive strategy if interactive mode enabled
  if (settings.interactive) {
    strategies.push(new InteractiveStrategy());
  }

  // Run all strategies and collect raw results
  const rawResults: ChainResult[] = [];
  for (const strategy of strategies) {
    try {
      rawResults.push(...strategy.solve(userCode, limitations));
    } catch {
      // Skip failed strategy — one crash doesn't lose all results
    }
  }

  // Apply bypass techniques to all results
  const finalResults: ChainResult[] = [];
  for (const result of rawResults) {
    finalResults.push(result);
    const techniqueVariants = applyTechniquesToChain(result, limitations, extensiveMode);
    finalResults.push(...techniqueVariants);
  }

  // Dedup by payload string
  const seen = new Set<string>();
  const deduped: ChainResult[] = [];
  for (const r of finalResults) {
    if (!seen.has(r.payload)) {
      seen.add(r.payload);
      deduped.push(r);
    }
  }

  // Sort: normal mode = shortest first, extensive mode = longest first
  if (extensiveMode) {
    deduped.sort((a, b) => b.payload.length - a.payload.length);
  } else {
    deduped.sort((a, b) => a.payload.length - b.payload.length);
  }

  // In extensive mode, return more results for maximum diversity
  const maxResults = extensiveMode ? settings.maxResults * 5 : settings.maxResults;
  return deduped.slice(0, maxResults);
}
