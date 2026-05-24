/**
 * Normalizes multi-line Python code into a one-line form (where possible).
 *
 * Handles indented blocks (for/if/while/def/class/with/try), block
 * continuations (except/elif/else/finally), nested blocks, and
 * sequential statements.
 *
 * Uses `; ` for same-level statements in body suites;
 * uses `\n` before compound statements (for/while/if/def/class/with/try)
 * and block continuations since they can't follow `;` in Python grammar.
 */

const COMPOUND_KEYWORD = /^\s*(for|while|if|def|class|with|try|async|match)\b/;
const BLOCK_CONTINUATION = /^\s*(except|elif|else|finally|case)\b/;

interface PyLine {
  content: string;
  indent: number;
}

export function normalizePythonCode(code: string): string {
  if (!code.trim()) return '';

  const lines = code.replace(/\r\n/g, '\n').split('\n');

  // Parse into (content, indent) pairs, skipping blanks and full-line comments
  const parsed: PyLine[] = [];
  for (const rawLine of lines) {
    const trimmedRight = rawLine.trimEnd();
    const content = trimmedRight.trimStart();
    if (content === '' || content.startsWith('#')) continue;
    parsed.push({ content, indent: trimmedRight.length - content.length });
  }

  if (parsed.length === 0) return '';

  // Recursively normalize one "paragraph": a header line (at some indent)
  // followed by 0+ body lines (at a deeper indent). Returns the normalized
  // string and the index of the next unprocessed line.
  function normalizeFrom(startIdx: number, baseIndent: number): { result: string; nextIdx: number } {
    const header = parsed[startIdx];
    const bodyLines: string[] = [];
    let i = startIdx + 1;

    while (i < parsed.length && parsed[i].indent > baseIndent) {
      // Check if this body line has its own sub-body
      // (next line is indented even deeper)
      if (i + 1 < parsed.length && parsed[i + 1].indent > parsed[i].indent) {
        const sub = normalizeFrom(i, parsed[i].indent);
        bodyLines.push(sub.result);
        i = sub.nextIdx;
      } else {
        bodyLines.push(parsed[i].content);
        i++;
      }
    }

    let result = header.content;
    if (bodyLines.length > 0) {
      result += ' ' + bodyLines.join('; ');
    }
    return { result, nextIdx: i };
  }

  // Build top-level groups
  const groups: string[] = [];
  let idx = 0;
  while (idx < parsed.length) {
    const { result, nextIdx } = normalizeFrom(idx, 0);
    groups.push(result);
    idx = nextIdx;
  }

  // Join groups: compound statements and block continuations must be
  // preceded by \n (not ;) since Python grammar forbids them after `;`.
  const result: string[] = [];
  for (const group of groups) {
    if (result.length > 0 && (
      COMPOUND_KEYWORD.test(group) || BLOCK_CONTINUATION.test(group)
    )) {
      result[result.length - 1] += '\n' + group;
    } else {
      result.push(group);
    }
  }

  return result.join('; ');
}
