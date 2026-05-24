import { useCallback } from 'react';
import _EditorModule from 'react-simple-code-editor';

// Vite 8 consistent CJS interop: for CJS packages without __esModule,
// the default import is module.exports (object), not module.exports.default.
// Unwrap the actual component from the wrapper object.
const Editor = (_EditorModule as unknown as Record<string, unknown>).default as typeof _EditorModule;
import hljs from 'highlight.js/lib/core';
import python from 'highlight.js/lib/languages/python';
import Box from '@mui/material/Box';
import { draculaColors } from '../theme/dracula';
import { useAppContext } from '../hooks/useAppContext';

hljs.registerLanguage('python', python);

function highlight(code: string) {
  const result = hljs.highlight(code, { language: 'python' });
  return result.value;
}

const closeMap: Record<string, string> = {
  '(': ')',
  '[': ']',
  '{': '}',
};

const quoteLike = new Set(["'", '"']);

/** True when the char before cursor allows auto-closing a quote (whitespace, opener, or start). */
function canAutoCloseQuote(value: string, pos: number): boolean {
  if (pos === 0) return true;
  const prev = value[pos - 1];
  return /[\s([{:,=]/.test(prev);
}

export function CodeEditor() {
  const { state, setCode } = useAppContext();

  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    const textarea = e.currentTarget as HTMLTextAreaElement;
    const { selectionStart, selectionEnd, value } = textarea;
    const sel = selectionStart;

    // ---------- auto-close brackets ----------
    if (sel === selectionEnd && closeMap[e.key]) {
      e.preventDefault();
      const close = closeMap[e.key];
      const next = value.slice(sel);
      // Skip if the next char is already the closing bracket (avoid double-close)
      if (next.startsWith(close)) {
        setCode(value);
        requestAnimationFrame(() => {
          textarea.selectionStart = textarea.selectionEnd = sel + 1;
        });
        return;
      }
      const newVal = value.slice(0, sel) + e.key + close + next;
      setCode(newVal);
      requestAnimationFrame(() => {
        textarea.selectionStart = textarea.selectionEnd = sel + 1;
      });
      return;
    }

    // ---------- auto-close quotes ----------
    if (sel === selectionEnd && quoteLike.has(e.key) && canAutoCloseQuote(value, sel)) {
      e.preventDefault();
      const newVal = value.slice(0, sel) + e.key + e.key + value.slice(sel);
      setCode(newVal);
      requestAnimationFrame(() => {
        textarea.selectionStart = textarea.selectionEnd = sel + 1;
      });
      return;
    }

    // ---------- smart indent ----------
    if (e.key === 'Enter' && !e.shiftKey && !e.ctrlKey && !e.metaKey) {
      e.preventDefault();
      const lineStart = value.lastIndexOf('\n', sel - 1) + 1;
      const currentLine = value.slice(lineStart, sel);
      const indent = currentLine.match(/^(\s*)/)?.[1] ?? '';
      const extra = currentLine.trimEnd().endsWith(':') ? '    ' : '';
      const newIndent = indent + extra;
      const newVal = value.slice(0, sel) + '\n' + newIndent + value.slice(selectionEnd);
      setCode(newVal);
      requestAnimationFrame(() => {
        textarea.selectionStart = textarea.selectionEnd = sel + 1 + newIndent.length;
      });
      return;
    }
  }, [setCode]);

  return (
    <Box
      sx={{
        fontFamily: "'JetBrains Mono', monospace",
        fontSize: 14,
        lineHeight: 1.6,
        minHeight: 200,
        backgroundColor: draculaColors.background,
        border: `1px solid ${draculaColors.currentLine}`,
        '&:focus-within': { borderColor: draculaColors.cyan },
        '& textarea': { outline: 'none !important' },
      }}
    >
      <Editor
        value={state.intendedCode}
        onValueChange={setCode}
        highlight={highlight}
        onKeyDown={handleKeyDown}
        tabSize={4}
        insertSpaces={true}
        padding={12}
        placeholder="Enter Python payload code..."
        textareaClassName="code-editor-textarea"
        style={{
          fontFamily: "'JetBrains Mono', monospace",
          fontSize: 14,
          lineHeight: 1.6,
          backgroundColor: draculaColors.background,
          color: draculaColors.foreground,
          minHeight: 200,
        }}
      />
    </Box>
  );
}
