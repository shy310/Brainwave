import { useEffect } from 'react';
import { Check, X } from '@/ui/icons';
import { useT } from '@/i18n';
import { ltr } from '@/ui/ltr';
import { cn } from '@/lib/cn';
import { Button } from '@/ui/Button';
import { splitSentences } from '@shared/speech';
import type { Guess } from '@shared/podcast';

/**
 * The hosts asked the listener something and wait. When the episode has answers to choose from,
 * a tap (or 1–3 on the keyboard) picks one and the host reacts to it; otherwise the listener
 * answers in their head. Whoever only listens just hears the pause.
 */
export const YourTurn = ({ asked, guess, onPick, onGo }: { asked: string; guess?: Guess | null; onPick: (i: number) => void; onGo: () => void }) => {
  const t = useT();
  const tp = t.podcasts;
  useEffect(() => {
    if (!guess) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey || (e.target as HTMLElement | null)?.closest?.('input:not([type="range"]), textarea, select')) return;
      const i = Number(e.key) - 1;
      if (guess.options[i]) onPick(i);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [guess, onPick]);
  // A long line ends with the question itself.
  const question = asked.length > 130 ? splitSentences(asked).at(-1) ?? asked : asked;
  // Prices, years and single words fit side by side, and the player's own buttons stay in sight.
  const small = guess?.options.every((o) => o.length <= 8);
  return (
    <div className="animate-fade-in space-y-3 rounded-2xl bg-accent-400 p-4 text-brand-950 short:space-y-2 short:px-3 short:py-2.5 sm:p-5">
      <div role="status" className="space-y-1">
        <p className="font-semibold short:text-sm">{tp.yourTurn}</p>
        <p className="text-xl font-extrabold tracking-tight leading-snug short:text-lg short:leading-tight sm:text-2xl" dir="auto">{ltr(question)}</p>
        <p className={cn('text-sm', guess && 'short:hidden')}>{guess ? tp.guess.body : tp.yourTurnBody}</p>
      </div>
      {guess ? (
        <div className={cn('grid gap-2 short:gap-1.5', small ? 'grid-cols-3' : 'grid-cols-1 [@media(max-height:30rem)_and_(min-width:40rem)]:grid-cols-3')} role="group" aria-label={tp.yourTurn}>
          {guess.options.map((o, i) => (
            <button key={i} type="button" onClick={() => onPick(i)}
              className={cn('press min-h-12 rounded-2xl bg-white py-2.5 text-base font-semibold text-brand-950 hover:bg-brand-50 short:min-h-11 short:py-1.5 sm:text-lg', small ? 'px-1.5 text-center' : 'px-4 text-start')}>
              <span dir="auto">{ltr(o)}</span>
            </button>
          ))}
        </div>
      ) : <Button variant="secondary" onClick={onGo}>{tp.gotIt}</Button>}
    </div>
  );
};

/** What the listener answered, once the hosts have given theirs. */
export const YourAnswer = ({ guess, picked, className }: { guess: Guess; picked: number; className?: string }) => {
  const t = useT();
  const right = picked === guess.answer;
  const Mark = right ? Check : X;
  return (
    <p className={cn('flex items-center gap-2 text-sm font-semibold', className)}>
      <span className={cn('flex size-5 shrink-0 items-center justify-center rounded-full', right ? 'bg-emerald-600 text-white' : 'bg-rose-600 text-white')}>
        <Mark className="size-3.5" weight="bold" aria-label={right ? t.videos.right : t.videos.notYet} />
      </span>
      <span className="min-w-0">{t.podcasts.guess.yours}: <bdi>{ltr(guess.options[picked])}</bdi></span>
    </p>
  );
};
