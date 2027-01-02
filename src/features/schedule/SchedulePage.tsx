import { useEffect, useState, type FormEvent } from 'react';
import { useFailed } from '@/lib/useFailed';
import { GlideList } from '@/ui/GlideList';
import { NoConnection } from '@/ui/NoConnection';
import { ToolHero } from '@/ui/PageHeader';
import { Loading } from '@/ui/WaveLoader';
import { Bell, CalendarPlus, Pencil, Trash2 } from '@/ui/icons';
import { useI18n } from '@/i18n';
import { Alert } from '@/ui/Alert';
import { Button } from '@/ui/Button';
import { Field, Input, Select } from '@/ui/Field';
import { folderRepo, type Folder } from '@/features/lectures/folders';
import { REMIND_OPTIONS, type ClassSlot } from '@shared/schedule';
import { scheduleRepo } from './scheduleRepo';
import { PushNote } from './PushNote';
import { enableReminders, notificationsSupported, remindersAllowed, syncNativeReminders } from './reminders';
import { dateLocale } from '@shared/locales';
import { EmptyState } from '@/ui/EmptyState';
import { askConfirm } from '@/ui/Confirm';

type Draft = Omit<ClassSlot, 'id'> & { id?: string };
const blank = (): Draft => ({ name: '', weekday: new Date().getDay(), starts: '10:00', ends: '11:30', folderId: null, remindMinutes: 10 });

export const weekdayName = (day: number, locale: string, style: 'long' | 'short' = 'long') =>
  new Date(2026, 10, 15 + day).toLocaleDateString(dateLocale(locale), { weekday: style }); // 15 Nov 2026 is a Sunday

