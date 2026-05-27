import { useState } from 'react';
import Button from '@mui/material/Button';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import ListItemText from '@mui/material/ListItemText';
import ArrowDropDownIcon from '@mui/icons-material/ArrowDropDown';
import FolderOpenIcon from '@mui/icons-material/FolderOpen';
import { draculaColors } from '../theme/dracula';

interface ExampleSelectorProps {
  onSelect: (code: string) => void;
}

const examples: { code: string; label: string }[] = [
  { code: "print('hello world')", label: 'Hello World' },
  { code: "__import__('os').system('id')", label: 'Execute command' },
  { code: "open('/flag').read()", label: 'Read flag file' },
  { code: "__import__('os').environ.get('FLAG')", label: 'Read env var' },
  { code: "__import__('os').listdir('.')", label: 'List directory' },
];

export function ExampleSelector({ onSelect }: ExampleSelectorProps) {
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const open = Boolean(anchorEl);

  const handleOpenMenu = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const handleSelect = (code: string) => {
    onSelect(code);
    setAnchorEl(null);
  };

  return (
    <>
      <Button
        variant="outlined"
        size="small"
        onClick={handleOpenMenu}
        startIcon={<FolderOpenIcon />}
        endIcon={<ArrowDropDownIcon />}
        sx={{
          color: draculaColors.purple,
          borderColor: draculaColors.purple,
          fontFamily: "'JetBrains Mono', monospace",
          fontSize: 12,
          '&:hover': {
            borderColor: draculaColors.cyan,
            color: draculaColors.cyan,
            backgroundColor: 'transparent',
          },
        }}
      >
        Load Example
      </Button>
      <Menu
        anchorEl={anchorEl}
        open={open}
        onClose={handleClose}
        slotProps={{
          paper: {
            sx: {
              backgroundColor: draculaColors.background,
              border: `1px solid ${draculaColors.currentLine}`,
            },
          },
        }}
      >
        {examples.map((ex) => (
          <MenuItem
            key={ex.label}
            onClick={() => handleSelect(ex.code)}
            sx={{
              fontFamily: "'JetBrains Mono', monospace",
              fontSize: 13,
              color: draculaColors.foreground,
              '&:hover': { backgroundColor: 'rgba(255,255,255,0.04)' },
            }}
          >
            <ListItemText>{ex.label}</ListItemText>
          </MenuItem>
        ))}
      </Menu>
    </>
  );
}
