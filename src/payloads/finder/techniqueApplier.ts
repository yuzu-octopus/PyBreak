import type { LimitationState } from '../../types/index';
import type { ChainResult, Technique } from './types';
import { utf8ToBase64 } from '../../utils/base64';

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

export function applyTechniquesToChain(
  chain: ChainResult,
  limitations: LimitationState,
): ChainResult[] {
  const techniques = getAvailableTechniques(limitations);
  const results: ChainResult[] = [];

  for (const technique of techniques) {
    if (!technique.isApplicable(limitations)) continue;
    const transformed = technique.apply(chain.payload);
    if (transformed === chain.payload) continue;
    results.push({
      ...chain,
      payload: transformed,
      technique: `${technique.name} + ${chain.technique}`,
      length: transformed.length,
    });
  }

  // When multiple inline constraints are active, produce combined variants
  // by stacking compatible techniques sequentially. This ensures variants
  // satisfy all active constraints (e.g., TabReplace+ChrJoin for noSpaces+noQuotes).
  // Only inline transforms are stacked (TabReplace through KwSplit), not wrappers
  // (Base64/Hex) which would nest exec() calls.
  if (techniques.length >= 2) {
    // Collect only inline techniques (non-wrapper)
    const inlineTechs = techniques.filter(t =>
      t.name !== 'Base64' && t.name !== 'Hex',
    );
    if (inlineTechs.length >= 2) {
      // Try pairwise stacking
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
    }
  }

  return results;
}
