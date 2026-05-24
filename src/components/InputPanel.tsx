import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { CodeEditor } from './CodeEditor';
import { LimitationAccordions } from './LimitationAccordions';
import { GenerateButton } from './GenerateButton';
import { draculaColors } from '../theme/dracula';
import { useAppContext } from '../hooks/useAppContext';

export function InputPanel() {
  const { showNotification } = useAppContext();

  const handleGenerate = () => {
    showNotification('Generate handler — coming in next PR', 'info');
  };

  return (
    <Box sx={{ p: 2, display: 'flex', flexDirection: 'column' }}>
      <Typography
        variant="h6"
        sx={{
          color: draculaColors.purple,
          fontFamily: "'JetBrains Mono', monospace",
          fontSize: 14,
          mb: 2,
          letterSpacing: '0.05em',
          textTransform: 'uppercase',
        }}
      >
        Intended Code
      </Typography>
      <CodeEditor />
      <LimitationAccordions />
      <GenerateButton onClick={handleGenerate} />
    </Box>
  );
}
