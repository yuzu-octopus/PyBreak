import type { LimitationState, PayloadResult } from '../../types';
import type { GeneratorOptions, PayloadGenerator } from '../types';
import { codeUsesBuiltins } from '../../utils/pythonBuiltins';

export const noQuotesNoDotsGenerator: PayloadGenerator = {
  name: 'noQuotesNoDots',
  description:
    'Composite bypass combining chr() for strings and getattr() for dot access — '
    + 'encodes the entire payload as exec(chr(...)+chr(...)+...) to avoid all quotes and dots.',
  category: 'composite',
  generate: (code: string, limitations: LimitationState, _options?: GeneratorOptions): PayloadResult | null => {
    if (!code) return null;

    // Skip if builtins are blocked and user code requires them
    if (limitations.keywordBlacklist?.includes('__builtins__') && codeUsesBuiltins(code)) {
      return null;
    }

    if (!limitations.noQuotes || !limitations.noDots) return null;

    // Encode each character as chr(ordinal) and concatenate with +
    // This avoids both quotes (no string literals) and dots (exec() is a bare call)
    const chrParts = [...code].map(c => `chr(${c.charCodeAt(0)})`);
    const chrPayload = chrParts.join('+');

    return {
      payload: `exec(${chrPayload})`,
      technique: 'Composite: No Quotes + No Dots',
      category: 'composite',
    };
  },
};
