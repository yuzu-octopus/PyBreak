import { useMemo } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Link from '@mui/material/Link';
import Divider from '@mui/material/Divider';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import type { Components } from 'react-markdown';
import { draculaColors } from '../theme/dracula';

function MarkdownComponents(accent: string): Components {
  return {
    h1: ({ children }) => (
      <Typography
        variant="h5"
        sx={{
          color: accent,
          fontFamily: "'JetBrains Mono', monospace",
          fontSize: 16,
          fontWeight: 700,
          mb: 2.5,
          mt: 1,
          letterSpacing: '0.03em',
          textTransform: 'uppercase',
        }}
      >
        {children}
      </Typography>
    ),
    h2: ({ children }) => (
      <Typography
        variant="h6"
        sx={{
          color: draculaColors.foreground,
          fontFamily: "'JetBrains Mono', monospace",
          fontSize: 13,
          fontWeight: 600,
          mt: 2.5,
          mb: 1,
          pb: 0.5,
          borderBottom: `1px solid ${draculaColors.currentLine}`,
        }}
      >
        {children}
      </Typography>
    ),
    p: ({ children }) => (
      <Typography
        sx={{
          color: draculaColors.foreground,
          fontFamily: "'JetBrains Mono', monospace",
          fontSize: '0.8rem',
          lineHeight: 1.6,
          mb: 1.5,
        }}
      >
        {children}
      </Typography>
    ),
    code: ({ children }) => (
      <Box
        component="code"
        sx={{
          backgroundColor: draculaColors.background,
          color: draculaColors.green,
          px: 0.5,
          py: 0.2,
          borderRadius: '3px',
          fontFamily: "'JetBrains Mono', monospace",
          fontSize: '0.78rem',
        }}
      >
        {children}
      </Box>
    ),
    pre: ({ children }) => (
      <Box
        sx={{
          backgroundColor: draculaColors.background,
          p: 1.5,
          borderRadius: 1,
          mb: 1.5,
          overflow: 'auto',
          border: `1px solid ${draculaColors.currentLine}`,
        }}
      >
        {children}
      </Box>
    ),
    ul: ({ children }) => (
      <Box
        component="ul"
        sx={{
          color: draculaColors.foreground,
          fontFamily: "'JetBrains Mono', monospace",
          fontSize: '0.8rem',
          lineHeight: 1.7,
          mb: 1.5,
          pl: 2.5,
          '& li': { mb: 0.3 },
        }}
      >
        {children}
      </Box>
    ),
    ol: ({ children }) => (
      <Box
        component="ol"
        sx={{
          color: draculaColors.foreground,
          fontFamily: "'JetBrains Mono', monospace",
          fontSize: '0.8rem',
          lineHeight: 1.7,
          mb: 1.5,
          pl: 2.5,
          '& li': { mb: 0.3 },
        }}
      >
        {children}
      </Box>
    ),
    a: ({ children, href }) => (
      <Link
        href={href}
        target="_blank"
        rel="noopener"
        sx={{
          color: draculaColors.purple,
          textDecoration: 'none',
          '&:hover': {
            color: draculaColors.cyan,
            textDecoration: 'underline',
          },
        }}
      >
        {children}
      </Link>
    ),
    strong: ({ children }) => (
      <Box component="strong" sx={{ color: draculaColors.yellow, fontWeight: 700 }}>
        {children}
      </Box>
    ),
    hr: () => (
      <Divider sx={{ borderColor: draculaColors.currentLine, my: 2 }} />
    ),
    table: ({ children }) => (
      <Box sx={{ overflowX: 'auto', width: '100%', mb: 2, border: `1px solid ${draculaColors.currentLine}`, borderRadius: 1 }}>
        <Box component="table" sx={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.8rem', fontFamily: "'JetBrains Mono', monospace" }}>
          {children}
        </Box>
      </Box>
    ),
    th: ({ children }) => (
      <Box
        component="th"
        sx={{
          borderBottom: `2px solid ${draculaColors.comment}`,
          bgcolor: draculaColors.currentLine,
          p: 1,
          fontWeight: 600,
          textAlign: 'left',
          color: draculaColors.purple,
          fontSize: '0.8rem',
        }}
      >
        {children}
      </Box>
    ),
    td: ({ children }) => (
      <Box
        component="td"
        sx={{
          borderBottom: `1px solid ${draculaColors.currentLine}`,
          p: 1,
          fontSize: '0.78rem',
          color: draculaColors.foreground,
        }}
      >
        {children}
      </Box>
    ),
  };
}

interface MarkdownPanelProps {
  content: string;
  accent?: string;
}

export function MarkdownPanel({ content, accent = draculaColors.purple }: MarkdownPanelProps) {
  const components = useMemo(() => MarkdownComponents(accent), [accent]);

  return (
    <Box sx={{ p: 2.5, overflow: 'auto', height: '100%' }}>
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={components}
      >
        {content}
      </ReactMarkdown>
    </Box>
  );
}
