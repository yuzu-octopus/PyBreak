import type { LimitationState } from '../../../types';
import type { ChainResult } from '../types';
import type { SolverStrategy } from './types';
import { GadgetRegistry } from '../registry';
import { ChainResolver } from '../resolver';
import { registerAllGadgets } from '../gadgets/index';

/**
 * Gadget Resolver strategy — thin wrapper around the existing recursive
 * chain resolver. Discovers gadget chains that deliver the user's code
 * as a payload, given the current limitation constraints.
 *
 * This preserves the existing Typhon-style dependency resolution and
 * presents it as a strategy alongside the more direct approaches.
 *
 * The strategy accepts optional settings for depth, max results, and
 * Python version to pass through to the resolver.
 */
export class GadgetResolverStrategy implements SolverStrategy {
  name = 'GadgetResolver';
  description = 'Recursive gadget chain resolver for pyjail escapes';

  private depth: number;
  private maxResults: number;
  private pythonVersion: string;

  constructor(settings?: { depth?: number; maxResults?: number; pythonVersion?: string }) {
    this.depth = settings?.depth ?? 5;
    this.maxResults = settings?.maxResults ?? 10;
    this.pythonVersion = settings?.pythonVersion ?? '3.11';
  }

  solve(code: string, limitations: LimitationState): ChainResult[] {
    const registry = new GadgetRegistry();
    registerAllGadgets(registry);

    const resolver = new ChainResolver(registry);

    const chains = resolver.resolve({
      goalType: 'execute',
      userCode: code,
      limitations,
      depth: 0,
      maxDepth: this.depth,
      maxResults: this.maxResults,
      pythonVersion: this.pythonVersion,
    });

    return chains;
  }
}
