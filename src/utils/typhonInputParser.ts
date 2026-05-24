import type { FinderSettings, LimitationState } from '../types/index';

export interface ParseResult {
  limitations: Partial<LimitationState>;
  finderSettings: Partial<FinderSettings>;
  localScope?: string;
  errors: string[];
}

const TYPHON_TO_LIMITATION: Record<string, keyof LimitationState> = {
  banned_chr: 'keywordBlacklist',
  banned_re: 'bannedRegex',
  max_length: 'maxLength',
  allowed_chr: 'allowedChars',
  no_spaces: 'noSpaces',
  no_quotes: 'noQuotes',
  no_brackets: 'noBrackets',
  no_dots: 'noDots',
  no_letters: 'noLetters',
  no_digits: 'noDigits',
  interactive: 'interactive',
  allow_unicode_bypass: 'allowUnicode',
};

const TYPHON_TO_FINDER: Record<string, keyof FinderSettings> = {
  depth: 'depth',
  max_results: 'maxResults',
  python_version: 'pythonVersion',
};

/**
 * Splits a Typhon parameter string into key=value pairs.
 * Respects bracket nesting and quoted strings to avoid splitting inside arrays/strings.
 */
function splitPairs(input: string): string[] {
  const pairs: string[] = [];
  let current = '';
  let depth = 0;
  let inSingle = false;
  let inDouble = false;

  for (let i = 0; i < input.length; i++) {
    const ch = input[i];

    // If inside a string, a backslash escapes the next character
    if (ch === '\\' && (inSingle || inDouble)) {
      current += ch;
      if (i + 1 < input.length) {
        i++;
        current += input[i];
      }
      continue;
    }

    if (ch === "'" && !inDouble) inSingle = !inSingle;
    else if (ch === '"' && !inSingle) inDouble = !inDouble;
    else if (!inSingle && !inDouble) {
      if (ch === '[' || ch === '{') depth++;
      else if (ch === ']' || ch === '}') depth--;
      else if (ch === ',' && depth === 0) {
        pairs.push(current.trim());
        current = '';
        continue;
      }
    }
    current += ch;
  }
  const remaining = current.trim();
  if (remaining) pairs.push(remaining);

  return pairs;
}

function parseValue(raw: string): unknown {
  const trimmed = raw.trim();

  // Empty
  if (trimmed === '') return '';

  // Boolean
  if (trimmed === 'true') return true;
  if (trimmed === 'false') return false;

  // Number (integer)
  if (/^-?\d+$/.test(trimmed)) return Number(trimmed);

  // Quoted string (with unescaping of backslash-escaped quotes)
  if ((trimmed.startsWith("'") && trimmed.endsWith("'")) ||
      (trimmed.startsWith('"') && trimmed.endsWith('"'))) {
    const inner = trimmed.slice(1, -1);
    return inner.replace(/\\(["'])/g, '$1');
  }

  // Array: [item1, item2, ...]
  if (trimmed.startsWith('[') && trimmed.endsWith(']')) {
    const inner = trimmed.slice(1, -1).trim();
    if (!inner) return [];
    // Split inner by commas (not inside nested brackets/quotes)
    const items = splitPairs(`dummy=${inner}`).map(p => {
      const eqIdx = p.indexOf('=');
      return eqIdx >= 0 ? p.slice(eqIdx + 1).trim() : p;
    });
    return items.map(item => {
      // Try to unquote each item (with unescaping of backslash-escaped quotes)
      const i = item.trim();
      if ((i.startsWith("'") && i.endsWith("'")) ||
          (i.startsWith('"') && i.endsWith('"'))) {
        return i.slice(1, -1).replace(/\\(["'])/g, '$1');
      }
      return i;
    });
  }

  // Dict: { ... } — store as raw string
  if (trimmed.startsWith('{') && trimmed.endsWith('}')) {
    return trimmed;
  }

  // Fallback: return as string
  return trimmed;
}

export function parseTyphonInput(input: string): ParseResult {
  const result: ParseResult = {
    limitations: {},
    finderSettings: {},
    errors: [],
  };

  const trimmed = input.trim();
  if (!trimmed) return result;

  const pairs = splitPairs(trimmed);

  for (const pair of pairs) {
    const eqIdx = pair.indexOf('=');
    if (eqIdx < 0) {
      result.errors.push(`Malformed pair (missing '='): "${pair}"`);
      continue;
    }

    const key = pair.slice(0, eqIdx).trim();
    const rawValue = pair.slice(eqIdx + 1).trim();

    if (!key) {
      result.errors.push(`Empty key in pair: "${pair}"`);
      continue;
    }

    // local_scope is stored separately
    if (key === 'local_scope') {
      result.localScope = rawValue;
      continue;
    }

    const limField = TYPHON_TO_LIMITATION[key];
    const finderField = TYPHON_TO_FINDER[key];

    if (!limField && !finderField) {
      result.errors.push(`Unknown key: "${key}"`);
      continue;
    }

    const parsed = parseValue(rawValue);

    if (limField) {
      (result.limitations as Record<keyof LimitationState, unknown>)[limField] = parsed;
    }
    if (finderField) {
      (result.finderSettings as Record<keyof FinderSettings, unknown>)[finderField] = parsed;
    }
  }

  return result;
}
