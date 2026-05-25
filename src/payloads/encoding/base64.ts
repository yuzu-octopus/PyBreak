import type { LimitationState, PayloadResult } from '../../types';
import type { GeneratorOptions, PayloadGenerator } from '../types';
import { utf8ToBase64 } from '../../utils/base64';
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
    const encoded = utf8ToBase64(code);
    if (ctx === 'exec') {
      payload = `exec(base64.b64decode('${encoded}').decode())`;
    } else {
      payload = `eval(base64.b64decode('${encoded}').decode())`;
    }
  }

  if (limitations.maxLength > 0 && payload.length > limitations.maxLength) {
    return null;
  }

  return {
    payload,
    technique: 'Base64 Encoding',
    category: 'encoding',
  };
}

export const encodingBase64: PayloadGenerator = {
  name: 'encodingBase64',
  description: 'Base64 encode the code with exec() wrapper',
  category: 'encoding',
  generate,
};
