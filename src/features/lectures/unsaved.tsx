import { useSyncExternalStore } from 'react';
import { useI18n } from '@/i18n';
import { Alert } from '@/ui/Alert';
import { Button } from '@/ui/Button';
import { lectureRepo, type Lecture, type LecturePatch } from './repo';
import { SAVE_TEXTS } from './saveTexts';

// Changes to a lecture that the server (or a full device) refused. They live outside the
// pages, so notes, a map or a cheat sheet the AI just made are still there when the student
// comes back to them, and can be saved again. Only a reload loses them, and the note says so.

const refused = new Map<string, LecturePatch>();
/** The newest value of what is being saved, so an older save that fails late changes nothing. */
const newest = new Map<string, LecturePatch>();
const listeners = new Set<() => void>();
const subscribe = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l); }; };

/** Save a change. False when it was refused; without a connection it waits in the outbox, which is no failure. */
export const saveChange = async (id: string, p: LecturePatch): Promise<boolean> => {
  const latest = Object.assign(newest.get(id) ?? {}, p);
  newest.set(id, latest);
  const keys = (Object.keys(p) as (keyof LecturePatch)[]);
  let ok = true;
  try { await lectureRepo.update(id, p); } catch (err) { console.error('Could not save lecture', err); ok = false; }
  // Unless the same thing was changed again in the meantime.
  const mine = keys.filter((k) => latest[k] === p[k]);
  const left: LecturePatch = { ...refused.get(id) };
  for (const k of mine) if (ok) delete left[k]; else Object.assign(left, { [k]: p[k] });
  if (Object.keys(left).length) refused.set(id, left); else refused.delete(id);
  listeners.forEach((l) => l());
  return ok;
};

/** The lecture as the student last saw it, with what couldn't be saved. */
export const withUnsaved = <T extends Lecture | null>(l: T): T => (l && refused.has(l.id) ? { ...l, ...refused.get(l.id) } : l);

/** The lecture is deleted: nothing is left to save. */
export const forgetUnsaved = (id: string) => { refused.delete(id); newest.delete(id); listeners.forEach((l) => l()); };

/** Says that the last change isn't saved, with a button to try again. */
export const NotSaved = ({ onAgain, className }: { onAgain: () => void; className?: string }) => {
  const { locale } = useI18n();
  return (
    <Alert tone="error" className={className}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p>{SAVE_TEXTS[locale].failed}</p>
        <Button size="sm" onClick={onAgain}>{SAVE_TEXTS[locale].again}</Button>
      </div>
    </Alert>
  );
};

/** The same for a lecture. Nothing while all is saved. */
export const UnsavedNote = ({ id, className }: { id: string; className?: string }) => {
  const left = useSyncExternalStore(subscribe, () => refused.get(id));
  return left ? <NotSaved className={className} onAgain={() => void saveChange(id, left)} /> : null;
};
