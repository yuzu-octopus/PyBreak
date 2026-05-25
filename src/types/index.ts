export type GoalType = 'exec' | 'read_file' | 'read_env';
export type ExecutionContext = 'exec' | 'eval' | 'bare';
export type GeneratorCategory = 'encoding' | 'bypass' | 'composite' | 'advanced' | 'finder';
export type ViewMode = 'generator' | 'settings' | 'how-to-use' | 'references';

export interface Preset {
  name: string;
  description: string;
  limitations: Partial<LimitationState>;
  goalType?: GoalType;
  executionContext?: ExecutionContext;
}

export const GENERATOR_CATEGORIES: GeneratorCategory[] = ['encoding', 'bypass', 'composite', 'advanced', 'finder'];

export const PRESETS: Preset[] = [
  {
    name: 'No Restrictions',
    description: 'All generators, no limitations',
    limitations: {},
    goalType: 'exec',
    executionContext: 'exec',
  },
  {
    name: 'No Builtins',
    description: 'Block __builtins__ keyword (configure additional restrictions using the switches below)',
    limitations: { noLetters: false, noDigits: false, keywordBlacklist: ['__builtins__'] },
    goalType: 'exec',
    executionContext: 'exec',
  },
  {
    name: 'Strict',
    description: 'No spaces, quotes, brackets, dots, length < 140',
    limitations: { noSpaces: true, noQuotes: true, noBrackets: true, noDots: true, maxLength: 140 },
    goalType: 'exec',
    executionContext: 'exec',
  },
  {
    name: 'Eval-Only',
    description: 'No spaces, brackets, no =, block import',
    limitations: { noSpaces: true, noBrackets: true, keywordBlacklist: ['import'] },
    goalType: 'exec',
    executionContext: 'eval',
  },
  {
    name: 'Read File',
    description: 'Focus on file-reading payloads',
    limitations: { noQuotes: true },
    goalType: 'read_file',
    executionContext: 'exec',
  },
];

export interface FinderSettings {
  depth: number;
  maxResults: number;
  pythonVersion: string;
  extensiveMode: boolean;
}

export const defaultFinderSettings: FinderSettings = {
  depth: 5,
  maxResults: 5,
  pythonVersion: '3.11',
  extensiveMode: false,
};

export interface LimitationState {
  noSpaces: boolean;
  noQuotes: boolean;
  noBrackets: boolean;
  noDots: boolean;
  noLetters: boolean;
  noDigits: boolean;
  keywordBlacklist: string[];
  allowedChars: string;
  maxLength: number;
  custom: string;
  bannedRegex: string;
  interactive: boolean;
  allowUnicode: boolean;
}

export interface PayloadResult {
  payload: string;
  technique: string;
  category: GeneratorCategory;
}

export interface LogEntry {
  category: GeneratorCategory;
  generator: string;
  status: 'ok' | 'skipped' | 'error';
  message: string;
}

export interface NotificationInput {
  message: string;
  severity: 'success' | 'error' | 'info' | 'warning';
}

export interface NotificationState extends NotificationInput {
  id: number;
}

export interface AppState {
  intendedCode: string;
  target: string;
  goalType: GoalType;
  executionContext: ExecutionContext;
  limitations: LimitationState;
  results: PayloadResult[];
  generatorLog: LogEntry[];
  notification: NotificationState | null;
  viewMode: ViewMode;
  finderSettings: FinderSettings;
  enabledGenerators: GeneratorCategory[];
}

export type AppAction =
  | { type: 'SET_CODE'; payload: string }
  | { type: 'SET_TARGET'; payload: string }
  | { type: 'SET_GOAL_TYPE'; payload: GoalType }
  | { type: 'SET_EXECUTION_CONTEXT'; payload: ExecutionContext }
  | { type: 'SET_LIMITATION'; payload: Partial<LimitationState> }
  | { type: 'SET_RESULTS'; payload: PayloadResult[] }
  | { type: 'SET_GENERATOR_LOG'; payload: LogEntry[] }
  | { type: 'SHOW_NOTIFICATION'; payload: NotificationInput }
  | { type: 'CLEAR_NOTIFICATION' }
  | { type: 'SET_VIEW_MODE'; payload: ViewMode }
  | { type: 'SET_FINDER_SETTINGS'; payload: Partial<FinderSettings> }
  | { type: 'SET_ENABLED_GENERATORS'; payload: GeneratorCategory[] };

export const defaultLimitations: LimitationState = {
  noSpaces: false,
  noQuotes: false,
  noBrackets: false,
  noDots: false,
  noLetters: false,
  noDigits: false,
  keywordBlacklist: [],
  allowedChars: '',
  maxLength: 0,
  custom: '',
  bannedRegex: '',
  interactive: false,
  allowUnicode: false,
};
