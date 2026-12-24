import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router';
import { ArrowRight, Check, Plus, X } from '@/ui/icons';
import { useI18n } from '@/i18n';
import { useHideTabBar } from '@/app/chrome';
import { cn } from '@/lib/cn';
import { play } from '@/lib/sound';
import { storage } from '@/lib/storage';
import { Button } from '@/ui/Button';
import { linkButton } from '@/ui/linkButton';
import { LiveWave } from '@/ui/LiveWave';
import { reducedMotion } from '@/ui/motion';
import { BackLink } from '@/ui/PageHeader';
import { Segmented } from '@/ui/Segmented';
import { useAuth } from '@/features/auth/AuthProvider';
import { track } from '@/features/stats/activity';
import { gradeBand } from '@shared/grades';
import { EVENT_IDS, WHEN_LEVELS, dealRound, placeOf, yearOf, type EventId, type WhenLevel } from '@shared/timeline';
import { WHEN_TEXTS, gapText, yearText, type WhenTexts } from './whenTexts';

const KEY = 'bw.when';
interface Saved { level?: WhenLevel; /** Put in the wrong place last time. */ missed: EventId[] }
const load = (): Saved => {
  try {
    const s = JSON.parse(storage.get(KEY) ?? 'null') as Saved | null;
    if (s && Array.isArray(s.missed)) return { missed: s.missed.filter((x) => EVENT_IDS.includes(x)), ...(WHEN_LEVELS.includes(s.level as WhenLevel) && { level: s.level }) };
  } catch { /* start fresh */ }
  return { missed: [] };
};

/** Which came first? Put events in their place on a timeline. Nobody loses: a wrong card moves to its place, and the line grows either way. Needs no lectures. */
export default function WhenPage() {
  const { t, locale } = useI18n();
  const { profile } = useAuth();
  useHideTabBar();
  const [saved, setSaved] = useState(load);
  useEffect(() => { storage.set(KEY, JSON.stringify(saved)); }, [saved]);
  const band = profile ? gradeBand(profile.grade) : 'middle';
  const level = saved.level ?? (band === 'high' || band === 'college' ? 'medium' : 'easy');
  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <BackLink to="/play" label={t.game.title} />
      <header className="space-y-1">
        <h1 className="font-display text-2xl font-bold sm:text-3xl">{t.game.when.name}</h1>
        <p className="text-muted">{WHEN_TEXTS[locale].how}</p>
      </header>
      <Round key={level} level={level} onLevel={(l) => setSaved((s) => ({ ...s, level: l }))} missed={saved.missed}
        onPlaced={(id, ok) => setSaved((s) => ({ ...s, missed: ok ? s.missed.filter((x) => x !== id) : [...new Set([...s.missed, id])] }))} />
    </div>
  );
}

interface RoundProps { level: WhenLevel; onLevel: (l: WhenLevel) => void; missed: EventId[]; onPlaced: (id: EventId, ok: boolean) => void }

