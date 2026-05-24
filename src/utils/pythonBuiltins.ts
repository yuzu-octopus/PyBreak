/**
 * Comprehensive list of Python builtin function names.
 * These become unavailable when __builtins__ is set to None or {} in a pyjail.
 * Does NOT include True, False, None (keywords/reserved in Python 3, not in builtins dict).
 */
export const PYTHON_BUILTINS: string[] = [
  'abs', 'all', 'any', 'ascii', 'bin', 'bool', 'breakpoint', 'bytearray', 'bytes',
  'callable', 'chr', 'classmethod', 'compile', 'complex', 'copyright',
  'credits', 'delattr', 'dict', 'dir', 'divmod', 'enumerate', 'eval',
  'exec', 'exit', 'filter', 'float', 'format', 'frozenset', 'getattr',
  'globals', 'hasattr', 'hash', 'help', 'hex', 'id', 'input', 'int',
  'isinstance', 'issubclass', 'iter', 'len', 'license', 'list', 'locals',
  'map', 'max', 'memoryview', 'min', 'next', 'object', 'oct', 'open',
  'ord', 'pow', 'print', 'property', 'quit', 'range', 'repr', 'reversed',
  'round', 'set', 'setattr', 'slice', 'sorted', 'staticmethod', 'str',
  'sum', 'super', 'tuple', 'type', 'vars', 'zip', '__import__',
];

/** Regex that matches bare calls to Python builtins (not method calls or strings). */
export const BUILTIN_CALL_RE: RegExp = (() => {
  const escaped = PYTHON_BUILTINS.map(n => n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  // Negative lookbehind: not preceded by . \w ' "
  // Followed by optional whitespace and ( — meaning it's a function call
  return new RegExp(`(?<![.\\w'"])(?:${escaped.join('|')})\\s*\\(`, 'g');
})();

/**
 * Check if a payload string contains bare calls to Python builtins.
 * Used in filter to reject payloads that rely on __builtins__.
 */
export function hasBuiltinCalls(payload: string): boolean {
  BUILTIN_CALL_RE.lastIndex = 0;
  return BUILTIN_CALL_RE.test(payload);
}

/**
 * Check if user code references builtins (used by generators to self-skip).
 */
export function codeUsesBuiltins(code: string): boolean {
  return hasBuiltinCalls(code);
}
