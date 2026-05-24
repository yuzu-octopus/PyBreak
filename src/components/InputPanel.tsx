import { useEffect, useCallback, useMemo, useRef } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import TextField from '@mui/material/TextField';
import Select from '@mui/material/Select';
import MenuItem from '@mui/material/MenuItem';
import { CodeEditor } from './CodeEditor';
import { LimitationAccordions } from './LimitationAccordions';
import { GenerateButton } from './GenerateButton';
import { draculaColors } from '../theme/dracula';
import { inputSx } from '../styles/inputSx';
import { useAppContext } from '../hooks/useAppContext';
import { generateAll } from '../payloads/index';
import { PRESETS, GENERATOR_CATEGORIES, defaultLimitations } from '../types/index';
import type { GoalType, ExecutionContext, GeneratorCategory, AppState, LimitationState, Preset } from '../types';

const headingSx = {
  color: draculaColors.purple,
  fontFamily: "'JetBrains Mono', monospace",
  fontSize: 14,
  mb: 2,
  letterSpacing: '0.05em',
  textTransform: 'uppercase',
};

const labelSx = {
  color: draculaColors.comment,
  fontFamily: "'JetBrains Mono', monospace",
  fontSize: 12,
  mb: 1,
};

const toggleGroupSx = {
  mb: 2,
  '& .MuiToggleButtonGroup-grouped': {
    fontFamily: "'JetBrains Mono', monospace",
    fontSize: 12,
    borderColor: draculaColors.currentLine,
    color: draculaColors.comment,
    textTransform: 'none',
    px: 1.5,
    '&.Mui-selected': {
      backgroundColor: draculaColors.currentLine,
      color: draculaColors.purple,
      borderColor: draculaColors.purple,
    },
    '&:hover': {
      backgroundColor: 'rgba(255,255,255,0.04)',
    },
  },
};

function matchesPreset(state: AppState, preset: Preset): boolean {
  if (preset.goalType && preset.goalType !== state.goalType) return false;
  if (preset.executionContext && preset.executionContext !== state.executionContext) return false;

  const l = state.limitations;
  const p = preset.limitations;
  const fields: (keyof LimitationState)[] = [
    'noSpaces', 'noQuotes', 'noBrackets', 'noDots',
    'noLetters', 'noDigits', 'keywordBlacklist', 'allowedChars',
    'maxLength', 'custom', 'bannedRegex',
  ];

  for (const field of fields) {
    if (field in p) {
      if (JSON.stringify(p[field]) !== JSON.stringify(l[field])) return false;
    } else if (JSON.stringify(l[field]) !== JSON.stringify(defaultLimitations[field])) {
      return false;
    }
  }

  return true;
}

