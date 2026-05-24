/**
 * Escape a string for use as a single-quoted Python string literal.
 * Handles backslashes, quotes, and common whitespace escapes.
 */
export function escapePyString(s: string): string {
  return s
    .replace(/\\/g, '\\\\')
    .replace(/'/g, "\\'")
    .replace(/\n/g, '\\n')
    .replace(/\r/g, '\\r')
    .replace(/\t/g, '\\t');
}
