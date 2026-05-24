import type { LimitationState, PayloadResult } from '../../types';
import type { GeneratorOptions, PayloadGenerator } from '../types';
import { codeUsesBuiltins } from '../../utils/pythonBuiltins';

/**
 * Replace square-bracket indexing with `.__getitem__()` calls.
 *
 * Handles simple cases:
 *   list[0]        → list.__getitem__(0)
 *   dict['key']    → dict.__getitem__('key')
 *   nested[0][1]   → nested.__getitem__(0).__getitem__(1)
 *
 * Known limitations:
 *   - Slicing (list[0:10]) produces invalid Python because `0:10` is not
 *     a valid argument to __getitem__.  Use slice(0,10) manually.
 *   - Does not handle nested brackets inside the index expression.
 */
function generate(code: string, limitations: LimitationState, _options?: GeneratorOptions): PayloadResult | null {
  // Skip if builtins are blocked and user code requires them
  if (limitations.keywordBlacklist?.includes('__builtins__') && codeUsesBuiltins(code)) {
    return null;
  }

  if (!limitations.noBrackets) return null;

  // Match [ expression-without-brackets ] and replace with .__getitem__(expr)
  const payload = code.replace(/\[([^\][]*)\]/g, '.__getitem__($1)');

  if (limitations.maxLength > 0 && payload.length > limitations.maxLength) return null;

  return { payload, technique: 'noBrackets', category: 'bypass' };
}

export const bypassNoBrackets: PayloadGenerator = {
  name: 'bypassNoBrackets',
  description: 'Replace bracket indexing with __getitem__() calls',
  category: 'bypass',
  generate,
};
