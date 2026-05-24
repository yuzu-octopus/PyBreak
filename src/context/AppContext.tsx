import { useCallback, useMemo, useReducer, type ReactNode } from 'react';
import { AppContext, initialState } from './ctx';
import type { AppAction, AppState, LimitationState, NotificationInput } from '../types';

let nextNotificationId = 0;

function appReducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case 'SET_CODE':
      return { ...state, intendedCode: action.payload };
    case 'SET_LIMITATION':
      return { ...state, limitations: { ...state.limitations, ...action.payload } };
    case 'SET_RESULTS':
      return { ...state, results: action.payload };
    case 'SHOW_NOTIFICATION':
      return { ...state, notification: { ...action.payload, id: ++nextNotificationId } };
    case 'CLEAR_NOTIFICATION':
      return { ...state, notification: null };
  }
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(appReducer, initialState);

  const setCode = useCallback((code: string) => {
    dispatch({ type: 'SET_CODE', payload: code });
  }, []);

  const setLimitation = useCallback((partial: Partial<LimitationState>) => {
    dispatch({ type: 'SET_LIMITATION', payload: partial });
  }, []);

  const setResults = useCallback((results: AppState['results']) => {
    dispatch({ type: 'SET_RESULTS', payload: results });
  }, []);

  const showNotification = useCallback((message: string, severity: NotificationInput['severity']) => {
    dispatch({ type: 'SHOW_NOTIFICATION', payload: { message, severity } });
  }, []);

  const clearNotification = useCallback(() => {
    dispatch({ type: 'CLEAR_NOTIFICATION' });
  }, []);

  const value = useMemo(() => ({
    state, setCode, setLimitation, setResults, showNotification, clearNotification,
  }), [state, setCode, setLimitation, setResults, showNotification, clearNotification]);

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}
