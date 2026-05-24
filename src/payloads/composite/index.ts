import type { PayloadGenerator } from '../types';
import { noQuotesNoDotsGenerator } from './noQuotesNoDots';
import { subclassChainRCEGenerator } from './subclassChainRCE';
import { generatorFrameBuiltinsGenerator } from './generatorFrameBuiltins';

export const compositeGenerators: PayloadGenerator[] = [
  noQuotesNoDotsGenerator,
  subclassChainRCEGenerator,
  generatorFrameBuiltinsGenerator,
];
