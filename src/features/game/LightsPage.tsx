import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router';
import { ArrowRight, Check, Minus, Play, Plus, RotateCcw, Undo2, X } from '@/ui/icons';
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
import { CircuitDrawing } from '@/features/videos/stage/CircuitDrawing';
import { ANSWERS, BENCH_LEVELS, DARES, DARE_IDS, GUESSES, START, change, nextGuesses, outcomeOf, type Answer, type BenchLevel, type DareId, type Doing, type GuessId } from '@shared/bench';
import { circuitText, drawCircuit, parseCircuit, partsOf, solve, unitsFor, type Circuit, type Net, type Part } from '@shared/circuit';
import { gradeBand } from '@shared/grades';
import type { Locale } from '@shared/locales';
import { LIGHTS_TEXTS, type LightsTexts } from './lightsTexts';
import { showAfter } from './showAfter';

const KEY = 'bw.lights';
interface Saved { mode: 'guess' | 'build'; level?: BenchLevel; /** Guessed right, by id. */ right: GuessId[]; circuit: string; dares: DareId[] }
const EMPTY: Saved = { mode: 'guess', right: [], circuit: START, dares: [] };
const load = (): Saved => {
  try {
    const s = JSON.parse(storage.get(KEY) ?? 'null') as Saved | null;
    if (s && Array.isArray(s.right) && Array.isArray(s.dares)) return { ...EMPTY, ...s, circuit: 'circuit' in parseCircuit(String(s.circuit)) ? s.circuit : START };
  } catch { /* start fresh */ }
  return EMPTY;
};
/** Four batteries of 1.5 V and one bulb: as bright as it gets. */
const CELL = 1.5, CELLS = 4, FULL: [number, number] = [1.2, 3.6];

/** Numbers for a sentence: "0.4 A" keeps its order between Hebrew or Arabic words. */
const inText = (most: number, locale: Locale): ReturnType<typeof unitsFor> => {
  const say = unitsFor(most, locale === 'ru'), keep = (s: string) => (locale === 'he' || locale === 'ar' ? `\u2066${s}\u2069` : s);
  return { amps: (v) => keep(say.amps(v)), volts: (v) => keep(say.volts(v)) };
};
const nameOf = (tx: LightsTexts, p: Part) => (p.kind === 'wire' ? tx.kind.wire : tx.kind[p.kind](p.name));
/** The circuit in words. */
const inWords = (tx: LightsTexts, n: Net): string => 'part' in n
  ? `${nameOf(tx, n.part)}${n.part.kind === 'switch' ? ` (${n.part.open ? tx.open : tx.closed})` : n.part.open ? ` (${tx.burnt})` : ''}`
  : 'row' in n ? n.row.map((x) => inWords(tx, x)).join(`, ${tx.then} `) : `(${n.side.map((x) => inWords(tx, x)).join(`, ${tx.beside} `)})`;

const Board = ({ circuit, children, ...rest }: { circuit: Circuit; children?: React.ReactNode } & Omit<React.ComponentProps<typeof CircuitDrawing>, 'circuit' | 'russian'>) => {
  const { locale } = useI18n(), tx = LIGHTS_TEXTS[locale];
  return (
    <div className="rounded-[var(--radius-card)] bg-[#0b2559] p-3 shadow-[var(--shadow-soft)] sm:p-5" data-testid="board" data-circuit={circuitText(circuit)}>
      <p className="sr-only">{tx.board}: {inWords(tx, circuit.net)}.</p>
      <div className="relative mx-auto aspect-[2/1] w-full max-w-2xl" dir="ltr">
        <svg viewBox="0 0 100 50" className="absolute inset-0 size-full overflow-visible" aria-hidden="true"><CircuitDrawing circuit={circuit} russian={locale === 'ru'} {...rest} /></svg>
        {children}
      </div>
    </div>
  );
};

