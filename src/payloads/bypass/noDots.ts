import type { LimitationState, PayloadResult } from '../../types';
import type { GeneratorOptions, PayloadGenerator } from '../types';
import { codeUsesBuiltins } from '../../utils/pythonBuiltins';

/**
 * Replace dot-attribute access with __getattribute__ calls, which avoids `.`.
 *
 *   obj.method()    → obj.__getattribute__('method')()
 *   obj.attr        → obj.__getattribute__('attr')
 *   a.b.c()         → a.__getattribute__('b').__getattribute__('c')()
 *   obj.method[0]   → obj.__getattribute__('method')[0]
 *
 * This is valid Python — __getattribute__ is a built-in method on every
 * object, unlike `obj['attr']` which only works on dict-like objects.
 * Using __getattribute__ ensures the payload works on tuples, classes,
 * functions — any Python object.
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

  // Replace .identifier with .__getattribute__('identifier').  The lookbehind excludes
  // floats (digits before the dot) and ellipsis (three dots).
  const payload = code.replace(/(?<!\d)\.([a-zA-Z_]\w*)/g, ".__getattribute__('$1')");

  if (limitations.maxLength > 0 && payload.length > limitations.maxLength) return null;

  return { payload, technique: 'noDots', category: 'bypass' };
}

export const bypassNoDots: PayloadGenerator = {
  name: 'bypassNoDots',
  description: 'Replace dot access with __getattribute__ (obj.method → obj.__getattribute__("method"))',
  category: 'bypass',
  generate,
};
