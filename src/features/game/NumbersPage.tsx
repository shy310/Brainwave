import { useEffect, useMemo, useRef, useState } from 'react';
import { copyText } from '@/lib/copyText';
import { ArrowRight, Check, Lightbulb, RotateCcw, Share2, Undo2 } from '@/ui/icons';
import { useI18n } from '@/i18n';
import { publicUrl } from '@/lib/platform';
import { canShare, share } from '@/lib/share';
import { useHideTabBar } from '@/app/chrome';
import { cn } from '@/lib/cn';
import { play } from '@/lib/sound';
import { storage } from '@/lib/storage';
import { Button } from '@/ui/Button';
import { LiveWave } from '@/ui/LiveWave';
import { Segmented } from '@/ui/Segmented';
import { useAuth } from '@/features/auth/AuthProvider';
import { track } from '@/features/stats/activity';
import { localDay } from '@shared/activity';
import { gradeBand } from '@shared/grades';
import { dateLocale } from '@shared/locales';
import { LEVELS, combine, dailyPuzzles, makePuzzle, opsOf, solve, type Move, type NumbersLevel, type Op, type Puzzle } from '@shared/numbers';
import { GameHead } from './GameHead';


const KEY = 'bw.numbers';
/** Moves used for each of the day's puzzles, by level. Yesterday's are dropped, without a word about it. */
interface Saved { day: string; level?: NumbersLevel; done: Partial<Record<NumbersLevel, (number | null)[]>> }
const load = (day: string): Saved => {
  try { const s = JSON.parse(storage.get(KEY) ?? 'null') as Saved | null; if (s) return s.day === day ? s : { day, level: s.level, done: {} }; } catch { /* start fresh */ }
  return { day, done: {} };
};
const text = (m: Move) => `${m.a} ${m.op} ${m.b}`;

interface Tile { id: number; n: number }
interface Turn { tiles: Tile[]; move: Move }

/** Make the number: three puzzles a day that need no lectures, and as many more as you like. */
export default function NumbersPage() {
  const { t, locale } = useI18n();
  const tn = t.game.numbers;
  const { profile } = useAuth();
  // The game needs the whole screen on a phone.
  useHideTabBar();
  const [day] = useState(() => localDay());
  const [saved, setSaved] = useState(() => load(day));
  const band = profile ? gradeBand(profile.grade) : 'middle';
  const level = saved.level ?? (band === 'early' ? 'easy' : band === 'high' || band === 'college' ? 'hard' : 'medium');
  const done = saved.done[level] ?? [null, null, null];
  const save = (s: Saved) => { setSaved(s); storage.set(KEY, JSON.stringify(s)); };
  const daily = useMemo(() => dailyPuzzles(day, level), [day, level]);
  const [free, setFree] = useState<Puzzle | null>(null);
  const [at, setAt] = useState(() => Math.max(0, done.indexOf(null)));
  const [copied, setCopied] = useState(false);
  const all = done.every((x) => x !== null);
  const finished = all && !free;
  const puzzle = free ?? daily[at];

  const pickLevel = (l: NumbersLevel) => { save({ ...saved, level: l }); setFree(null); setAt(Math.max(0, (saved.done[l] ?? [null]).indexOf(null))); };
  const solved = (moves: number) => {
    play('right');
    if (free) return;
    const next = done.map((x, i) => (i === at ? (x === null ? moves : Math.min(x, moves)) : x));
    if (done[at] === null && next.every((x) => x !== null)) track({ quizzes: 1 });
    save({ ...saved, level, done: { ...saved.done, [level]: next } });
  };
  const goOn = () => {
    if (free) { setFree(makePuzzle(level, 1)); return; }
    const open = done.findIndex((x, i) => x === null && i !== at);
    if (open >= 0) setAt(open); else setShowEnd(true);
  };
  const [showEnd, setShowEnd] = useState(finished);
  const shareResult = async () => {
    // The game opens without an account, so the link is worth sending along.
    const s = `${tn.shareText(new Date().toLocaleDateString(dateLocale(locale), { day: 'numeric', month: 'long' }), tn.levels[level], done.join(', '))}\n${publicUrl('/play/numbers')}`;
    if (canShare()) await share({ text: s }); else setCopied(await copyText(s));
  };

  return (
    <div className="mx-auto max-w-xl space-y-4">
      <GameHead name={tn.name} />
      <p className="-mt-3 text-muted low:mt-0">{tn.how}</p>
      <Segmented label={tn.level} value={level} onChange={pickLevel} options={LEVELS.map((l) => ({ value: l, label: tn.levels[l] }))} />

      {!free && (
        <nav aria-label={tn.today} className="flex items-center gap-2">
          <span className="me-1 text-sm font-semibold">{tn.today}</span>
          {daily.map((_, i) => (
            <button key={i} type="button" onClick={() => { setAt(i); setShowEnd(false); }} aria-current={i === at && !(finished && showEnd) ? 'step' : undefined} aria-label={done[i] === null ? tn.puzzle(i + 1) : tn.solvedOne(i + 1)}
              className={cn('flex size-11 items-center justify-center rounded-full font-bold transition-colors', done[i] !== null ? 'bg-emerald-600 text-white' : 'bg-surface text-fg ring-1 ring-line', i === at && !(finished && showEnd) && 'ring-3 ring-brand-500')}>
              {done[i] !== null ? <Check className="size-5" aria-hidden="true" /> : i + 1}
            </button>
          ))}
        </nav>
      )}

      {finished && showEnd ? (
        <section className="animate-fade-in flex flex-wrap items-center gap-5 rounded-[var(--radius-card)] bg-surface p-5 shadow-[var(--shadow-soft)] sm:p-6">
          <LiveWave expression="starry" size={96} className="shrink-0" />
          <div className="min-w-0 flex-[1_1_14rem] space-y-3">
            <h2 className="font-display text-xl font-bold">{tn.allDone}</h2>
            <p className="text-muted">{tn.allDoneBody}</p>
            <div className="flex flex-wrap gap-2">
              <Button onClick={() => setFree(makePuzzle(level, 1))}>{tn.more}</Button>
              <Button variant="secondary" icon={<Share2 className="size-4" />} onClick={() => void shareResult()}>{copied ? tn.copied : tn.share}</Button>
            </div>
          </div>
        </section>
      ) : (
        <Play key={`${level} ${free ? `${free.numbers.join()} ${free.target}` : at}`} puzzle={puzzle} level={level} onSolved={solved} onNext={goOn} />
      )}
    </div>
  );
}

