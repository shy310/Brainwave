import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent, type KeyboardEvent } from 'react';
import { useFailed } from '@/lib/useFailed';
import { NoConnection } from '@/ui/NoConnection';
import { ToolHero, heroAction } from '@/ui/PageHeader';
import { Loading } from '@/ui/WaveLoader';
import { Link } from 'react-router';
import { BookOpen, CalendarClock, ChevronLeft, ChevronRight, ClipboardList, FileUp, GraduationCap, Layers, Plus, Trash2 } from '@/ui/icons';
import { useI18n } from '@/i18n';
import { cn } from '@/lib/cn';
import { useSlide } from '@/ui/useSlide';
import { Alert } from '@/ui/Alert';
import { Button } from '@/ui/Button';
import { Input, Select } from '@/ui/Field';
import { Sheet } from '@/ui/Sheet';
import { localDay } from '@shared/activity';
import { dateLocale } from '@shared/locales';
import { daysUntil, type Exam, type PlanTask } from '@shared/exam';
import type { ClassSlot } from '@shared/schedule';
import { DEADLINE_KINDS, itemsOn, monthGrid, shiftMonth, weekStart, type Deadline, type DeadlineKind } from '@shared/syllabus';
import { examRepo, examLectures } from '@/features/exams/examRepo';
import { planFor, useStudyPool } from '@/features/exams/useExamData';
import { scheduleRepo } from '@/features/schedule/scheduleRepo';
import { deadlineRepo } from './deadlineRepo';
import { SyllabusImport } from './SyllabusImport';

interface PlanItem { date: string; exam: Exam; task: PlanTask }

const DOT = { class: 'bg-brand-500', exam: 'bg-rose-500', deadline: 'bg-accent-400', plan: 'bg-brand-300' } as const;

/**
 * The study calendar: classes, exams, deadlines and each exam's study plan on
 * one month view; tap a day to see what's on and what to study. A syllabus can
 * fill it in.
 */
