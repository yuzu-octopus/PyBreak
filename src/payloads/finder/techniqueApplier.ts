import type { LimitationState } from '../../types/index';
import type { ChainResult, Technique } from './types';
import { utf8ToBase64 } from '../../utils/base64';

/** @deprecated Use applyTechniquesToChain instead — this function only handles noSpaces and noQuotes and is not called from the main pipeline. */
export function applyTechniques(payload: string, limitations: LimitationState): string {
  let result = payload;

  if (limitations.noSpaces) {
    result = result.replace(/ /g, '\t');
  }

  if (limitations.noQuotes) {
    result = replaceStringLiterals(result);
  }

  return result;
}

function replaceStringLiterals(payload: string): string {
  let result = payload.replace(/'([^']*)'/g, (_match: string, s: string) => {
    if (s.length === 0) return "''";
    return [...s].map((c: string) => `chr(${c.charCodeAt(0)})`).join('+');
  });

  result = result.replace(/"([^"]*)"/g, (_match: string, s: string) => {
    if (s.length === 0) return '""';
    return [...s].map((c: string) => `chr(${c.charCodeAt(0)})`).join('+');
  });

  return result;
}

function buildFullwidthMap(): Record<string, string> {
  const map: Record<string, string> = {};
  for (let i = 0; i < 26; i++) {
    map[String.fromCharCode(97 + i)] = String.fromCharCode(0xff41 + i);
    map[String.fromCharCode(65 + i)] = String.fromCharCode(0xff21 + i);
  }
  return map;
}

const fullwidth = buildFullwidthMap();

function buildDigit(d: number): string {
  if (d === 0) return '([]<[])';
  return '-~'.repeat(d) + '([]<[])';
}