/** The weekly class timetable, with reminders to record. */
export default function SchedulePage() {
  const { t, locale } = useI18n();
  const ts = t.schedule;
  const [slots, setSlots] = useState<ClassSlot[] | null>(null);
  const [folders, setFolders] = useState<Folder[]>([]);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [error, setError] = useState('');
  const [allowed, setAllowed] = useState<boolean | null>(null);
  const [blocked, setBlocked] = useState(false);

  const { failed, fail, attempt, retry } = useFailed();
  useEffect(() => {
    Promise.all([scheduleRepo.list(), folderRepo.list()]).then(([s, f]) => { setSlots(s); setFolders(f); }).catch(fail);
    remindersAllowed().then(setAllowed).catch(() => setAllowed(false));
  }, [attempt, fail]);

  const text = (s: ClassSlot) => ({ title: ts.reminderTitle(s.name), body: ts.reminderBody(s.remindMinutes) });
  const resync = (all: ClassSlot[]) => { void syncNativeReminders(all, text).catch((err) => console.warn('Could not schedule reminders', err)); };

  const save = async (e: FormEvent) => {
    e.preventDefault();
    if (!draft || !draft.name.trim()) return;
    if (draft.ends <= draft.starts) { setError(ts.endBeforeStart); return; }
    try {
      const saved = await scheduleRepo.save({ ...draft, name: draft.name.trim().slice(0, 80) });
      const all = [...(slots ?? []).filter((s) => s.id !== saved.id), saved].sort((a, b) => a.weekday - b.weekday || a.starts.localeCompare(b.starts));
      setSlots(all);
      setDraft(null);
      setError('');
      resync(all);
    } catch { setError(t.auth.errors.generic); }
  };

  const remove = async (s: ClassSlot) => {
    if (!(await askConfirm({ message: ts.confirmRemove(s.name), action: 'delete' }))) return;
    setError('');
    try { await scheduleRepo.remove(s.id); } catch { setError(t.auth.errors.generic); return; }
    const all = (slots ?? []).filter((x) => x.id !== s.id);
    setSlots(all);
    resync(all);
  };

  const turnOn = async () => {
    const ok = await enableReminders().catch(() => false);
    setAllowed(ok);
    setBlocked(!ok);
    if (ok) resync(slots ?? []);
  };

  if (failed && !slots) return <NoConnection onRetry={retry} />;
  if (!slots) return <Loading label={t.common.loading} />;

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <ToolHero tool="schedule" back={{ to: '/study', label: t.nav.study }} title={ts.title} subtitle={ts.subtitle} />

      {notificationsSupported() && (
        <section className="space-y-2">
          <div className="flex flex-wrap items-center gap-3">
            <Bell className="size-6 text-link" aria-hidden="true" />
            <p className="min-w-0 flex-1 basis-48 font-semibold">{allowed ? ts.enabled : ts.enableWhy}</p>
            {!allowed && <Button size="sm" onClick={() => void turnOn()}>{ts.enable}</Button>}
          </div>
          {/* The note gets the full width, not a squeezed column beside the button. */}
          <PushNote className="text-sm text-muted" />
          {blocked && <p className="text-sm text-rose-600 dark:text-rose-300" role="alert">{ts.blocked}</p>}
        </section>
      )}

      {error && !draft && <Alert tone="error">{error}</Alert>}
      {slots.length === 0 && !draft && <EmptyState body={ts.empty} />}

      {slots.length > 0 && (
        <GlideList className="cards">
          {slots.map((s) => (
            <li key={s.id}>
              <div className="flex min-h-16 items-center gap-2 py-3 sm:gap-4">
                {/* On a phone the day and the time stand above the name: beside it there is no room for its words. */}
                <div className="min-w-0 flex-1 sm:flex sm:items-center sm:gap-4">
                <div className="shrink-0 max-sm:flex max-sm:gap-2 sm:w-28">
                  <p className="font-semibold">{weekdayName(s.weekday, locale, 'short')}</p>
                  <p className="tabular-nums text-muted" dir="ltr">{s.starts}–{s.ends}</p>
                </div>
                <div className="min-w-0 flex-1">
                  <p className="line-clamp-2 [overflow-wrap:anywhere] text-lg font-bold" dir="auto">{s.name}</p>
                  <p className="line-clamp-2 [overflow-wrap:anywhere] text-sm text-muted">
                    {ts.remindOption(s.remindMinutes)}{s.folderId && folders.find((f) => f.id === s.folderId) ? ` · ${folders.find((f) => f.id === s.folderId)!.name}` : ''}
                  </p>
                </div>
                </div>
                <Button variant="ghost" size="icon" aria-label={`${ts.edit}: ${s.name}`} onClick={() => { setDraft({ ...s }); setError(''); }}>
                  <Pencil className="size-4" aria-hidden="true" />
                </Button>
                <Button variant="ghost" size="icon" aria-label={`${ts.remove}: ${s.name}`} onClick={() => void remove(s)}>
                  <Trash2 className="size-4" aria-hidden="true" />
                </Button>
              </div>
            </li>
          ))}
        </GlideList>
      )}

      {draft ? (
        <section className="pt-4">
          <form onSubmit={save} className="space-y-4">
            <Field label={ts.name}>
              {(id) => <Input id={id} value={draft.name} maxLength={80} placeholder={ts.namePlaceholder} dir="auto" autoFocus onChange={(e) => setDraft({ ...draft, name: e.target.value })} />}
            </Field>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <Field label={ts.day}>
                {(id) => (
                  <Select id={id} value={draft.weekday} onChange={(e) => setDraft({ ...draft, weekday: Number(e.target.value) })}>
                    {[0, 1, 2, 3, 4, 5, 6].map((d) => <option key={d} value={d}>{weekdayName(d, locale)}</option>)}
                  </Select>
                )}
              </Field>
              <Field label={ts.starts}>{(id) => <Input id={id} type="time" value={draft.starts} required onChange={(e) => setDraft({ ...draft, starts: e.target.value })} />}</Field>
              <Field label={ts.ends}>{(id) => <Input id={id} type="time" value={draft.ends} required onChange={(e) => setDraft({ ...draft, ends: e.target.value })} />}</Field>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label={ts.remind}>
                {(id) => (
                  <Select id={id} value={draft.remindMinutes} onChange={(e) => setDraft({ ...draft, remindMinutes: Number(e.target.value) })}>
                    {REMIND_OPTIONS.map((m) => <option key={m} value={m}>{ts.remindOption(m)}</option>)}
                  </Select>
                )}
              </Field>
              {folders.length > 0 && (
                <Field label={ts.folder}>
                  {(id) => (
                    <Select id={id} value={draft.folderId ?? ''} onChange={(e) => setDraft({ ...draft, folderId: e.target.value || null })}>
                      <option value="">{ts.noFolder}</option>
                      {folders.map((f) => <option key={f.id} value={f.id}>{f.name}</option>)}
                    </Select>
                  )}
                </Field>
              )}
            </div>
            {error && <Alert tone="error">{error}</Alert>}
            <div data-main className="even">
              <Button type="submit">{ts.save}</Button>
              <Button variant="secondary" onClick={() => { setDraft(null); setError(''); }}>{t.common.cancel}</Button>
            </div>
          </form>
        </section>
      ) : (
        <Button className="max-sm:w-full" icon={<CalendarPlus className="size-4" />} onClick={() => { setDraft(blank()); setError(''); }}>{ts.add}</Button>
      )}
    </div>
  );
}
