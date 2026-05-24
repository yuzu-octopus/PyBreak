import { useCallback, useMemo, useReducer, type ReactNode } from 'react';
import { AppContext, initialState } from './ctx';
import type {
  AppAction, AppState, ExecutionContext, FinderSettings,
  GeneratorCategory, GoalType, LimitationState, LogEntry, NotificationInput,
} from '../types';

let nextNotificationId = 0;

function appReducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case 'SET_CODE':
      return { ...state, intendedCode: action.payload };
    case 'SET_TARGET':
      return { ...state, target: action.payload };
    case 'SET_GOAL_TYPE':
      return { ...state, goalType: action.payload };
    case 'SET_EXECUTION_CONTEXT':
      return { ...state, executionContext: action.payload };
    case 'SET_LIMITATION':
      return { ...state, limitations: { ...state.limitations, ...action.payload } };
    case 'SET_RESULTS':
      return { ...state, results: action.payload };
    case 'SET_GENERATOR_LOG':
      return { ...state, generatorLog: action.payload };
    case 'SHOW_NOTIFICATION':
      return { ...state, notification: { ...action.payload, id: ++nextNotificationId } };
    case 'CLEAR_NOTIFICATION':
      return { ...state, notification: null };
    case 'SET_VIEW_MODE':
      return { ...state, viewMode: action.payload };
    case 'SET_FINDER_SETTINGS':
      return { ...state, finderSettings: { ...state.finderSettings, ...action.payload } };
    case 'SET_ENABLED_GENERATORS':
      return { ...state, enabledGenerators: action.payload };
  }
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(appReducer, initialState);

  const setCode = useCallback((code: string) => {
    dispatch({ type: 'SET_CODE', payload: code });
  }, []);

  const setTarget = useCallback((target: string) => {
    dispatch({ type: 'SET_TARGET', payload: target });
  }, []);

  const setGoalType = useCallback((goalType: GoalType) => {
    dispatch({ type: 'SET_GOAL_TYPE', payload: goalType });
  }, []);

  const setExecutionContext = useCallback((ctx: ExecutionContext) => {
    dispatch({ type: 'SET_EXECUTION_CONTEXT', payload: ctx });
  }, []);

  const setLimitation = useCallback((partial: Partial<LimitationState>) => {
    dispatch({ type: 'SET_LIMITATION', payload: partial });
  }, []);

  const setResults = useCallback((results: AppState['results']) => {
    dispatch({ type: 'SET_RESULTS', payload: results });
  }, []);

  const setGeneratorLog = useCallback((log: LogEntry[]) => {
    dispatch({ type: 'SET_GENERATOR_LOG', payload: log });
  }, []);

  const showNotification = useCallback((message: string, severity: NotificationInput['severity']) => {
    dispatch({ type: 'SHOW_NOTIFICATION', payload: { message, severity } });
  }, []);

  const setViewMode = useCallback((mode: AppState['viewMode']) => {
    dispatch({ type: 'SET_VIEW_MODE', payload: mode });
  }, []);

  const clearNotification = useCallback(() => {
    dispatch({ type: 'CLEAR_NOTIFICATION' });
  }, []);

  const setFinderSettings = useCallback((partial: Partial<FinderSettings>) => {
    dispatch({ type: 'SET_FINDER_SETTINGS', payload: partial });
  }, []);

  const setEnabledGenerators = useCallback((categories: GeneratorCategory[]) => {
    dispatch({ type: 'SET_ENABLED_GENERATORS', payload: categories });
  }, []);

  const value = useMemo(() => ({
    state, setCode, setTarget, setGoalType, setExecutionContext,
    setLimitation, setResults, setGeneratorLog, setViewMode,
    showNotification, clearNotification, setFinderSettings, setEnabledGenerators,
  }), [state, setCode, setTarget, setGoalType, setExecutionContext,
    setLimitation, setResults, setGeneratorLog, setViewMode,
    showNotification, clearNotification, setFinderSettings, setEnabledGenerators]);

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}
