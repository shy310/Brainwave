import { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router';
import { ArrowRight, Check, RotateCcw, Volume2, X } from '@/ui/icons';
import { useI18n } from '@/i18n';
import { useHideTabBar } from '@/app/chrome';
import { cn } from '@/lib/cn';
import { play } from '@/lib/sound';
import { Button } from '@/ui/Button';
import { LiveWave } from '@/ui/LiveWave';
import { Segmented } from '@/ui/Segmented';
import { useAuth } from '@/features/auth/AuthProvider';
import { useSayLines } from '@/features/media/useSayLines';
import { track } from '@/features/stats/activity';
import { COLUMN_PARTS, COLUMN_ROUNDS, columnValue, expected, firstWrong, makeColumns, needsTen, nextPlace, openTen, resultOf, slipAt, startBoard, write, type Board, type ColumnPart, type ColumnTask, type Sum } from '@shared/columns';
import { COLUMN_TEXTS, SIGN, type ColumnTexts, type Here } from './columnTexts';
import { ColumnBoard } from './ColumnBoard';
import { GameHead } from './GameHead';
import { showAfter } from './showAfter';

const forGrade = (grade?: string): ColumnPart => (!grade || grade === 'k' || grade === '1' || grade === '2' ? 'add' : grade === '3' ? 'take' : grade === '4' ? 'times' : 'divide');

/** Written sums, digit by digit, with a reason for every wrong one. Needs no lectures, and nobody is timed. */
export default function ColumnsPage() {
  const { t, locale } = useI18n();
  const tx = COLUMN_TEXTS[locale];
  const { profile } = useAuth();
  useHideTabBar();
  const [params] = useSearchParams();
  const [part, setPart] = useState<ColumnPart>(() => COLUMN_PARTS.find((p) => p === params.get('part')) ?? forGrade(profile?.grade));
  const [round, setRound] = useState(() => Math.floor(Math.random() * 1e6));
  const tasks = useMemo(() => makeColumns(part, `${part}${round}`), [part, round]);
  const [at, setAt] = useState(0);
  const voice = useSayLines();
  const go = (p: ColumnPart) => { voice.stop(); setPart(p); setAt(0); setRound((r) => r + 1); };
  const over = at >= COLUMN_ROUNDS;
  const next = () => {
    if (at + 1 === COLUMN_ROUNDS) { play('done'); track({ quizzes: 1 }); voice.auto([tx.done, tx.doneBody[part]]); }
    setAt((n) => n + 1);
  };
  const after = COLUMN_PARTS[(COLUMN_PARTS.indexOf(part) + 1) % COLUMN_PARTS.length];
  const title = useRef<HTMLHeadingElement>(null);
  useEffect(() => { if (over) title.current?.focus({ preventScroll: true }); }, [over]);

  return (
    <div className="mx-auto max-w-md space-y-4 short:space-y-2 low:space-y-2">
      <GameHead name={t.game.columns.name} />
      <Segmented<ColumnPart> fill even={false} label={tx.part} value={part} onChange={go} options={COLUMN_PARTS.map((p) => ({ value: p, label: tx.parts[p] }))} />
      {over ? (
        <section className="animate-fade-in space-y-4 rounded-[var(--radius-card)] bg-surface p-5 text-center shadow-[var(--shadow-soft)]">
          <LiveWave expression="happy" size={96} className="mx-auto" />
          <h2 ref={title} tabIndex={-1} className="font-display text-2xl font-bold outline-none">{tx.done}</h2>
          <p className="text-lg text-muted">{tx.doneBody[part]}</p>
          <div className="flex flex-col gap-2">
            <Button size="xl" onClick={() => go(after)}>{tx.then[part]}</Button>
            <Button size="lg" variant="secondary" icon={<RotateCcw className="size-4" />} onClick={() => go(part)}>{tx.again}</Button>
          </div>
        </section>
      ) : tasks[at].said === undefined ? <Work key={`${round}.${at}`} sum={tasks[at].sum} at={at} tx={tx} voice={voice} onNext={next} />
        : <Look key={`${round}.${at}`} task={tasks[at]} at={at} tx={tx} voice={voice} onNext={next} />}
    </div>
  );
}

const digitAt = (n: number, col: number) => Math.floor(n / 10 ** col) % 10;
/** The numbers a sentence about this place needs. */
const here = (board: Board, sign: string, given = 0): Here => {
  const { sum } = board, p = nextPlace(board), col = p ? (p.kind === 'over' ? p.col - 1 : p.col) : 0, share = board.shares.at(-1);
  const take = sum.part === 'take', x = take ? board.top[col] ?? 0 : digitAt(sum.a, col), y = sum.part === 'times' ? sum.b : digitAt(sum.b, col), over = board.over[col] ?? 0;
  return {
    x, y, over, given, right: expected(board) ?? 0, v: take || share ? 0 : columnValue(board, col), n: share?.n ?? 0, b: sum.b, fits: share?.fits ?? 0,
    sum: share ? `${share.fits ?? 0} ${sign} ${sum.b}` : `${x} ${sign} ${y}${over ? ` + ${over}` : ''}`,
  };
};
/** To the nearest number with one digit and zeros. */
const rough = (n: number) => { const p = 10 ** (String(n).length - 1); return Math.round(n / p) * p; };
const proof = (s: Sum, sign: (p: ColumnPart) => string, tx: ColumnTexts) => {
  const r = resultOf(s);
  if (s.part === 'take') return tx.back(`${r} + ${s.b} = ${s.a}`);
  if (s.part === 'divide') return tx.back(`${r} ${sign('times')} ${s.b}${s.a % s.b ? ` + ${s.a % s.b}` : ''} = ${s.a}`);
  const a = rough(s.a), b = s.part === 'times' ? s.b : rough(s.b);
  return tx.rough(`${a} ${sign(s.part)} ${b} = ${s.part === 'times' ? a * b : a + b}`);
};

type Voice = ReturnType<typeof useSayLines>;
const box = '[--box:3.1rem] short:[--box:2.1rem] low:[--box:2.5rem]', small = '[--box:2.3rem] short:[--box:1.8rem] low:[--box:1.9rem]';

const Work = ({ sum, at, tx, voice, onNext }: { sum: Sum; at: number; tx: ColumnTexts; voice: Voice; onNext: () => void }) => {
  const { locale } = useI18n();
  const sign = (p: ColumnPart) => SIGN[locale][p];
  const [board, setBoard] = useState(() => startBoard(sum));
  const [note, setNote] = useState('');
  const [misses, setMisses] = useState(0);
  const heading = useRef<HTMLHeadingElement>(null), onward = useRef<HTMLButtonElement>(null), paper = useRef<HTMLDivElement>(null);
  const place = nextPlace(board), over = !place, answer = resultOf(sum), left = sum.part === 'divide' ? sum.a % sum.b : 0;
  const now = here(board, sign(sum.part === 'divide' ? 'times' : sum.part));
  const ask = !place ? '' : sum.part === 'divide' ? (place.kind === 'digit' ? tx.ask.fits(now) : tx.ask.left(now)) : sum.part === 'take' ? tx.ask.take(now)
    : place.kind === 'over' ? tx.ask.over(now) : tx.ask.column(now);
  const full = `${sum.a} ${sign(sum.part)} ${sum.b}`, result = `${full} = ${answer}${left ? ` (${left})` : ''}`;

  useEffect(() => { if (at > 0) heading.current?.focus({ preventScroll: true }); }, []);
  const asked = useRef('');
  useEffect(() => { if (voice.ready && ask && !note && asked.current !== ask) { asked.current = ask; voice.auto([ask]); } }, [voice.ready, ask, note]);
  useEffect(() => { if (over) { play('right'); voice.auto([tx.yes, proof(sum, sign, tx)]); showAfter(paper.current, onward.current); } }, [over]);

  const say = (text: string) => { play('wrong'); setNote(text); voice.auto([text]); };
  const press = (n: number) => {
    if (over) return;
    const slip = slipAt(board, n);
    if (!slip) { play('turn'); setNote(''); setMisses(0); setBoard(write(board, n)); return; }
    const right = expected(board);
    setMisses(misses + 1);
    say(tx.slips[slip](here(board, sign('times'), n)) + (misses && right !== null ? ` ${tx.told(right)}` : ''));
  };
  const open = () => {
    const next = openTen(board);
    if (!next) { say(tx.notNeeded(now)); return; }
    play('turn'); setMisses(0); setBoard(next); setNote(tx.opened);
  };
  const keys = useRef(press);
  keys.current = press;
  useEffect(() => {
    const down = (e: KeyboardEvent) => { if (/^\d$/.test(e.key) && !e.ctrlKey && !e.metaKey && !e.altKey && !(e.target as HTMLElement).closest?.('input, textarea, select, [role=dialog]')) keys.current(Number(e.key)); };
    window.addEventListener('keydown', down);
    return () => window.removeEventListener('keydown', down);
  }, []);
  const help = misses > 1 ? expected(board) : null;

  return (
    <section className="space-y-3 short:space-y-2 low:space-y-2">
      <Head refTo={heading} at={at} tx={tx} voice={voice} lines={[note, ask].filter(Boolean)}><bdi dir="ltr">{full}</bdi></Head>
      <div ref={paper} className={cn('overflow-hidden rounded-[var(--radius-card)] bg-surface px-3 py-4 shadow-[var(--shadow-soft)] short:py-2 low:py-2', sum.part === 'divide' ? small : box)}>
        <ColumnBoard board={board} sign={sign(sum.part)} corner={locale === 'ru'} label={`${tx.board}: ${over ? result : full}`} />
      </div>
      <div role="status" className={cn('min-h-[4.5rem] short:min-h-[3.75rem]', over && 'min-h-0!')}>
        {over ? <Verdict title={tx.yes} good><p className="text-lg">{proof(sum, sign, tx)}</p></Verdict>
          : <>{note && <p className="font-semibold short:text-sm">{note}</p>}<p className={cn('text-lg short:text-base', note && 'text-muted')} data-testid="ask">{ask}</p></>}
      </div>
      {over ? <Button ref={onward} size="xl" className="w-full" onClick={onNext}>{tx.next}<ArrowRight className="size-5 rtl:-scale-x-100" aria-hidden="true" /></Button> : (
        <div className="space-y-2">
          {sum.part === 'take' && <Button size="lg" variant="secondary" className={cn('w-full short:min-h-10 short:py-0', misses > 1 && needsTen(board) && 'ring-2 ring-accent-500')} onClick={open}>{tx.open}</Button>}
          <div role="group" aria-label={tx.keys} dir="ltr" className="grid grid-cols-5 gap-2">
            {[1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map((n) => (
              <button key={n} type="button" onClick={() => press(n)} className={cn('pressable min-h-13 rounded-2xl bg-surface font-display text-2xl font-bold shadow-[var(--shadow-soft)] ring-1 ring-inset ring-line hover:bg-surface-2 short:min-h-11 low:min-h-11', help === n && 'ring-3 ring-accent-500')}>{n}</button>
            ))}
          </div>
        </div>
      )}
      <Dots at={at} over={over} />
    </section>
  );
};

/** Somebody else's sum with one mistake in the way it was done. */
const Look = ({ task, at, tx, voice, onNext }: { task: ColumnTask; at: number; tx: ColumnTexts; voice: Voice; onNext: () => void }) => {
  const { locale } = useI18n();
  const { sum } = task, said = task.said!, bad = firstWrong(said, resultOf(sum)), sign = SIGN[locale][sum.part], board = useMemo(() => startBoard(sum), [sum]);
  const [note, setNote] = useState('');
  const [tried, setTried] = useState<number[]>([]);
  const [over, setOver] = useState<'right' | 'told' | null>(null);
  const heading = useRef<HTMLHeadingElement>(null), onward = useRef<HTMLButtonElement>(null), paper = useRef<HTMLDivElement>(null);
  const why = `${tx.bugs[task.bug!]} ${tx.really(`${sum.a} ${sign} ${sum.b} = ${resultOf(sum)}`)}`;
  useEffect(() => { heading.current?.focus({ preventScroll: true }); }, []);
  const asked = useRef(false);
  useEffect(() => { if (voice.ready && !asked.current) { asked.current = true; voice.auto([tx.look, tx.lookHow]); } return () => { asked.current = false; }; }, [voice.ready]);
  useEffect(() => { if (over) showAfter(paper.current, onward.current); }, [over]);
  const tap = (col: number) => {
    if (over || tried.includes(col)) return;
    const end = col === bad ? 'right' : tried.length ? 'told' : null;
    if (end) { play(end === 'right' ? 'right' : 'wrong'); setOver(end); voice.auto([end === 'right' ? tx.caught : tx.shown, why]); return; }
    const text = col < bad ? tx.colFine : tx.earlier;
    play('wrong'); setTried([col]); setNote(text); voice.auto([text]);
  };
  const count = String(said).length;
  return (
    <section className="space-y-3 short:space-y-2 low:space-y-2">
      <Head refTo={heading} at={at} tx={tx} voice={voice} lines={[note || tx.look, tx.lookHow]}>{tx.look}</Head>
      <div ref={paper} className={cn('relative flex items-center justify-center gap-4 rounded-[var(--radius-card)] bg-surface px-3 py-4 shadow-[var(--shadow-soft)]', box)}>
        <LiveWave expression={over ? 'surprised' : 'neutral'} size={64} className="shrink-0" />
        <div className="relative mx-auto" dir="ltr">
          <ColumnBoard board={board} sign={sign} corner={false} said={said} bad={over ? bad : null} label={`${tx.board}: ${sum.a} ${sign} ${sum.b} = ${said}`} />
          {!over && Array.from({ length: count }, (_, i) => i).map((col) => (
            <button key={col} type="button" data-col={col} aria-label={tx.colLabel(tx.cols[col], digitAt(said, col))} aria-disabled={tried.includes(col) || undefined} onClick={() => tap(col)}
              className={cn('absolute inset-y-0 rounded-lg ring-inset transition-colors hover:bg-brand-600/10 hover:ring-2 hover:ring-brand-600 dark:hover:bg-brand-300/15', tried.includes(col) && 'bg-fg/10')} style={{ width: 'var(--box)', right: `calc(var(--box) * ${col})` }} />
          ))}
          {over && <span aria-hidden="true" className="absolute inset-y-0 animate-fade-in rounded-lg ring-3 ring-accent-500" style={{ width: 'var(--box)', right: `calc(var(--box) * ${bad})` }} />}
        </div>
      </div>
      <div role="status">
        {over ? <Verdict title={over === 'right' ? tx.caught : tx.shown} good={over === 'right'}><p className="text-lg">{why}</p></Verdict>
          : <p className={note ? 'font-semibold' : 'text-lg text-muted'}>{note || tx.lookHow}</p>}
      </div>
      {over && <Button ref={onward} size="xl" className="w-full" onClick={onNext}>{tx.next}<ArrowRight className="size-5 rtl:-scale-x-100" aria-hidden="true" /></Button>}
      <Dots at={at} over={Boolean(over)} />
    </section>
  );
};

const Head = ({ refTo, at, tx, voice, lines, children }: { refTo: React.Ref<HTMLHeadingElement>; at: number; tx: ColumnTexts; voice: Voice; lines: string[]; children: React.ReactNode }) => (
  <div className="flex items-center gap-3">
    <h2 ref={refTo} tabIndex={-1} className="me-auto text-balance font-display text-2xl font-bold leading-tight outline-none short:text-lg"><span className="sr-only">{tx.step(at + 1, COLUMN_ROUNDS)}. </span>{children}</h2>
    {voice.can && lines.length > 0 && (
      <Button variant="secondary" size="icon" aria-label={voice.saying ? tx.stop : tx.say} title={voice.saying ? tx.stop : tx.say} onClick={() => voice.press(lines)} className="shrink-0">
        {voice.saying ? <X className="size-5" /> : <Volume2 className="size-5" />}
      </Button>
    )}
  </div>
);
const Verdict = ({ title, good, children }: { title: string; good: boolean; children: React.ReactNode }) => (
  <div className="animate-fade-in space-y-1 rounded-[var(--radius-card)] bg-surface p-4 shadow-[var(--shadow-soft)]">
    <p className="flex items-center gap-3 font-display text-xl font-bold">
      {good && <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-white"><Check className="size-5" weight="bold" aria-hidden="true" /></span>}{title}
    </p>
    {children}
  </div>
);
const Dots = ({ at, over }: { at: number; over: boolean }) => (
  <ol className="flex justify-center gap-2" aria-hidden="true">
    {Array.from({ length: COLUMN_ROUNDS }, (_, i) => <li key={i} className={cn('size-3 rounded-full', i < at || (i === at && over) ? 'bg-accent-400' : i === at ? 'bg-brand-600' : 'bg-line')} />)}
  </ol>
);