export function InputPanel() {
  const {
    state, setResults, setGeneratorLog, showNotification,
    setGoalType, setTarget, setExecutionContext, setEnabledGenerators, setLimitation,
  } = useAppContext();

  const handleGenerate = useCallback(() => {
    if (!state.intendedCode.trim()) {
      showNotification('Enter Python code first', 'error');
      return;
    }
    const { results, log } = generateAll(
      state.intendedCode,
      state.limitations,
      state.finderSettings,
      {
        target: state.target,
        executionContext: state.executionContext,
        enabledGenerators: state.enabledGenerators,
      },
    );
    setResults(results);
    setGeneratorLog(log);
    const count = results.length;
    showNotification(
      `Generated ${count} payload${count === 1 ? '' : 's'}`,
      count > 0 ? 'success' : 'warning',
    );
  }, [
    state.intendedCode, state.limitations, state.finderSettings,
    state.target, state.executionContext, state.enabledGenerators,
    setResults, setGeneratorLog, showNotification,
  ]);

  // Stable ref for keyboard handler to avoid listener churn
  const handleGenerateRef = useRef(handleGenerate);
  useEffect(() => {
    handleGenerateRef.current = handleGenerate;
  }, [handleGenerate]);

  // Keyboard shortcut: Ctrl+Enter / Cmd+Enter
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        e.preventDefault();
        handleGenerateRef.current();
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  const handleGoalTypeChange = (_: unknown, value: GoalType | null) => {
    if (value !== null) {
      setGoalType(value);
      if (value === 'exec') {
        setTarget('');
      }
    }
  };

  const handleExecutionContextChange = (_: unknown, value: ExecutionContext | null) => {
    if (value !== null) {
      setExecutionContext(value);
    }
  };

  const handleGeneratorToggle = (category: GeneratorCategory) => {
    const current = state.enabledGenerators;
    if (current.includes(category)) {
      if (current.length === 1) return;
      setEnabledGenerators(current.filter(c => c !== category));
    } else {
      setEnabledGenerators([...current, category]);
    }
  };

  const handlePresetChange = (value: string) => {
    if (value === '__custom__') return;
    const preset = PRESETS.find(p => p.name === value);
    if (!preset) return;
    const newLimitations = { ...defaultLimitations, ...preset.limitations };
    setLimitation(newLimitations);
    if (preset.goalType) setGoalType(preset.goalType);
    if (preset.executionContext) setExecutionContext(preset.executionContext);
  };

  const currentPresetName = useMemo(() => {
    const matched = PRESETS.find(p => matchesPreset(state, p));
    return matched?.name ?? '__custom__';
  }, [state]);

  const targetLabel = state.goalType === 'read_file' ? 'File path' : 'Environment variable';
  const targetPlaceholder = state.goalType === 'read_file' ? '/path/to/flag.txt' : 'PATH, FLAG, etc.';

  return (
    <Box sx={{ p: 2, display: 'flex', flexDirection: 'column' }}>
      <Typography variant="h6" sx={headingSx}>
        Intended Code
      </Typography>

      {/* Goal Type Selector */}
      <Typography sx={labelSx}>Goal</Typography>
      <ToggleButtonGroup
        value={state.goalType}
        exclusive
        onChange={handleGoalTypeChange}
        size="small"
        sx={toggleGroupSx}
      >
        <ToggleButton value="exec">Execute Command</ToggleButton>
        <ToggleButton value="read_file">Read File</ToggleButton>
        <ToggleButton value="read_env">Read Env Var</ToggleButton>
      </ToggleButtonGroup>

      {/* Target Field — only for read_file / read_env */}
      {state.goalType !== 'exec' && (
        <TextField
          size="small"
          label={targetLabel}
          placeholder={targetPlaceholder}
          value={state.target}
          onChange={e => setTarget(e.target.value)}
          sx={{ ...inputSx, mb: 2 }}
        />
      )}

      {/* Execution Context */}
      <Typography sx={labelSx}>Execution Context</Typography>
      <ToggleButtonGroup
        value={state.executionContext}
        exclusive
        onChange={handleExecutionContextChange}
        size="small"
        sx={toggleGroupSx}
      >
        <ToggleButton value="exec">exec (statements)</ToggleButton>
        <ToggleButton value="eval">eval (expressions)</ToggleButton>
        <ToggleButton value="bare">bare (no wrapper)</ToggleButton>
      </ToggleButtonGroup>

      {/* Generator Category Toggles */}
      <Typography sx={labelSx}>Generators</Typography>
      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.75, mb: 2 }}>
        {GENERATOR_CATEGORIES.map(cat => {
          const active = state.enabledGenerators.includes(cat);
          return (
            <Box
              key={cat}
              onClick={() => handleGeneratorToggle(cat)}
              role="button"
              tabIndex={0}
              onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') handleGeneratorToggle(cat); }}
              sx={{
                px: 1.5,
                py: 0.5,
                borderRadius: '12px',
                border: '1px solid',
                cursor: 'pointer',
                fontSize: 12,
                fontFamily: "'JetBrains Mono', monospace",
                textTransform: 'capitalize',
                borderColor: active ? draculaColors.purple : draculaColors.comment,
                color: active ? draculaColors.purple : draculaColors.comment,
                backgroundColor: active ? draculaColors.currentLine : 'transparent',
                '&:hover': {
                  borderColor: draculaColors.purple,
                  backgroundColor: active ? draculaColors.currentLine : 'rgba(255,255,255,0.04)',
                },
              }}
            >
              {cat}
            </Box>
          );
        })}
      </Box>

      {/* Presets Dropdown */}
      <Typography sx={labelSx}>Preset</Typography>
      <Select
        size="small"
        value={currentPresetName}
        onChange={e => handlePresetChange(e.target.value)}
        sx={{
          ...inputSx,
          mb: 2,
          '& .MuiSelect-select': {
            fontFamily: "'JetBrains Mono', monospace",
            fontSize: 13,
            py: 0.75,
          },
        }}
      >
        <MenuItem value="__custom__" disabled sx={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 13 }}>
          Custom
        </MenuItem>
        {PRESETS.map(p => (
          <MenuItem key={p.name} value={p.name} sx={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 13 }}>
            {p.name}
          </MenuItem>
        ))}
      </Select>

      <CodeEditor />
      <LimitationAccordions />
      <GenerateButton onClick={handleGenerate} label="Generate (Ctrl+Enter)" />
    </Box>
  );
}
