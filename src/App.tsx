import { ThemeProvider } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import Box from '@mui/material/Box';
import Snackbar from '@mui/material/Snackbar';
import { theme, draculaColors } from './theme/dracula';
import { AppProvider } from './context/AppContext';
import { ErrorBoundary } from './components/ErrorBoundary';
import { InputPanel } from './components/InputPanel';
import { OutputPanel } from './components/OutputPanel';
import { Sidebar } from './components/Sidebar';
import { SettingsPanel } from './components/SettingsPanel';
import { HowToUsePanel } from './components/HowToUsePanel';
import { ReferencesPanel } from './components/ReferencesPanel';
import { useDragResize } from './hooks/useDragResize';
import { useAppContext } from './hooks/useAppContext';

function CenterPanel({ viewMode }: { viewMode: string }) {
  switch (viewMode) {
    case 'settings': return <SettingsPanel />;
    case 'how-to-use': return <HowToUsePanel />;
    case 'references': return <ReferencesPanel />;
    default: return <InputPanel />;
  }
}

function AppShell() {
  const { size: leftWidth, onMouseDown } = useDragResize({
    axis: 'horizontal',
    min: 300,
    max: 800,
    defaultSize: 400,
    storageKey: 'pybreak-split-pos',
  });

  const { state, clearNotification } = useAppContext();
  const isResizableLeft = state.viewMode === 'generator' || state.viewMode === 'settings';

  return (
    <Box sx={{ display: 'flex', height: '100vh', bgcolor: draculaColors.background }}>
      <ErrorBoundary>
        <Sidebar />
        <Box sx={{ display: 'flex', flex: 1, minWidth: 0 }}>
          <Box
            sx={{
              width: isResizableLeft ? leftWidth : '100%',
              flex: isResizableLeft ? 'none' : 1,
              minWidth: 0,
              overflow: 'auto',
              borderRight: isResizableLeft ? `1px solid ${draculaColors.currentLine}` : 'none',
            }}
          >
            <CenterPanel viewMode={state.viewMode} />
          </Box>
          {isResizableLeft && (
            <Box
              onMouseDown={onMouseDown}
              sx={{
                width: 4,
                cursor: 'col-resize',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'flex-end',
                flexShrink: 0,
                '&::after': {
                  content: '""',
                  display: 'block',
                  width: 1,
                  height: '100%',
                  backgroundColor: draculaColors.comment,
                  transition: 'background-color 0.15s',
                },
                '&:hover::after': { backgroundColor: draculaColors.purple },
              }}
            />
          )}
          {isResizableLeft && (
            <Box sx={{ flex: 1, overflow: 'auto' }}>
              <OutputPanel />
            </Box>
          )}
        </Box>
      </ErrorBoundary>
      <Snackbar
        key={state.notification?.id}
        open={!!state.notification}
        autoHideDuration={3000}
        onClose={clearNotification}
        message={state.notification?.message}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
        slotProps={{
          content: {
            sx: {
              backgroundColor: draculaColors.background,
              color: draculaColors.foreground,
              fontFamily: "'JetBrains Mono', monospace",
              border: `1px solid ${
                state.notification?.severity === 'success' ? draculaColors.green :
                state.notification?.severity === 'error' ? draculaColors.red :
                state.notification?.severity === 'warning' ? draculaColors.orange :
                draculaColors.cyan
              }`,
            },
          },
        }}
      />
    </Box>
  );
}

export default function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <AppProvider>
        <AppShell />
      </AppProvider>
    </ThemeProvider>
  );
}
