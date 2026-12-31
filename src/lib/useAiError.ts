import { useCallback } from 'react';
import { useT } from '@/i18n';
import { ApiError, CUT } from './api';
import { isConnectionError, isOffline } from './connection';
import { NoAnswer } from './patience';

/** Turn an AI call failure into a friendly message in the student's language. */
export const useAiError = () => {
  const t = useT();
  return useCallback((err: unknown): string => {
    if (err instanceof DOMException && err.name === 'AbortError') return '';
    if (err instanceof ApiError) {
      if (err.message === CUT) return t.errors.cut;
      if (err.code === 'everybody') return t.errors.everybody;
      if (err.status === 429) return t.errors.rateLimit;
      if (err.status === 401) return t.errors.signedOut;
      if (err.status === 503) return t.errors.unavailable;
      if (err.status === 402) return t.errors.credits;
      return `${t.errors.ai} (${err.code ?? err.status})`;
    }
    if (isOffline()) return t.errors.offline;
    if (err instanceof NoAnswer) return t.errors.slow;
    if (err instanceof TypeError || isConnectionError(err)) return t.errors.offline;
    // The database's own "no" has details; the AI had no part in it.
    if (err && typeof err === 'object' && 'details' in err) return t.auth.errors.generic;
    return t.errors.ai;
  }, [t]);
};
