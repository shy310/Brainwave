/**
 * Copy text, and say whether that worked: a button must not say "Copied" when nothing was.
 * Where the browser refuses the newer way (some in-app browsers do), the old one with a selected field still works.
 */
export const copyText = async (text: string): Promise<boolean> => {
  try { await navigator.clipboard.writeText(text); return true; } catch { /* the old way, below */ }
  const back = document.activeElement as HTMLElement | null;
  const field = document.createElement('textarea');
  field.value = text;
  field.readOnly = true; // no keyboard on a phone
  field.style.cssText = 'position:fixed;top:0;left:0;opacity:0;font-size:16px';
  // An open sheet keeps the focus to itself, so the field goes inside it.
  (back?.closest('dialog') ?? document.body).append(field);
  field.select();
  let ok = false;
  try { ok = document.execCommand('copy'); } catch { /* not here either */ }
  field.remove();
  back?.focus({ preventScroll: true });
  return ok;
};
