import { useState } from 'react';
import { Check } from '@/ui/icons';
import { useT } from '@/i18n';
import { cn } from '@/lib/cn';
import { Input } from '@/ui/Field';
import type { MediaFocus } from '@shared/media';

export interface Focus { parts: string[]; wrong: boolean; wish: string }
export const NO_FOCUS: Focus = { parts: [], wrong: false, wish: '' };

/** What goes to the server; undefined means "all of it". */
export const focusInput = (f: Focus, mistakes: MediaFocus['wrong']): MediaFocus | undefined => {
  const wrong = f.wrong ? mistakes : [];
  return f.parts.length || wrong.length || f.wish.trim() ? { parts: f.parts, wrong, wish: f.wish.trim() } : undefined;
};

/** Many headings are a wall; the rest is one tap away. */
const FIRST = 6;

/** What the video or podcast should be about: the whole lecture, some of its parts, what the student got wrong, or their own words. */
export const FocusPicker = ({ value, onChange, parts, wrong, disabled }: { value: Focus; onChange: (f: Focus) => void; parts: string[]; wrong: number; disabled?: boolean }) => {
  const t = useT().mediaFocus;
  const [all, setAll] = useState(false);
  const picked = value.wrong || value.parts.length > 0;
  const shown = all || parts.length <= FIRST + 1 ? parts : parts.filter((p, i) => i < FIRST || value.parts.includes(p));
  const chip = (label: string, on: boolean, onClick: () => void) => (
    <button key={label} type="button" aria-pressed={on} disabled={disabled} onClick={onClick}
      className={cn('pressable inline-flex min-h-11 max-w-full items-center gap-1.5 rounded-2xl border px-3.5 py-1.5 text-start text-sm font-medium leading-snug disabled:opacity-50',
        on ? 'border-brand-600 bg-brand-600 text-white' : 'border-line bg-surface hover:border-brand-200 hover:bg-surface-2 dark:hover:border-brand-800')}>
      {on && <Check className="size-3.5 shrink-0" aria-hidden="true" />}<span className="min-w-0" dir="auto">{label}</span>
    </button>
  );
  return (
    <div className="space-y-3">
      <p id="media-focus" className="font-display text-2xl font-bold leading-tight sm:text-3xl">{t.title}</p>
      {(parts.length > 1 || wrong > 0) && (
        <div role="group" aria-labelledby="media-focus" className="flex flex-wrap gap-2">
          {chip(t.whole, !picked, () => onChange({ ...value, parts: [], wrong: false }))}
          {wrong > 0 && chip(t.wrong(wrong), value.wrong, () => onChange({ ...value, wrong: !value.wrong }))}
          {parts.length > 1 && shown.map((p) => chip(p, value.parts.includes(p), () => onChange({ ...value, parts: value.parts.includes(p) ? value.parts.filter((x) => x !== p) : [...value.parts, p] })))}
          {shown.length < parts.length && <button type="button" className="min-h-11 px-2 text-sm font-semibold text-brand-700 hover:underline dark:text-brand-300" onClick={() => setAll(true)}>{t.more(parts.length - shown.length)}</button>}
        </div>
      )}
      <Input aria-label={t.wish} placeholder={t.wish} maxLength={300} dir="auto" value={value.wish} disabled={disabled} onChange={(e) => onChange({ ...value, wish: e.target.value })} />
    </div>
  );
};
