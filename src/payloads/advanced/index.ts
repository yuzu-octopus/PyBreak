import type { PayloadGenerator } from '../types';
import { singleDotEscapeGenerator } from './singleDotEscape';
import { walrusASTBypassGenerator } from './walrusASTBypass';
import { decoratorCallBypassGenerator } from './decoratorCallBypass';

export const advancedGenerators: PayloadGenerator[] = [
  singleDotEscapeGenerator,
  walrusASTBypassGenerator,
  decoratorCallBypassGenerator,
];
