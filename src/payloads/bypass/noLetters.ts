import type { LimitationState, PayloadResult } from '../../types';
import type { GeneratorOptions, PayloadGenerator } from '../types';

/**
 * Build the mapping of ASCII letters → fullwidth equivalents.
 *
 * Python applies NFKC normalization to all identifiers before parsing.
 * Fullwidth letters (U+FF41-FF5A for a-z, U+FF21-FF3A for A-Z) are
 * compatibility-equivalent and get normalized back to ASCII, so the
 * parser sees the original identifiers.
 */
function buildFullwidthMap(): Record<string, string> {
  const map: Record<string, string> = {};
  for (let i = 0; i < 26; i++) {
    map[String.fromCharCode(97 + i)] = String.fromCharCode(0xff41 + i); // a-z
    map[String.fromCharCode(65 + i)] = String.fromCharCode(0xff21 + i); // A-Z
  }
  return map;
}

const fullwidth = buildFullwidthMap();

function generate(code: string, limitations: LimitationState, _options?: GeneratorOptions): PayloadResult | null {
  if (!limitations.noLetters) return null;

  const payload = code.replace(/[a-zA-Z]/g, (c) => fullwidth[c] ?? c);

  if (limitations.maxLength > 0 && payload.length > limitations.maxLength) return null;

  return { payload, technique: 'noLetters', category: 'bypass' };
}

export const bypassNoLetters: PayloadGenerator = {
  name: 'bypassNoLetters',
  description:
    'Replace ASCII letters with fullwidth Unicode equivalents ' +
    '(NFKC-normalised back to ASCII by the Python parser)',
  category: 'bypass',
  generate,
};