/** Light it up: guess what a change does to a circuit and see it happen, or build one. Everything is worked out by a program. Needs no lectures. */
export default function LightsPage() {
  const { t, locale } = useI18n();
  const tx = LIGHTS_TEXTS[locale];
  const { profile } = useAuth();
  useHideTabBar();
  // A circuit that comes from a video lesson: it opens on the bench, and "undo" leads back to what was there.
  const here = useLocation(), go = useNavigate();
  const [brought] = useState(() => { const c = (here.state as { circuit?: unknown } | null)?.circuit; return typeof c === 'string' && 'circuit' in parseCircuit(c) ? c : undefined; });
  const [saved, setSaved] = useState<Saved>(() => { const s = load(); return brought ? { ...s, mode: 'build' } : s; });
  useEffect(() => { if (here.state) void go('.', { replace: true, state: null }); }, []);
  const save = (s: Partial<Saved>) => setSaved((old) => ({ ...old, ...s }));
  useEffect(() => { storage.set(KEY, JSON.stringify(saved)); }, [saved]);
  const level = saved.level ?? (profile && gradeBand(profile.grade) === 'college' ? 'medium' : 'easy');
  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <BackLink to="/play" label={t.game.title} />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-2xl font-bold sm:text-3xl">{t.game.lights.name}</h1>
        <Segmented label={tx.modes.label} value={saved.mode} onChange={(mode) => save({ mode })} options={(['guess', 'build'] as const).map((m) => ({ value: m, label: tx.modes[m] }))} />
      </div>
      {saved.mode === 'guess'
        ? <Guessing key={level} level={level} onLevel={(l) => save({ level: l })} right={saved.right} onRight={(right) => save({ right })} />
        : <Building start={saved.circuit} brought={brought} dares={saved.dares} onChange={(circuit, dares) => save({ circuit, dares })} />}
    </div>
  );
}

// ── Guess first ────────────────────────────────────────────────────────────

