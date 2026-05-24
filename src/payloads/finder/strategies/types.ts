import type { ChainResult } from '../types';
import type { LimitationState } from '../../../types';

export interface SolverStrategy {
  name: string;
  description: string;
  solve(code: string, limitations: LimitationState): ChainResult[];
}

export function chainToResult(opts: { payload: string; technique: string }): ChainResult {
  return {
    payload: opts.payload,
    technique: opts.technique,
    chain: [opts.technique],
    length: opts.payload.length,
    depCount: 0,
    priority: 0,
  };
}
