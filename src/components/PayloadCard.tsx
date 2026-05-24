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
import type { PayloadResult } from '../types';

interface PayloadCardProps {
  result: PayloadResult;
  onCopy: (payload: string) => void;
}

export function PayloadCard({ result, onCopy }: PayloadCardProps) {
  const [hovered, setHovered] = useState(false);

  const handleCopy = useCallback(() => {
    onCopy(result.payload);
  }, [result.payload, onCopy]);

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
          <Typography sx={{ color: draculaColors.cyan, fontFamily: "'JetBrains Mono', monospace", fontSize: 13 }}>
            {result.technique}
          </Typography>
          {hovered && (
            <IconButton onClick={handleCopy} size="small" sx={{ color: draculaColors.purple }}>
              <ContentCopyIcon fontSize="small" />
            </IconButton>
          )}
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
