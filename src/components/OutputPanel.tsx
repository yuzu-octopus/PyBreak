import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { PayloadCard } from './PayloadCard';
import { useAppContext } from '../hooks/useAppContext';
import { draculaColors } from '../theme/dracula';
import { useCallback } from 'react';

export function OutputPanel() {
  const { state, showNotification } = useAppContext();

  const handleCopy = useCallback(async (payload: string) => {
    try {
      await navigator.clipboard.writeText(payload);
      showNotification('Copied to clipboard', 'success');
    } catch {
      showNotification('Failed to copy', 'error');
    }
  }, [showNotification]);

  return (
    <Box sx={{ p: 2, height: '100%' }}>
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
        Output
      </Typography>
      {state.results.length === 0 ? (
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: 'calc(100vh - 100px)' }}>
          <Box sx={{ textAlign: 'center' }}>
            <Typography sx={{ color: draculaColors.comment, fontFamily: "'JetBrains Mono', monospace", fontSize: 13, mb: 0.5 }}>
              No payloads generated yet
            </Typography>
            <Typography sx={{ color: draculaColors.comment, fontFamily: "'JetBrains Mono', monospace", fontSize: 12, opacity: 0.7 }}>
              Enter Python code, configure limitations, and press Generate.
            </Typography>
          </Box>
        </Box>
      ) : (
        state.results.map((r, i) => (
          <PayloadCard key={`${r.technique}-${i}`} result={r} onCopy={handleCopy} />
        ))
      )}
    </Box>
  );
}
