import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router';
import { ArrowRight, Check, Play, RotateCcw, X } from '@/ui/icons';
import { useI18n } from '@/i18n';
import { useHideTabBar } from '@/app/chrome';
import { cn } from '@/lib/cn';
import { play } from '@/lib/sound';
import { storage } from '@/lib/storage';
import { Button } from '@/ui/Button';
import { linkButton } from '@/ui/linkButton';
import { LiveWave } from '@/ui/LiveWave';
import { BackLink } from '@/ui/PageHeader';
import { Segmented } from '@/ui/Segmented';
import { useAuth } from '@/features/auth/AuthProvider';
import { track } from '@/features/stats/activity';
import { ForcesDrawing } from '@/features/videos/stage/ForcesDrawing';
import { scaleFor, shortN } from '@shared/forces';
import { gradeBand } from '@shared/grades';
import { CASES, PUSH_LEVELS, caseOf, nextCases, type CaseId, type PushAnswer, type PushCase, type PushLevel } from '@shared/pushGame';
import { PUSH_TEXTS, type PushTexts } from './pushTexts';
import { showAfter } from './showAfter';

const KEY = 'bw.push';
interface Saved { level?: PushLevel; /** Known, by id. */ right: CaseId[] }
const load = (): Saved => {
  try {
    const s = JSON.parse(storage.get(KEY) ?? 'null') as Saved | null;
    if (s && Array.isArray(s.right)) return { right: s.right, ...(PUSH_LEVELS.includes(s.level as PushLevel) && { level: s.level }) };
  } catch { /* start fresh */ }
  return { right: [] };
};

const caseIn = (tx: PushTexts, id: CaseId) => caseOf(id, (f) => tx.force[f as keyof PushTexts['force']]);
/** An answer as it stands on its button. */
const answerText = (tx: PushTexts, c: PushCase, a: PushAnswer) => a === 'equal' ? tx.equal : c.pair ? c.pair[a === 'first' ? 0 : 1].name : tx.moves[a as keyof PushTexts['moves']];
/** What is true, as a sentence. */
const truth = (tx: PushTexts, c: PushCase) => c.answer === 'equal' ? `${tx.equal}.` : c.pair ? tx.wins(c.pair[c.answer === 'first' ? 0 : 1].name) : tx.does[c.answer as keyof PushTexts['does']];

/** Push and pull: see the forces and say how the thing moves on, or see it move and say which force wins. Everything is worked out by a program. Needs no lectures. */
export default function PushPage() {
  const { t, locale } = useI18n();
  const tx = PUSH_TEXTS[locale];
  const { profile } = useAuth();
  useHideTabBar();
  const [saved, setSaved] = useState(load);
  useEffect(() => { storage.set(KEY, JSON.stringify(saved)); }, [saved]);
  const level = saved.level ?? (profile && gradeBand(profile.grade) === 'college' ? 'medium' : 'easy');
  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <BackLink to="/play" label={t.game.title} />
      <h1 className="font-display text-2xl font-bold sm:text-3xl">{t.game.push.name}</h1>
      <Round key={level} tx={tx} level={level} onLevel={(l) => setSaved((s) => ({ ...s, level: l }))} right={saved.right} onRight={(right) => setSaved((s) => ({ ...s, right }))} />
    </div>
  );
}