export default function CalendarPage() {
  const { t, locale } = useI18n();
  const tc = t.calendar;
  const today = localDay();
  const [month, setMonth] = useState(today.slice(0, 7));
  const [day, setDay] = useState(today);
  const days = useRef<HTMLDivElement>(null), list = useRef<HTMLDivElement>(null);
  useSlide(days, month); useSlide(list, day);
  const [classes, setClasses] = useState<ClassSlot[] | null>(null);
  const [exams, setExams] = useState<Exam[] | null>(null);
  const [deadlines, setDeadlines] = useState<Deadline[] | null>(null);
  const [sheet, setSheet] = useState<'' | 'import' | 'deadline'>('');
  const { pool, states, title } = useStudyPool();

  const { failed, fail, attempt, retry } = useFailed({ fresh: true });
  const load = useCallback(() => {
    void scheduleRepo.list().then(setClasses).catch(fail);
    void examRepo.list().then(setExams).catch(fail);
    void deadlineRepo.list().then(setDeadlines).catch(fail);
  }, [fail]);
  useEffect(load, [load, attempt]);

  // Every upcoming exam's day-by-day plan, so study tasks show on their days.
  // (Only exams that have lectures to study get a plan.)
  const plan = useMemo<PlanItem[]>(() => (exams && pool ? exams.filter((e) => daysUntil(e.date, today) > 0).flatMap((exam) => {
    return planFor(exam, examLectures(exam, pool), states, title, today).days.flatMap((d) => d.tasks
      // What's done today doesn't need to be on the list any more.
      .map((task): PlanTask => (task.kind === 'learn' ? { kind: 'learn', lectureIds: task.lectureIds.filter((id) => !task.done?.includes(id)) } : task))
      .filter((task) => task.kind !== 'learn' || task.lectureIds.length)
      .map((task) => ({ date: d.date, exam, task })));
  }) : []), [exams, pool, states, title, today]);

  if (failed && !(classes && exams && deadlines)) return <NoConnection onRetry={retry} />;
  if (!classes || !exams || !deadlines) return <Loading label={t.common.loading} />;

  const all = { classes, exams, deadlines, plan };
  const first = weekStart(locale);
  const grid = monthGrid(month, first);
  const lang = dateLocale(locale);
  const monthName = new Date(`${month}-15T12:00:00`).toLocaleDateString(lang, { month: 'long', year: 'numeric' });
  const weekdayNames = Array.from({ length: 7 }, (_, i) => new Date(Date.UTC(2026, 10, 1 + ((first + i) % 7))).toLocaleDateString(lang, { weekday: 'narrow', timeZone: 'UTC' }));
  const selected = itemsOn(day, all);
  const lectureName = new Map((pool ?? []).map((l) => [l.id, title(l)]));
  const nothing = !selected.classes.length && !selected.exams.length && !selected.deadlines.length && !selected.plan.length;

  /** The server said no (without a connection it waits on this device): show what's true. */
  const refused = (err: unknown) => { console.warn('The server refused this change', err); load(); };
  const toggleDone = (d: Deadline) => {
    setDeadlines((all) => all?.map((x) => (x.id === d.id ? { ...x, done: !x.done } : x)) ?? null);
    deadlineRepo.update(d.id, { done: !d.done }).catch(refused);
  };
  const removeDeadline = (d: Deadline) => {
    setDeadlines((all) => all?.filter((x) => x.id !== d.id) ?? null);
    deadlineRepo.remove(d.id).catch(refused);
  };

  // One Tab stop for the month; the arrows move a day or a week, Page Up and Down a month.
  const tabStop = grid.includes(day) ? day : `${month}-01`;
  const onGridKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const forward = getComputedStyle(e.currentTarget).direction === 'rtl' ? -1 : 1;
    const days = { ArrowRight: forward, ArrowLeft: -forward, ArrowDown: 7, ArrowUp: -7 }[e.key];
    const months = { PageDown: 1, PageUp: -1 }[e.key];
    if ((!days && !months) || e.ctrlKey || e.metaKey || e.altKey) return;
    e.preventDefault();
    const d = new Date(`${tabStop}T12:00:00`);
    if (days) d.setDate(d.getDate() + days);
    else {
      const date = d.getDate();
      d.setDate(1);
      d.setMonth(d.getMonth() + months!);
      d.setDate(Math.min(date, new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate())); // 31 January → 28 February
    }
    const to = localDay(d);
    const el = e.currentTarget;
    setDay(to);
    setMonth(to.slice(0, 7));
    requestAnimationFrame(() => el.querySelector<HTMLElement>(`[data-day="${to}"]`)?.focus());
  };

  const row = 'flex min-h-12 items-center gap-3 py-2';
  const icon = 'flex w-7 shrink-0 text-link';
  const taskLabel = (p: PlanItem) => p.task.kind === 'learn'
    ? tc.learn(p.task.lectureIds.map((id) => lectureName.get(id) ?? '').filter(Boolean).join(', '))
    : p.task.kind === 'again' ? p.task.lectureIds.map((id) => t.exams.onceMore(lectureName.get(id) ?? '')).join(' · ')
      : p.task.kind === 'review' ? tc.review : tc.practice;

  return (
    <div className="mx-auto max-w-5xl space-y-8">
      <ToolHero tool="calendar" back={{ to: '/study', label: t.nav.study }} title={tc.title} subtitle={tc.subtitle} actions={(
        <>
          <button type="button" className={heroAction('calendar')} onClick={() => setSheet('import')}><FileUp className="size-4" aria-hidden="true" />{tc.syllabus.open}</button>
          <button type="button" className={heroAction('calendar', 'secondary')} onClick={() => setSheet('deadline')}><Plus className="size-4" aria-hidden="true" />{tc.addDeadline}</button>
          <Link to="/lectures/schedule" className={heroAction('calendar', 'secondary')}><CalendarClock className="size-4" aria-hidden="true" />{tc.classTimes}</Link>
        </>
      )} />

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] lg:gap-8">
        <section>
          <div className="mb-2 flex items-center gap-1 max-[22.4375rem]:flex-wrap max-[22.4375rem]:justify-between">
            <h2 className="flex-1 text-xl font-extrabold tracking-tight first-letter:uppercase max-[22.4375rem]:basis-full" aria-live="polite">{monthName}</h2>
            <Button variant="ghost" size="icon" aria-label={tc.prev} onClick={() => setMonth(shiftMonth(month, -1))}><ChevronLeft className="size-5 rtl:rotate-180" aria-hidden="true" /></Button>
            <Button variant="ghost" size="sm" onClick={() => { setMonth(today.slice(0, 7)); setDay(today); }}>{tc.today}</Button>
            <Button variant="ghost" size="icon" aria-label={tc.next} onClick={() => setMonth(shiftMonth(month, 1))}><ChevronRight className="size-5 rtl:rotate-180" aria-hidden="true" /></Button>
          </div>
          <div ref={days} role="grid" aria-label={monthName} className="grid grid-cols-7 gap-1 text-center" onKeyDown={onGridKey}>
            <div role="row" className="contents">
              {weekdayNames.map((w, i) => <div key={i} role="columnheader" className="pb-1 text-xs font-semibold text-muted">{w}</div>)}
            </div>
            {Array.from({ length: grid.length / 7 }, (_, week) => <div key={week} role="row" className="contents">{grid.slice(week * 7, week * 7 + 7).map((d) => {
              const items = itemsOn(d, all);
              // Daily flashcard review isn't marked (it would be every day); learning and practice are.
              const dots = [items.classes.length && 'class', items.exams.length && 'exam', items.deadlines.some((x) => !x.done) && 'deadline', items.plan.some((p) => p.task.kind !== 'review') && 'plan'].filter(Boolean) as (keyof typeof DOT)[];
              const label = new Date(`${d}T12:00:00`).toLocaleDateString(lang, { weekday: 'long', day: 'numeric', month: 'long' });
              return (
                <button key={d} type="button" role="gridcell" data-day={d} tabIndex={d === tabStop ? 0 : -1} aria-selected={d === day} aria-current={d === today ? 'date' : undefined}
                  aria-label={dots.length ? `${label}: ${dots.map((x) => tc.kinds[x]).join(', ')}` : label}
                  onClick={() => setDay(d)}
                  className={cn('press flex aspect-square min-h-11 flex-col items-center justify-center gap-1 rounded-xl text-[1.0625rem] sm:aspect-[4/3]',
                    d.slice(0, 7) !== month && 'text-muted',
                    d === day ? 'bg-brand-600 font-semibold text-white' : d === today ? 'font-semibold text-link ring-2 ring-inset ring-brand-500' : 'hover:bg-surface-2')}>
                  <span className="tabular-nums">{Number(d.slice(8))}</span>
                  <span className="flex h-1.5 gap-1" aria-hidden="true">
                    {dots.map((x) => <span key={x} className={cn('size-1.5 rounded-full', d === day ? 'bg-white' : DOT[x])} />)}
                  </span>
                </button>
              );
            })}</div>)}
          </div>
          <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted" aria-hidden="true">
            {(Object.keys(DOT) as (keyof typeof DOT)[]).map((k) => <li key={k} className="flex items-center gap-2"><span className={cn('size-2 rounded-full', DOT[k])} />{tc.kinds[k]}</li>)}
          </ul>
        </section>

        <section aria-labelledby="calendar-day">
          <h2 id="calendar-day" className="flex min-h-10 items-center text-xl font-extrabold tracking-tight">
            {day === today ? tc.today : new Date(`${day}T12:00:00`).toLocaleDateString(lang, { weekday: 'long', day: 'numeric', month: 'long' })}
          </h2>
          <div ref={list}>
            {nothing && <p className="py-4 text-muted">{classes.length + exams.length + deadlines.length ? tc.free : tc.empty}</p>}
            {selected.exams.map((e) => (
              <Link key={e.id} to={`/exams/${e.id}`} className={cn(row, 'press hover:bg-surface-2')}>
                <span className={icon}><GraduationCap className="size-6" aria-hidden="true" /></span>
                <span className="min-w-0 flex-1 font-semibold" dir="auto">{e.title}</span>
              </Link>
            ))}
            {selected.classes.map((c) => (
              <div key={c.id} className={row}>
                <span className={icon}><CalendarClock className="size-6" aria-hidden="true" /></span>
                <span className="min-w-0 flex-1 font-semibold" dir="auto">{c.name}</span>
                <span className="shrink-0 text-sm tabular-nums text-muted">{c.starts}–{c.ends}</span>
              </div>
            ))}
            {selected.deadlines.map((d) => (
              <div key={d.id} className={cn(row, 'group')}>
                <input type="checkbox" checked={d.done} onChange={() => toggleDone(d)} aria-label={tc.done(d.title)} />
                <span className="min-w-0 flex-1">
                  <span className={cn('block font-semibold', d.done && 'text-muted')} dir="auto"><span className="strike" data-on={d.done || undefined}>{d.title}</span></span>
                  <span className="line-clamp-2 [overflow-wrap:anywhere] text-sm text-muted" dir="auto">{tc.kindsOf[d.kind]}{d.course ? ` · ${d.course}` : ''}</span>
                </span>
                <button type="button" onClick={() => removeDeadline(d)} aria-label={tc.remove(d.title)}
                  className="flex size-11 items-center justify-center rounded-xl text-muted hover:bg-rose-500/10 hover:text-rose-600 ">
                  <Trash2 className="size-4" aria-hidden="true" />
                </button>
              </div>
            ))}
            {selected.plan.map((p, i) => (
              <Link key={i} to={`/exams/${p.exam.id}`} className={cn(row, 'press hover:bg-surface-2')}>
                <span className={icon}>
                  {p.task.kind === 'learn' || p.task.kind === 'again' ? <BookOpen className="size-6" aria-hidden="true" /> : p.task.kind === 'review' ? <Layers className="size-6" aria-hidden="true" /> : <ClipboardList className="size-6" aria-hidden="true" />}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-semibold" dir="auto">{taskLabel(p)}</span>
                  <span className="line-clamp-2 [overflow-wrap:anywhere] text-sm text-muted" dir="auto">{tc.for(p.exam.title)}</span>
                </span>
              </Link>
            ))}
          </div>
        </section>
      </div>

      <SyllabusImport open={sheet === 'import'} onClose={() => setSheet('')}
        onAdded={(firstDate) => { setSheet(''); load(); if (firstDate) { setMonth(firstDate.slice(0, 7)); setDay(firstDate); } }} />
      <DeadlineSheet open={sheet === 'deadline'} day={day < today ? today : day} onClose={() => setSheet('')}
        onSave={async (d) => { const [saved] = await deadlineRepo.create([d]); setDeadlines((all) => [...(all ?? []), saved].sort((a, b) => a.date.localeCompare(b.date))); setSheet(''); setMonth(d.date.slice(0, 7)); setDay(d.date); }} />
    </div>
  );
}

