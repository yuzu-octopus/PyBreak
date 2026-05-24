import type { AppState, Preset, LimitationState } from '../types';
import { defaultLimitations } from '../types';

export function matchesPreset(state: AppState, preset: Preset): boolean {
  if (preset.goalType && preset.goalType !== state.goalType) return false;
  if (preset.executionContext && preset.executionContext !== state.executionContext) return false;

  const l = state.limitations;
  const p = preset.limitations;
  const fields: (keyof LimitationState)[] = [
    'noSpaces', 'noQuotes', 'noBrackets', 'noDots',
    'noLetters', 'noDigits', 'keywordBlacklist', 'allowedChars',
    'maxLength', 'custom', 'bannedRegex', 'interactive', 'allowUnicode',
  ];

  for (const field of fields) {
    if (field in p) {
      if (JSON.stringify(p[field]) !== JSON.stringify(l[field])) return false;
    } else if (JSON.stringify(l[field]) !== JSON.stringify(defaultLimitations[field])) {
      return false;
    }
  }

  return true;
}
