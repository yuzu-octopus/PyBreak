import { useState } from 'react';
import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import type { LimitationState } from '../types';
import { draculaColors } from '../theme/dracula';
import { inputSx } from '../styles/inputSx';

interface QuickConstraintsProps {
  limitations: LimitationState;
  setLimitation: (partial: Partial<LimitationState>) => void;
}

const constraintFields: { key: keyof LimitationState; label: string }[] = [
  { key: 'noSpaces', label: 'No Spaces' },
  { key: 'noQuotes', label: 'No Quotes' },
  { key: 'noBrackets', label: 'No Brackets' },
  { key: 'noDots', label: 'No Dots' },
  { key: 'noLetters', label: 'No Letters' },
  { key: 'noDigits', label: 'No Digits' },
];

const chipActiveSx = {
  backgroundColor: draculaColors.cyan,
  color: draculaColors.background,
  '&:hover': { backgroundColor: draculaColors.cyan },
};

const chipInactiveSx = {
  borderColor: draculaColors.comment,
  color: draculaColors.comment,
  '&:hover': { borderColor: draculaColors.cyan, color: draculaColors.cyan },
};

export function QuickConstraints({ limitations, setLimitation }: QuickConstraintsProps) {
  const [keywordInput, setKeywordInput] = useState('');
  const l = limitations;

  const hasBuiltins = l.keywordBlacklist.includes('__builtins__');
  const toggleBuiltins = () => {
    if (hasBuiltins) {
      setLimitation({ keywordBlacklist: l.keywordBlacklist.filter(k => k !== '__builtins__') });
    } else {
      setLimitation({ keywordBlacklist: [...l.keywordBlacklist, '__builtins__'] });
    }
  };

  return (
    <Box sx={{ mb: 2 }}>
      <Typography sx={{
        color: draculaColors.comment,
        fontFamily: "'JetBrains Mono', monospace",
        fontSize: 12,
        mb: 1,
      }}>
        Constraints
      </Typography>
      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.75, mb: 1 }}>
        {constraintFields.map(({ key, label }) => {
          const active = l[key] as boolean;
          return (
            <Chip
              key={key}
              label={label}
              onClick={() => setLimitation({ [key]: !active })}
              variant={active ? 'filled' : 'outlined'}
              size="small"
              sx={{
                fontFamily: "'JetBrains Mono', monospace",
                fontSize: 12,
                ...(active ? chipActiveSx : chipInactiveSx),
              }}
            />
          );
        })}
        <Chip
          label="No Builtins"
          onClick={toggleBuiltins}
          variant={hasBuiltins ? 'filled' : 'outlined'}
          size="small"
          sx={{
            fontFamily: "'JetBrains Mono', monospace",
            fontSize: 12,
            ...(hasBuiltins ? chipActiveSx : chipInactiveSx),
          }}
        />
      </Box>
      <TextField
        size="small"
        placeholder="keyword ↩"
        value={keywordInput}
        onChange={e => setKeywordInput(e.target.value)}
        onKeyDown={e => {
          if (e.key === 'Enter' && keywordInput.trim()) {
            setLimitation({ keywordBlacklist: [...l.keywordBlacklist, keywordInput.trim()] });
            setKeywordInput('');
          }
        }}
        sx={{ ...inputSx, mt: 1.5, mb: 1 }}
      />
      {l.keywordBlacklist.length > 0 && (
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
          {l.keywordBlacklist.map(kw => (
            <Chip
              key={kw}
              label={kw}
              onDelete={() => setLimitation({ keywordBlacklist: l.keywordBlacklist.filter(k => k !== kw) })}
              size="small"
              sx={{
                fontFamily: "'JetBrains Mono', monospace",
                backgroundColor: draculaColors.currentLine,
                color: draculaColors.foreground,
              }}
            />
          ))}
        </Box>
      )}
    </Box>
  );
}
