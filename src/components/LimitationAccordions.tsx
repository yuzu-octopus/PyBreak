import { useState } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Checkbox from '@mui/material/Checkbox';
import TextField from '@mui/material/TextField';
import Chip from '@mui/material/Chip';
import Collapse from '@mui/material/Collapse';
import ExpandLess from '@mui/icons-material/ExpandLess';
import ExpandMore from '@mui/icons-material/ExpandMore';
import { draculaColors } from '../theme/dracula';
import { inputSx } from '../styles/inputSx';
import { useAppContext } from '../hooks/useAppContext';

const sectionHeaderSx = {
  color: draculaColors.cyan,
  fontWeight: 600,
  fontSize: '0.85rem',
  fontFamily: "'JetBrains Mono', monospace",
  flex: 1,
};

const labelSx = {
  color: draculaColors.foreground,
  fontFamily: "'JetBrains Mono', monospace",
  fontSize: 14,
};

const descSx = {
  color: draculaColors.comment,
  fontFamily: "'JetBrains Mono', monospace",
  fontSize: 12,
  mb: 1.5,
};

const uncheckedIcon = (
  <svg width="20" height="20" viewBox="0 0 20 20">
    <rect x="2" y="2" width="16" height="16" rx="3" fill="none" stroke={draculaColors.comment} strokeWidth="2" />
  </svg>
);

const checkedIcon = (
  <svg width="20" height="20" viewBox="0 0 20 20">
    <rect x="2" y="2" width="16" height="16" rx="3" fill={draculaColors.cyan} />
    <path d="M6 10l3 3 5-5" stroke={draculaColors.background} strokeWidth="2.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

function ToggleRow({ label, description, checked, onChange }: {
  label: string;
  description: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1 }}>
      <Box>
        <Typography sx={labelSx}>{label}</Typography>
        <Typography sx={descSx}>{description}</Typography>
      </Box>
      <Checkbox
        checked={checked}
        onChange={(_, v) => onChange(v)}
        icon={uncheckedIcon}
        checkedIcon={checkedIcon}
        disableRipple
        sx={{
          padding: '4px',
          '&:hover': { bgcolor: 'transparent' },
        }}
      />
    </Box>
  );
}

function Section({ title, defaultOpen, children }: { title: string; defaultOpen?: boolean; children: React.ReactNode }) {
  const [open, setOpen] = useState(defaultOpen ?? true);
  return (
    <Box sx={{ mb: 2 }}>
      <Box
        onClick={() => setOpen(!open)}
        onKeyDown={(e: React.KeyboardEvent) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            setOpen(!open);
          }
        }}
        role="button"
        tabIndex={0}
        aria-expanded={open}
        sx={{
          display: 'flex',
          alignItems: 'center',
          cursor: 'pointer',
          px: 2,
          py: 1,
          borderBottom: `1px solid ${draculaColors.currentLine}`,
          '&:hover': { backgroundColor: 'rgba(255,255,255,0.02)' },
        }}
      >
        <Typography sx={sectionHeaderSx}>{title}</Typography>
        {open ? <ExpandLess sx={{ color: draculaColors.comment }} /> : <ExpandMore sx={{ color: draculaColors.comment }} />}
      </Box>
      <Collapse in={open}>
        <Box sx={{ px: 2, pt: 1.5, pb: 1 }}>
          {children}
        </Box>
      </Collapse>
    </Box>
  );
}

export function LimitationAccordions() {
  const { state, setLimitation } = useAppContext();
  const [keywordInput, setKeywordInput] = useState('');
  const l = state.limitations;

  return (
    <Box sx={{ mt: 2 }}>
      <Section title="Whitespace & Delimiters">
        <ToggleRow label="No spaces" description="Prevents any space characters in payload" checked={l.noSpaces} onChange={v => setLimitation({ noSpaces: v })} />
        <ToggleRow label="No quotes" description={"Blocks ' and \" characters"} checked={l.noQuotes} onChange={v => setLimitation({ noQuotes: v })} />
        <ToggleRow label="No brackets" description="Blocks () [] {} characters" checked={l.noBrackets} onChange={v => setLimitation({ noBrackets: v })} />
        <ToggleRow label="No dots" description="Blocks period/full stop characters" checked={l.noDots} onChange={v => setLimitation({ noDots: v })} />
      </Section>

      <Section title="Character Sets">
        <ToggleRow label="No letters" description="Blocks all alphabetic characters (a-z, A-Z)" checked={l.noLetters} onChange={v => setLimitation({ noLetters: v })} />
        <ToggleRow label="No digits" description="Blocks numeric characters (0-9)" checked={l.noDigits} onChange={v => setLimitation({ noDigits: v })} />
        <ToggleRow label="Interactive" description="Payload has access to interactive stdin" checked={l.interactive} onChange={v => setLimitation({ interactive: v })} />
        <ToggleRow label="Allow Unicode" description="When disabled, noUnicode bypass is active" checked={l.allowUnicode} onChange={v => setLimitation({ allowUnicode: v })} />
      </Section>

      <Section title="Keywords">
        <Typography sx={descSx}>Keywords to block in output (e.g., import, eval)</Typography>
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5, mb: 1 }}>
          {l.keywordBlacklist.map(kw => (
            <Chip key={kw} label={kw} onDelete={() => setLimitation({ keywordBlacklist: l.keywordBlacklist.filter(k => k !== kw) })} size="small" sx={{ fontFamily: "'JetBrains Mono', monospace", backgroundColor: draculaColors.currentLine, color: draculaColors.foreground }} />
          ))}
        </Box>
        <TextField
          size="small"
          placeholder="keyword  ⏎"
          value={keywordInput}
          onChange={e => setKeywordInput(e.target.value)}
          onKeyDown={e => {
            if (e.key === 'Enter' && keywordInput.trim()) {
              setLimitation({ keywordBlacklist: [...l.keywordBlacklist, keywordInput.trim()] });
              setKeywordInput('');
            }
          }}
          sx={{ ...inputSx, mb: 1.5 }}
        />
        <Typography sx={descSx}>Allowed characters regex</Typography>
        <TextField
          size="small"
          placeholder="e.g., a-zA-Z0-9"
          value={l.allowedChars}
          onChange={e => setLimitation({ allowedChars: e.target.value })}
          sx={inputSx}
        />
        <Typography sx={{ ...descSx, mt: 1.5 }}>Blocked regex pattern</Typography>
        <TextField
          size="small"
          placeholder="e.g., __.*__"
          value={l.bannedRegex}
          onChange={e => setLimitation({ bannedRegex: e.target.value })}
          sx={inputSx}
        />
      </Section>

      <Section title="Limits">
        <Typography sx={descSx}>Maximum payload length (0 = unlimited)</Typography>
        <TextField
          size="small"
          type="number"
          placeholder="e.g., 140"
          value={l.maxLength || ''}
          onChange={e => setLimitation({ maxLength: Number(e.target.value) || 0 })}
          sx={{ ...inputSx, mb: 1.5 }}
        />
        <Typography sx={descSx}>Custom constraint description</Typography>
        <TextField
          size="small"
          placeholder="e.g., no semicolons"
          value={l.custom}
          onChange={e => setLimitation({ custom: e.target.value })}
          sx={inputSx}
        />
      </Section>
    </Box>
  );
}
