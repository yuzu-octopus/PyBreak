import type { LimitationState, PayloadResult } from '../../types';
import type { GeneratorOptions, PayloadGenerator } from '../types';

function utf8ToBase64(str: string): string {
  const bytes = new TextEncoder().encode(str);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function generate(code: string, limitations: LimitationState, options?: GeneratorOptions): PayloadResult | null {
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
      payload = `base64.b64decode('${encoded}').decode()`;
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
