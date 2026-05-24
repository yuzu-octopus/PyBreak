import type { LimitationState, PayloadResult } from '../../types';
import type { GeneratorOptions, PayloadGenerator } from '../types';
import { codeUsesBuiltins } from '../../utils/pythonBuiltins';

/** Build the chr()-concatenation form for a string. */
function methodA(inner: string): string {
  if (inner.length === 0) return "chr(0)[0:0]"; // empty string
  const parts: string[] = [];
  for (const c of inner) {
    parts.push(`chr(${c.charCodeAt(0)})`);
  }
  return parts.join('+');
}

/** Build the bytes([...]).decode() form for a string. */
function methodB(inner: string): string {
  if (inner.length === 0) return "chr(0)[0:0]"; // empty string
  const codes = [...inner].map((c) => c.charCodeAt(0));
  return `bytes([${codes.join(',')}]).decode()`;
}

/**
 * Replace all single-quoted and double-quoted string literals with the
 * shortest of two approaches:
 *
 *   A — chr(111)+chr(115)  (chr concatenation)
 *   B — bytes([111,115]).decode()  (bytes decode)
 *
 * Method A wins for short strings (≤~3 chars), Method B for longer ones.
 * Triple-quoted strings and f-strings are not handled (kept as-is).
 */
function generate(code: string, limitations: LimitationState, _options?: GeneratorOptions): PayloadResult | null {
  // Skip if builtins are blocked and user code requires them
  if (limitations.keywordBlacklist?.includes('__builtins__') && codeUsesBuiltins(code)) {
    return null;
  }

  if (!limitations.noQuotes) return null;

  // Match 'single' and "double" quoted strings, respecting backslash escapes.
  const stringRe = /(['"])(?:(?!\1|\\)[\s\S]|\\.)*\1/g;
  const payload = code.replace(stringRe, (match) => {
    const inner = match.slice(1, -1);

    const a = methodA(inner);
    const b = methodB(inner);

    return a.length <= b.length ? a : b;
  });

  if (limitations.maxLength > 0 && payload.length > limitations.maxLength) return null;

  return { payload, technique: 'noQuotes', category: 'bypass' };
}

export const bypassNoQuotes: PayloadGenerator = {
  name: 'bypassNoQuotes',
  description: 'Replace string literals with chr() or bytes().decode() constructions',
  category: 'bypass',
  generate,
};
