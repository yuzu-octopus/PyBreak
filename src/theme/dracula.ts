import { createTheme } from '@mui/material/styles';

export const draculaColors = {
  background: '#282a36',
  currentLine: '#44475a',
  foreground: '#f8f8f2',
  comment: '#6272a4',
  cyan: '#8be9fd',
  green: '#50fa7b',
  orange: '#ffb86c',
  pink: '#ff79c0',
  purple: '#bd93f9',
  red: '#ff5555',
  yellow: '#f1fa8c',
} as const;

export const theme = createTheme({
  cssVariables: true,
  palette: {
    mode: 'dark',
    primary: { main: draculaColors.purple },
    secondary: { main: draculaColors.cyan },
    error: { main: draculaColors.red },
    warning: { main: draculaColors.orange },
    info: { main: draculaColors.cyan },
    success: { main: draculaColors.green },
    background: { default: draculaColors.background, paper: draculaColors.background },
    text: { primary: draculaColors.foreground, secondary: draculaColors.comment },
  },
  typography: {
    fontFamily: "'JetBrains Mono', monospace",
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: {
          scrollbarWidth: 'thin',
          scrollbarColor: `${draculaColors.currentLine} transparent`,
        },
        '::-webkit-scrollbar': { width: '12px' },
        '::-webkit-scrollbar-track': { background: draculaColors.background },
        '::-webkit-scrollbar-thumb': {
          background: draculaColors.currentLine,
          borderRadius: '4px',
          border: '2px solid transparent',
          backgroundClip: 'padding-box',
        },
        '::-webkit-scrollbar-thumb:hover': { background: draculaColors.comment },
        '.hljs': {
          color: draculaColors.foreground,
          background: draculaColors.background,
        },
        '.hljs-comment': { color: draculaColors.comment },
        '.hljs-quote': { color: draculaColors.comment },
        '.hljs-doctag': { color: draculaColors.foreground, fontWeight: 'bold' },
        '.hljs-keyword': { color: draculaColors.pink, fontWeight: 'bold' },
        '.hljs-selector-tag': { color: draculaColors.pink, fontWeight: 'bold' },
        '.hljs-literal': { color: draculaColors.purple, fontWeight: 'bold' },
        '.hljs-number': { color: draculaColors.purple },
        '.hljs-string': { color: draculaColors.yellow },
        '.hljs-title': { color: draculaColors.green, fontWeight: 'bold', fontStyle: 'italic' },
        '.hljs-section': { color: draculaColors.cyan, fontWeight: 'bold' },
        '.hljs-built_in': { color: draculaColors.cyan },
        '.hljs-type': { color: draculaColors.yellow, fontWeight: 'bold' },
        '.hljs-name': { color: draculaColors.yellow, fontWeight: 'bold' },
        '.hljs-attr': { color: draculaColors.green, fontStyle: 'italic' },
        '.hljs-attribute': { color: draculaColors.foreground },
        '.hljs-variable': { color: draculaColors.yellow },
        '.hljs-template-variable': { color: draculaColors.yellow },
        '.hljs-addition': { color: draculaColors.yellow },
        '.hljs-deletion': { color: draculaColors.comment },
        '.hljs-punctuation': { color: draculaColors.foreground },
        '.hljs-operator': { color: draculaColors.foreground },
        '.hljs-emphasis': { fontStyle: 'italic' },
        '.hljs-strong': { fontWeight: 'bold' },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: {
          fontFamily: "'JetBrains Mono', monospace",
          textTransform: 'none',
        },
      },
    },
  },
});
