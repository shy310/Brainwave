import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router';
import { AlertTriangle, CheckCircle2, Clapperboard, Headphones, Layers, ListChecks, MonitorPlay, NotebookText, X } from '@/ui/icons';
import { WaveLoader } from '@/ui/WaveLoader';
import { useT } from '@/i18n';
import { cn } from '@/lib/cn';
import { dismissJob, useJobs, type Job } from '@/lib/jobs';

const ICON = { youtube: MonitorPlay, notes: NotebookText, quiz: ListChecks, cards: Layers, video: Clapperboard, podcast: Headphones } as const;

/** Work going on in the background: running, ready to open, or failed. */
const JobList = ({ jobs, onOpen }: { jobs: Job[]; onOpen: () => void }) => {
  const tj = useT().jobs;
  return (
    <ul className="divide-y-[1.5px] divide-line">
      {jobs.map((j) => {
        const Icon = j.state === 'error' ? AlertTriangle : ICON[j.kind];
        return (
          <li key={j.key} className="flex min-h-16 items-center gap-3 py-2.5">
            <Icon className={cn('size-6 shrink-0', j.state === 'error' ? 'text-rose-600 dark:text-rose-300' : 'text-link')} weight="bold" aria-hidden="true" />
            <div className="min-w-0 flex-1">
              <p className="truncate font-semibold" dir="auto">{j.title}</p>
              <p className={cn('truncate text-sm', j.state === 'error' ? 'text-rose-600 dark:text-rose-300' : 'text-muted')} title={j.error}>
                {j.state === 'running' ? tj.doing[j.kind] : j.state === 'done' ? tj.ready : j.error || tj.failed}
              </p>
            </div>
            {j.state === 'done' && (
              <Link to={j.href} onClick={() => { dismissJob(j.key); onOpen(); }} className="press inline-flex min-h-10 shrink-0 items-center rounded-xl bg-brand-600 px-4 font-semibold text-white hover:bg-brand-700">{tj.open}</Link>
            )}
            {j.state === 'error' && (
              <button type="button" onClick={() => dismissJob(j.key)} aria-label={tj.dismiss} title={tj.dismiss} className="flex size-11 shrink-0 items-center justify-center rounded-xl text-muted hover:bg-surface-2 hover:text-fg"><X className="size-5" aria-hidden="true" /></button>
            )}
          </li>
        );
      })}
    </ul>
  );
};

/** A chip in the corner that opens the list. Wave works on top of it. `above` keeps it clear of the phone's menu bar. */
export const JobsChip = ({ above }: { above?: boolean }) => {
  const t = useT();
  const jobs = useJobs();
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  // Already looking at what a job made: it's seen, so it leaves the list.
  useEffect(() => { jobs.filter((j) => j.state === 'done' && j.href === pathname).forEach((j) => dismissJob(j.key)); }, [jobs, pathname]);
  const working = jobs.filter((j) => j.state === 'running').length;
  // Something just finished: show it.
  const done = jobs.filter((j) => j.state !== 'running').length;
  useEffect(() => { setOpen(done > 0); }, [done]);
  if (!jobs.length) return null;
  return (
    <div className={cn('fixed end-4 z-30 flex w-[min(21rem,calc(100vw-2rem))] flex-col items-end gap-2 lg:bottom-6 print:hidden', above ? 'bottom-[calc(5rem+env(safe-area-inset-bottom))]' : 'bottom-24')}>
      {open && (
        <div data-wave="work" className="w-full rounded-[var(--radius-card)] border-[1.5px] border-line bg-surface px-4 py-1 shadow-[var(--shadow-float)] animate-pop-in">
          <JobList jobs={jobs} onOpen={() => setOpen(false)} />
        </div>
      )}
      <button type="button" data-wave={open ? undefined : 'work'} onClick={() => setOpen((o) => !o)} aria-expanded={open}
        className="press flex min-h-12 min-w-44 items-center gap-2.5 rounded-xl bg-fg px-4 font-semibold text-bg shadow-[var(--shadow-float)]">
        {working ? <WaveLoader className="w-7 text-current" /> : <CheckCircle2 className="size-5" weight="fill" aria-hidden="true" />}
        <span aria-live="polite">{working ? t.jobs.count(working) : t.jobs.ready}</span>
      </button>
    </div>
  );
};
