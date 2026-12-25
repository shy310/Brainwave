import { useEffect, useState } from 'react';
import { Check, RotateCcw, Shuffle, Undo2, Users } from '@/ui/icons';
import { useI18n, useT } from '@/i18n';
import { QuizMe } from './QuizMe';
import { QUIZ_ME_TEXTS } from './quizMeTexts';
import { cn } from '@/lib/cn';
import { reducedMotion } from '@/ui/motion';
import { play } from '@/lib/sound';
import { Button } from '@/ui/Button';
import { FlipCard } from '@/ui/FlipCard';
import { LiveWave } from '@/ui/LiveWave';
import { Rich } from '@/ui/Rich';
import { SoundToggle } from '@/ui/SoundToggle';
import { useCardKeys } from '@/ui/useCardKeys';
import type { Flashcards } from '@shared/lectures';
import { MASTERY_LEVELS, type MasteryLevel } from '@shared/srs';

const shuffled = (n: number) => {
  const a = [...Array(n).keys()];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
};

interface DeckProps {
  deck: Flashcards;
  /** Where each card came from (e.g. its lecture), shown under the card. */
  labels?: string[];
  /** A round ended: how many cards were known the first time, out of how many. */
  onFinish?: (knewFirstTry: number, total: number) => void;
  /** Each answer, for spaced repetition (card index in `deck`). */
  onAnswer?: (card: number, knew: boolean) => void;
  /** The last answer was a slip and is taken back. */
  onUndo?: (card: number) => void;
}

/** Flip-card revision: cards you miss come back at the end, and the end shows how it went. */
export const FlashcardDeck = ({ deck, labels, onFinish, onAnswer, onUndo }: DeckProps) => {
  const { t, locale } = useI18n();
  const all = () => deck.cards.map((_, i) => i);
  const [round, setRound] = useState<number[]>(all);
  const [queue, setQueue] = useState(all);
  const [flipped, setFlipped] = useState(false);
  const [seen, setSeen] = useState(0);
  const [missed, setMissed] = useState<Set<number>>(() => new Set());
  const [before, setBefore] = useState<{ queue: number[]; seen: number; missed: Set<number> } | null>(null);

  /** Somebody else holds the screen and asks (`turns` tells one question from the next). */
  const [asked, setAsked] = useState(false);
  const [turns, setTurns] = useState(0);

  const start = (cards: number[]) => { setRound(cards); setQueue(cards); setSeen(0); setFlipped(false); setMissed(new Set()); setBefore(null); };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => start(all()), [deck]);

  const current = queue[0];
  const answer = (knew: boolean) => {
    setBefore({ queue, seen, missed });
    onAnswer?.(queue[0], knew);
    if (!knew) setMissed((m) => new Set(m).add(queue[0]));
    const next = knew ? queue.slice(1) : [...queue.slice(1), queue[0]];
    setQueue(next);
    setFlipped(false);
    setTurns((n) => n + 1);
    if (knew) setSeen((s) => s + 1);
    play(!next.length ? 'done' : knew ? 'right' : 'wrong');
    // A round can only end on a card you knew, so `missed` is final here.
    if (!next.length) onFinish?.(round.length - missed.size, round.length);
  };

  const undo = before ? () => {
    onUndo?.(before.queue[0]);
    setQueue(before.queue); setSeen(before.seen); setMissed(before.missed);
    setFlipped(true); // back to the answer, to choose again
    setBefore(null);
  } : undefined;
  const flip = () => setFlipped((f) => !f);
  useCardKeys({ flipped: flipped && current !== undefined, flip, answers: [() => answer(false), () => answer(true)], undo });
  const undoButton = undo && (
    <Button variant="ghost" size="sm" icon={<Undo2 className="size-4 rtl:-scale-x-100" />} onClick={undo}>{t.lectures.undoAnswer}</Button>
  );

  const quizMe = asked && <QuizMe card={deck.cards[current]} turn={String(turns)} left={t.lectures.cardOf(Math.min(seen + 1, round.length), round.length)} onAnswer={answer} onClose={() => setAsked(false)} />;

  const end = () => {
    const toReview = round.filter((i) => missed.has(i));
    return (
      <div className="space-y-4 py-6 text-center" aria-live="polite">
        <LiveWave expression={toReview.length ? 'determined' : 'laughing'} size={96} className="mascot-live mx-auto" />
        <p className="font-display text-2xl font-extrabold">{t.lectures.cardsDone}</p>
        <p className="text-muted">{t.lectures.cardsResult(round.length - toReview.length, round.length)}</p>
        {toReview.length > 0 && (
          <div className="mx-auto max-w-md text-start">
            <p className="mb-1 text-sm font-medium">{t.lectures.cardsToReview}</p>
            <ul className="list-disc space-y-1 ps-5 text-sm">{toReview.map((i) => <li key={i}><Rich text={deck.cards[i].front} /></li>)}</ul>
          </div>
        )}
        <div className="flex flex-wrap justify-center gap-2">
          {toReview.length > 0 && <Button onClick={() => start(toReview)}>{t.lectures.reviewMissed}</Button>}
          <Button variant={toReview.length ? 'secondary' : 'primary'} icon={<RotateCcw className="size-4" />} onClick={() => start(all())}>{t.lectures.restart}</Button>
        </div>
        {undoButton}
      </div>
    );
  };
  const card = deck.cards[current];
  // The same place in the page for the talk while the deck behind it ends.
  if (!card) return <>{end()}{quizMe}</>;

  return <>
    <div className="space-y-4">
      <div className="flex items-center justify-between text-sm text-muted">
        <span className="shrink-0 whitespace-nowrap rounded-full bg-brand-600 px-3 py-1 font-bold tabular-nums text-white">{t.lectures.cardOf(seen + 1, round.length)}</span>
        <div className="flex items-center justify-end gap-1">
          {undoButton}
          <Button variant="ghost" size="sm" aria-label={t.lectures.shuffle} icon={<Shuffle className="size-4" />} onClick={() => start(shuffled(deck.cards.length))}>
            <span className="hidden sm:inline">{t.lectures.shuffle}</span>
          </Button>
          <SoundToggle />
        </div>
      </div>
      <FlipCard flipped={flipped} onFlip={flip} cardId={current} swipe={{ again: t.lectures.again, knew: t.lectures.knewIt, onSwipe: answer }} hint={!flipped && t.lectures.flip}
        meta={labels?.[current] && t.lectures.study.from(labels[current])}>
        <Rich text={flipped ? card.back : card.front} className={cn('max-w-full [overflow-wrap:anywhere]', flipped ? 'text-lg' : 'font-display text-2xl font-bold')} />
      </FlipCard>
      {flipped && (
        // Two big answer keys: see it again, or you knew it.
        <div ref={showKeys} className="grid scroll-mb-28 grid-cols-2 gap-3 animate-fade-up">
          <Button size="xl" className="max-sm:px-3 max-sm:text-base" variant="secondary" icon={<RotateCcw className="size-5" weight="bold" />} onClick={() => answer(false)}>{t.lectures.again}</Button>
          <Button size="xl" className="max-sm:px-3 max-sm:text-base" icon={<Check className="size-5" weight="bold" />} onClick={() => answer(true)}>{t.lectures.knewIt}</Button>
        </div>
      )}
      {flipped && <SwipeHint keys={2} />}
      {!flipped && <div className="text-center"><Button variant="ghost" icon={<Users className="size-5" />} onClick={() => setAsked(true)}>{QUIZ_ME_TEXTS[locale].title}</Button></div>}
    </div>
    {quizMe}
  </>;
};