const Round = ({ level, onLevel, missed, onPlaced }: RoundProps) => {
  const { t, locale } = useI18n();
  const tx = WHEN_TEXTS[locale];
  const [deal, setDeal] = useState(() => dealRound(level, missed));
  const [line, setLine] = useState<EventId[]>(() => deal.slice(0, 1));
  const [at, setAt] = useState(1);
  /** What happened to the card on top: whether it was right, and if not, which way it was off. */
  const [answer, setAnswer] = useState<'right' | 'earlier' | 'later' | null>(null);
  const [score, setScore] = useState<Partial<Record<EventId, boolean>>>({});
  const top = useRef<HTMLDivElement>(null), asked = useRef<HTMLHeadingElement>(null), onward = useRef<HTMLButtonElement>(null), list = useRef<HTMLOListElement>(null);
  const total = deal.length - 1, over = at > total, card = deal[Math.min(at, total)];
  const name = (id: EventId) => tx.events[id][0];

  useEffect(() => {
    if (!answer) return;
    onward.current?.focus({ preventScroll: true });
    list.current?.querySelector('[data-new]')?.scrollIntoView({ block: 'nearest', behavior: reducedMotion() ? 'auto' : 'smooth' });
  }, [answer]);
  useEffect(() => { if (over) { asked.current?.focus({ preventScroll: true }); top.current?.scrollIntoView({ block: 'start' }); } }, [over]);

  const put = (slot: number) => {
    if (answer) return;
    const right = placeOf(line, card), ok = slot === right;
    play(ok ? 'right' : 'wrong');
    setAnswer(ok ? 'right' : slot > right ? 'earlier' : 'later');
    setLine([...line.slice(0, right), card, ...line.slice(right)]);
    setScore({ ...score, [card]: ok });
    onPlaced(card, ok);
  };
  const next = () => {
    if (at === total) track({ quizzes: 1 });
    setAnswer(null); setAt(at + 1);
    if (at < total) requestAnimationFrame(() => asked.current?.focus({ preventScroll: true }));
  };
  const again = () => {
    const d = dealRound(level, missed);
    setDeal(d); setLine(d.slice(0, 1)); setAt(1); setScore({}); setAnswer(null);
    requestAnimationFrame(() => { asked.current?.focus({ preventScroll: true }); top.current?.scrollIntoView({ block: 'nearest' }); });
  };

  if (over) return <Over tx={tx} line={line} score={score} heading={asked} top={top} again={again} />;

  return (
    <div ref={top} className="scroll-mt-24 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Segmented label={t.game.numbers.level} value={level} onChange={onLevel} options={WHEN_LEVELS.map((l) => ({ value: l, label: t.game.numbers.levels[l] }))} />
        <span className="text-sm text-muted">{tx.step(at, total)}</span>
      </div>

      {/* The card to place stays in sight while the line scrolls under it. */}
      <section className="sticky top-20 z-10 rounded-[var(--radius-card)] bg-brand-950 p-4 text-white shadow-[var(--shadow-lift)] ring-1 ring-white/15 sm:p-5" data-testid="card" data-event={card}>
        <h2 ref={asked} tabIndex={-1} className="outline-none">
          {!answer && <span className="block text-sm font-semibold text-accent-300">{tx.place}</span>}
          <span className="block text-balance font-display text-lg font-bold leading-snug sm:text-xl">{name(card)}</span>
        </h2>
        <div role="status">
          {answer && (
            <div className="mt-1 space-y-1 animate-fade-in">
              <p className="flex flex-wrap items-center gap-x-2 font-semibold">
                <span className={cn('flex size-6 shrink-0 items-center justify-center rounded-full', answer === 'right' ? 'bg-emerald-600' : 'bg-coral-600')}>
                  {answer === 'right' ? <Check className="size-3.5" weight="bold" aria-hidden="true" /> : <X className="size-3.5" weight="bold" aria-hidden="true" />}
                </span>
                {tx[answer]} <bdi className="tabular-nums text-accent-300">{yearText(tx, card, locale)}</bdi>
              </p>
              <p className="text-sm sm:text-base">{tx.events[card][1]}</p>
            </div>
          )}
        </div>
        {answer && <Button ref={onward} variant="sun" className="mt-3" onClick={next} icon={<ArrowRight className="size-4 rtl:-scale-x-100" />}>{at < total ? tx.next : tx.finish}</Button>}
      </section>

      <ol ref={list} aria-label={tx.line} className="relative ps-5 before:absolute before:inset-y-2 before:start-[5px] before:w-0.5 before:rounded-full before:bg-line">
        {line.map((id, i) => (
          <li key={id} data-new={(answer && id === card) || undefined} className="scroll-mt-80 scroll-mb-24">
            {!answer && <Slot tx={tx} label={i ? tx.between(name(line[i - 1]), name(id)) : tx.before(name(id))} onClick={() => put(i)} />}
            <Event tx={tx} id={id} fresh={answer !== null && id === card} ok={score[id]} className={answer ? 'my-2' : undefined} />
          </li>
        ))}
        {!answer && <li><Slot tx={tx} label={tx.after(name(line[line.length - 1]))} onClick={() => put(line.length)} /></li>}
      </ol>
    </div>
  );
};

