import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import TextField from '@mui/material/TextField';
import Select from '@mui/material/Select';
import MenuItem from '@mui/material/MenuItem';
import FormControl from '@mui/material/FormControl';
import FormControlLabel from '@mui/material/FormControlLabel';
import Switch from '@mui/material/Switch';
import InputLabel from '@mui/material/InputLabel';
import Button from '@mui/material/Button';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import { draculaColors } from '../theme/dracula';
import { inputSx } from '../styles/inputSx';
import { useAppContext } from '../hooks/useAppContext';

const pythonVersions = ['3.9', '3.10', '3.11', '3.12', '3.13'];

const labelSx = {
  color: draculaColors.comment,
  '&.Mui-focused': { color: draculaColors.purple },
};

const selectSx = {
  ...inputSx,
  '& .MuiSelect-icon': { color: draculaColors.comment },
  '& .MuiInputLabel-root.Mui-focused': { color: draculaColors.purple },
};

const menuItemSx = {
  fontFamily: "'JetBrains Mono', monospace",
  color: draculaColors.foreground,
  backgroundColor: draculaColors.background,
  '&:hover': { backgroundColor: draculaColors.currentLine },
  '&.Mui-selected': {
    backgroundColor: draculaColors.currentLine,
    '&:hover': { backgroundColor: draculaColors.currentLine },
  },
};

export function SettingsPanel() {
  const { state, setFinderSettings, setViewMode } = useAppContext();
  const { finderSettings } = state;

  const handleDepthChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = Math.max(1, Math.min(10, Number(e.target.value) || 1));
    setFinderSettings({ depth: value });
  };

  const handleMaxResultsChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = Math.max(1, Math.min(50, Number(e.target.value) || 1));
    setFinderSettings({ maxResults: value });
  };

  return (
    <Box sx={{ p: 2 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
        <Button
          variant="text"
          onClick={() => setViewMode('generator')}
          startIcon={<ArrowBackIcon />}
          sx={{
            color: draculaColors.cyan,
            fontFamily: "'JetBrains Mono', monospace",
            fontSize: 13,
            textTransform: 'none',
            '&:hover': { backgroundColor: 'transparent', color: draculaColors.purple },
          }}
        >
          Back to Generator
        </Button>
      </Box>

      <Typography
        variant="h6"
        sx={{
          color: draculaColors.orange,
          fontFamily: "'JetBrains Mono', monospace",
          fontSize: 14,
          mb: 2,
          letterSpacing: '0.05em',
          textTransform: 'uppercase',
        }}
      >
        Finder Settings
      </Typography>

      <Box sx={{ mb: 2 }}>
        <Typography sx={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '0.75rem', color: draculaColors.comment, mb: 0.5 }}>
          Depth
        </Typography>
        <TextField
          type="number"
          size="small"
          value={finderSettings.depth}
          onChange={handleDepthChange}
          slotProps={{
            htmlInput: { min: 1, max: 10, step: 1 },
          }}
          sx={inputSx}
          fullWidth
        />
      </Box>

      <Box sx={{ mb: 2 }}>
        <Typography sx={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '0.75rem', color: draculaColors.comment, mb: 0.5 }}>
          Max Results
        </Typography>
        <TextField
          type="number"
          size="small"
          value={finderSettings.maxResults}
          onChange={handleMaxResultsChange}
          slotProps={{
            htmlInput: { min: 1, max: 50, step: 1 },
          }}
          sx={inputSx}
          fullWidth
        />
      </Box>

      <Box sx={{ mb: 2 }}>
        <FormControlLabel
          control={
            <Switch
              checked={finderSettings.extensiveMode}
              onChange={(e) => setFinderSettings({ extensiveMode: e.target.checked })}
              sx={{
                '& .MuiSwitch-thumb': {
                  backgroundColor: finderSettings.extensiveMode ? draculaColors.purple : draculaColors.comment,
                },
                '& .MuiSwitch-track': {
                  backgroundColor: finderSettings.extensiveMode ? draculaColors.purple + '66' : draculaColors.currentLine,
                },
              }}
            />
          }
          label={
            <Typography sx={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '0.75rem', color: draculaColors.foreground }}>
              Extensive Mode
            </Typography>
          }
          sx={{ mb: 1 }}
        />
        <Typography sx={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '0.7rem', color: draculaColors.comment, ml: 4, mb: 1.5, lineHeight: 1.4 }}>
          Generate maximally convoluted payloads. Applies all obfuscation layers and prefers longer, harder-to-filter chains.
        </Typography>
      </Box>

      <Box sx={{ mb: 2 }}>
        <FormControl fullWidth size="small">
          <InputLabel id="python-version-label" sx={labelSx}>
            Python Version
          </InputLabel>
          <Select
            labelId="python-version-label"
            value={finderSettings.pythonVersion}
            label="Python Version"
            onChange={(e) => setFinderSettings({ pythonVersion: e.target.value })}
            sx={selectSx}
          >
            {pythonVersions.map(version => (
              <MenuItem key={version} value={version} sx={menuItemSx}>
                {version}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
      </Box>
    </Box>
  );
}
