import type { LimitationState, PayloadResult } from '../../types';
import type { GeneratorOptions, PayloadGenerator } from '../types';
import { codeUsesBuiltins } from '../../utils/pythonBuiltins';

/**
 * Replace dot-attribute access with bracket indexing, which avoids `.`.
 *
 *   obj.method()    → obj['method']()
 *   obj.attr        → obj['attr']
 *   a.b.c()         → a['b']['c']()
 *   obj.method[0]   → obj['method'][0]
 *
 * This is valid Python — dictionary-style access works on any object that
 * implements __getitem__ (or __getattribute__ via the type's metaclass).
 * For method calls, `obj['method']()` resolves the method by name string
 * and calls it.
 *
 * Known limitation: numbers with decimal points (3.14) will be incorrectly
 * transformed.  These are rare in pyjail payloads.
 */
function generate(code: string, limitations: LimitationState, _options?: GeneratorOptions): PayloadResult | null {
  // Skip if builtins are blocked and user code requires them
  if (limitations.keywordBlacklist?.includes('__builtins__') && codeUsesBuiltins(code)) {
    return null;
  }

  if (!limitations.noDots) return null;

  // Replace .identifier with ['identifier'].  The lookbehind excludes
  // floats (digits before the dot) and ellipsis (three dots).
  const payload = code.replace(/(?<!\d)\.([a-zA-Z_]\w*)/g, "['$1']");

  if (limitations.maxLength > 0 && payload.length > limitations.maxLength) return null;

  return { payload, technique: 'noDots', category: 'bypass' };
}

export const bypassNoDots: PayloadGenerator = {
  name: 'bypassNoDots',
  description: 'Replace dot access with bracket notation (obj.method → obj["method"])',
  category: 'bypass',
  generate,
};
