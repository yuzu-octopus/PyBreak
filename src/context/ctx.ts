import { createContext } from 'react';
import type {
  AppState, ExecutionContext, FinderSettings, GeneratorCategory,
  GoalType, LogEntry, NotificationInput, PayloadResult, ViewMode,
} from '../types';
import { defaultFinderSettings, defaultLimitations, GENERATOR_CATEGORIES } from '../types';

export interface AppContextValue {
  state: AppState;
  setCode: (code: string) => void;
  setTarget: (target: string) => void;
  setGoalType: (goalType: GoalType) => void;
  setExecutionContext: (ctx: ExecutionContext) => void;
  setLimitation: (partial: Partial<AppState['limitations']>) => void;
  setResults: (results: PayloadResult[]) => void;
  setGeneratorLog: (log: LogEntry[]) => void;
  setViewMode: (mode: ViewMode) => void;
  showNotification: (message: string, severity: NotificationInput['severity']) => void;
  clearNotification: () => void;
  setFinderSettings: (partial: Partial<FinderSettings>) => void;
  setEnabledGenerators: (categories: GeneratorCategory[]) => void;
}

export const initialState: AppState = {
  intendedCode: '',
  target: '',
  goalType: 'exec',
  executionContext: 'exec',
  limitations: { ...defaultLimitations },
  results: [],
  generatorLog: [],
  notification: null,
  viewMode: 'generator',
  finderSettings: { ...defaultFinderSettings },
  enabledGenerators: [...GENERATOR_CATEGORIES],
};

export const AppContext = createContext<AppContextValue | null>(null);