const Round = ({ tx, level, onLevel, right, onRight }: { tx: PushTexts; level: PushLevel; onLevel: (l: PushLevel) => void; right: CaseId[]; onRight: (r: CaseId[]) => void }) => {
  const { t, locale } = useI18n();
  const [ids, setIds] = useState(() => nextCases(level, right));
  const [at, setAt] = useState(0);
  const [picked, setPicked] = useState<PushAnswer | null>(null);
  const [score, setScore] = useState<boolean[]>([]);
  /** Each "see it again" starts the film anew. */
  const [run, setRun] = useState(0);
  const known = useRef(right), top = useRef<HTMLDivElement>(null), asked = useRef<HTMLHeadingElement>(null), board = useRef<HTMLDivElement>(null), onward = useRef<HTMLButtonElement>(null);
  const over = at >= ids.length, id = ids[Math.min(at, ids.length - 1)];
  const c = useMemo(() => caseIn(tx, id), [tx, id]), scale = useMemo(() => scaleFor([c.pushed]), [c]);
  const done = picked !== null, russian = locale === 'ru', newtons = (n: number) => `\u2066${shortN(n)} ${russian ? 'Н' : 'N'}\u2069`;
  /** Which force wins is asked about the movement, so the arrows come with the answer. */
  const arrows = done || c.ask === 'moves', but = tx.but[id];

  useEffect(() => { if (done) showAfter(board.current, onward.current); }, [done, id]);
  useEffect(() => { if (over) { asked.current?.focus({ preventScroll: true }); top.current?.scrollIntoView({ block: 'start' }); } }, [over]);

  const pick = (a: PushAnswer) => {
    if (done) return;
    const ok = a === c.answer;
    play(ok ? 'right' : 'wrong');
    setPicked(a); setScore((s) => [...s, ok]);
    onRight(ok ? [...new Set([...right, id])] : right.filter((x) => x !== id));
  };
  const next = () => {
    if (at + 1 === ids.length && ids.some((x, i) => score[i] && !known.current.includes(x))) track({ quizzes: 1 });
    setAt(at + 1); setPicked(null); setRun(0);
    if (at + 1 < ids.length) requestAnimationFrame(() => { asked.current?.focus({ preventScroll: true }); top.current?.scrollIntoView({ block: 'nearest' }); });
  };
  const more = () => { known.current = right; setIds(nextCases(level, right)); setAt(0); setScore([]); };
  const got = score.filter(Boolean).length;

  if (over) return (
    <section ref={top} className="animate-fade-in scroll-mt-24 space-y-5 rounded-[var(--radius-card)] bg-surface p-5 shadow-[var(--shadow-soft)] sm:p-6">
      <div className="flex flex-wrap items-center gap-5">
        <LiveWave expression={got === ids.length ? 'starry' : 'happy'} size={96} className="shrink-0" />
        <div className="min-w-0 flex-[1_1_14rem]">
          <h2 ref={asked} tabIndex={-1} className="font-display text-xl font-bold outline-none">{tx.over(got, ids.length)}</h2>
          <p className="text-muted">{got === ids.length ? tx.allRight : tx.comesBack}</p>
        </div>
      </div>
      <ul className="divide-y divide-line">
        {ids.map((x, i) => {
          const r = caseIn(tx, x);
          return (
            <li key={x} className="flex gap-3 py-2.5">
              {score[i] ? <Check className="mt-1 size-4 shrink-0 text-emerald-700 dark:text-emerald-300" weight="bold" aria-label={t.game.correct} /> : <X className="mt-1 size-4 shrink-0 text-coral-700 dark:text-coral-300" weight="bold" aria-label={t.game.wrong} />}
              <span className="min-w-0"><span className="text-muted">{tx.says[x]}</span> <span className="font-semibold">{truth(tx, r)}</span>{!score[i] && tx.but[x] && <span className="block">{tx.but[x]}</span>}</span>
            </li>
          );
        })}
      </ul>
      <div className="flex flex-wrap gap-2">
        <Button onClick={more}>{tx.more}</Button>
        <Link to="/videos/example-push" className={cn(linkButton, 'border border-line bg-surface hover:bg-surface-2')}><Play className="size-4" aria-hidden="true" />{tx.lesson}</Link>
      </div>
    </section>
  );

  return (
    <div ref={top} className="scroll-mt-24 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Segmented label={t.game.numbers.level} value={level} onChange={onLevel} options={PUSH_LEVELS.map((l) => ({ value: l, label: t.game.numbers.levels[l] }))} />
        <span className="flex items-center gap-3">
          <span className="text-sm text-muted">{tx.step(at + 1, ids.length)}</span>
          <ol className="flex gap-1.5" aria-hidden="true">{ids.map((x, i) => <li key={x} className={cn('size-3 rounded-full', i < score.length ? (score[i] ? 'bg-emerald-600' : 'bg-accent-400') : i === at ? 'bg-brand-600' : 'bg-line')} />)}</ol>
        </span>
      </div>
      <div ref={board} className="rounded-[var(--radius-card)] bg-[#0b2559] p-3 shadow-[var(--shadow-soft)] sm:p-5" data-testid="board" data-case={id}>
        {arrows && <p className="sr-only">{tx.board}: {c.pushed.forces.map((f) => `${f.name}, ${newtons(f.n)}, ${tx.goes[f.way]}`).join('; ') || tx.none}.</p>}
        <div className="relative mx-auto aspect-[2/1] w-full max-w-2xl text-white [container-type:inline-size]" dir="ltr">
          <ForcesDrawing key={`${id}${run}`} pushed={c.pushed} scale={scale} going={done || c.ask === 'wins'} until={c.until} icon={CASES[id].icon} russian={russian} seen={() => arrows} net={done && c.pushed.forces.length > 0} />
        </div>
      </div>
      <div>
        <h2 ref={asked} tabIndex={-1} className="text-balance font-display text-xl font-bold outline-none sm:text-2xl">{tx.says[id]} {c.ask === 'wins' ? tx.asksWins : tx.asksMoves}</h2>
        {c.ask === 'wins' && <p className="mt-1 text-muted">{tx.dots}</p>}
      </div>
      <div className={cn('grid gap-2.5', c.options.length === 3 ? 'sm:grid-cols-3' : 'sm:grid-cols-2')}>
        {c.options.map((a) => {
          const ok = done && a === c.answer, bad = done && a === picked && !ok;
          return (
            <button key={a} type="button" onClick={() => pick(a)} aria-disabled={done || undefined} data-answer={a}
              className={cn('flex min-h-14 items-center justify-between gap-2 rounded-2xl border-2 px-4 py-2 text-start font-semibold transition-colors duration-150',
                ok ? 'border-emerald-600 bg-emerald-50 dark:bg-emerald-500/15' : bad ? 'border-coral-600 bg-coral-50 dark:bg-coral-500/15' : done ? 'border-line bg-surface text-muted' : 'pressable border-line bg-surface hover:border-brand-400')}>
              {answerText(tx, c, a)}
              {ok && <Check className="size-5 shrink-0 text-emerald-700 dark:text-emerald-300" weight="bold" aria-label={t.game.correct} />}
              {bad && <X className="size-5 shrink-0 text-coral-700 dark:text-coral-300" weight="bold" aria-label={t.game.wrong} />}
            </button>
          );
        })}
      </div>
      <div role="status">
        {done && (
          <div className="animate-fade-in rounded-[var(--radius-card)] bg-surface p-4 shadow-[var(--shadow-soft)] sm:p-5">
            <p className="font-display text-lg font-bold">{picked === c.answer ? tx.right : tx.wrong} {truth(tx, c)}</p>
            <p className="mt-1">{why(tx, c, newtons)} {but}</p>
          </div>
        )}
      </div>
      {done && (
        <div className="flex flex-wrap gap-2">
          <Button size="lg" onClick={next} ref={onward} icon={<ArrowRight className="size-4 rtl:-scale-x-100" />}>{at + 1 < ids.length ? tx.next : tx.finish}</Button>
          <Button size="lg" variant="secondary" onClick={() => setRun(run + 1)} icon={<RotateCcw className="size-4" />}>{tx.again}</Button>
        </div>
      )}
    </div>
  );
};

const why = (tx: PushTexts, { reason, pushed, left }: PushCase, newtons: (n: number) => string): string => {
  if (reason === 'nothing' || reason === 'wins' || reason === 'winsEven') return tx.why[reason];
  return tx.why[reason](newtons(reason === 'even' || reason === 'stands' ? pushed.forces[0].n : left));
};