const Guessing = ({ level, onLevel, right, onRight }: { level: BenchLevel; onLevel: (l: BenchLevel) => void; right: GuessId[]; onRight: (r: GuessId[]) => void }) => {
  const { t, locale } = useI18n();
  const tx = LIGHTS_TEXTS[locale];
  const [ids, setIds] = useState(() => nextGuesses(level, right));
  const [at, setAt] = useState(0);
  const [picked, setPicked] = useState<Answer | null>(null);
  const [score, setScore] = useState<boolean[]>([]);
  const [numbers, setNumbers] = useState(false);
  /** After the answer the student may look at "before" once more. */
  const [replay, setReplay] = useState(false);
  const known = useRef(right), top = useRef<HTMLDivElement>(null), asked = useRef<HTMLHeadingElement>(null), onward = useRef<HTMLButtonElement>(null);
  const over = at >= ids.length, id = ids[Math.min(at, ids.length - 1)], guess = GUESSES[id];
  const o = useMemo(() => outcomeOf(guess), [guess]);
  const most = useMemo<[number, number]>(() => {
    const both = [solve(o.before), solve(o.after)];
    return [Math.max(...both.map((s) => s.amps)), Math.max(...both.flatMap((s) => [...s.parts.values()].map((f) => f.watts)))];
  }, [o]);
  const say = inText(most[0], locale), battery = guess.ask === 'battery', done = picked !== null, after = done && !replay;
  useEffect(() => { if (!replay) return; const timer = setTimeout(() => setReplay(false), 1600); return () => clearTimeout(timer); }, [replay]);

  // The board is the picture; it stays on the screen.
  useEffect(() => { if (done) showAfter(top.current?.querySelector<HTMLElement>('[data-testid="board"]') ?? null, onward.current); }, [done, id]);
  useEffect(() => { if (over) { asked.current?.focus({ preventScroll: true }); top.current?.scrollIntoView({ block: 'start' }); } }, [over]);

  const pick = (a: Answer) => {
    if (done) return;
    const ok = a === o.answer;
    play(ok ? 'right' : 'wrong');
    setPicked(a); setScore((s) => [...s, ok]);
    onRight(ok ? [...new Set([...right, id])] : right.filter((x) => x !== id));
  };
  const next = () => {
    if (at + 1 === ids.length && ids.some((x, i) => score[i] && !known.current.includes(x))) track({ quizzes: 1 });
    setAt(at + 1); setPicked(null); setNumbers(false); setReplay(false);
    if (at + 1 < ids.length) requestAnimationFrame(() => { asked.current?.focus({ preventScroll: true }); top.current?.scrollIntoView({ block: 'nearest' }); });
  };
  const more = () => { known.current = right; setIds(nextGuesses(level, right)); setAt(0); setScore([]); };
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
          const g = GUESSES[x], r = outcomeOf(g);
          return (
            <li key={x} className="flex gap-3 py-2.5">
              {score[i] ? <Check className="mt-1 size-4 shrink-0 text-emerald-700 dark:text-emerald-300" weight="bold" aria-label={t.game.correct} /> : <X className="mt-1 size-4 shrink-0 text-coral-700 dark:text-coral-300" weight="bold" aria-label={t.game.wrong} />}
              <span className="min-w-0"><bdi dir="ltr" className="block font-mono text-sm text-muted">{circuitText(r.before).replaceAll('=10', '').slice(4)}</bdi>{happens(tx, g.change, r.fresh)} {g.ask === 'battery' ? tx.batteryDoes[r.answer] : tx.bulbDoes[r.answer](g.ask)}</span>
            </li>
          );
        })}
      </ul>
      <div className="flex flex-wrap gap-2">
        <Button onClick={more}>{tx.more}</Button>
        <Link to="/videos/example-lights" className={cn(linkButton, 'border border-line bg-surface hover:bg-surface-2')}><Play className="size-4" aria-hidden="true" />{tx.lesson}</Link>
      </div>
    </section>
  );

  return (
    <div ref={top} className="scroll-mt-24 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Segmented label={t.game.numbers.level} value={level} onChange={onLevel} options={BENCH_LEVELS.map((l) => ({ value: l, label: t.game.numbers.levels[l] }))} />
        <span className="flex items-center gap-3">
          <span className="text-sm text-muted">{tx.step(at + 1, ids.length)}</span>
          <ol className="flex gap-1.5" aria-hidden="true">{ids.map((x, i) => <li key={x} className={cn('size-3 rounded-full', i < score.length ? (score[i] ? 'bg-emerald-600' : 'bg-accent-400') : i === at ? 'bg-brand-600' : 'bg-line')} />)}</ol>
        </span>
      </div>
      <Board key={id} circuit={after ? o.after : o.before} most={most} show={{ amps: numbers || done, volts: numbers || done, lit: guess.ask.toLowerCase() }}
        isNew={(x) => after && !partsOf(o.before.net).some((p) => p.id === x)} fresh={after ? 'after' : ''} />
      <div>
        <h2 ref={asked} tabIndex={-1} className="text-balance font-display text-xl font-bold outline-none sm:text-2xl">{happens(tx, guess.change, o.fresh)} {battery ? tx.askBattery : tx.askBulb(guess.ask)}</h2>
        {!done && !numbers && <button type="button" onClick={() => setNumbers(true)} className="mt-1 min-h-11 font-semibold text-brand-700 underline underline-offset-4 dark:text-brand-300">{tx.numbers}</button>}
      </div>
      <div className="grid grid-cols-2 gap-2.5">
        {ANSWERS.map((a) => {
          const ok = done && a === o.answer, bad = done && a === picked && !ok;
          return (
            <button key={a} type="button" onClick={() => pick(a)} aria-disabled={done || undefined}
              className={cn('flex min-h-14 items-center justify-between gap-2 rounded-2xl border-2 px-4 py-2 text-start font-semibold transition-colors duration-150',
                ok ? 'border-emerald-600 bg-emerald-50 dark:bg-emerald-500/15' : bad ? 'border-coral-600 bg-coral-50 dark:bg-coral-500/15' : done ? 'border-line bg-surface text-muted' : 'pressable border-line bg-surface hover:border-brand-400')}>
              {(battery ? tx.battery : tx.bulb)[a]}
              {ok && <Check className="size-5 shrink-0 text-emerald-700 dark:text-emerald-300" weight="bold" aria-label={t.game.correct} />}
              {bad && <X className="size-5 shrink-0 text-coral-700 dark:text-coral-300" weight="bold" aria-label={t.game.wrong} />}
            </button>
          );
        })}
      </div>
      <div role="status">
        {done && (
          <div className="animate-fade-in rounded-[var(--radius-card)] bg-surface p-4 shadow-[var(--shadow-soft)] sm:p-5">
            <p className="font-display text-lg font-bold">{picked === o.answer ? tx.right : tx.wrong} {battery ? tx.batteryDoes[o.answer] : tx.bulbDoes[o.answer](guess.ask)}</p>
            <p className="mt-1">{tx.why[o.reason]({ ask: guess.ask, part: guess.change.part, fresh: o.fresh ?? '', from: say.amps(o.amps[0]), to: say.amps(o.amps[1]), volts: say.volts(o.volts[1]) })}</p>
          </div>
        )}
      </div>
      {done && (
        <div className="flex flex-wrap gap-2">
          <Button size="lg" onClick={next} ref={onward} icon={<ArrowRight className="size-4 rtl:-scale-x-100" />}>{at + 1 < ids.length ? tx.next : tx.finish}</Button>
          <Button size="lg" variant="secondary" onClick={() => setReplay(true)} icon={<RotateCcw className="size-4" />}>{tx.again}</Button>
        </div>
      )}
    </div>
  );
};
const happens = (tx: LightsTexts, c: { do: Doing; part: string }, fresh = '') => tx.happens[c.do as keyof LightsTexts['happens']](c.part, fresh);

