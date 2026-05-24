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
}

export interface PayloadResult {
  payload: string;
  technique: string;
}

export interface NotificationInput {
  message: string;
  severity: 'success' | 'error' | 'info';
}

export interface NotificationState extends NotificationInput {
  id: number;
}

export interface AppState {
  intendedCode: string;
  limitations: LimitationState;
  results: PayloadResult[];
  notification: NotificationState | null;
}

export type AppAction =
  | { type: 'SET_CODE'; payload: string }
  | { type: 'SET_LIMITATION'; payload: Partial<LimitationState> }
  | { type: 'SET_RESULTS'; payload: PayloadResult[] }
  | { type: 'SHOW_NOTIFICATION'; payload: NotificationInput }
  | { type: 'CLEAR_NOTIFICATION' };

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
};
