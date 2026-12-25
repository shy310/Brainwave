import { Check, X } from '@/ui/icons';
import { useT } from '@/i18n';
import { cn } from '@/lib/cn';
import { RichInline } from '@/ui/Rich';
import type { ReactNode } from 'react';
import type { LessonQuestion } from '@shared/videoLesson';

/** The lesson waits here for the student. No clock; a wrong answer gets its own explanation and another try. */
export const QuestionView = ({ question: q, picture, picked, onPick, onGo }: {
  question: LessonQuestion; /** What the question is about: the drawing from just before it. */ picture?: ReactNode; picked: number | null; onPick: (i: number) => void; onGo: () => void;
}) => {
  const t = useT();
  const right = picked === q.correctIndex;
  return (
    <div className={cn('my-auto', Boolean(picture) && 'grid grid-cols-1 gap-3 @2xl:grid-cols-[1.35fr_1fr] @2xl:items-center @2xl:gap-6')} onClick={(e) => e.stopPropagation()}>
      {picture}
      <div className="flex min-w-0 flex-col gap-3 @2xl:gap-4">
      <p className={cn('font-display text-xl font-bold leading-snug', picture ? '@2xl:text-2xl' : '@2xl:text-3xl')} dir="auto"><RichInline text={q.prompt} /></p>
      <div className={cn('grid gap-2', !picture && '@2xl:grid-cols-2')} role="group" aria-label={t.videos.yourTurn}>
        {q.options.map((o, i) => {
          const mine = picked === i;
          return (
            <button key={i} type="button" onClick={() => onPick(i)} aria-pressed={mine} disabled={right && !mine}
              className={cn('pressable flex min-h-11 items-center gap-2.5 rounded-2xl px-4 py-2.5 text-left text-base font-semibold rtl:text-right @2xl:text-lg',
                mine ? (right ? 'bg-accent-400 text-brand-950' : 'bg-white text-brand-950') : 'bg-white/12 hover:bg-white/20 disabled:opacity-60')}>
              <span className="min-w-0 flex-1" dir="auto"><RichInline text={o} /></span>
              {mine && (right ? <Check className="size-5 shrink-0" aria-label={t.videos.right} /> : <X className="size-5 shrink-0" aria-label={t.videos.notYet} />)}
            </button>
          );
        })}
      </div>
      <div className="flex min-h-11 flex-wrap items-center justify-between gap-3">
        <p className="min-w-0 flex-1 basis-60 leading-snug" aria-live="polite" dir="auto">
          {picked !== null && <><strong className="text-accent-300">{right ? t.videos.right : t.videos.notYet}.</strong> <RichInline text={q.replies[picked] ?? ''} /></>}
        </p>
        <button type="button" onClick={onGo} className={cn('pressable h-11 shrink-0 rounded-full px-5 font-bold', picked === null ? 'text-white/80 underline-offset-4 hover:underline' : 'bg-white text-brand-950 hover:bg-brand-100')}>
          {picked === null ? t.videos.skipQuestion : t.videos.goOn}
        </button>
      </div>
      </div>
    </div>
  );
};
