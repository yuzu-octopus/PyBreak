import type { LimitationState, PayloadResult } from '../../types';
import type { GeneratorOptions, PayloadGenerator } from '../types';
import { codeUsesBuiltins } from '../../utils/pythonBuiltins';

/**
 * Walrus operator (:=) AST bypass for jails that filter = (assignment).
 * Transforms simple assignments to walrus expressions inside a list:
 *   a = 1  →  [a := 1]
 *
 * Uses basic string replacement to convert ` = ` (space-padded assignment)
 * to ` := ` (walrus), then wraps in a list for expression-context evaluation.
 */
function transformToWalrus(code: string): string {
  // Replace space-padded = with walrus := (avoids matching ==, !=, <=, >=)
  const walrusCode = code.replace(/ = /g, ' := ');
  // Handle assignment with newline or start/end (e.g., "a = 1" at line start)
  const walrusCode2 = walrusCode.replace(/^= | =$/gm, (match) =>
    match.replace('=', ':='),
  );
  return `[${walrusCode2}]`;
}

export const walrusASTBypassGenerator: PayloadGenerator = {
  name: 'walrusASTBypass',
  description:
    'Bypass assignment (=) filters using the walrus operator (:=): '
    + 'transforms a = b to [a := b] so assignments happen in expression context, '
    + 'sidestepping AST-level filters on standalone assignment statements.',
  category: 'advanced',
  generate: (code: string, limitations: LimitationState, _options?: GeneratorOptions): PayloadResult | null => {
    if (!code) return null;

    // Skip if builtins are blocked and user code requires them
    if (limitations.keywordBlacklist?.includes('__builtins__') && codeUsesBuiltins(code)) {
      return null;
    }

    return {
      payload: transformToWalrus(code),
      technique: 'Walrus Operator AST Bypass',
      category: 'advanced',
    };
  },
};
