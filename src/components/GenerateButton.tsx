import Button from '@mui/material/Button';
import Box from '@mui/material/Box';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import { draculaColors } from '../theme/dracula';

interface GenerateButtonProps {
  onClick: () => void;
  disabled?: boolean;
  label?: string;
}

export function GenerateButton({ onClick, disabled, label = 'Generate' }: GenerateButtonProps) {
  return (
    <Box sx={{ mt: 2, mb: 1 }}>
      <Button
        variant="outlined"
        fullWidth
        onClick={onClick}
        disabled={disabled}
        startIcon={<AutoAwesomeIcon />}
        sx={{
          color: draculaColors.purple,
          borderColor: draculaColors.purple,
          fontFamily: "'JetBrains Mono', monospace",
          '&:hover': {
            borderColor: draculaColors.cyan,
            color: draculaColors.cyan,
            backgroundColor: 'transparent',
          },
          '&.Mui-disabled': {
            borderColor: draculaColors.currentLine,
            color: draculaColors.comment,
          },
        }}
      >
        {label}
      </Button>
    </Box>
  );
}
