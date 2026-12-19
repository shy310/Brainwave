import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router';
import { AlertTriangle, CheckCircle2, Clapperboard, Headphones, Layers, ListChecks, MonitorPlay, NotebookText, X } from '@/ui/icons';
import { useT } from '@/i18n';
import { cn } from '@/lib/cn';
import { dismissJob, useJobs, type Job } from '@/lib/jobs';

const ICON = { youtube: MonitorPlay, notes: NotebookText, quiz: ListChecks, cards: Layers, video: Clapperboard, podcast: Headphones } as const;

/** Work going on in the background: running, ready to open, or failed. */
export const JobList = ({ jobs, onOpen }: { jobs: Job[]; onOpen?: () => void }) => {
  const t = useT();
  const tj = t.jobs;
  return (
    <ul className="space-y-2">
      {jobs.map((j) => {
        const Icon = ICON[j.kind];
        return (
          <li key={j.key} className="flex items-center gap-3 rounded-2xl bg-surface-2/70 p-2.5">
            <span className={cn('flex size-10 shrink-0 items-center justify-center rounded-xl',
              j.state === 'error' ? 'bg-rose-500/12 text-rose-600 dark:text-rose-400' : 'bg-brand-500/12 text-brand-700 dark:text-brand-300')}>
              {j.state === 'running' ? <span aria-hidden="true" className="size-5 animate-spin rounded-full border-2 border-current border-t-transparent" />
                : j.state === 'error' ? <AlertTriangle className="size-5" aria-hidden="true" /> : <Icon className="size-5" weight="duotone" aria-hidden="true" />}
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold" dir="auto">{j.title}</p>
              <p className={cn('truncate text-xs', j.state === 'error' ? 'text-rose-600 dark:text-rose-400' : 'text-muted')} title={j.error}>
                {j.state === 'running' ? tj.doing[j.kind] : j.state === 'done' ? tj.ready : j.error || tj.failed}
              </p>
            </div>
            {j.state === 'done' && (
              <Link to={j.href} onClick={() => { dismissJob(j.key); onOpen?.(); }}
                className="pressable shrink-0 rounded-full bg-brand-600 px-3 py-1.5 text-sm font-bold text-white hover:bg-brand-700">{tj.open}</Link>
            )}
            {j.state === 'error' && (
              <button type="button" onClick={() => dismissJob(j.key)} aria-label={tj.dismiss} title={tj.dismiss}
                className="flex size-8 shrink-0 items-center justify-center rounded-full text-muted hover:bg-surface hover:text-fg">
                <X className="size-4" aria-hidden="true" />
              </button>
            )}
          </li>
        );
      })}
    </ul>
  );
};

/** The side panel's card (wide screens): replaces Wave while something is being made. */
export const JobsCard = ({ jobs }: { jobs: Job[] }) => {
  const t = useT();
  return (
    <section aria-label={t.jobs.title} className="mb-4 rounded-[2rem] bg-surface p-4 shadow-[var(--shadow-soft)] ring-1 ring-line/60">
      <h2 className="mb-2.5 px-1 text-xs font-extrabold uppercase tracking-wider text-muted">{t.jobs.title}</h2>
      <JobList jobs={jobs} />
    </section>
  );
};

/** Smaller screens (and pages without the side panel): a chip that opens the same list. */
export const JobsChip = ({ className }: { className?: string }) => {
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
    <div className={cn('fixed bottom-24 end-4 z-30 flex w-[min(20rem,calc(100vw-2rem))] flex-col items-end gap-2 lg:bottom-6 print:hidden', className)}>
      {open && (
        <div className="w-full rounded-3xl bg-surface p-3 shadow-[var(--shadow-float)] ring-1 ring-line/70 animate-pop-in">
          <JobList jobs={jobs} onOpen={() => setOpen(false)} />
        </div>
      )}
      <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open}
        className="pressable flex items-center gap-2 rounded-full bg-fg px-4 py-2.5 text-sm font-bold text-bg shadow-[var(--shadow-float)]">
        {working ? <span aria-hidden="true" className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
          : <CheckCircle2 className="size-4" weight="fill" aria-hidden="true" />}
        <span aria-live="polite">{working ? t.jobs.count(working) : t.jobs.ready}</span>
      </button>
    </div>
  );
};
