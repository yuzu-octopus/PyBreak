import type { PayloadGenerator } from '../types';
import { bypassNoSpaces } from './noSpaces';
import { bypassNoQuotes } from './noQuotes';
import { bypassNoBrackets } from './noBrackets';
import { bypassNoDots } from './noDots';
import { bypassNoLetters } from './noLetters';
import { bypassNoDigits } from './noDigits';
import { bypassKeywordBlacklist } from './keywordBlacklist';
import { bypassExecInput } from './execInput';
import { bypassDecoratorChain } from './decoratorChain';
import { bypassHelpPager } from './helpPager';
import { bypassBreakpoint } from './breakpoint';

export const bypassGenerators: PayloadGenerator[] = [
  bypassNoSpaces,
  bypassNoQuotes,
  bypassNoBrackets,
  bypassNoDots,
  bypassNoLetters,
  bypassNoDigits,
  bypassKeywordBlacklist,
  bypassExecInput,
  bypassDecoratorChain,
  bypassHelpPager,
  bypassBreakpoint,
];
