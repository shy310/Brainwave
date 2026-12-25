import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router';
import { ChevronsLeft, ChevronsRight, MessageCircle, X } from '@/ui/icons';
import { useI18n } from '@/i18n';
import { cn } from '@/lib/cn';
import { storage } from '@/lib/storage';
import { Alert } from '@/ui/Alert';
import { Button } from '@/ui/Button';
import { LiveWave } from '@/ui/LiveWave';
import { useHideTabBar } from '@/app/chrome';
import { BackLink } from '@/ui/PageHeader';
import { guessesFor, SAMPLES, type SampleId } from '@shared/codeBoard';
import { runTyped, type Typed } from '@shared/python';
import { ChatPanel } from './ChatPanel';
import { CodeInput, MOST_CODE, tidyCode } from './CodeInput';
import { Listing, Question, StepText, type Answered } from './CodeSteps';
import { CODE_TEXTS, type CodeTexts } from './codeTexts';

/** Only for a link that finds something unfinished: its texts are heavy. */
const Unfinished = lazy(() => import('./Unfinished').then((m) => ({ default: m.Unfinished })));

const KEY = 'bw.codeBoard';
interface Board {
  code: string; running: boolean; at: number; guessing: boolean;
  /** What was typed for input(). */
  typed: string[];
  /** Guesses by step. */
  answered: Record<number, Answered>;
  /** The program as it came from an answer or a lesson; the student's own work starts when it is changed. */
  given?: string;
}
const EMPTY: Board = { code: '', running: false, at: 0, guessing: true, typed: [], answered: {} };
const load = (): Board => { try { const b = JSON.parse(storage.get(KEY) ?? 'null') as Board | null; return b && typeof b.code === 'string' && Array.isArray(b.typed) ? { ...EMPTY, ...b } : EMPTY; } catch { return EMPTY; } };
const starts = { at: 0, typed: [], answered: {} };

const whyNot = (tx: CodeTexts, stop: NonNullable<Typed['stop']>) => {
  if (stop.reason === 'long') return tx.long;
  if (!stop.line) return tx.empty;
  return stop.reason === 'unknown' ? tx.unknown(stop.line) : `${tx.unreadable(stop.line)} ${stop.missing ? tx.missing[stop.missing] : tx.other}`;
};

export default function CodePage() {
  useHideTabBar(); // room for the keyboard
  const { t, locale } = useI18n();
  const tx = CODE_TEXTS[locale];
  const [board, setBoard] = useState<Board>(load);
  useEffect(() => { storage.set(KEY, JSON.stringify(board)); }, [board]);

  // A program that comes from somewhere else, such as an answer of the tutor.
  const here = useLocation(), go = useNavigate();
  const sent = here.state as { code?: unknown; name?: string } | null;
  const brought = typeof sent?.code === 'string' ? tidyCode(sent.code).slice(0, MOST_CODE) : undefined;
  const own = Boolean(board.code.trim()) && board.code !== board.given && !Object.values<string>(SAMPLES).includes(board.code);
  const settle = () => void go('.', { replace: true, state: null });
  const open = (code: string) => { setBoard((b) => ({ ...b, ...starts, code, given: code, running: runTyped(code, []).steps.length > 0 })); settle(); };
  // The student's own program is never thrown away without asking.
  useEffect(() => { if (brought !== undefined && (!own || brought === board.code)) open(brought); }, [brought]);

  // "…/tutor/code?give=itself": from a topic. A program the student wrote stays.
  const [params, setParams] = useSearchParams();
  const wanted = (Object.keys(SAMPLES) as SampleId[]).find((id) => id === params.get('give'));
  const leave = () => setParams({}, { replace: true });
  const take = (id: SampleId) => { setBoard((b) => ({ ...b, ...starts, code: SAMPLES[id], running: true })); leave(); };
  useEffect(() => { if (wanted && !own) take(wanted); }, [wanted]);
  const waiting = brought !== undefined && own ? <Suspense fallback={null}><Unfinished kind="code" name={sent?.name ?? brought.trim().split('\n')[0]} onTake={() => open(brought)} onKeep={settle} /></Suspense>
    : wanted && own ? <Suspense fallback={null}><Unfinished kind="code" name={tx.samples[wanted].title} onTake={() => take(wanted)} onKeep={leave} /></Suspense> : null;

  const run = useMemo(() => (board.running ? runTyped(board.code, board.typed) : null), [board.running, board.code, board.typed]);
  if (run && (run.steps.length || run.asks !== undefined)) return <>{waiting}<Runner tx={tx} board={board} setBoard={setBoard} run={run} /></>;
  return <>{waiting}<Writer tx={tx} board={board} setBoard={setBoard} back={t.tutor.title} /></>;
}

