import type { SxProps, Theme } from '@mui/material/styles';
import { draculaColors } from '../theme/dracula';

export const inputSx: SxProps<Theme> = {
  '& .MuiInputLabel-root': {
    color: draculaColors.comment,
    fontFamily: "'JetBrains Mono', monospace",
  },
  '& .MuiOutlinedInput-root': {
    fontFamily: "'JetBrains Mono', monospace",
    color: draculaColors.foreground,
    backgroundColor: draculaColors.background,
    '& fieldset': { borderColor: draculaColors.currentLine },
    '&:hover fieldset': { borderColor: draculaColors.purple },
    '&.Mui-focused fieldset': { borderColor: draculaColors.cyan },
  },
};
