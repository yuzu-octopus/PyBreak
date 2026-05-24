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
    const escaped = Array.from(new TextEncoder().encode(code))
      .map((b) => `\\${b.toString(8).padStart(3, '0')}`)
      .join('');
    if (ctx === 'exec') {
      payload = `exec('${escaped}')`;
    } else {
      payload = `'${escaped}'`;
    }
  }

  if (limitations.maxLength > 0 && payload.length > limitations.maxLength) {
    return null;
  }

  return {
    payload,
    technique: 'Octal Escape',
    category: 'encoding',
  };
}

export const encodingOctal: PayloadGenerator = {
  name: 'encodingOctal',
  description: 'Octal-escape the code with exec() wrapper',
  category: 'encoding',
  generate,
};
