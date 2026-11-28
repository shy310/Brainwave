import { useState, useMemo } from 'react';
import { ArrowLeft, ArrowRight, Check, Sparkles, Trophy, Lightning, RotateCcw } from '@/ui/icons';
import { Button } from '@/ui/Button';
import { KeyTile } from '@/ui/KeyTile';
import { Mascot } from '@/ui/Mascot';
import { Rich } from '@/ui/Rich';
import { cn } from '@/lib/cn';
import type { Notes, Flashcards } from '@shared/lectures';
import type { Quiz } from '@shared/learn';

export interface BiteItem {
  id: string;
  type: 'concept' | 'takeaway' | 'check';
  title: string;
  body: string;
  answer?: string;
  options?: string[];
  correctOption?: number;
}

interface BiteDeckProps {
  notes?: Notes | null;
  flashcards?: Flashcards | null;
  quiz?: Quiz | null;
  onFinish?: (xpEarned: number) => void;
}

const trunc = (s: string, n: number) => (s.length > n ? s.slice(0, n) + '...' : s);

/**
 * TurboLearn-style bite-sized study deck:
 * Breaks down dense study material into snappy, swipeable micro-cards with
 * interactive checks, XP streaks, and celebratory feedback.
 */
export const BiteDeck = ({ notes, flashcards, quiz, onFinish }: BiteDeckProps) => {
  // Convert lecture notes & flashcards into a progressive sequence of micro-learning bites
  const bites: BiteItem[] = useMemo(() => {
    const list: BiteItem[] = [];

    // 1. Key Concept bites from notes sections ({ heading, points })
    if (notes?.sections?.length) {
      notes.sections.forEach((sec, idx) => {
        const points = (sec.points ?? []).filter(Boolean);
        list.push({
          id: `sec-${idx}`,
          type: 'concept',
          title: sec.heading?.trim() || `Key Concept ${idx + 1}`,
          body: points.length ? trunc(points.join(' • '), 320) : '',
        });
      });
    }

    // 2. Essential Takeaway bites from key terms
    if (notes?.keyTerms?.length) {
      notes.keyTerms.slice(0, 3).forEach((kt, idx) => {
        list.push({
          id: `kt-${idx}`,
          type: 'takeaway',
          title: '💡 Essential Takeaway',
          body: `${kt.term}: ${kt.definition}`,
        });
      });
    }

    // 3. Reminder bites (homework / deadlines / exam hints)
    if (notes?.reminders?.length) {
      notes.reminders.slice(0, 2).forEach((r, idx) => {
        list.push({ id: `rem-${idx}`, type: 'takeaway', title: '💡 Essential Takeaway', body: r });
      });
    }

    // 4. Interactive quick-check bites from flashcards
    if (flashcards?.cards?.length) {
      flashcards.cards.slice(0, 5).forEach((card, idx) => {
        list.push({
          id: `card-${idx}`,
          type: 'check',
          title: '⚡ Quick Knowledge Check',
          body: card.front,
          answer: card.back,
        });
      });
    }

    // 5. Quiz items if available
    if (quiz?.questions?.length) {
      quiz.questions.slice(0, 3).forEach((q, idx) => {
        const isChoice = q.kind === 'choice' && Array.isArray(q.options) && q.options.length > 0;
        list.push({
          id: `quiz-${idx}`,
          type: 'check',
          title: '🎯 Test Your Understanding',
          body: q.prompt,
          ...(isChoice
            ? { options: q.options, correctOption: q.correctIndex >= 0 ? q.correctIndex : undefined }
            : { answer: q.answer || undefined }),
        });
      });
    }

    // Fallback if notes are light
    if (list.length === 0) {
      list.push({
        id: 'intro',
        type: 'concept',
        title: 'Ready to Learn',
        body: 'Start active recall to break this lecture down into bite-sized concepts.',
      });
    }

    return list;
  }, [notes, flashcards, quiz]);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [xp, setXp] = useState(0);
  const [streak, setStreak] = useState(0);
  const [maxStreak, setMaxStreak] = useState(0);
  const [completed, setCompleted] = useState(false);

  const currentBite = bites[currentIndex];
  const progressPercent = Math.round(((currentIndex + 1) / bites.length) * 100);

  const bumpStreak = () => {
    setStreak((prev) => {
      const next = prev + 1;
      setMaxStreak((m) => (next > m ? next : m));
      return next;
    });
  };

  const handleNext = () => {
    setRevealed(false);
    setSelectedOption(null);
    if (currentIndex < bites.length - 1) {
      setCurrentIndex((prev) => prev + 1);
    } else {
      setCompleted(true);
      onFinish?.(xp + 25);
    }
  };

  const handlePrev = () => {
    if (currentIndex > 0) {
      setRevealed(false);
      setSelectedOption(null);
      setCurrentIndex((prev) => prev - 1);
    }
  };

  const handleReveal = () => {
    if (!revealed) {
      setRevealed(true);
      setXp((prev) => prev + 10);
      bumpStreak();
    }
  };

  const handleOptionSelect = (idx: number) => {
    if (selectedOption !== null) return;
    setSelectedOption(idx);
    const isCorrect = currentBite.correctOption === undefined || currentBite.correctOption === idx;
    if (isCorrect) {
      setXp((prev) => prev + 15);
      bumpStreak();
    } else {
      setStreak(0);
    }
  };

  const restartDeck = () => {
    setCurrentIndex(0);
    setRevealed(false);
    setSelectedOption(null);
    setCompleted(false);
    setStreak(0);
    setMaxStreak(0);
    setXp(0);
  };

  if (completed) {
    return (
      <div className="mx-auto flex max-w-md flex-col items-center justify-center rounded-3xl border border-line bg-surface p-8 text-center shadow-xl animate-in zoom-in-95 duration-200">
        <div className="relative mb-4 flex h-20 w-20 items-center justify-center rounded-3xl bg-amber-500/15 text-amber-500 shadow-inner">
          <Trophy weight="fill" className="h-10 w-10 animate-bounce" />
          <Sparkles weight="fill" className="absolute -top-1 -right-1 h-6 w-6 text-amber-400" />
        </div>
        <h3 className="font-display text-2xl font-bold tracking-tight text-fg">Session Complete!</h3>
        <p className="mt-1 text-sm text-muted-fg">You chewed through all {bites.length} bite-sized takeaways.</p>

        <div className="my-6 flex items-center justify-center gap-6 rounded-2xl bg-surface-2 px-6 py-4 border border-line/60">
          <div>
            <div className="text-2xl font-black text-primary">+{xp + 25}</div>
            <div className="text-xs font-semibold text-muted-fg">XP EARNED</div>
          </div>
          <div className="h-8 w-px bg-line" />
          <div>
            <div className="text-2xl font-black text-amber-500">{maxStreak} 🔥</div>
            <div className="text-xs font-semibold text-muted-fg">MAX STREAK</div>
          </div>
        </div>

        <div className="flex w-full flex-col gap-2">
          <Button variant="primary" onClick={restartDeck} className="w-full gap-2 py-3 shadow-md">
            <RotateCcw className="h-4 w-4" /> Practice Again
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto flex max-w-xl flex-col gap-4">
      {/* Top Header: Progress bar, streak, and XP */}
      <div className="flex items-center justify-between gap-3 px-1">
        <div className="flex items-center gap-2">
          <KeyTile size="sm" tint="from-primary to-primary-electric" icon={Lightning} className="h-7 w-7" />
          <span className="text-xs font-bold uppercase tracking-wider text-primary">
            Card {currentIndex + 1} of {bites.length}
          </span>
        </div>

        <div className="flex items-center gap-3">
          {streak > 1 && (
            <span className="flex items-center gap-1 rounded-full bg-amber-500/10 px-2.5 py-0.5 text-xs font-black text-amber-500 animate-in fade-in">
              🔥 {streak} Streak
            </span>
          )}
          <span className="rounded-full bg-primary/10 px-3 py-0.5 text-xs font-black text-primary">
            +{xp} XP
          </span>
        </div>
      </div>

      {/* Progress Track */}
      <div className="h-2 w-full overflow-hidden rounded-full bg-surface-2 border border-line/50">
        <div
          className="h-full bg-gradient-to-r from-primary to-primary-electric transition-all duration-300 ease-out"
          style={{ width: `${progressPercent}%` }}
        />
      </div>

      {/* Main Swipeable Bite Card */}
      <div className="relative overflow-hidden rounded-3xl border-2 border-line bg-surface p-6 shadow-lg transition-all">
        {/* Floating Accent Badge */}
        <div className="mb-4 flex items-center justify-between">
          <span className={cn(
            'inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold tracking-wide uppercase',
            currentBite.type === 'concept' && 'bg-blue-500/10 text-blue-600 dark:text-blue-400',
            currentBite.type === 'takeaway' && 'bg-amber-500/10 text-amber-600 dark:text-amber-400',
            currentBite.type === 'check' && 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
          )}>
            {currentBite.title}
          </span>
          <Mascot mood={streak > 2 ? 'celebrating' : 'happy'} size={36} />
        </div>

        {/* Card Body */}
        <div className="min-h-[140px] text-base leading-relaxed text-fg">
          <Rich text={currentBite.body} />
        </div>

        {/* Interactive Checks / Options */}
        {currentBite.options ? (
          <div className="mt-6 flex flex-col gap-2">
            <div className="text-xs font-bold text-muted-fg uppercase tracking-wider mb-1">Pick the best answer:</div>
            {currentBite.options.map((opt, optIdx) => {
              const isSelected = selectedOption === optIdx;
              const isCorrect = currentBite.correctOption === optIdx;
              return (
                <button
                  key={optIdx}
                  type="button"
                  onClick={() => handleOptionSelect(optIdx)}
                  disabled={selectedOption !== null}
                  className={cn(
                    'flex items-center justify-between rounded-2xl border-2 p-3 text-left font-medium transition-all duration-150',
                    selectedOption === null && 'border-line bg-surface-2 hover:border-primary/50 hover:bg-surface active:scale-[0.99]',
                    selectedOption !== null && isCorrect && 'border-emerald-500 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 shadow-sm',
                    selectedOption !== null && isSelected && !isCorrect && 'border-rose-500 bg-rose-500/10 text-rose-700 dark:text-rose-300'
                  )}
                >
                  <span className="text-sm">{opt}</span>
                  {selectedOption !== null && isCorrect && <Check weight="bold" className="h-4 w-4 text-emerald-600" />}
                </button>
              );
            })}
          </div>
        ) : currentBite.answer ? (
          <div className="mt-6">
            {!revealed ? (
              <Button
                variant="secondary"
                onClick={handleReveal}
                className="w-full py-3.5 text-sm font-bold border border-primary/30 text-primary bg-primary/5 hover:bg-primary/10 active:scale-[0.98]"
              >
                👀 Tap to Reveal Answer
              </Button>
            ) : (
              <div className="rounded-2xl border border-emerald-500/40 bg-emerald-500/10 p-4 text-sm font-semibold text-emerald-800 dark:text-emerald-200 animate-in fade-in duration-200">
                <div className="text-xs font-bold uppercase tracking-wider text-emerald-600 mb-1">Answer:</div>
                {currentBite.answer}
              </div>
            )}
          </div>
        ) : null}
      </div>

      {/* Navigation Controls */}
      <div className="flex items-center justify-between gap-3 px-1 pt-1">
        <Button
          variant="ghost"
          onClick={handlePrev}
          disabled={currentIndex === 0}
          className="gap-2 rounded-2xl px-4 py-2.5 text-sm font-bold"
        >
          <ArrowLeft className="h-4 w-4" /> Previous
        </Button>

        <Button
          variant="primary"
          onClick={handleNext}
          className="gap-2 rounded-2xl px-6 py-2.5 text-sm font-bold shadow-md active:scale-95"
        >
          {currentIndex === bites.length - 1 ? 'Finish Deck' : 'Next Card'} <ArrowRight className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
};
