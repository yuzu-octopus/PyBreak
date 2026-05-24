import { createContext } from 'react';
import type { AppState, NotificationInput } from '../types';
import { defaultLimitations } from '../types';

export interface AppContextValue {
  state: AppState;
  setCode: (code: string) => void;
  setLimitation: (partial: Partial<AppState['limitations']>) => void;
  setResults: (results: AppState['results']) => void;
  showNotification: (message: string, severity: NotificationInput['severity']) => void;
  clearNotification: () => void;
}

export const initialState: AppState = {
  intendedCode: '',
  limitations: { ...defaultLimitations },
  results: [],
  notification: null,
};

export const AppContext = createContext<AppContextValue | null>(null);
