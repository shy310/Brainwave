import { useId, useState, type FormEvent } from 'react';
import { CircleCheck, Flag } from '@/ui/icons';
import { useI18n } from '@/i18n';
import { cn } from '@/lib/cn';
import { ApiError, postApi } from '@/lib/api';
import { Button } from './Button';
import { Textarea } from './Field';
import { Sheet } from './Sheet';
import type { Report, ReportKind, ReportReason } from '@shared/report';

// The limits and reasons of shared/report.ts, without its validation library in the first download.
const REASONS: ReportReason[] = ['wrong', 'harmful', 'unclear', 'other'];

interface Props { kind: ReportKind; /** What the student is reporting, as they saw it. */ text: () => string }

/** The form, for places that open it themselves (a list row). */
export const ReportSheet = ({ kind, text, open, onClose }: Props & { open: boolean; onClose: () => void }) => {
  const { t, locale } = useI18n();
  const tr = t.report;
  const group = useId();
  const noteId = useId();
  const formId = useId();
  const [reason, setReason] = useState<ReportReason>('wrong');
  const [note, setNote] = useState('');
  const [state, setState] = useState<'form' | 'sending' | 'sent'>('form');
  const [error, setError] = useState('');

  const close = () => { onClose(); if (state === 'sent') { setState('form'); setNote(''); setReason('wrong'); } setError(''); };
  const send = async (e: FormEvent) => {
    e.preventDefault();
    e.stopPropagation(); // the sheet can sit inside another form
    setState('sending'); setError('');
    try {
      await postApi('/api/report', { kind, reason, note: note.trim(), text: text().trim().slice(0, 4000) || '-', locale } satisfies Report);
      setState('sent');
    } catch (err) {
      setError(err instanceof ApiError && err.status === 429 ? tr.tooMany : tr.failed);
      setState('form');
    }
  };

  return (
    <Sheet open={open} onClose={close} title={tr.title}
      footer={state !== 'sent' && (
        <div className="space-y-3">
          {error && <p role="alert" className="text-sm text-rose-700 dark:text-rose-300">{error}</p>}
          <Button type="submit" form={formId} block size="lg" loading={state === 'sending'}>{tr.send}</Button>
        </div>
      )}>
      {state === 'sent' ? (
        <div className="flex flex-col items-center gap-3 py-4 text-center" role="status">
          <CircleCheck className="size-12 text-emerald-600 dark:text-emerald-400" weight="bold" aria-hidden="true" />
          <p className="text-xl font-extrabold tracking-tight">{tr.thanks}</p>
          <p className="text-sm text-muted">{tr.thanksBody}</p>
          <Button onClick={close}>{t.common.close}</Button>
        </div>
      ) : (
        <form id={formId} onSubmit={(e) => void send(e)} className="space-y-4">
          <fieldset className="space-y-2">
            <legend className="mb-2 text-sm font-medium">{tr.what}</legend>
            {REASONS.map((r) => (
              <label key={r} className={cn('flex min-h-12 cursor-pointer items-center gap-3 rounded-2xl border px-4 py-2.5 has-focus-visible:ring-4 has-focus-visible:ring-brand-500/30', reason === r ? 'border-brand-600 bg-surface-2 font-medium' : 'border-line hover:bg-surface-2')}>
                <input type="radio" name={group} value={r} checked={reason === r} onChange={() => setReason(r)} className="size-5 shrink-0 appearance-none rounded-full border-2 border-muted bg-surface outline-none checked:border-[6px] checked:border-brand-600 dark:checked:border-brand-300" />
                {tr.reasons[r]}
              </label>
            ))}
          </fieldset>
          <div className="space-y-1.5">
            <label htmlFor={noteId} className="block text-sm font-medium">{tr.note}</label>
            <p id={`${noteId}-hint`} className="text-sm text-muted">{tr.privacy}</p>
            <Textarea id={noteId} aria-describedby={`${noteId}-hint`} rows={3} dir="auto" maxLength={1000} value={note} onChange={(e) => setNote(e.target.value)} />
          </div>
        </form>
      )}
    </Sheet>
  );
};

/** "Report a mistake" next to something the AI made. */
export const ReportButton = ({ iconOnly, className, ...rest }: Props & { iconOnly?: boolean; className?: string }) => {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  // The sheet joins the page on first use: a long chat has one button per answer.
  const [used, setUsed] = useState(false);
  return (
    <>
      <button type="button" aria-label={iconOnly ? t.report.open : undefined} title={iconOnly ? t.report.open : undefined}
        onClick={() => { setUsed(true); setOpen(true); }}
        className={cn('inline-flex items-center gap-1.5 rounded-full text-sm text-muted hover:bg-surface-2 hover:text-fg', iconOnly ? 'size-10 justify-center' : 'min-h-9 px-2.5', className)}>
        <Flag className="size-4 shrink-0" aria-hidden="true" />{!iconOnly && t.report.open}
      </button>
      {used && <ReportSheet {...rest} open={open} onClose={() => setOpen(false)} />}
    </>
  );
};
