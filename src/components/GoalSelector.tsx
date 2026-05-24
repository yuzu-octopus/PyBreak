import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import DescriptionIcon from '@mui/icons-material/Description';
import VpnKeyIcon from '@mui/icons-material/VpnKey';
import type { GoalType } from '../types';
import { draculaColors } from '../theme/dracula';

interface GoalSelectorProps {
  value: GoalType;
  onChange: (v: GoalType) => void;
}

const goals: { value: GoalType; label: string; description: string; icon: React.ReactNode }[] = [
  { value: 'exec', label: 'Execute', description: 'Code', icon: <PlayArrowIcon sx={{ fontSize: 24 }} /> },
  { value: 'read_file', label: 'Read File', description: 'Contents', icon: <DescriptionIcon sx={{ fontSize: 24 }} /> },
  { value: 'read_env', label: 'Read Env', description: 'Variable', icon: <VpnKeyIcon sx={{ fontSize: 24 }} /> },
];

export function GoalSelector({ value, onChange }: GoalSelectorProps) {
  return (
    <Box sx={{ display: 'flex', gap: 1, mb: 2 }}>
      {goals.map(goal => {
        const active = value === goal.value;
        return (
          <Box
            key={goal.value}
            onClick={() => onChange(goal.value)}
            role="button"
            tabIndex={0}
            onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') onChange(goal.value); }}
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
              borderColor: active ? draculaColors.cyan : draculaColors.currentLine,
              backgroundColor: active ? 'rgba(139,233,253,0.08)' : 'transparent',
              transition: 'all 0.15s ease',
              '&:hover': {
                borderColor: draculaColors.cyan,
                backgroundColor: active ? 'rgba(139,233,253,0.12)' : 'rgba(139,233,253,0.04)',
              },
            }}
          >
            <Box sx={{ color: active ? draculaColors.cyan : draculaColors.comment, lineHeight: 1 }}>
              {goal.icon}
            </Box>
            <Typography sx={{
              fontFamily: "'JetBrains Mono', monospace",
              fontSize: 13,
              fontWeight: active ? 600 : 400,
              color: active ? draculaColors.cyan : draculaColors.comment,
              lineHeight: 1.2,
              textAlign: 'center',
            }}>
              {goal.label}
            </Typography>
            <Typography sx={{
              fontFamily: "'JetBrains Mono', monospace",
              fontSize: 11,
              color: active ? draculaColors.cyan : draculaColors.comment,
              opacity: 0.7,
              lineHeight: 1.1,
              textAlign: 'center',
            }}>
              {goal.description}
            </Typography>
          </Box>
        );
      })}
    </Box>
  );
}
