import { WaveHere } from '@/wave/Here';
import { useEffect, useState } from 'react';
import { Check, RotateCcw, Shuffle, Undo2, Users } from '@/ui/icons';
import { useI18n, useT } from '@/i18n';
import { QuizMe } from './QuizMe';
import { QUIZ_ME_TEXTS } from './quizMeTexts';
import { cn } from '@/lib/cn';
import { BackLeaves } from '@/app/BackLeaves';
import { useStudying } from '@/app/chrome';
import { CardRound } from './CardRound';
import { reducedMotion } from '@/ui/motion';
import { play } from '@/lib/sound';
import { Button } from '@/ui/Button';
import { FlipCard } from '@/ui/FlipCard';
import { Rich } from '@/ui/Rich';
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

  /** The first turn of a card starts the round, and it takes the screen until it is over or left. */
  const [begun, setBegun] = useState(false);
  const full = begun && queue.length > 0;
  useStudying(full);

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
  const flip = () => { setBegun(true); setFlipped((f) => !f); };
  useCardKeys({ flipped: flipped && current !== undefined, flip, answers: [() => answer(false), () => answer(true)], undo });
  const undoButton = undo && (
    <Button variant="ghost" size="sm" icon={<Undo2 className="size-4 rtl:-scale-x-100" />} onClick={undo}>{t.lectures.undoAnswer}</Button>
  );

  const quizMe = asked && <div data-stay><QuizMe card={deck.cards[current]} turn={String(turns)} left={t.lectures.cardOf(Math.min(seen + 1, round.length), round.length)} onAnswer={answer} onClose={() => setAsked(false)} /></div>;

  const end = () => {
    const toReview = round.filter((i) => missed.has(i));
    return (
      <div className="rounded-[1.25rem] border-2 border-line p-5 sm:p-7" aria-live="polite">
        <WaveHere />
        <p className="text-[1.6rem] font-extrabold leading-tight tracking-tight">{t.lectures.cardsDone}</p>
        <p className="mt-1 text-[1.0625rem] text-muted">{t.lectures.cardsResult(round.length - toReview.length, round.length)}</p>
        {toReview.length > 0 && (
          <div className="mt-5">
            <p className="font-semibold">{t.lectures.cardsToReview}</p>
            <ul className="mt-2 border-t-[1.5px] border-line">{toReview.map((i) => <li key={i} className="border-b-[1.5px] border-line py-2.5"><Rich text={deck.cards[i].front} /></li>)}</ul>
          </div>
        )}
        <div className="mt-5 flex flex-wrap gap-2 max-sm:*:flex-1">
          {toReview.length > 0 && <Button onClick={() => { start(toReview); setBegun(true); }}>{t.lectures.reviewMissed}</Button>}
          <Button variant={toReview.length ? 'secondary' : 'primary'} icon={<RotateCcw className="size-4" />} onClick={() => { start(all()); setBegun(true); }}>{t.lectures.restart}</Button>
        </div>
        {undoButton}
      </div>
    );
  };
  const card = deck.cards[current];
  // The same place in the page for the talk while the deck behind it ends.
  if (!card) return <>{end()}{quizMe}</>;

  const leave = () => { setBegun(false); setFlipped(false); };
  return <>
    {full && <BackLeaves onLeave={leave} />}
    <CardRound full={full} onLeave={leave} done={seen / round.length}
      count={<span className="shrink-0 whitespace-nowrap font-semibold tabular-nums">{t.lectures.cardOf(seen + 1, round.length)}</span>}
      tools={<>
        {undoButton}
        <Button variant="ghost" size="sm" aria-label={t.lectures.shuffle} icon={<Shuffle className="size-4" />} onClick={() => start(shuffled(deck.cards.length))}>
          <span className="hidden sm:inline">{t.lectures.shuffle}</span>
        </Button>
      </>}
      keys={flipped ? (
        // Two big answer keys: see it again, or you knew it.
        <div ref={showKeys} className="grid scroll-mb-28 grid-cols-2 gap-3 animate-fade-in">
          <Button size="xl" className="max-sm:px-3 max-sm:text-base" variant="secondary" icon={<RotateCcw className="size-5" weight="bold" />} onClick={() => answer(false)}>{t.lectures.again}</Button>
          <Button size="xl" className="max-sm:px-3 max-sm:text-base" icon={<Check className="size-5" weight="bold" />} onClick={() => answer(true)}>{t.lectures.knewIt}</Button>
        </div>
      ) : <div className="text-center"><Button variant="ghost" icon={<Users className="size-5" />} onClick={() => setAsked(true)}>{QUIZ_ME_TEXTS[locale].title}</Button></div>}
      under={flipped && <SwipeHint keys={2} />}>
      <FlipCard flipped={flipped} onFlip={flip} cardId={current} swipe={{ again: t.lectures.again, knew: t.lectures.knewIt, onSwipe: answer }} hint={!flipped && t.lectures.flip}
        meta={labels?.[current] && t.lectures.study.from(labels[current])}>
        <Rich text={flipped ? card.back : card.front} className={cn('max-w-full [overflow-wrap:anywhere]', flipped ? 'text-xl leading-relaxed' : 'text-[1.7rem] font-extrabold leading-tight tracking-tight')} />
      </FlipCard>
    </CardRound>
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
  learning: { dot: 'bg-brand-300', bar: 'bg-brand-300' },
  almost: { dot: 'bg-brand-600', bar: 'bg-brand-600' },
  mastered: { dot: 'bg-accent-400', bar: 'bg-accent-400' },
};

/** How far a deck is: new, still learning, almost done and mastered cards, as a bar and counts. */
export const MasteryBar = ({ counts }: { counts: Record<MasteryLevel, number> }) => {
  const t = useT();
  const tm = t.lectures.mastery;
  const total = MASTERY_LEVELS.reduce((n, k) => n + counts[k], 0) || 1;
  return (
    <section aria-label={tm.title} className="space-y-2.5">
      <div className="flex h-3 overflow-hidden rounded bg-line" aria-hidden="true">
        {MASTERY_LEVELS.map((k) => counts[k] > 0 && <div key={k} className={MASTERY_STYLE[k].bar} style={{ width: `${(counts[k] / total) * 100}%` }} />)}
      </div>
      <ul className="grid grid-cols-2 gap-x-4 gap-y-1.5 text-[0.9375rem] sm:grid-cols-4">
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