// ── Build your own ─────────────────────────────────────────────────────────

const Building = ({ start, brought, dares, onChange }: { start: string; brought?: string; dares: DareId[]; onChange: (circuit: string, dares: DareId[]) => void }) => {
  const { locale } = useI18n();
  const tx = LIGHTS_TEXTS[locale];
  /** Every state so far, so each change can be taken back. */
  const [past, setPast] = useState<string[]>(brought && brought !== start ? [start, brought] : [start]);
  const text = past.at(-1)!, circuit = useMemo(() => (parseCircuit(text) as { circuit: Circuit }).circuit, [text]);
  const parts = partsOf(circuit.net), solved = useMemo(() => solve(circuit), [circuit]), spots = useMemo(() => drawCircuit(circuit).parts, [circuit]);
  const [chosen, setChosen] = useState(parts[0].id);
  const part = parts.find((p) => p.id === chosen) ?? parts[0];
  const [fresh, setFresh] = useState<string | null>(null);
  const [news, setNews] = useState<DareId | null>(null);
  const say = inText(FULL[0], locale);

  const go = (list: string[]) => {
    const now = list.at(-1)!, c = (parseCircuit(now) as { circuit: Circuit }).circuit;
    const won = DARE_IDS.filter((d) => !dares.includes(d) && DARES[d](c));
    if (won.length) play('done');
    setNews(won[0] ?? null); setPast(list.slice(-60)); onChange(now, [...dares, ...won]);
  };
  const act = (what: Doing) => {
    const next = change(circuit, { do: what, part: part.id });
    if (!next) return;
    setFresh(partsOf(next.net).find((p) => !parts.some((q) => q.id === p.id))?.id ?? null);
    go([...past, circuitText(next)]);
  };
  const power = (cells: number) => { setFresh(null); go([...past, circuitText({ ...circuit, volts: cells * CELL })]); };
  const cells = Math.round(circuit.volts / CELL);
  const doings: Doing[] = part.kind === 'wire' ? ['away'] : [part.kind === 'switch' ? (part.open ? 'close' : 'open') : part.open ? 'in' : 'out', 'row', 'side', 'switch', 'wire', 'away'];
  const possible = new Set(doings.filter((d) => change(circuit, { do: d, part: part.id })));
  const report = solved.short ? tx.short : solved.amps ? tx.gives(say.amps(solved.amps)) : tx.dark;

  return (
    <div className="space-y-4">
      <Board circuit={circuit} most={FULL} show={{ amps: !solved.short, volts: !solved.short, lit: part.id }} isNew={(x) => x === fresh} fresh={text}>
        {spots.map(({ part: p, x, y }) => (
          <button key={p.id} type="button" aria-pressed={p.id === part.id} onClick={() => setChosen(p.id)} data-part={p.id}
            aria-label={`${nameOf(tx, p)}${solved.short || p.kind === 'wire' ? '' : `, ${say.amps(solved.parts.get(p.id)!.amps)}`}`}
            className={cn('absolute h-11 w-14 -translate-x-1/2 -translate-y-1/2 cursor-pointer rounded-xl focus-visible:outline-3 focus-visible:outline-white', p.kind === 'wire' && (p.id === part.id ? 'border-2 border-dashed border-white' : 'border-2 border-dashed border-white/40'))}
            style={{ left: `${x}%`, top: `${y * 2}%` }} />
        ))}
      </Board>
      <p role="status" className={cn('text-balance', solved.short ? 'rounded-2xl border-2 border-accent-400 bg-surface p-4 font-semibold' : 'text-muted')}>{report}{news && <span className="sr-only"> {tx.dareDone}: {tx.dare[news]}. {tx.done[news]}</span>}</p>

      <section className="space-y-3 rounded-[var(--radius-card)] bg-surface p-4 shadow-[var(--shadow-soft)] sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
          <h2 className="font-display text-xl font-bold" data-testid="chosen">{nameOf(tx, part)}</h2>
          <span className="flex gap-2">
            <Button variant="ghost" disabled={past.length < 2} onClick={() => { setFresh(null); go(past.slice(0, -1)); }} icon={<Undo2 className="size-4 rtl:-scale-x-100" />}>{tx.undo}</Button>
            <Button variant="ghost" disabled={text === START} onClick={() => { setFresh(null); go([...past, START]); }}>{tx.restart}</Button>
          </span>
        </div>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {doings.map((d) => <Button key={d} variant="secondary" className="min-h-12 whitespace-normal text-balance leading-tight" disabled={!possible.has(d)} onClick={() => act(d)}>{tx.acts[d]}</Button>)}
        </div>
        <p className="text-sm text-muted">{tx.tap} {possible.size < doings.length && parts.length > 1 && tx.full}</p>
        <div role="group" aria-label={tx.cells} className="flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-line pt-3">
          <span className="font-semibold">{tx.cells}</span>
          <span className="flex items-center gap-1">
          <button type="button" className="pressable flex size-11 items-center justify-center rounded-full bg-surface-2 disabled:opacity-40" disabled={cells <= 1} aria-label={tx.cellsLess} onClick={() => power(cells - 1)}><Minus className="size-4" weight="bold" /></button>
          <output dir="ltr" className="min-w-32 text-center font-display font-bold tabular-nums">{tx.cellCount(cells, say.volts(circuit.volts))}</output>
          <button type="button" className="pressable flex size-11 items-center justify-center rounded-full bg-surface-2 disabled:opacity-40" disabled={cells >= CELLS} aria-label={tx.cellsMore} onClick={() => power(cells + 1)}><Plus className="size-4" weight="bold" /></button>
          </span>
        </div>
      </section>

      <section className="space-y-2">
        <h2 className="font-display text-lg font-bold">{tx.dares}</h2>
        <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {DARE_IDS.map((d) => {
            const won = dares.includes(d);
            return (
              <li key={d} data-dare={d} className={cn('flex gap-3 rounded-2xl border p-3.5', won ? 'border-emerald-600 bg-emerald-50 dark:bg-emerald-500/15' : 'border-line bg-surface', d === news && 'animate-fade-in')}>
                <span aria-hidden="true" className={cn('mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full', won ? 'bg-emerald-600 text-white' : 'border-2 border-line')}>{won && <Check className="size-3.5" weight="bold" />}</span>
                <span className="min-w-0"><span className="font-semibold">{tx.dare[d]}{won && <span className="sr-only"> ({tx.dareDone})</span>}</span>{won && <span className="block text-sm">{tx.done[d]}</span>}</span>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
};
