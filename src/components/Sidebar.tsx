import {
  Drawer,
  List,
  ListItemButton,
  ListItemText,
  Typography,
  Box,
  Divider,
  Link,
} from '@mui/material';
import {
  Code,
  Tune,
  HelpOutlined,
  BookmarkBorder,
  DeleteSweep,
  ContentCopy,
} from '@mui/icons-material';
import { draculaColors } from '../theme/dracula';
import { useAppContext } from '../hooks/useAppContext';

const drawerWidth = 220;

export function Sidebar() {
  const { state, setViewMode, setResults, showNotification } = useAppContext();

  const handleClearAll = () => {
    setResults([]);
    showNotification('Results cleared', 'info');
  };

  const handleCopyAll = () => {
    const text = state.results.map(r => r.payload).join('\n\n---\n\n');
    if (!text) {
      showNotification('No payloads to copy', 'info');
      return;
    }
    navigator.clipboard.writeText(text)
      .then(() => showNotification('Copied all payloads', 'success'))
      .catch(() => showNotification('Failed to copy', 'error'));
  };

  const activeSx = (isActive: boolean) => ({
    mx: 1,
    borderRadius: 1,
    backgroundColor: isActive ? draculaColors.background : 'transparent',
    borderLeft: isActive ? `3px solid ${draculaColors.purple}` : '3px solid transparent',
    '&:hover': { backgroundColor: draculaColors.background },
  });

  return (
    <Drawer
      variant="permanent"
      sx={{
        width: drawerWidth,
        flexShrink: 0,
        '& .MuiDrawer-paper': {
          width: drawerWidth,
          boxSizing: 'border-box',
          backgroundColor: draculaColors.currentLine,
          borderRight: `1px solid ${draculaColors.comment}`,
          display: 'flex',
          flexDirection: 'column',
          '&::-webkit-scrollbar': { width: '12px' },
          '&::-webkit-scrollbar-track': { background: draculaColors.currentLine },
          '&::-webkit-scrollbar-thumb': {
            background: draculaColors.comment,
            borderRadius: '4px',
            border: '2px solid transparent',
            backgroundClip: 'padding-box',
          },
          '&::-webkit-scrollbar-thumb:hover': { background: draculaColors.foreground },
        },
      }}
    >
      <Box sx={{ p: 2 }}>
        <Typography variant="h6" sx={{ color: draculaColors.purple, fontWeight: 700 }}>
          PyBreak
        </Typography>
        <Typography variant="caption" sx={{ color: draculaColors.comment }}>
          pyjail payload generator
        </Typography>
      </Box>

      <Divider sx={{ borderColor: draculaColors.comment }} />

      <List sx={{ flex: 1, overflow: 'auto', pt: 1.5 }}>
        <ListItemButton
          onClick={() => setViewMode('generator')}
          sx={activeSx(state.viewMode === 'generator')}
        >
          <Code sx={{ color: draculaColors.cyan, mr: 1.5, fontSize: '1.1rem' }} />
          <ListItemText
            primary="Generator"
            slotProps={{
              primary: {
                sx: {
                  color: state.viewMode === 'generator' ? draculaColors.cyan : draculaColors.foreground,
                  fontWeight: 600,
                  fontSize: '0.85rem',
                },
              },
            }}
          />
        </ListItemButton>

        <ListItemButton
          onClick={() => setViewMode('settings')}
          sx={activeSx(state.viewMode === 'settings')}
        >
          <Tune sx={{ color: draculaColors.orange, mr: 1.5, fontSize: '1.1rem' }} />
          <ListItemText
            primary="Settings"
            slotProps={{
              primary: {
                sx: {
                  color: state.viewMode === 'settings' ? draculaColors.orange : draculaColors.foreground,
                  fontWeight: 600,
                  fontSize: '0.85rem',
                },
              },
            }}
          />
        </ListItemButton>

        <ListItemButton
          onClick={() => setViewMode('how-to-use')}
          sx={activeSx(state.viewMode === 'how-to-use')}
        >
          <HelpOutlined sx={{ color: draculaColors.cyan, mr: 1.5, fontSize: '1.1rem' }} />
          <ListItemText
            primary="How to Use"
            slotProps={{
              primary: {
                sx: {
                  color: state.viewMode === 'how-to-use' ? draculaColors.cyan : draculaColors.foreground,
                  fontWeight: 600,
                  fontSize: '0.85rem',
                },
              },
            }}
          />
        </ListItemButton>

        <ListItemButton
          onClick={() => setViewMode('references')}
          sx={activeSx(state.viewMode === 'references')}
        >
          <BookmarkBorder sx={{ color: draculaColors.purple, mr: 1.5, fontSize: '1.1rem' }} />
          <ListItemText
            primary="References"
            slotProps={{
              primary: {
                sx: {
                  color: state.viewMode === 'references' ? draculaColors.purple : draculaColors.foreground,
                  fontWeight: 600,
                  fontSize: '0.85rem',
                },
              },
            }}
          />
        </ListItemButton>

        <Divider sx={{ borderColor: draculaColors.comment, my: 2 }} />

        <ListItemButton onClick={handleClearAll} sx={{ mx: 1, '&:hover': { backgroundColor: draculaColors.background } }}>
          <DeleteSweep sx={{ color: draculaColors.red, mr: 1, fontSize: '1.1rem' }} />
          <ListItemText
            primary="Clear All"
            slotProps={{ primary: { sx: { color: draculaColors.red, fontSize: '0.85rem' } } }}
          />
        </ListItemButton>

        <ListItemButton onClick={handleCopyAll} sx={{ mx: 1, mt: 0.5, '&:hover': { backgroundColor: draculaColors.background } }}>
          <ContentCopy sx={{ color: draculaColors.cyan, mr: 1, fontSize: '1.1rem' }} />
          <ListItemText
            primary="Copy All"
            slotProps={{ primary: { sx: { color: draculaColors.cyan, fontSize: '0.85rem' } } }}
          />
        </ListItemButton>
      </List>

      <Divider sx={{ borderColor: draculaColors.comment }} />

      <Box sx={{ p: 2 }}>
        <Typography variant="caption" sx={{ color: draculaColors.comment, display: 'block' }}>
          © 2026 yuzu-octopus
        </Typography>
        <Typography variant="caption" sx={{ color: draculaColors.comment, display: 'block' }}>
          Powered by{' '}
          <Link href="https://pages.github.com" target="_blank" rel="noopener" sx={{ color: draculaColors.purple }}>
            GitHub Pages
          </Link>
        </Typography>
        <Typography variant="caption" sx={{ color: draculaColors.comment, display: 'block' }}>
          Made with{' '}
          <Link href="https://vite.dev" target="_blank" rel="noopener" sx={{ color: draculaColors.purple }}>
            Vite
          </Link>
        </Typography>
      </Box>
    </Drawer>
  );
}