/** A gap in the line where the card could go. */
const Slot = ({ tx, label, onClick }: { tx: WhenTexts; label: string; onClick: () => void }) => (
  <button type="button" onClick={onClick} aria-label={label} data-slot
    className="group my-1 flex min-h-11 w-full items-center gap-2 rounded-xl border-2 border-dashed border-line px-3 text-sm font-semibold text-brand-700 transition-colors duration-150 hover:border-brand-500 hover:bg-brand-500/10 dark:text-brand-200">
    <Plus className="size-4" aria-hidden="true" />{tx.here}
  </button>
);

/** An event on the line, with its year. */
const Event = ({ tx, id, fresh, ok, fact, className }: { tx: WhenTexts; id: EventId; fresh?: boolean; ok?: boolean; fact?: boolean; className?: string }) => {
  const { t, locale } = useI18n();
  return (
    <div className={cn('relative rounded-2xl bg-surface px-3.5 py-2.5 shadow-[var(--shadow-soft)]', fresh && 'animate-pop-in ring-2', fresh && (ok ? 'ring-emerald-500' : 'ring-coral-500'), className)}>
      <span className={cn('absolute -start-5 top-4 size-3 rounded-full ring-4 ring-bg', ok === false ? 'bg-coral-500' : ok ? 'bg-emerald-500' : 'bg-brand-600')} aria-hidden="true" />
      <div className="flex items-center gap-3">
        <p className="flex min-w-0 flex-1 flex-wrap items-baseline gap-x-3">
          <bdi className="font-display font-bold tabular-nums text-brand-700 dark:text-brand-200">{yearText(tx, id, locale)}</bdi>
          <span className="min-w-0 font-medium">{tx.events[id][0]}</span>
        </p>
        {ok !== undefined && <span className="shrink-0">{ok ? <Check className="size-4 text-emerald-700 dark:text-emerald-300" weight="bold" aria-label={t.game.correct} /> : <X className="size-4 text-coral-700 dark:text-coral-300" weight="bold" aria-label={t.game.wrong} />}</span>}
      </div>
      {fact && <p className="text-sm text-muted">{tx.events[id][1]}</p>}
    </div>
  );
};

/** The finished line. The further apart two events are, the longer the way between them. */
const Over = ({ tx, line, score, heading, top, again }: { tx: WhenTexts; line: EventId[]; score: Partial<Record<EventId, boolean>>; heading: React.Ref<HTMLHeadingElement>; top: React.Ref<HTMLDivElement>; again: () => void }) => {
  const { t, locale } = useI18n();
  const got = Object.values(score).filter(Boolean).length, of = Object.keys(score).length;
  return (
    <div ref={top} className="animate-fade-in scroll-mt-24 space-y-5">
      <section className="flex flex-wrap items-center gap-5 rounded-[var(--radius-card)] bg-surface p-5 shadow-[var(--shadow-soft)] sm:p-6">
        <LiveWave expression={got === of ? 'starry' : 'happy'} size={96} className="shrink-0" />
        <div className="min-w-0 flex-[1_1_14rem] space-y-3">
          <div>
            <h2 ref={heading} tabIndex={-1} className="font-display text-xl font-bold outline-none">{tx.over(got, of)}</h2>
            <p className="text-muted">{got === of ? tx.allRight : tx.comesBack}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button onClick={again}>{tx.more}</Button>
            <Link to="/play" className={cn(linkButton, 'border border-line bg-surface hover:bg-surface-2')}>{t.game.title}</Link>
          </div>
        </div>
      </section>
      <ol aria-label={tx.line} className="relative ps-5 before:absolute before:inset-y-2 before:start-[5px] before:w-0.5 before:rounded-full before:bg-line">
        {line.map((id, i) => (
          <li key={id}>
            {i > 0 && (
              <p className="flex items-center ps-3.5 text-sm text-muted" style={{ height: 28 + Math.log10(yearOf(id) - yearOf(line[i - 1])) * 16 }}>
                <span className="tabular-nums">{gapText(tx, line[i - 1], id, locale)}</span>
              </p>
            )}
            <Event tx={tx} id={id} ok={score[id]} fact />
          </li>
        ))}
      </ol>
    </div>
  );
};
