import { useEffect } from 'react';
import { Check, X } from '@/ui/icons';
import { useT } from '@/i18n';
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
  return (
    <div className="animate-fade-in space-y-3 rounded-2xl bg-accent-400 p-4 text-brand-950 sm:p-5">
      <div role="status" className="space-y-1">
        <p className="font-semibold">{tp.yourTurn}</p>
        <p className="font-display text-xl font-bold leading-snug sm:text-2xl" dir="auto">{question}</p>
        <p className="text-sm">{guess ? tp.guess.body : tp.yourTurnBody}</p>
      </div>
      {guess ? (
        <div className="grid grid-cols-1 gap-2 [@media(max-height:30rem)_and_(min-width:40rem)]:grid-cols-3" role="group" aria-label={tp.yourTurn}>
          {guess.options.map((o, i) => (
            <button key={i} type="button" onClick={() => onPick(i)}
              className="pressable min-h-12 rounded-2xl bg-white px-4 py-2.5 text-start text-base font-semibold text-brand-950 hover:bg-brand-50 sm:text-lg">
              <span dir="auto">{o}</span>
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
      <span className={cn('flex size-5 shrink-0 items-center justify-center rounded-full', right ? 'bg-emerald-600 text-white' : 'bg-coral-600 text-white')}>
        <Mark className="size-3.5" weight="bold" aria-label={right ? t.videos.right : t.videos.notYet} />
      </span>
      <span className="min-w-0">{t.podcasts.guess.yours}: <bdi>{guess.options[picked]}</bdi></span>
    </p>
  );
};
