import type { LimitationState } from '../../types';

export interface Gadget {
  id: string;
  description: string;
  produces: string;
  requires: Record<string, string>;
  template: string;
  variants?: string[];
  priority: number;
  minPython?: string;
  maxPython?: string;
  check?: (limitations: LimitationState) => boolean;
}

export interface ChainResult {
  payload: string;
  technique: string;
  chain: string[];
  length: number;
  depCount: number;
  priority: number;
}

export interface ResolveOptions {
  goalType: string;
  userCode: string;
  limitations: LimitationState;
  depth: number;
  maxDepth: number;
  maxResults: number;
  pythonVersion: string;
}

export interface Technique {
  name: string;
  apply: (s: string) => string;
  isApplicable: (l: LimitationState) => boolean;
}
