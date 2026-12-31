const KEY = 'bw.birth';

/** The date of birth somebody typed in this tab, until their account has it. So a child can't go back and try another one. */
export const saidBirth = {
  get: (): string | null => { try { const b = sessionStorage.getItem(KEY); return b && /^\d{4}-\d{2}-\d{2}$/.test(b) ? b : null; } catch { return null; } },
  set: (birth: string) => { try { sessionStorage.setItem(KEY, birth); } catch { /* asked again later */ } },
  clear: () => { try { sessionStorage.removeItem(KEY); } catch { /* ignore */ } },
};
