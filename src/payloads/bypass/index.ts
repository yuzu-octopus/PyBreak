import type { PayloadGenerator } from '../types';
import { bypassNoSpaces } from './noSpaces';
import { bypassNoQuotes } from './noQuotes';
import { bypassNoBrackets } from './noBrackets';
import { bypassNoDots } from './noDots';
import { bypassNoLetters } from './noLetters';
import { bypassNoDigits } from './noDigits';
import { bypassKeywordBlacklist } from './keywordBlacklist';

export const bypassGenerators: PayloadGenerator[] = [
  bypassNoSpaces,
  bypassNoQuotes,
  bypassNoBrackets,
  bypassNoDots,
  bypassNoLetters,
  bypassNoDigits,
  bypassKeywordBlacklist,
];
