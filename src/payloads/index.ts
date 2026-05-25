import type { ExecutionContext, FinderSettings, GeneratorCategory, LimitationState, LogEntry, PayloadResult } from '../types/index';
import type { PayloadGenerator } from './types';
import { encodingGenerators } from './encoding/index';
import { bypassGenerators } from './bypass/index';
import { compositeGenerators } from './composite/index';
import { advancedGenerators } from './advanced/index';
import { findGadgetChain } from './finder/index';
import { GENERATOR_CATEGORIES } from '../types/index';
import { hasBuiltinCalls } from '../utils/pythonBuiltins';
import { normalizePythonCode } from '../utils/normalizePythonCode';

export const generators: PayloadGenerator[] = [
  ...encodingGenerators,
  ...bypassGenerators,
  ...compositeGenerators,
  ...advancedGenerators,
];

interface GenerateAllOptions {
  target?: string;
  executionContext?: ExecutionContext;
  enabledGenerators?: GeneratorCategory[];
  interactive?: boolean;
}

function charSetFilter(payload: string, allowedChars: string): boolean {
  if (!allowedChars) return true;
  // First try: treat as literal character set (fast path)
  // If it looks like a regex pattern, use regex
  if (/[\\[\]{}()*+?.^$|]/.test(allowedChars)) {
    try {
      const re = new RegExp(`^[${allowedChars}]+$`);
      return re.test(payload);
    } catch {
      // Fall through to literal set
    }
  }
  const charSet = new Set(allowedChars);
  return [...payload].every(c => charSet.has(c));
}

