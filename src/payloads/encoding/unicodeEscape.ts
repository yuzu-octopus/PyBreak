import type { LimitationState, PayloadResult } from '../../types';
import type { GeneratorOptions, PayloadGenerator } from '../types';
import { codeUsesBuiltins } from '../../utils/pythonBuiltins';

function generate(code: string, limitations: LimitationState, options?: GeneratorOptions): PayloadResult | null {
  // Skip if builtins are blocked and user code requires them
  if (limitations.keywordBlacklist?.includes('__builtins__') && codeUsesBuiltins(code)) {
    return null;
  }

  if (limitations.noQuotes || limitations.noBrackets) {
    return null;
  }

  const ctx = options?.executionContext ?? 'exec';
  let payload: string;

  if (ctx === 'bare') {
    payload = code;
  } else {
    const escaped = Array.from(code)
      .map((ch) => {
        const cp = ch.codePointAt(0)!;
        const hex = cp.toString(16).toUpperCase();
        return cp > 0xFFFF
          ? `\\U${hex.padStart(8, '0')}`
          : `\\u${hex.padStart(4, '0')}`;
      })
      .join('');
    if (ctx === 'exec') {
      payload = `exec('${escaped}')`;
    } else {
      payload = `eval('${escaped}')`;
    }
  }

  if (limitations.maxLength > 0 && payload.length > limitations.maxLength) {
    return null;
  }

  return {
    payload,
    technique: 'Unicode Escape',
    category: 'encoding',
  };
}

export const encodingUnicodeEscape: PayloadGenerator = {
  name: 'encodingUnicodeEscape',
  description: 'Unicode-escape the code with exec() wrapper',
  category: 'encoding',
  generate,
};
