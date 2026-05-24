import type { LimitationState, PayloadResult } from '../../types';
import type { GeneratorOptions, PayloadGenerator } from '../types';
import { codeUsesBuiltins } from '../../utils/pythonBuiltins';

/**
 * Build an expression that evaluates to digit `d` using only
 * `[]()<+-~` — no alphanumeric characters.
 *
 * Strategy:
 *   - `([]<[])` evaluates to `False`, which is 0 in numeric context.
 *   - Prepending `-~` increments by 1: `-~([]<[])` == 1, `-~-~([]<[])` == 2, etc.
 *
 * This produces:
 *   0  → ([]<[])             (6 chars)
 *   1  → -~([]<[])           (9 chars)
 *   2  → -~-~([]<[])         (12 chars)
 *   n  → -~×n + ([]<[])      (3n+6 chars)
 */
function buildDigit(d: number): string {
  if (d === 0) return '([]<[])';
  return '-~'.repeat(d) + '([]<[])';
}

function generate(code: string, limitations: LimitationState, _options?: GeneratorOptions): PayloadResult | null {
  // Skip if builtins are blocked and user code requires them
  if (limitations.keywordBlacklist?.includes('__builtins__') && codeUsesBuiltins(code)) {
    return null;
  }

  if (!limitations.noDigits) return null;

  const payload = code.replace(/\d/g, (digit) => buildDigit(Number(digit)));

  if (limitations.maxLength > 0 && payload.length > limitations.maxLength) return null;

  return { payload, technique: 'noDigits', category: 'bypass' };
}

export const bypassNoDigits: PayloadGenerator = {
  name: 'bypassNoDigits',
  description: 'Replace digits with boolean-arithmetic expressions using []<[] and -~',
  category: 'bypass',
  generate,
};
