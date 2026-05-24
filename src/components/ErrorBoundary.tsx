import { Component, type ErrorInfo, type ReactNode } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import { draculaColors } from '../theme/dracula';

interface Props { children?: ReactNode }
interface State { hasError: boolean; error: Error | null }

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false, error: null };

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('ErrorBoundary caught:', error, info.componentStack);
  }

  handleRetry = () => {
    this.setState({ hasError: false, error: null });
  };

  render() {
    if (!this.state.hasError) return this.props.children;
    return (
      <Box sx={{ p: 4, textAlign: 'center' }}>
        <Typography variant="h6" sx={{ color: draculaColors.red, mb: 2, fontFamily: "'JetBrains Mono', monospace" }}>
          Something went wrong
        </Typography>
        <Typography variant="body2" sx={{ color: draculaColors.comment, mb: 2, fontFamily: "'JetBrains Mono', monospace" }}>
          {this.state.error?.message}
        </Typography>
        <Button
          variant="outlined"
          onClick={this.handleRetry}
          sx={{
            color: draculaColors.purple,
            borderColor: draculaColors.purple,
            fontFamily: "'JetBrains Mono', monospace",
            '&:hover': {
              borderColor: draculaColors.cyan,
              color: draculaColors.cyan,
              backgroundColor: 'transparent',
            },
          }}
        >
          Retry
        </Button>
      </Box>
    );
  }
}
