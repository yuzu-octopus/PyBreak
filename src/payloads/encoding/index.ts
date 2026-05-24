import type { PayloadGenerator } from '../types';
import { encodingBase64 } from './base64';
import { encodingHex } from './hex';
import { encodingOctal } from './octal';
import { encodingUnicodeEscape } from './unicodeEscape';

export const encodingGenerators: PayloadGenerator[] = [
  encodingBase64,
  encodingHex,
  encodingOctal,
  encodingUnicodeEscape,
];