/** Add one deadline by hand. */
const DeadlineSheet = ({ open, day, onClose, onSave }: { open: boolean; day: string; onClose: () => void; onSave: (d: Omit<Deadline, 'id' | 'done'>) => Promise<void> }) => {
  const { t } = useI18n();
  const tc = t.calendar;
  const [title, setTitle] = useState('');
  const [date, setDate] = useState(day);
  const [kind, setKind] = useState<DeadlineKind>('assignment');
  const [saving, setSaving] = useState(false);
  const [refused, setRefused] = useState(false);
  useEffect(() => { if (open) { setTitle(''); setDate(day); setKind('assignment'); } }, [open, day]);
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !date) return;
    setSaving(true);
    setRefused(false);
    try { await onSave({ title: title.trim().slice(0, 160), date, kind, course: null }); } catch (err) { console.warn('Could not save the deadline', err); setRefused(true); } finally { setSaving(false); }
  };
  return (
    <Sheet open={open} onClose={onClose} title={tc.addDeadline}>
      <form onSubmit={(e) => void submit(e)} className="space-y-3">
        <label className="block space-y-1"><span className="font-semibold">{tc.what}</span>
          <Input value={title} onChange={(e) => setTitle(e.target.value)} maxLength={160} placeholder={tc.whatPlaceholder} dir="auto" autoFocus /></label>
        <div className="grid grid-cols-2 gap-3">
          <label className="block space-y-1"><span className="font-semibold">{tc.due}</span>
            <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} required /></label>
          <label className="block space-y-1"><span className="font-semibold">{tc.kind}</span>
            <Select value={kind} onChange={(e) => setKind(e.target.value as DeadlineKind)}>
              {DEADLINE_KINDS.map((k) => <option key={k} value={k}>{tc.kindsOf[k]}</option>)}
            </Select></label>
        </div>
        {refused && <Alert tone="error">{t.auth.errors.generic}</Alert>}
        <Button data-main type="submit" size="lg" block loading={saving} disabled={!title.trim()}>{tc.save}</Button>
      </form>
    </Sheet>
  );
};

