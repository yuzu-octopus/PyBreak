import type { ExecutionContext, FinderSettings, GeneratorCategory, LimitationState, LogEntry, PayloadResult } from '../types/index';
import type { PayloadGenerator } from './types';
import { encodingGenerators } from './encoding/index';
import { bypassGenerators } from './bypass/index';
import { compositeGenerators } from './composite/index';
import { advancedGenerators } from './advanced/index';
import { findGadgetChain } from './finder/index';
import { GENERATOR_CATEGORIES } from '../types/index';
import { hasBuiltinCalls } from '../utils/pythonBuiltins';
import { TECHNIQUE_NAMES } from './finder/techniqueApplier';
import { normalizePythonCode } from '../utils/normalizePythonCode';

const generators: PayloadGenerator[] = [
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
  const enabledCategorySet = new Set(enabledCategories);
  const generatorOptions = {
    target: options?.target ?? '',
    executionContext: options?.executionContext ?? 'exec',
  };

  // Step 1: Run all generators that are in enabled categories
  for (const generator of generators) {
    if (!enabledCategorySet.has(generator.category)) {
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
        extensiveMode: finderSettings.extensiveMode,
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

  // Step 2: Combined filter pass — maxLength, allowedChars, keywordBlacklist,
  // builtins check, bannedRegex, and all boolean limitation checks in one pass.
  // This avoids 10 intermediate array allocations.
  const knownTechniques = TECHNIQUE_NAMES as readonly string[];
  const hasKnownTechnique = (r: { technique: string }): boolean =>
    knownTechniques.some(t => r.technique.includes(t));

  const filtered = rawResults.filter(r => {
    // maxLength
    if (maxLength > 0 && r.payload.length > maxLength) return false;

    // allowedChars
    if (limitations.allowedChars) {
      const charSet = new Set(limitations.allowedChars);
      if (![...r.payload].every(c => charSet.has(c))) return false;
    }

    // keywordBlacklist
    if (keywordBlacklist.length > 0 &&
        keywordBlacklist.some(kw => r.payload.includes(kw))) {
      return false;
    }

    // __builtins__ blacklist: filter bare builtin calls
    if (keywordBlacklist.includes('__builtins__') && hasBuiltinCalls(r.payload)) {
      return false;
    }

    // bannedRegex
    if (limitations.bannedRegex) {
      try {
        if (new RegExp(limitations.bannedRegex).test(r.payload)) return false;
      } catch {
        // Invalid regex — skip filtering
      }
    }

    // Boolean limitation checks (known techniques are exempt)
    const exempt = hasKnownTechnique(r);
    if (!exempt) {
      if (limitations.noSpaces && r.payload.includes(' ')) return false;
      if (limitations.noQuotes && (r.payload.includes("'") || r.payload.includes('"'))) return false;
      if (limitations.noBrackets && (r.payload.includes('[') || r.payload.includes(']'))) return false;
      if (limitations.noDots && r.payload.includes('.')) return false;
      if (limitations.noLetters && /[a-zA-Z]/.test(r.payload)) return false;
      if (limitations.noDigits && /\d/.test(r.payload)) return false;
    }

    return true;
  });

  // Step 6: Dedup by payload string, preserving insertion order
  const seen = new Set<string>();
  const deduped: PayloadResult[] = [];
  for (const r of filtered) {
    if (!seen.has(r.payload)) {
      seen.add(r.payload);
      deduped.push(r);
    }
  }

  // Step 7: Sort — ascending (shortest first) by default, descending (longest first) in extensive mode
  if (finderSettings?.extensiveMode) {
    deduped.sort((a, b) => b.payload.length - a.payload.length);
  } else {
    deduped.sort((a, b) => a.payload.length - b.payload.length);
  }

  return { results: deduped, log };
}

export type { PayloadGenerator } from './types';
