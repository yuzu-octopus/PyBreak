import { useState, useCallback } from 'react';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Typography from '@mui/material/Typography';
import IconButton from '@mui/material/IconButton';
import Box from '@mui/material/Box';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { dracula } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { draculaColors } from '../theme/dracula';
import type { GeneratorCategory, PayloadResult } from '../types';

interface PayloadCardProps {
  result: PayloadResult;
  onCopy: (payload: string) => void;
}

export function PayloadCard({ result, onCopy }: PayloadCardProps) {
  const [hovered, setHovered] = useState(false);

  const handleCopy = useCallback(() => {
    onCopy(result.payload);
  }, [result.payload, onCopy]);

  const categoryColors: Record<GeneratorCategory, string> = {
    encoding: draculaColors.cyan,
    bypass: draculaColors.green,
    composite: draculaColors.purple,
    advanced: draculaColors.orange,
    finder: draculaColors.pink,
  };

  function lengthColor(len: number): string {
    if (len < 50) return draculaColors.green;
    if (len < 200) return draculaColors.yellow;
    if (len < 500) return draculaColors.orange;
    return draculaColors.red;
  }

  return (
    <Card
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      sx={{
        backgroundColor: draculaColors.background,
        border: `1px solid ${draculaColors.currentLine}`,
        mb: 1.5,
        position: 'relative',
      }}
    >
      <CardContent sx={{ p: 1.5, '&:last-child': { pb: 1.5 } }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
            <Box
              sx={{
                width: 8,
                height: 8,
                borderRadius: '50%',
                backgroundColor: categoryColors[result.category],
                flexShrink: 0,
              }}
            />
            <Typography sx={{ color: draculaColors.cyan, fontFamily: "'JetBrains Mono', monospace", fontSize: 13 }}>
              {result.technique}
            </Typography>
          </Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
            <Typography sx={{ color: lengthColor(result.payload.length), fontFamily: "'JetBrains Mono', monospace", fontSize: 11 }}>
              [{result.payload.length} chars]
            </Typography>
            <IconButton
              onClick={handleCopy}
              size="small"
              sx={{
                color: draculaColors.purple,
                visibility: hovered ? 'visible' : 'hidden',
              }}
            >
              <ContentCopyIcon fontSize="small" />
            </IconButton>
          </Box>
        </Box>
        <SyntaxHighlighter
          language="python"
          style={dracula}
          customStyle={{
            margin: 0,
            padding: 12,
            fontSize: 13,
            lineHeight: 1.5,
            backgroundColor: draculaColors.background,
            border: 'none',
            fontFamily: "'JetBrains Mono', monospace",
          }}
        >
          {result.payload}
        </SyntaxHighlighter>
      </CardContent>
    </Card>
  );
}