export function getAvailableTechniques(limitations: LimitationState): Technique[] {
  const techniques: Technique[] = [];

  if (limitations.noSpaces) {
    techniques.push({
      name: 'TabReplace',
      apply: (s: string) => s.replace(/ /g, '\t'),
      isApplicable: (l: LimitationState) => l.noSpaces,
    });
  }

  if (limitations.noQuotes) {
    techniques.push({
      name: 'ChrJoin',
      apply: (s: string) => replaceStringLiterals(s),
      isApplicable: (l: LimitationState) => l.noQuotes,
    });
  }

  if (limitations.noBrackets) {
    techniques.push({
      name: 'BracketEscape',
      apply: (s: string) => s.replace(/\[([^]\[]*)\]/g, '.__getitem__($1)'),
      isApplicable: (l: LimitationState) => l.noBrackets,
    });
  }

  if (limitations.noDots) {
    techniques.push({
      name: 'DotEscape',
      apply: (s: string) => s.replace(/(?<!\d)\.([a-zA-Z_]\w*)/g, ".__getattribute__('$1')"),
      isApplicable: (l: LimitationState) => l.noDots,
    });
  }

  if (limitations.noLetters) {
    techniques.push({
      name: 'Fullwidth',
      apply: (s: string) => s.replace(/[a-zA-Z]/g, (c) => fullwidth[c] ?? c),
      isApplicable: (l: LimitationState) => l.noLetters,
    });
  }

  if (limitations.noDigits) {
    techniques.push({
      name: 'BoolArith',
      apply: (s: string) => s.replace(/\d/g, (digit) => buildDigit(Number(digit))),
      isApplicable: (l: LimitationState) => l.noDigits,
    });
  }

  if (limitations.keywordBlacklist.length > 0) {
    techniques.push({
      name: 'KwSplit',
      apply: (s: string) => {
        const sorted = [...limitations.keywordBlacklist].sort((a, b) => b.length - a.length);
        const escaped = sorted.map((kw) => kw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
        const re = new RegExp(`(${escaped.join('|')})`, 'g');
        return s.replace(re, (match: string, offset: number) => {
          const before = s.slice(0, offset);
          const singleQuotes = (before.match(/'/g) || []).length;
          const doubleQuotes = (before.match(/"/g) || []).length;
          const inString = singleQuotes % 2 === 1 || doubleQuotes % 2 === 1;
          if (inString) {
            const mid = Math.ceil(match.length / 2);
            return `${match.slice(0, mid)}'+'${match.slice(mid)}`;
          }
          return match.split('').map((c) => `chr(${c.charCodeAt(0)})`).join('+');
        });
      },
      isApplicable: (l: LimitationState) => l.keywordBlacklist.length > 0,
    });
  }

  if (!limitations.noQuotes && !limitations.noBrackets) {
    techniques.push({
      name: 'Base64',
      apply: (s: string) => `exec(base64.b64decode('${utf8ToBase64(s)}').decode())`,
      isApplicable: (l: LimitationState) => !l.noQuotes && !l.noBrackets,
    });
    techniques.push({
      name: 'Hex',
      apply: (s: string) => {
        const hex = Array.from(new TextEncoder().encode(s))
          .map((b) => b.toString(16).padStart(2, '0'))
          .join('');
        return `exec(bytes.fromhex('${hex}').decode())`;
      },
      isApplicable: (l: LimitationState) => !l.noQuotes && !l.noBrackets,
    });
  }

  return techniques;
}

/**
 * Return ALL techniques regardless of active limitations.
 * Used in extensive mode to maximize obfuscation layers.
 */
export function getAllTechniques(_limitations: LimitationState): Technique[] {
  // All techniques, always active for extensive mode
  return [
    {
      name: 'TabReplace',
      apply: (s: string) => s.replace(/ /g, '\t'),
      isApplicable: () => true,
    },
    {
      name: 'ChrJoin',
      apply: (s: string) => replaceStringLiterals(s),
      isApplicable: () => true,
    },
    {
      name: 'BracketEscape',
      apply: (s: string) => s.replace(/\[([^]\[]*)\]/g, '.__getitem__($1)'),
      isApplicable: () => true,
    },
    {
      name: 'DotEscape',
      apply: (s: string) => s.replace(/(?<!\d)\.([a-zA-Z_]\w*)/g, ".__getattribute__('$1')"),
      isApplicable: () => true,
    },
    {
      name: 'Fullwidth',
      apply: (s: string) => s.replace(/[a-zA-Z]/g, (c) => fullwidth[c] ?? c),
      isApplicable: () => true,
    },
    {
      name: 'BoolArith',
      apply: (s: string) => s.replace(/\d/g, (digit) => buildDigit(Number(digit))),
      isApplicable: () => true,
    },
    {
      name: 'KwSplit',
      apply: (s: string) => {
        // In extensive mode, split ALL possible keywords, not just blacklisted ones
        const commonKeywords = ['exec', 'eval', 'compile', '__builtins__', '__import__', 'open',
          'system', 'popen', 'subprocess', '__class__', '__bases__', '__subclasses__',
          '__globals__', '__init__', '__dict__', '__getattribute__', '__getitem__',
          'gi_frame', 'f_builtins', 'reduce_ex', 'Base64', 'b64decode', 'decode',
          'chr', 'ord', 'print', 'import', 'os', 'pty', 'spawn'];
        const escapedKeywords = commonKeywords.map(kw => kw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
        return s.replace(new RegExp(`(${escapedKeywords.join('|')})`, 'g'),
          (_match: string) => {
            return _match.split('').map((c) => `chr(${c.charCodeAt(0)})`).join('+');
          });
      },
      isApplicable: () => true,
    },
  ];
}

export function applyTechniquesToChain(
  chain: ChainResult,
  limitations: LimitationState,
  extensiveMode?: boolean,
): ChainResult[] {
  const techniques = extensiveMode
    ? getAllTechniques(limitations)
    : getAvailableTechniques(limitations);
  const results: ChainResult[] = [];

  // Step 1: Apply each technique individually
  for (const technique of techniques) {
    if (!technique.isApplicable(limitations) && !extensiveMode) continue;
    const transformed = technique.apply(chain.payload);
    if (transformed === chain.payload) continue;
    results.push({
      ...chain,
      payload: transformed,
      technique: `${technique.name} + ${chain.technique}`,
      length: transformed.length,
    });
  }

  // Step 2: Stack techniques for additional obfuscation layers
  // In normal mode: pairwise + triple combos of inline techniques
  // In extensive mode: ALL combos from 2 → N, producing maximally stacked variants
  const inlineTechs = techniques.filter(t =>
    t.name !== 'Base64' && t.name !== 'Hex',
  );

  if (inlineTechs.length >= 2) {
    if (extensiveMode) {
      // Extensive mode: produce all stacked variants from 2 → N
      for (let size = 2; size <= inlineTechs.length; size++) {
        // Generate all combinations of 'size' techniques
        const combos = getCombinations(inlineTechs.length, size);
        for (const indices of combos) {
          // Apply techniques in order
          let stacked = chain.payload;
          const names: string[] = [];
          for (const idx of indices) {
            stacked = inlineTechs[idx].apply(stacked);
            names.push(inlineTechs[idx].name);
          }
          if (stacked !== chain.payload) {
            results.push({
              ...chain,
              payload: stacked,
              technique: `${names.join('+')} + ${chain.technique}`,
              length: stacked.length,
            });
          }
        }
      }
    } else {
      // Normal mode: pairwise stacking (2-way combos)
      for (let i = 0; i < inlineTechs.length; i++) {
        for (let j = i + 1; j < inlineTechs.length; j++) {
          const stacked = inlineTechs[j].apply(inlineTechs[i].apply(chain.payload));
          if (stacked !== chain.payload) {
            results.push({
              ...chain,
              payload: stacked,
              technique: `${inlineTechs[i].name}+${inlineTechs[j].name} + ${chain.technique}`,
              length: stacked.length,
            });
          }
        }
      }

      // Triple-stacked variants (3-way combos) — normal mode
      if (inlineTechs.length >= 3) {
        for (let i = 0; i < inlineTechs.length; i++) {
          for (let j = i + 1; j < inlineTechs.length; j++) {
            for (let k = j + 1; k < inlineTechs.length; k++) {
              const doubleStacked = inlineTechs[j].apply(inlineTechs[i].apply(chain.payload));
              const tripleStacked = inlineTechs[k].apply(doubleStacked);
              if (tripleStacked !== chain.payload && tripleStacked !== doubleStacked) {
                results.push({
                  ...chain,
                  payload: tripleStacked,
                  technique: `${inlineTechs[i].name}+${inlineTechs[j].name}+${inlineTechs[k].name} + ${chain.technique}`,
                  length: tripleStacked.length,
                });
              }
            }
          }
        }
      }
    }
  }

  return results;
}

/** List of known technique names for the boolean post-filter exemption system. */
export const TECHNIQUE_NAMES = [
  'TabReplace', 'noSpaces',
  'ChrJoin', 'noQuotes',
  'BracketEscape', 'noBrackets',
  'DotEscape', 'noDots',
  'Fullwidth', 'noLetters',
  'BoolArith', 'noDigits',
  'KwSplit', 'Base64', 'Hex',
] as const;

/**
 * Generate all combinations of size k from n elements.
 * Uses recursive index generation: for each start index i,
 * combine with all (k-1)-combinations from the remaining n-i-1 elements.
 * Returns indices arrays, e.g. getCombinations(4, 2) => [[0,1],[0,2],[0,3],[1,2],[1,3],[2,3]]
 */
function getCombinations(n: number, k: number): number[][] {
  if (k > n || k <= 0) return [];
  if (k === 1) return Array.from({ length: n }, (_, i) => [i]);

  const result: number[][] = [];
  for (let i = 0; i <= n - k; i++) {
    const subCombos = getCombinations(n - i - 1, k - 1);
    for (const sub of subCombos) {
      result.push([i, ...sub.map(idx => idx + i + 1)]);
    }
  }
  return result;
}
