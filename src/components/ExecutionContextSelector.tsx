import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import AutoFixHighIcon from '@mui/icons-material/AutoFixHigh';
import CodeIcon from '@mui/icons-material/Code';
import type { ExecutionContext } from '../types';
import { draculaColors } from '../theme/dracula';

interface ExecutionContextSelectorProps {
  value: ExecutionContext;
  onChange: (v: ExecutionContext) => void;
}

const contexts: { value: ExecutionContext; label: string; description: string; icon: React.ReactNode }[] = [
  { value: 'exec', label: 'Exec', description: 'Statements', icon: <PlayArrowIcon sx={{ fontSize: 24 }} /> },
  { value: 'eval', label: 'Eval', description: 'Expressions', icon: <AutoFixHighIcon sx={{ fontSize: 24 }} /> },
  { value: 'bare', label: 'Bare', description: 'No wrapper', icon: <CodeIcon sx={{ fontSize: 24 }} /> },
];

export function ExecutionContextSelector({ value, onChange }: ExecutionContextSelectorProps) {
  return (
    <Box sx={{ display: 'flex', gap: 1, mb: 2 }}>
      {contexts.map(ctx => {
        const active = value === ctx.value;
        return (
          <Box
            key={ctx.value}
            onClick={() => onChange(ctx.value)}
            role="button"
            tabIndex={0}
            onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') onChange(ctx.value); }}
            sx={{
              flex: 1,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 0.5,
              p: 1.5,
              borderRadius: 1,
              cursor: 'pointer',
              border: '1px solid',
              borderColor: active ? draculaColors.purple : draculaColors.currentLine,
              backgroundColor: active ? 'rgba(189,147,249,0.08)' : 'transparent',
              transition: 'all 0.15s ease',
              '&:hover': {
                borderColor: draculaColors.purple,
                backgroundColor: active ? 'rgba(189,147,249,0.12)' : 'rgba(189,147,249,0.04)',
              },
            }}
          >
            <Box sx={{ color: active ? draculaColors.purple : draculaColors.comment, lineHeight: 1 }}>
              {ctx.icon}
            </Box>
            <Typography sx={{
              fontFamily: "'JetBrains Mono', monospace",
              fontSize: 13,
              fontWeight: active ? 600 : 400,
              color: active ? draculaColors.purple : draculaColors.comment,
              lineHeight: 1.2,
              textAlign: 'center',
            }}>
              {ctx.label}
            </Typography>
            <Typography sx={{
              fontFamily: "'JetBrains Mono', monospace",
              fontSize: 11,
              color: active ? draculaColors.purple : draculaColors.comment,
              opacity: 0.7,
              lineHeight: 1.1,
              textAlign: 'center',
            }}>
              {ctx.description}
            </Typography>
          </Box>
        );
      })}
    </Box>
  );
}
