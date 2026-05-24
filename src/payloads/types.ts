import type { ExecutionContext, GeneratorCategory, LimitationState, PayloadResult } from '../types';

export interface GeneratorOptions {
  target: string;
  executionContext: ExecutionContext;
}

export interface PayloadGenerator {
  name: string;
  description: string;
  category: GeneratorCategory;
  generate: (code: string, limitations: LimitationState, options?: GeneratorOptions) => PayloadResult | null;
}
