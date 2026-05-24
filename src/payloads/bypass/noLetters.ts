import type { LimitationState, PayloadResult } from '../../types';
import type { GeneratorOptions, PayloadGenerator } from '../types';
import { codeUsesBuiltins } from '../../utils/pythonBuiltins';

/**
 * Encode a string as octal escape sequences inside an exec() call.
 *
 * Each character becomes \ooo where ooo is the 3-digit octal code point value.
 * The resulting string contains only `exec(`, backslashes, digits, quotes,
 * and `)` — no ASCII letters. This bypasses noLetters constraints
 * while preserving the exact user code through Python's string
 * octal escape processing.
 *
 * Example:
 *   input:  print("hello")
 *   output: exec('\160\162\151\156\164("hello")')
 *           (double quotes inside the string are preserved as-is since
 *            the outer delimiter is single quote; if the user code
 *            contained single quotes they'd be escaped as \047)
 */
function generate(code: string, limitations: LimitationState, options?: GeneratorOptions): PayloadResult | null {
  // Skip if builtins are blocked and user code requires them
  if (limitations.keywordBlacklist?.includes('__builtins__') && codeUsesBuiltins(code)) {
    return null;
  }

  if (!limitations.noLetters) return null;

  const encoded = [...code]
    .map(c => '\\' + c.charCodeAt(0).toString(8).padStart(3, '0'))
    .join('');

  const ctx = options?.executionContext ?? 'exec';
  let payload: string;

  if (ctx === 'bare') {
    payload = `'${encoded}'`;
  } else if (ctx === 'exec') {
    payload = `exec('${encoded}')`;
  } else {
    payload = `eval('${encoded}')`;
  }

  if (limitations.maxLength > 0 && payload.length > limitations.maxLength) return null;

  return { payload, technique: 'noLetters', category: 'bypass' };
}

export const bypassNoLetters: PayloadGenerator = {
  name: 'bypassNoLetters',
  description:
    'Encode user code as octal escapes inside exec() — ' +
    'the encoded string contains only backslashes, digits, and quotes (no letters)',
  category: 'bypass',
  generate,
};
