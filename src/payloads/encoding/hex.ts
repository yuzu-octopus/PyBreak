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
    const hex = Array.from(new TextEncoder().encode(code))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
    if (ctx === 'exec') {
      payload = `exec(bytes.fromhex('${hex}').decode())`;
    } else {
      payload = `eval(bytes.fromhex('${hex}').decode())`;
    }
  }

  if (limitations.maxLength > 0 && payload.length > limitations.maxLength) {
    return null;
  }

  return {
    payload,
    technique: 'Hex Encoding',
    category: 'encoding',
  };
}

export const encodingHex: PayloadGenerator = {
  name: 'encodingHex',
  description: 'Hex encode the code with exec() wrapper',
  category: 'encoding',
  generate,
};
