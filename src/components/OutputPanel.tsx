import Box from '@mui/material/Box';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import InputAdornment from '@mui/material/InputAdornment';
import Collapse from '@mui/material/Collapse';
import ExpandLess from '@mui/icons-material/ExpandLess';
import ExpandMore from '@mui/icons-material/ExpandMore';
import ContentCopy from '@mui/icons-material/ContentCopy';
import FilterList from '@mui/icons-material/FilterList';
import { PayloadCard } from './PayloadCard';
import { useAppContext } from '../hooks/useAppContext';
import { draculaColors } from '../theme/dracula';
import { inputSx } from '../styles/inputSx';
import { useCallback, useEffect, useRef, useState } from 'react';

const statusIconMap: Record<string, string> = {
  ok: '\u2713',
  skipped: '\u2298',
  error: '\u2715',
};

const statusColorMap: Record<string, string> = {
  ok: draculaColors.green,
  skipped: draculaColors.yellow,
  error: draculaColors.red,
};

export function OutputPanel() {
  const { state, showNotification } = useAppContext();
  const [filter, setFilter] = useState('');
  const [logOpen, setLogOpen] = useState(false);
  const resultsRef = useRef<HTMLDivElement>(null);
  const prevResultCount = useRef(0);

  const handleCopy = useCallback((payload: string) => {
    navigator.clipboard.writeText(payload)
      .then(() => showNotification('Copied to clipboard', 'success'))
      .catch(() => showNotification('Failed to copy', 'error'));
  }, [showNotification]);

  const handleCopyAll = useCallback(() => {
    const text = state.results.map(r => r.payload).join('\n\n---\n\n');
    if (!text) return;
    navigator.clipboard.writeText(text)
      .then(() => showNotification('Copied all payloads to clipboard', 'success'))
      .catch(() => showNotification('Failed to copy', 'error'));
  }, [state.results, showNotification]);

  useEffect(() => {
    if (state.results.length > 0 && state.results.length !== prevResultCount.current) {
      prevResultCount.current = state.results.length;
      resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [state.results.length]);

  const filtered = filter
    ? state.results.filter(r =>
        r.technique.toLowerCase().includes(filter.toLowerCase()),
      )
    : state.results;

  const okCount = state.generatorLog.filter(e => e.status === 'ok').length;
  const skipCount = state.generatorLog.filter(e => e.status === 'skipped').length;
  const errorCount = state.generatorLog.filter(e => e.status === 'error').length;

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

      {state.generatorLog.length > 0 && (
        <Box sx={{ mb: 2, borderBottom: `1px solid ${draculaColors.currentLine}`, pb: 1 }}>
          <Box
            onClick={() => setLogOpen(!logOpen)}
            sx={{ display: 'flex', alignItems: 'center', cursor: 'pointer', py: 0.5 }}
          >
            <Typography sx={{ color: draculaColors.comment, fontFamily: "'JetBrains Mono', monospace", fontSize: 12, flex: 1 }}>
              Generator Log ({okCount} ok, {skipCount} skipped, {errorCount} errors)
            </Typography>
            {logOpen ? <ExpandLess sx={{ color: draculaColors.comment, fontSize: 18 }} /> : <ExpandMore sx={{ color: draculaColors.comment, fontSize: 18 }} />}
          </Box>
          <Collapse in={logOpen}>
            <Box sx={{ maxHeight: 200, overflow: 'auto', mt: 0.5 }}>
              {state.generatorLog.map((entry, i) => (
                <Typography
                  key={`${entry.category}-${entry.generator}-${i}`}
                  sx={{
                    fontSize: 11,
                    fontFamily: "'JetBrains Mono', monospace",
                    color: draculaColors.comment,
                    lineHeight: 1.6,
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                  }}
                >
                  <Box component="span" sx={{ color: statusColorMap[entry.status], mr: 0.5 }}>
                    {statusIconMap[entry.status]}
                  </Box>
                  [{entry.category}] {entry.generator}: {entry.message}
                </Typography>
              ))}
            </Box>
          </Collapse>
        </Box>
      )}

      {state.results.length > 0 && (
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 2, gap: 1 }}>
          <Button
            variant="outlined"
            size="small"
            startIcon={<ContentCopy sx={{ fontSize: 16 }} />}
            onClick={handleCopyAll}
            sx={{
              color: draculaColors.cyan,
              borderColor: draculaColors.cyan,
              fontFamily: "'JetBrains Mono', monospace",
              fontSize: 12,
              whiteSpace: 'nowrap',
              '&:hover': { borderColor: draculaColors.cyan, backgroundColor: `${draculaColors.cyan}10` },
            }}
          >
            Copy All
          </Button>
          <Typography sx={{ color: draculaColors.comment, fontFamily: "'JetBrains Mono', monospace", fontSize: 12 }}>
            {state.results.length} {state.results.length === 1 ? 'payload' : 'payloads'}
          </Typography>
        </Box>
      )}
      {state.results.length > 0 && (
        <TextField
          size="small"
          placeholder="Filter by technique..."
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          sx={{ ...inputSx, mb: 2 }}
          fullWidth
          slotProps={{
            input: {
              startAdornment: (
                <InputAdornment position="start">
                  <FilterList sx={{ color: draculaColors.comment, fontSize: 20 }} />
                </InputAdornment>
              ),
            },
          }}
        />
      )}
      {filtered.length === 0 ? (
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: 'calc(100vh - 100px)' }}>
          <Box sx={{ textAlign: 'center' }}>
            <Typography sx={{ color: draculaColors.comment, fontFamily: "'JetBrains Mono', monospace", fontSize: 13, mb: 0.5 }}>
              {state.results.length === 0
                ? 'No payloads generated yet'
                : 'No results match the filter'}
            </Typography>
            <Typography sx={{ color: draculaColors.comment, fontFamily: "'JetBrains Mono', monospace", fontSize: 12, opacity: 0.7 }}>
              {state.results.length === 0
                ? 'Enter Python code, choose a preset or goal type, configure limitations, and press Generate.'
                : 'Try a different technique name.'}
            </Typography>
          </Box>
        </Box>
      ) : (
        <Box ref={resultsRef}>
          {filtered.map((r, i) => (
            <PayloadCard key={`${r.technique}-${i}`} result={r} onCopy={handleCopy} />
          ))}
        </Box>
      )}
    </Box>
  );
}
