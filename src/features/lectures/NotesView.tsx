import { useState } from 'react';
import { Link } from 'react-router';
import { BookOpen } from '@/ui/icons';
import { useI18n, useT } from '@/i18n';
import { findTopic } from '@shared/curriculum';
import { Alert } from '@/ui/Alert';
import { Rich, RichInline } from '@/ui/Rich';
import type { Notes } from '@shared/lectures';
import { cn } from '@/lib/cn';
import { NoteVisual } from './NoteVisual';

const HEAD = 'text-[1.5em] big:text-[min(1.6rem,8.5vw)] font-extrabold leading-[1.18] tracking-tight';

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
      {/* No box: the page is the paper. 18px, at most 680px wide, the summary first in larger letters. */}
      <article className="notes-doc min-w-0 max-w-[42.5rem] space-y-11 text-[1.125em] leading-[1.68] [overflow-wrap:anywhere] print:max-w-none print:space-y-6 print:text-[1em]">
          <section className="break-inside-avoid">
            <h2 data-read="hs" className="sr-only print:not-sr-only print:mb-1 print:font-bold">{t.lectures.summary}</h2>
            <div data-block="summary" data-read="summary" className="text-[1.14em] font-medium leading-[1.52] text-fg big:text-[1em]"><Rich text={notes.summary} /></div>
          </section>
          {notes.sections.map((s, i) => (
            <section key={i} className="break-inside-avoid">
              <h2 data-read={`h${i}`} className={cn(HEAD, 'mb-3.5 flex scroll-mt-24 gap-3.5')} dir="auto">
                <span aria-hidden="true" className="min-w-[.7em] shrink-0 text-link print:text-current">{i + 1}</span>
                <span className="min-w-0">{s.heading}</span>
              </h2>
              <ul className="notes-points space-y-2.5">{s.points.map((p, j) => <li key={j} dir="auto" data-block={`s${i}.${j}`} data-read={`s${i}.${j}`}><RichInline text={p} /></li>)}</ul>
              {s.visual && <NoteVisual visual={s.visual} readAs={`v${i}`} />}
            </section>
          ))}
          {notes.keyTerms.length > 0 && (
            <section className="break-inside-avoid">
              <h2 data-read="hk" className={cn(HEAD, 'mb-4 scroll-mt-24')}>{t.lectures.keyTerms}</h2>
              <dl className="border-t-[1.5px] border-line">
                {notes.keyTerms.map((k, i) => (
                  <div key={i} data-read={`k${i}`} className="min-w-0 scroll-mt-24 break-inside-avoid border-b-[1.5px] border-line py-3 sm:grid sm:grid-cols-[11rem_minmax(0,1fr)] sm:gap-5">
                    <dt className="font-bold" dir="auto"><RichInline text={k.term} /></dt>
                    <dd className="text-[0.95em] leading-[1.55] text-muted" dir="auto" data-block={`k${i}`}><RichInline text={k.definition} /></dd>
                  </div>
                ))}
              </dl>
            </section>
          )}
          {!!notes.practice?.length && (
            <section>
              <h2 data-read="hp" className={cn(HEAD, 'mb-1 scroll-mt-24')}>{t.lectures.practice}</h2>
              <p className="mb-4 text-[0.9em] text-muted print:hidden">{t.lectures.practiceHint}</p>
              <ol className="list-decimal space-y-5 ps-7 marker:font-extrabold marker:text-link">
                {notes.practice.map((p, i) => <PracticeItem key={i} readAs={`p${i}`} question={p.question} answer={p.answer} />)}
              </ol>
            </section>
          )}
          {!!notes.mistakes?.length && (
            <section className="break-inside-avoid">
              <h2 data-read="hm" className={cn(HEAD, 'mb-3 scroll-mt-24')}>{t.lectures.mistakes}</h2>
              <ul className="notes-points notes-points-warn space-y-2.5">{notes.mistakes.map((m, i) => <li key={i} dir="auto" data-read={`m${i}`}><RichInline text={m} /></li>)}</ul>
            </section>
          )}
          {notes.reminders.length > 0 && (
            <Alert className="break-inside-avoid">
              <p data-read="hr" className="mb-1 font-semibold">{t.lectures.reminders}</p>
              <ul className="list-disc space-y-1 ps-5">{notes.reminders.map((r, i) => <li key={i} dir="auto" data-read={`r${i}`}>{r}</li>)}</ul>
            </Alert>
          )}
      </article>
      {topics.length > 0 && (
        <nav aria-label={t.lectures.relatedTopics} className="print:hidden">
          <h2 className="text-xl font-extrabold tracking-tight">{t.lectures.relatedTopics}</h2>
          <p className="text-muted">{t.lectures.relatedTopicsHint}</p>
          <ul className="mt-2 border-t-[1.5px] border-line">
            {topics.map((ref) => (
              <li key={ref.topic.id} className="border-b-[1.5px] border-line">
                <Link to={`/learn/topic/${ref.topic.id}`} className="group flex min-h-13 items-center gap-3 rounded-md py-2 font-semibold hover:text-link">
                  <BookOpen className="size-6 shrink-0 text-link" aria-hidden="true" />{ref.topic.title[locale]}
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
          className="min-h-10 text-[0.9em] font-semibold text-link underline underline-offset-4">
          {open ? t.lectures.hideAnswer : t.lectures.showAnswer}
        </button>
      </div>
      <div className={open ? 'mt-1 border-s-4 border-brand-600 ps-4' : 'hidden print:mt-1 print:block print:text-sm'}>
        <Rich text={answer} />
      </div>
    </li>
  );
};