/** The answer keys come into view when the card turns, above the bars at the bottom. */
export const showKeys = (el: HTMLElement | null) => { el?.scrollIntoView?.({ block: 'nearest', behavior: reducedMotion() ? 'auto' : 'smooth' }); };

/** How else to answer: swiping on a touch screen, keys with a keyboard. */
export const SwipeHint = ({ keys }: { keys: number }) => {
  const t = useT();
  return (
    <p className="text-center text-sm text-muted">
      <span className="hidden pointer-coarse:inline">{t.lectures.swipeHint}</span>
      <span className="pointer-coarse:hidden">{t.lectures.keysHint(keys)}</span>
    </p>
  );
};

const MASTERY_STYLE: Record<MasteryLevel, { dot: string; bar: string }> = {
  new: { dot: 'bg-slate-400', bar: 'bg-slate-300 dark:bg-slate-600' },
  learning: { dot: 'bg-rose-500', bar: 'bg-rose-400' },
  almost: { dot: 'bg-amber-500', bar: 'bg-amber-400' },
  mastered: { dot: 'bg-emerald-500', bar: 'bg-emerald-500' },
};

/** How far a deck is: new, still learning, almost done and mastered cards, as a bar and counts. */
export const MasteryBar = ({ counts }: { counts: Record<MasteryLevel, number> }) => {
  const t = useT();
  const tm = t.lectures.mastery;
  const total = MASTERY_LEVELS.reduce((n, k) => n + counts[k], 0) || 1;
  return (
    <section aria-label={tm.title} className="space-y-2.5">
      <div className="flex h-2 overflow-hidden rounded-full bg-surface-2" aria-hidden="true">
        {MASTERY_LEVELS.map((k) => counts[k] > 0 && <div key={k} className={MASTERY_STYLE[k].bar} style={{ width: `${(counts[k] / total) * 100}%` }} />)}
      </div>
      <ul className="grid grid-cols-2 gap-x-4 gap-y-1.5 text-sm sm:grid-cols-4">
        {MASTERY_LEVELS.map((k) => (
          <li key={k} className="flex items-center gap-2">
            <span className={cn('size-2.5 shrink-0 rounded-full', MASTERY_STYLE[k].dot)} aria-hidden="true" />
            <span className="text-muted">{tm[k]}</span>
            <span className="ms-auto font-semibold tabular-nums sm:ms-0">{counts[k]}</span>
          </li>
        ))}
      </ul>
    </section>
  );
};
