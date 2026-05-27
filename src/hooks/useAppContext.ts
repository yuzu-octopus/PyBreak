import { use } from 'react';
import { AppContext } from '../context/ctx';
import type { AppContextValue } from '../context/ctx';

export function useAppContext(): AppContextValue {
  const ctx = use(AppContext);
  if (!ctx) throw new Error('useAppContext must be used within AppProvider');
  return ctx;
}
