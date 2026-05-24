import type { LimitationState, PayloadResult } from '../../types';
import type { GeneratorOptions, PayloadGenerator } from '../types';

function generate(code: string, limitations: LimitationState, _options?: GeneratorOptions): PayloadResult | null {
  if (!limitations.noSpaces) return null;

  // Replace U+0020 (space) with \t (tab) — Python treats tab as valid whitespace
  // alongside \f, \v, \r in all parsing contexts (statement separation,
  // indentation, token boundaries).
  const payload = code.replace(/ /g, '\t');

  if (limitations.maxLength > 0 && payload.length > limitations.maxLength) return null;

  return { payload, technique: 'noSpaces', category: 'bypass' };
}

export const bypassNoSpaces: PayloadGenerator = {
  name: 'bypassNoSpaces',
  description: 'Replace spaces with \\t (tab), accepted as Python whitespace',
  category: 'bypass',
  generate,
};