/** Writing the program, or taking one. */
const Writer = ({ tx, board, setBoard, back }: { tx: CodeTexts; board: Board; setBoard: React.Dispatch<React.SetStateAction<Board>>; back: string }) => {
  const box = useRef<HTMLTextAreaElement>(null);
  const [stop, setStop] = useState<Typed['stop']>();
  const start = (raw: string) => {
    const code = tidyCode(raw), r = runTyped(code, []);
    if (!r.steps.length && r.asks === undefined) { setBoard((b) => ({ ...b, code, running: false })); setStop(r.stop); return; }
    setBoard((b) => ({ ...b, ...starts, code, running: true }));
    window.scrollTo({ top: 0 });
  };
  const toLine = (n: number) => {
    const el = box.current, lines = board.code.split('\n');
    if (!el) return;
    const from = lines.slice(0, n - 1).join('\n').length + (n > 1 ? 1 : 0);
    el.focus();
    el.setSelectionRange(from, from + (lines[n - 1]?.length ?? 0));
  };
  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <BackLink to="/tutor" label={back} />
      <header className="flex items-center gap-4">
        <LiveWave expression="thinking" size={72} className="shrink-0" />
        <div className="min-w-0"><h1 className="font-display text-2xl font-bold sm:text-3xl">{tx.title}</h1><p className="text-muted">{tx.subtitle}</p></div>
      </header>
      <section className="space-y-4 rounded-[var(--radius-card)] bg-surface p-4 shadow-[var(--shadow-soft)] sm:p-6">
        <CodeInput tx={tx} boxRef={box} value={board.code} onChange={(code) => { setBoard((b) => ({ ...b, code })); setStop(undefined); }} bad={stop?.line} describedBy={stop ? 'code-stop' : undefined} />
        {stop && (
          <Alert tone="error">
            <span id="code-stop" className="block"><StepText text={whyNot(tx, stop)} /></span>
            {stop.line && <button type="button" onClick={() => toLine(stop.line!)} className="mt-1 min-h-9 font-semibold underline underline-offset-4">{tx.goTo(stop.line)}</button>}
          </Alert>
        )}
        <Button onClick={() => start(board.code)} disabled={!board.code.trim()}>{tx.run}</Button>
      </section>
      <section className="space-y-3">
        <h2 className="font-display text-lg font-bold">{tx.give}</h2>
        <ul className="grid grid-cols-1 gap-2.5 min-[30rem]:grid-cols-2">
          {(Object.keys(SAMPLES) as SampleId[]).map((id) => (
            <li key={id}>
              <button type="button" onClick={() => { setStop(undefined); start(SAMPLES[id]); }}
                className="flex size-full flex-col gap-2 rounded-2xl border border-line bg-surface p-3.5 text-start transition-[background-color,transform] duration-150 hover:bg-surface-2 active:scale-[0.98]">
                <span className="font-semibold">{tx.samples[id].title}</span>
                <span dir="ltr" aria-hidden="true" className="block w-full truncate font-mono text-sm text-muted">{SAMPLE_LINE[id]}</span>
              </button>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
};
/** The line of a sample that it is about. */
const SAMPLE_LINE: Record<SampleId, string> = { swap: 'a = b', adding: 'if n > 3:', twoNames: 'b.append(3)', giveBack: 'y = double(5)', typed: 'age * 2', downToOne: 'n = 3 * n + 1', itself: '1 + digits(n // 10)', broken: 'while i <= len(names):' };

/** Walking through it. */
const Runner = ({ tx, board, setBoard, run }: { tx: CodeTexts; board: Board; setBoard: React.Dispatch<React.SetStateAction<Board>>; run: Typed }) => {
  const { t } = useI18n();
  const { steps, asks, asksIn, stop } = run, { code, guessing, answered } = board;
  const at = Math.min(board.at, steps.length), lines = useMemo(() => code.split('\n'), [code]);
  const guesses = useMemo(() => guessesFor(steps, lines), [steps, lines]);
  const step = steps[at - 1], next = steps[at], atEnd = at === steps.length;
  const waiting = guessing && !answered[at] ? guesses.get(at) : undefined;
  /** The question comes when the student wants to go on, so there is time to read what just happened. */
  const [askedAt, setAskedAt] = useState(-1);
  const open = askedAt === at ? waiting : undefined;
  const last = answered[at - 1];
  const [chat, setChat] = useState(false);
  const chatBox = useRef<HTMLElement>(null), controls = useRef<HTMLDivElement>(null);
  const [said, setSaid] = useState('');

  const to = (n: number) => setBoard((b) => ({ ...b, at: Math.max(0, Math.min(steps.length, n)) }));
  const answer = (a: Answered) => setBoard((b) => ({ ...b, answered: { ...b.answered, [at]: a }, at: at + 1 }));
  // The button that was pressed is gone when a question takes its place, and comes back after it.
  const moved = useRef('');
  useEffect(() => {
    const now = `${at} ${Boolean(open)}`, first = !moved.current;
    if (moved.current === now) return;
    moved.current = now;
    if (first) return;
    if (document.activeElement && document.activeElement !== document.body) return;
    const box = controls.current, field = box?.querySelector<HTMLElement>('input[type="text"]');
    (field && !window.matchMedia('(pointer: coarse)').matches ? field : box?.querySelector<HTMLElement>('[data-next]') ?? box)?.focus({ preventScroll: true });
  }, [at, open]);

  const right = Object.values(answered).filter((a) => a.verdict !== 'wrong' && a.verdict !== 'shown').length, tried = Object.values(answered).filter((a) => a.verdict !== 'shown').length;
  const sample = (Object.keys(SAMPLES) as SampleId[]).find((id) => SAMPLES[id] === code);
  const done = atEnd && asks === undefined;
  const again = () => setBoard((b) => ({ ...b, ...starts }));
  const rewrite = () => { setBoard((b) => ({ ...b, ...starts, running: false })); window.scrollTo({ top: 0 }); };
  const send = () => { setBoard((b) => ({ ...b, typed: [...b.typed, said.slice(0, 200)], at: at + 1 })); setSaid(''); };

  const context = useCallback(() => ({
    mode: 'tutor' as const,
    program: {
      code, ...(step && { line: step.line }), ...(next && { next: next.line }),
      vars: (step?.frames ?? []).flatMap((f) => f.vars.map((v) => `${f.name ? `in ${f.name}: ` : ''}${v.name} = ${v.text}${v.same ? ` (the same list as ${v.same})` : ''}`.slice(0, 200))).slice(-30),
      printed: (step?.out ?? '').slice(-1500),
      ...(step?.error && { error: `${step.error.type}: ${step.error.message}`.slice(0, 300) }),
      ...(last && last.verdict !== 'shown' && { guess: { said: last.said.slice(0, 80), right: last.right.slice(0, 80) } }),
    },
  }), [code, step, next, last]);
  const openChat = () => { setChat(true); requestAnimationFrame(() => chatBox.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' })); };

  return (
    <div className="@container"><div className={cn('mx-auto grid gap-5', chat ? '@5xl:grid-cols-[minmax(0,1fr)_20rem]' : 'max-w-4xl')}>
      <div className="min-w-0 space-y-4">
        <BackLink to="/tutor" label={t.tutor.title} />
        <div className="flex min-h-9 items-center justify-between gap-4">
          <h1 className="min-w-0 font-display text-xl font-bold">{sample ? tx.samples[sample].title : tx.title}</h1>
          {!done && <Button size="sm" variant="secondary" className="shrink-0" onClick={rewrite}>{tx.change}</Button>}
        </div>
        <section className="overflow-hidden rounded-[var(--radius-card)] bg-surface shadow-[var(--shadow-soft)]">
          <Listing tx={tx} lines={lines} steps={steps} at={at} next={next?.line ?? asksIn} asking={Boolean(open)} />
          <div ref={controls} tabIndex={-1} className="space-y-4 p-4 outline-none sm:p-6">
            {open ? (
              <Question key={at} tx={tx} guess={open} line={next.line} onAnswer={answer} />
            ) : (
              <>
                <StepText.Block tx={tx} steps={steps} at={at} lines={lines} answered={last} />
                {atEnd && asks !== undefined && (
                  <form className="space-y-2" onSubmit={(e) => { e.preventDefault(); send(); }}>
                    <label className="block space-y-2"><span className="block font-semibold" dir="auto">{tx.asks(asks.trim())}</span>
                      <input type="text" dir="auto" value={said} onChange={(e) => setSaid(e.target.value)} maxLength={200} aria-label={`${tx.asks(asks.trim())} ${tx.typed}`} autoComplete="off" autoCapitalize="none" spellCheck={false}
                        className="h-11 w-full max-w-xs rounded-[var(--radius-control)] border border-line bg-surface px-3.5 font-mono text-base" /></label>
                    <Button type="submit">{tx.send}</Button>
                  </form>
                )}
                {done && (
                  <div className="space-y-3">
                    {stop ? <Alert tone="info"><StepText text={whyNot(tx, stop)} /></Alert> : !step?.error && <p className="font-display text-lg font-bold">{tx.end}</p>}
                    {tried > 0 && <p>{tx.score(right, tried)}</p>}
                    {sample && <p className="rounded-2xl bg-accent-200 p-4 text-brand-950"><strong className="font-semibold">{tx.dare}: </strong><StepText text={tx.samples[sample].dare} /></p>}
                    <div className="flex flex-wrap gap-2"><Button data-next onClick={rewrite}>{tx.change}</Button><Button variant="secondary" onClick={again}>{tx.again}</Button></div>
                  </div>
                )}
              </>
            )}
            <div className="space-y-3 border-t border-line pt-4">
              <div className="flex items-center gap-1 sm:gap-2">
                <Button variant="ghost" size="icon" aria-label={tx.toStart} title={tx.toStart} disabled={!at} onClick={() => to(0)}><ChevronsLeft className="size-5 rtl:-scale-x-100" aria-hidden="true" /></Button>
                <Button variant="secondary" className="shrink-0 max-[24rem]:px-4" disabled={!at} onClick={() => to(at - 1)}>{tx.back}</Button>
                {!open && !atEnd && <Button data-next className="max-[24rem]:px-4" onClick={() => (waiting ? setAskedAt(at) : to(at + 1))}>{tx.next}</Button>}
                <Button variant="ghost" size="icon" aria-label={tx.toEnd} title={tx.toEnd} disabled={atEnd} onClick={() => to(steps.length)}><ChevronsRight className="size-5 rtl:-scale-x-100" aria-hidden="true" /></Button>
              </div>
              {steps.length > 1 && (
                <label className="flex items-center gap-3 text-sm text-muted">
                  <input type="range" min={0} max={steps.length} value={at} onChange={(e) => to(Number(e.target.value))} aria-label={tx.position} aria-valuetext={tx.step(at, steps.length)} className="h-6 min-w-0 flex-1 accent-brand-600" />
                  <span className="shrink-0 tabular-nums">{tx.step(at, steps.length)}</span>
                </label>
              )}
              <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
              <label className="flex min-h-10 w-fit items-center gap-2.5 text-sm font-medium">
                <input type="checkbox" checked={guessing} onChange={(e) => setBoard((b) => ({ ...b, guessing: e.target.checked }))} className="size-5 accent-brand-600" />{tx.guessFirst}
              </label>
              <Button variant="ghost" size="sm" icon={<MessageCircle className="size-4" />} onClick={openChat}>{tx.tutor}</Button>
              </div>
            </div>
          </div>
        </section>
      </div>
      {chat && (
        <aside ref={chatBox} aria-label={tx.chatTitle} className="min-w-0 self-start rounded-[var(--radius-card)] bg-surface p-4 shadow-[var(--shadow-soft)] @5xl:sticky @5xl:top-24 @5xl:mt-13 @5xl:max-h-[calc(100dvh-8rem)] @5xl:overflow-y-auto">
          <div className="mb-2 flex items-center justify-between"><h2 className="font-display text-lg font-bold">{tx.chatTitle}</h2>
            <Button variant="ghost" size="icon" aria-label={tx.close} onClick={() => setChat(false)}><X className="size-4" aria-hidden="true" /></Button></div>
          <ChatPanel inPanel inline quick={t.tutor.quick.tutor.slice(0, 2)} sessionKey={`bw.codeChat.${code}`} context={context} emptyTitle={tx.chatEmpty} starters={tx.starters} />
        </aside>
      )}
    </div></div>
  );
};
