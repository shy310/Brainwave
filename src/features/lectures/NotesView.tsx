import { useState } from 'react';
import { Link } from 'react-router';
import { GraduationCap, Sparkles } from '@/ui/icons';
import { useI18n, useT } from '@/i18n';
import { findTopic } from '@shared/curriculum';
import { Alert } from '@/ui/Alert';
import { Rich, RichInline } from '@/ui/Rich';
import type { Notes } from '@shared/lectures';
import { NoteVisual } from './NoteVisual';

/**
 * Lecture notes as one document: a lead summary, sections, key terms, practice
 * and reminders on a single page that reads like a well-kept notebook. Used on
 * screen, in print and on share links.
 */
export const NotesView = ({ notes }: { notes: Notes }) => {
  const { t, locale } = useI18n();
  const topics = (notes.topics ?? []).map(findTopic).filter((x) => !!x);
  return (
    <>
      <article className="notes-doc min-w-0 px-1 py-2 [overflow-wrap:anywhere] sm:rounded-[var(--radius-card)] sm:border sm:border-line sm:bg-surface sm:px-10 sm:py-10 sm:shadow-[var(--shadow-soft)] print:border-0 print:p-0 print:shadow-none">
        <div className="mx-auto max-w-[68ch] space-y-9 stagger">
          {/* The summary leads on a soft sky panel: the one coloured block in the notes. */}
          <section className="break-inside-avoid rounded-2xl bg-brand-50 px-5 py-4 dark:bg-brand-900/30 print:bg-transparent print:p-0">
            <h2 data-read="hs" className="mb-1.5 flex items-center gap-2 text-[0.875em] font-semibold text-brand-700 dark:text-brand-200">
              <Sparkles className="size-4" aria-hidden="true" />{t.lectures.summary}
            </h2>
            {/* Bold terms in the summary get a marker-pen underline, so the key ideas stand out at a glance. */}
            <div data-block="summary" data-read="summary" className="text-[1.0625em] leading-[1.88] text-fg [&_strong]:bg-[linear-gradient(transparent_58%,var(--color-accent-200)_58%)] dark:[&_strong]:bg-[linear-gradient(transparent_58%,rgb(254_191_70/0.3)_58%)] print:[&_strong]:bg-none"><Rich text={notes.summary} /></div>
          </section>
          {notes.sections.map((s, i) => (
            <section key={i} className="break-inside-avoid">
              <h2 data-read={`h${i}`} className="mb-3 flex items-baseline gap-3 font-display text-[1.25em] font-bold leading-[1.4]" dir="auto">
                <span aria-hidden="true" className="flex size-7 shrink-0 translate-y-0.5 items-center justify-center self-start rounded-full bg-brand-600 font-sans text-sm font-bold text-white print:border print:border-current print:bg-transparent print:text-current">{i + 1}</span>
                <span className="min-w-0">{s.heading}</span>
              </h2>
              <ul className="notes-points space-y-2.5 leading-[1.75]">{s.points.map((p, j) => <li key={j} dir="auto" data-block={`s${i}.${j}`} data-read={`s${i}.${j}`}><RichInline text={p} /></li>)}</ul>
              {s.visual && <NoteVisual visual={s.visual} readAs={`v${i}`} />}
            </section>
          ))}
          {notes.keyTerms.length > 0 && (
            <section className="break-inside-avoid border-t border-line pt-7">
              <h2 data-read="hk" className="mb-4 font-display text-[1.25em] font-bold leading-[1.4]">{t.lectures.keyTerms}</h2>
              <dl className="grid grid-cols-1 gap-x-8 gap-y-4 sm:grid-cols-2">
                {notes.keyTerms.map((k, i) => (
                  <div key={i} data-read={`k${i}`} className="min-w-0 break-inside-avoid">
                    <dt className="font-semibold text-brand-700 dark:text-brand-300" dir="auto"><RichInline text={k.term} /></dt>
                    <dd className="mt-0.5 text-[0.9375em] leading-[1.6] text-muted" dir="auto" data-block={`k${i}`}><RichInline text={k.definition} /></dd>
                  </div>
                ))}
              </dl>
            </section>
          )}
          {!!notes.practice?.length && (
            <section className="border-t border-line pt-7">
              <h2 data-read="hp" className="mb-1 font-display text-[1.25em] font-bold leading-[1.4]">{t.lectures.practice}</h2>
              <p className="mb-4 text-sm text-muted print:hidden">{t.lectures.practiceHint}</p>
              <ol className="list-decimal space-y-4 ps-6 marker:font-semibold marker:text-muted">
                {notes.practice.map((p, i) => <PracticeItem key={i} readAs={`p${i}`} question={p.question} answer={p.answer} />)}
              </ol>
            </section>
          )}
          {!!notes.mistakes?.length && (
            <section className="break-inside-avoid border-t border-line pt-7">
              <h2 data-read="hm" className="mb-3 font-display text-[1.25em] font-bold leading-[1.4]">{t.lectures.mistakes}</h2>
              <ul className="notes-points notes-points-warn space-y-2.5 leading-[1.75]">{notes.mistakes.map((m, i) => <li key={i} dir="auto" data-read={`m${i}`}><RichInline text={m} /></li>)}</ul>
            </section>
          )}
          {notes.reminders.length > 0 && (
            <Alert className="break-inside-avoid">
              <p data-read="hr" className="mb-1 font-semibold">{t.lectures.reminders}</p>
              <ul className="list-disc space-y-1 ps-5">{notes.reminders.map((r, i) => <li key={i} dir="auto" data-read={`r${i}`}>{r}</li>)}</ul>
            </Alert>
          )}
        </div>
      </article>
      {topics.length > 0 && (
        <nav aria-label={t.lectures.relatedTopics} className="space-y-2 print:hidden">
          <h2 className="flex items-center gap-2 text-sm font-semibold"><GraduationCap className="size-4" aria-hidden="true" />{t.lectures.relatedTopics}</h2>
          <p className="text-sm text-muted">{t.lectures.relatedTopicsHint}</p>
          <ul className="flex flex-wrap gap-2">
            {topics.map((ref) => (
              <li key={ref.topic.id}>
                <Link to={`/learn/topic/${ref.topic.id}`} className="pressable inline-flex items-center gap-1.5 rounded-full border border-brand-200 bg-brand-50 px-3 py-1 text-sm font-medium text-brand-800 hover:bg-brand-100 dark:border-brand-800 dark:bg-brand-900/30 dark:text-brand-100">
                  {ref.topic.title[locale]}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </>
  );
};

/** One practice question; the answer stays hidden until asked for (always shown in print). */
const PracticeItem = ({ question, answer, readAs }: { question: string; answer: string; readAs: string }) => {
  const t = useT();
  const [open, setOpen] = useState(false);
  return (
    <li className="break-inside-avoid" dir="auto">
      <span data-read={readAs}><RichInline text={question} /></span>
      <div className="mt-1 print:hidden">
        <button type="button" aria-expanded={open} onClick={() => setOpen(!open)}
          className="text-sm font-medium text-brand-700 hover:underline dark:text-brand-300">
          {open ? t.lectures.hideAnswer : t.lectures.showAnswer}
        </button>
      </div>
      <div className={open ? 'mt-1 rounded-lg bg-surface-2 px-3 py-2 text-sm' : 'hidden print:mt-1 print:block print:text-sm'}>
        <Rich text={answer} />
      </div>
    </li>
  );
};
