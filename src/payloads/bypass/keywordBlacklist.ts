import type { LimitationState, PayloadResult } from '../../types';
import type { GeneratorOptions, PayloadGenerator } from '../types';
import { codeUsesBuiltins } from '../../utils/pythonBuiltins';

/**
 * Split each blacklisted keyword with a string-concatenation seam so the
 * blocked word never appears contiguously in the source text.
 *
 * The seam is inserted at the midpoint of the keyword:
 *   'os'              → 'o'+'s'
 *   '__import__'      → '__imp'+'ort__'
 *
 * This works best when the blacklisted word appears inside a string
 * literal (e.g. `__import__('os')` → `__import__('o'+'s')`).
 * When the word is part of a bare identifier the result will be a
 * syntax error — that case must be handled by other means (e.g.
 * getattr / string-based access).
 */
function generate(code: string, limitations: LimitationState, _options?: GeneratorOptions): PayloadResult | null {
  // Skip if builtins are blocked and user code requires them
  if (limitations.keywordBlacklist.includes('__builtins__') && codeUsesBuiltins(code)) {
    return null;
  }

  if (limitations.keywordBlacklist.length === 0) return null;

  // Sort longer keywords first so a partial-substring match doesn't
  // consume part of a longer keyword.
  const sorted = [...limitations.keywordBlacklist].sort((a, b) => b.length - a.length);
  const escaped = sorted.map((kw) => kw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  const re = new RegExp(`(${escaped.join('|')})`, 'g');

  const payload = code.replace(re, (match) => {
    const mid = Math.ceil(match.length / 2);
    return `${match.slice(0, mid)}'+'${match.slice(mid)}`;
  });

  if (limitations.maxLength > 0 && payload.length > limitations.maxLength) return null;

  return { payload, technique: 'keywordBlacklist', category: 'bypass' };
}

export const bypassKeywordBlacklist: PayloadGenerator = {
  name: 'bypassKeywordBlacklist',
  description: 'Split blacklisted keywords with string concatenation',
  category: 'bypass',
  generate,
};