const Play = ({ puzzle, level, onSolved, onNext }: { puzzle: Puzzle; level: NumbersLevel; onSolved: (moves: number) => void; onNext: () => void }) => {
  const { t } = useI18n();
  const tn = t.game.numbers;
  const [tiles, setTiles] = useState<Tile[]>(() => puzzle.numbers.map((n, id) => ({ id, n })));
  const [turns, setTurns] = useState<Turn[]>([]);
  const [first, setFirst] = useState<number | null>(null);
  const [op, setOp] = useState<Op | null>(null);
  const [note, setNote] = useState('');
  const [made, setMade] = useState<number | null>(null);
  const board = useRef<HTMLDivElement>(null);
  const won = tiles.some((x) => x.n === puzzle.target);
  const shortest = useMemo(() => (won ? solve(puzzle.numbers, puzzle.target, opsOf(level)) : null), [won, puzzle, level]);

  // The new number keeps the focus, so you can go on from it with the keyboard.
  useEffect(() => { if (made !== null) board.current?.querySelector<HTMLElement>(`[data-tile="${made}"]`)?.focus(); }, [made]);

  const tap = (x: Tile) => {
    if (won) return;
    setNote('');
    const a = tiles.find((y) => y.id === first);
    if (!a || !op) { setFirst(first === x.id ? null : x.id); return; }
    if (a.id === x.id) { setFirst(null); setOp(null); return; }
    const r = combine(a.n, op, x.n), move = { a: a.n, op, b: x.n };
    if (typeof r !== 'number') { setNote(tn[r](`\u2066${text({ ...move, r: 0 })}\u2069`)); setOp(null); return; }
    const id = Math.max(...tiles.map((y) => y.id)) + 1;
    setTurns([...turns, { tiles, move: { ...move, r } }]);
    setTiles(tiles.filter((y) => y.id !== a.id).map((y) => (y.id === x.id ? { id, n: r } : y)));
    setMade(id); setOp(null); setFirst(r === puzzle.target ? null : id);
    if (r === puzzle.target) onSolved(turns.length + 1);
  };
  const back = (to: number) => { setTiles(turns[to].tiles); setTurns(turns.slice(0, to)); setFirst(null); setOp(null); setNote(''); setMade(null); };
  const hint = () => {
    const way = solve(tiles.map((x) => x.n), puzzle.target, opsOf(level));
    setNote(way?.length ? tn.hintStep(`\u2066${text(way[0])}\u2069`) : tn.stuck);
  };

  return (
    <section className="overflow-hidden rounded-[var(--radius-card)] bg-surface shadow-[var(--shadow-soft)]">
      <div className="bg-brand-950 p-5 text-center text-white">
        <p className="text-sm font-semibold">{tn.target}</p>
        <p className="font-display text-6xl font-bold tabular-nums leading-tight">{puzzle.target}</p>
      </div>
      <div className="space-y-5 p-5 sm:p-6">
        <div ref={board} role="group" aria-label={tn.numbers} dir="ltr" className="flex min-h-20 flex-wrap justify-center gap-3">
          {tiles.map((x) => {
            const hit = won && x.n === puzzle.target;
            return (
              <button key={x.id} data-tile={x.id} type="button" aria-pressed={first === x.id} onClick={() => tap(x)}
                className={cn('flex h-20 min-w-20 items-center justify-center rounded-3xl px-3 font-display text-3xl font-bold tabular-nums transition-[transform,background-color] duration-150 active:scale-95',
                  x.id === made && 'animate-pop-in', hit ? 'bg-emerald-600 text-white' : first === x.id ? 'bg-brand-600 text-white' : 'bg-surface-2 hover:bg-brand-100 dark:hover:bg-brand-800', won && !hit && 'opacity-50')}>
                {x.n}
              </button>
            );
          })}
        </div>
        {!won && (
          <div role="group" aria-label={tn.signs} dir="ltr" className="flex justify-center gap-3">
            {opsOf(level).map((o) => (
              <button key={o} type="button" aria-label={tn.sign[o]} aria-pressed={op === o} disabled={first === null} onClick={() => { setOp(op === o ? null : o); setNote(''); }}
                className={cn('flex size-14 items-center justify-center rounded-full text-2xl font-bold transition-[transform,background-color] duration-150 active:scale-95 disabled:opacity-40', op === o ? 'bg-accent-400 text-brand-950' : 'bg-surface ring-1 ring-line hover:bg-surface-2')}>
                {o}
              </button>
            ))}
          </div>
        )}
        <p role="status" className="min-h-6 text-center font-medium">{note || (turns.length > 0 && !won && <span className="sr-only">{text(turns.at(-1)!.move)} = {turns.at(-1)!.move.r}</span>)}</p>

        {turns.length > 0 && (
          <div className="space-y-1">
            <h2 className="text-sm font-semibold text-muted">{tn.steps}</h2>
            <ol dir="ltr" className="text-lg tabular-nums rtl:text-end">{turns.map((x, i) => <li key={i}>{text(x.move)} = <strong>{x.move.r}</strong></li>)}</ol>
          </div>
        )}

        {won ? (
          <div role="status" className="animate-fade-in flex flex-wrap items-center gap-4 rounded-2xl bg-emerald-50 p-4 dark:bg-emerald-950/30">
            <LiveWave expression="love" size={64} className="shrink-0" />
            <div className="min-w-0 flex-[1_1_12rem]">
              <h2 className="font-display text-xl font-bold">{tn.solved}</h2>
              {shortest && (shortest.length < turns.length
                ? <><p>{tn.shorter(shortest.length)}</p><p dir="ltr" className="tabular-nums rtl:text-end">{shortest.map((m) => `${text(m)} = ${m.r}`).join(', ')}</p></>
                : <p>{tn.shortest}</p>)}
            </div>
            <Button onClick={onNext} icon={<ArrowRight className="size-4 rtl:-scale-x-100" />}>{tn.next}</Button>
          </div>
        ) : (
          <div className="flex flex-wrap justify-center gap-2">
            <Button variant="secondary" size="sm" icon={<Undo2 className="size-4" />} disabled={!turns.length} onClick={() => back(turns.length - 1)}>{tn.undo}</Button>
            <Button variant="secondary" size="sm" icon={<RotateCcw className="size-4" />} disabled={!turns.length} onClick={() => back(0)}>{tn.restart}</Button>
            <Button variant="secondary" size="sm" icon={<Lightbulb className="size-4" />} onClick={hint}>{tn.hint}</Button>
          </div>
        )}
      </div>
    </section>
  );
};