export function generateAll(
  code: string,
  limitations: LimitationState,
  finderSettings?: FinderSettings,
  options?: GenerateAllOptions,
): { results: PayloadResult[]; log: LogEntry[] } {
  if (!code) {
    return { results: [], log: [] };
  }

  // Normalize multiline input to one-line Python, handling indented blocks
  // (for, with, try/except, if/elif/else) and compound statement grammar rules.
  const normalized = normalizePythonCode(code);

  const maxLength = limitations.maxLength;
  const keywordBlacklist = limitations.keywordBlacklist;
  const log: LogEntry[] = [];
  const rawResults: PayloadResult[] = [];

  const enabledCategories = options?.enabledGenerators ?? [...GENERATOR_CATEGORIES];
  const generatorOptions = {
    target: options?.target ?? '',
    executionContext: options?.executionContext ?? 'exec',
  };

  // Step 1: Run all generators that are in enabled categories
  for (const generator of generators) {
    if (!enabledCategories.includes(generator.category)) {
      log.push({
        category: generator.category,
        generator: generator.name,
        status: 'skipped',
        message: 'Generator category disabled',
      });
      continue;
    }

    const result = generator.generate(normalized, limitations, generatorOptions);
    if (result !== null) {
      rawResults.push(result);
      log.push({
        category: generator.category,
        generator: generator.name,
        status: 'ok',
        message: `${result.payload.length} chars, technique: ${result.technique}`,
      });
    } else {
      log.push({
        category: generator.category,
        generator: generator.name,
        status: 'skipped',
        message: 'Limitations prevent this generator from producing output',
      });
    }
  }

  // Step 1b: Run gadget finder if enabled
  if (finderSettings && finderSettings.depth > 0 && enabledCategories.includes('finder')) {
    try {
      // Map execution context to finder goal type:
      //   exec/eval/bare → 'execute'   (code execution)
      //   read_file      → 'file_read'  (file reading gadgets)
      //   read_env       → 'shell'      (env reading via shell/os gadgets)
      const goalTypeMap: Record<string, string> = {
        exec: 'execute',
        eval: 'execute',
        bare: 'execute',
        read_file: 'file_read',
        read_env: 'read_env',
      };
      const goalType = goalTypeMap[options?.executionContext ?? 'exec'] ?? 'execute';

      const chains = findGadgetChain(normalized, limitations, {
        depth: finderSettings.depth,
        maxResults: finderSettings.maxResults,
        pythonVersion: finderSettings.pythonVersion,
        interactive: options?.interactive ?? false,
        goalType,
      });
      for (const chain of chains) {
        rawResults.push({
          payload: chain.payload,
          technique: chain.technique,
          category: 'finder',
        });
      }
      log.push({
        category: 'finder',
        generator: 'gadgetFinder',
        status: 'ok',
        message: `${chains.length} chains generated`,
      });
    } catch {
      log.push({
        category: 'finder',
        generator: 'gadgetFinder',
        status: 'error',
        message: 'Finder threw an exception (best-effort, ignored)',
      });
    }
  } else if (finderSettings && finderSettings.depth > 0) {
    log.push({
      category: 'finder',
      generator: 'gadgetFinder',
      status: 'skipped',
      message: 'Finder category disabled',
    });
  }

  // Step 2: Filter by maxLength (only when positive)
  let filtered = maxLength > 0
    ? rawResults.filter(r => r.payload.length <= maxLength)
    : rawResults;

  // Step 3: Filter by allowedChars (only when non-empty)
  if (limitations.allowedChars) {
    filtered = filtered.filter(r => charSetFilter(r.payload, limitations.allowedChars));
  }

  // Step 4: Filter by keywordBlacklist (only when non-empty)
  if (keywordBlacklist.length > 0) {
    filtered = filtered.filter(r =>
      !keywordBlacklist.some(kw => r.payload.includes(kw)),
    );
  }

  // Step 4b: When __builtins__ is in the keyword blacklist, filter payloads
  // that use bare calls to Python builtin functions
  if (keywordBlacklist.includes('__builtins__')) {
    filtered = filtered.filter(r => !hasBuiltinCalls(r.payload));
  }

  // Step 5: Filter by bannedRegex (only when non-empty)
  if (limitations.bannedRegex) {
    try {
      const re = new RegExp(limitations.bannedRegex);
      filtered = filtered.filter(r => !re.test(r.payload));
    } catch {
      // Invalid regex — skip filtering
    }
  }

  // Step 5b: Boolean limitation post-filter (catches results that individual generators may have missed).
  // Any result with a known bypass technique in its name is exempt from ALL
  // boolean post-filters — these are explicitly produced by generators or the
  // technique applier to handle constraints and should not be removed by
  // unrelated filters (e.g., a TabReplace variant with quotes from noSpaces
  // should survive the noQuotes filter).
  const knownTechniques = [
    'TabReplace', 'noSpaces',
    'ChrJoin', 'noQuotes',
    'BracketEscape', 'noBrackets',
    'DotEscape', 'noDots',
    'Fullwidth', 'noLetters',
    'BoolArith', 'noDigits',
  ];
  const hasKnownTechnique = (r: { technique: string }): boolean =>
    knownTechniques.some(t => r.technique.includes(t));

  if (limitations.noSpaces) {
    filtered = filtered.filter(r =>
      hasKnownTechnique(r) || !r.payload.includes(' ')
    );
  }
  if (limitations.noQuotes) {
    filtered = filtered.filter(r =>
      hasKnownTechnique(r) || !(r.payload.includes("'") || r.payload.includes('"'))
    );
  }
  if (limitations.noBrackets) {
    filtered = filtered.filter(r =>
      hasKnownTechnique(r) || !(r.payload.includes('[') || r.payload.includes(']'))
    );
  }
  if (limitations.noDots) {
    filtered = filtered.filter(r =>
      hasKnownTechnique(r) || !r.payload.includes('.')
    );
  }
  if (limitations.noLetters) {
    filtered = filtered.filter(r =>
      hasKnownTechnique(r) || !/[a-zA-Z]/.test(r.payload)
    );
  }
  if (limitations.noDigits) {
    filtered = filtered.filter(r =>
      hasKnownTechnique(r) || !/\d/.test(r.payload)
    );
  }

  // Step 6: Dedup by payload string, preserving insertion order
  const seen = new Set<string>();
  const deduped: PayloadResult[] = [];
  for (const r of filtered) {
    if (!seen.has(r.payload)) {
      seen.add(r.payload);
      deduped.push(r);
    }
  }

  // Step 7: Sort by payload length ascending
  deduped.sort((a, b) => a.payload.length - b.payload.length);

  return { results: deduped, log };
}

export type { PayloadGenerator } from './types';
