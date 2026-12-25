import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AlertTriangle, Check, Lightbulb, MessageCircle, Pencil, Trash2, X } from '@/ui/icons';
import { useSearchParams } from 'react-router';
import { useI18n } from '@/i18n';
import { cn } from '@/lib/cn';
import { storage } from '@/lib/storage';
import { Button } from '@/ui/Button';
import { LiveWave } from '@/ui/LiveWave';
import { useHideTabBar } from '@/app/chrome';
import { BackLink } from '@/ui/PageHeader';
import { RichInline } from '@/ui/Rich';
import { recordQuizAnswer } from '@/features/weak/mistakeRepo';
import { checkWork, lineTex, nextMoveFor, proofOf, readLine, solutionsOf, type SlipId, type StepCheck } from '@shared/math/steps';
import { EXERCISE_FOR, makeExercise, type ExerciseKind } from '@shared/math/practice';
import type { Question } from '@shared/learn';
import { ChatPanel } from './ChatPanel';
import { MathInput } from './MathInput';
import { commonSlips, countSlip, easeSlips } from './slips';

/** Only for a link that finds something unfinished: its texts are heavy. */
const Unfinished = lazy(() => import('./Unfinished').then((m) => ({ default: m.Unfinished })));

const KEY = 'bw.mathBoard';
interface Row { text: string; helped?: boolean }
interface Board {
  problem: string; kind?: ExerciseKind; rows: Row[];
  /** What went wrong on the way (also after it was fixed), and whether help was used. */
  slips: SlipId[]; missed: boolean; helped: boolean; closed: boolean;
}
const EMPTY: Board = { problem: '', rows: [], slips: [], missed: false, helped: false, closed: false };
const load = (): Board => { try { const b = JSON.parse(storage.get(KEY) ?? 'null') as Board | null; return b && typeof b.problem === 'string' && Array.isArray(b.rows) ? { ...EMPTY, ...b } : EMPTY; } catch { return EMPTY; } };

const GOOD = ['ok', 'done', 'rounded'];

export default function MathPage() {
  useHideTabBar(); // room for the keyboard
  const { t, locale } = useI18n();
  const tb = t.tutor.board;
  const comma = locale === 'ru';
  const [board, setBoard] = useState<Board>(load);
  useEffect(() => { storage.set(KEY, JSON.stringify(board)); }, [board]);
  const { problem, rows } = board;
  const [draft, setDraft] = useState('');
  // "…/tutor/math?give=fractions": from a topic or from search. What the student is in the middle of stays.
  const [params, setParams] = useSearchParams();
  const wanted = GROUPS.flatMap((g) => g.kinds).find((k) => k === params.get('give'));
  const [bad, setBad] = useState(false);
  const [editing, setEditing] = useState<{ i: number; text: string } | null>(null);
  /** Lines whose mistake has been named (first the student looks for it). */
  const [told, setTold] = useState<string[]>([]);
  const [hint, setHint] = useState(0);
  const [chat, setChat] = useState(false);
  const chatBox = useRef<HTMLElement>(null);

  const checks = useMemo(() => checkWork(problem, rows.map((r) => r.text), comma), [problem, rows, comma]);
  const firstWrong = checks.findIndex((c) => c.status === 'wrong');
  const done = checks.at(-1)?.status === 'done';
  const move = useMemo(() => (done || firstWrong >= 0 ? null : nextMoveFor(problem, rows.filter((_, i) => GOOD.includes(checks[i]?.status)).map((r) => r.text), comma)), [done, firstWrong, problem, rows, checks, comma]);
  /** The keys for a second letter or for derivatives are open when the exercise needs them. */
  const wide = /['′’]|d\/d|,|y/.test(problem);
  const oneSided = !/[=<>≤≥≠]/.test(problem);
  const maths = useCallback((s: string) => { const l = readLine(s, comma); return `$${l ? lineTex(l) : s}$`; }, [comma]);
  /** The same inside a sentence: a short part ("u = x²") isn't torn apart at the end of a line. */
  const inText = (s: string) => s.split(', ').map((p) => (p.length > 24 ? maths(p) : `\${${maths(p).slice(1, -1)}}$`)).join(', ');

  /** The exercise as a question, so a miss comes back in the weak spots. Only when it has a plain answer. */
  const question = useCallback((p: string): Question | null => {
    const sols = solutionsOf(p, comma);
    if (sols?.length !== 1) return null;
    return { kind: 'input', prompt: maths(p), options: [], correctIndex: -1, answer: sols[0], accepted: [], check: '', hint: '', explanation: `$${proofOf(p, comma)[0]?.line ?? sols[0]}$` };
  }, [comma, maths]);

  const start = (p: string, kind?: ExerciseKind) => {
    if (!readLine(p, comma)) { setBad(true); return; }
    setBad(false); setDraft(''); setTold([]); setHint(0); setEditing(null);
    setBoard({ ...EMPTY, problem: p.trim(), kind });
  };
  const give = (kind: ExerciseKind) => start(makeExercise(kind), kind);
  const open = Boolean(problem) && rows.length > 0 && !done;
  const leave = () => setParams({}, { replace: true });
  useEffect(() => { if (wanted && !open) { give(wanted); leave(); } }, [wanted]);

  const write = (next: Row[], at: number, helped = false) => {
    const now = checkWork(problem, next.map((r) => r.text), comma), c = now[at];
    const b: Board = { ...board, rows: next, helped: board.helped || helped };
    if (c?.status === 'wrong') {
      if (c.slip) { countSlip(c.slip); b.slips = [...new Set([...board.slips, c.slip])]; }
      const q = question(problem);
      if (!board.missed && q) void recordQuizAnswer(q, null, false, maths(next[at].text));
      b.missed = true;
    }
    if (now.at(-1)?.status === 'done' && now.every((x) => x.status !== 'wrong' && x.status !== 'carried') && !board.closed) {
      b.closed = true;
      if (!b.helped) { easeSlips(b.slips); const q = question(problem); if (q && !b.missed) void recordQuizAnswer(q, null, true); }
    }
    setBoard(b);
    setHint(0);
  };
  const add = () => { if (!draft.trim() || rows.length >= 30) return; write([...rows, { text: draft.trim() }], rows.length); setDraft(''); };
  const saveEdit = () => {
    if (!editing?.text.trim()) return;
    write(rows.map((r, i) => (i === editing.i ? { text: editing.text.trim() } : r)), editing.i);
    setEditing(null);
  };

  const context = useCallback(() => ({
    mode: 'tutor' as const,
    workspace: { problem, lines: rows.map((r, i) => ({ text: r.text, ...(checks[i] ?? { status: 'unsure' as const }) })) },
  }), [problem, rows, checks]);
  const openChat = () => { setChat(true); requestAnimationFrame(() => chatBox.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' })); };

  const explain = (c: StepCheck, i: number) => {
    const v = (c.values ?? []).map(maths).join(', ');
    switch (c.status) {
      case 'lost': return tb.lost(v);
      case 'extra': return tb.extra(v);
      case 'unsure': return tb.unsure;
      case 'unreadable': return tb.unreadable;
      case 'carried': return tb.carried;
      case 'wrong': return told.includes(rows[i].text) ? (c.slip ? tb.slips[c.slip] : oneSided ? tb.noSlipPart : tb.noSlip) : tb.find(i + 1);
      default: return '';
    }
  };

  if (!problem) {
    const habits = commonSlips();
    // "f(x) = x² sin x" is a rule, not something to solve: offer what is usually wanted.
    const named = /^\s*(?:f\s*\(\s*x\s*\)|y)\s*=\s*([^=]+)$/.exec(draft)?.[1].trim();
    const rule = named && /x/.test(named) && readLine(named, comma)?.kind === 'expr' ? named : null;
    return (
      <div className="mx-auto max-w-2xl space-y-5">
        <BackLink to="/tutor" label={t.tutor.title} />
        <header className="flex items-center gap-4">
          <LiveWave expression="thinking" size={72} className="shrink-0" />
          <div className="min-w-0"><h1 className="font-display text-2xl font-bold sm:text-3xl">{tb.title}</h1><p className="text-muted">{tb.subtitle}</p></div>
        </header>
        <section className="space-y-4 rounded-[var(--radius-card)] bg-surface p-4 shadow-[var(--shadow-soft)] sm:p-6">
          <MathInput label={tb.problem} placeholder={tb.problemPlaceholder} value={draft} onChange={(v) => { setDraft(v); setBad(false); }} onEnter={() => start(draft)} invalid={bad} describedBy={bad ? 'board-bad' : undefined} />
          {bad && <p id="board-bad" role="alert" className="text-sm font-medium text-coral-700 dark:text-coral-300">{tb.bad}</p>}
          <div className="flex flex-wrap gap-2">
            <Button onClick={() => start(draft)} disabled={!draft.trim()}>{tb.start}</Button>
            {rule && <Button variant="secondary" onClick={() => start(`(${rule})'`)}>{tb.differentiate}</Button>}
          </div>
        </section>
        {habits.length > 0 && (
          <section className="space-y-3 rounded-[var(--radius-card)] bg-surface p-4 shadow-[var(--shadow-soft)] sm:p-6">
            <h2 className="font-display text-lg font-bold">{tb.watch}</h2>
            <ul className="space-y-3">
              {habits.map((h) => (
                <li key={h} className="flex flex-wrap items-center gap-3">
                  <p className="min-w-0 flex-[1_1_14rem]"><RichInline text={tb.slips[h]} /></p>
                  <Button size="sm" variant="secondary" onClick={() => give(EXERCISE_FOR[h])}>{tb.practise}</Button>
                </li>
              ))}
            </ul>
          </section>
        )}
        <section className="space-y-3">
          <h2 className="font-display text-lg font-bold">{tb.give}</h2>
          {GROUPS.map(({ name, kinds }) => (
          <div key={name} className="space-y-2">
          <h3 className="text-sm font-semibold text-muted">{tb.groups[name]}</h3>
          <div className={cn('grid grid-cols-2 gap-2.5', kinds.length === 4 ? 'sm:grid-cols-4' : 'sm:grid-cols-3')}>
            {kinds.map((k) => (
              <button key={k} type="button" onClick={() => give(k)}
                className="flex min-h-20 flex-col items-center justify-center gap-1 rounded-2xl border border-line bg-surface p-3 text-center text-sm font-semibold transition-[background-color,transform] duration-150 hover:bg-surface-2 active:scale-[0.98]">
                <span aria-hidden="true" className="whitespace-nowrap text-base text-brand-700 min-[24rem]:text-lg dark:text-brand-200"><RichInline text={SAMPLE[k]} /></span>{tb.kinds[k]}
              </button>
            ))}
          </div>
          </div>
          ))}
        </section>
      </div>
    );
  }

  return (
    <div className="@container"><div className={cn('mx-auto grid gap-5', chat ? '@3xl:grid-cols-[minmax(0,1fr)_20rem]' : 'max-w-2xl')}>
      <div className="min-w-0 space-y-4">
        <BackLink to="/tutor" label={t.tutor.title} />
        {wanted && open && <Suspense fallback={null}><Unfinished kind="math" name={tb.kinds[wanted]} onTake={() => { give(wanted); leave(); }} onKeep={leave} /></Suspense>}
        <section className="overflow-hidden rounded-[var(--radius-card)] bg-surface shadow-[var(--shadow-soft)]">
          <header className="flex flex-wrap items-center gap-3 bg-brand-950 p-4 text-white sm:px-6">
            <div className="min-w-0 flex-[1_1_14rem]">
              <h1 className="text-sm font-semibold">{tb.exercise}</h1>
              <div dir="ltr" className="overflow-x-auto overflow-y-hidden whitespace-nowrap py-1 text-2xl rtl:text-end"><RichInline text={maths(problem)} /></div>
            </div>
            <Button size="sm" variant="secondary" onClick={() => { setBoard(EMPTY); setDraft(''); }}>{tb.change}</Button>
          </header>

          <ol className="divide-y divide-line" aria-live="polite">
            {rows.map((r, i) => {
              const c = checks[i], good = GOOD.includes(c.status), wrong = c.status === 'wrong', note = explain(c, i);
              return (
                <li key={i} className={cn('p-4 sm:px-6', wrong && 'bg-coral-50 dark:bg-coral-500/15')}>
                  {editing?.i === i ? (
                    <div className="space-y-3">
                      <MathInput autoFocus wide={wide} label={tb.edit(i + 1)} value={editing.text} onChange={(text) => setEditing({ i, text })} onEnter={saveEdit} onEscape={() => setEditing(null)} />
                      <div className="flex gap-2"><Button size="sm" onClick={saveEdit}>{tb.save}</Button><Button size="sm" variant="ghost" onClick={() => setEditing(null)}>{t.common.cancel}</Button></div>
                    </div>
                  ) : (
                    <div className="flex items-start gap-3">
                      <span aria-hidden="true" className={cn('mt-1 flex size-7 shrink-0 items-center justify-center rounded-full',
                        good ? 'bg-emerald-600 text-white' : wrong ? 'bg-coral-600 text-white' : c.status === 'lost' || c.status === 'extra' ? 'bg-accent-400 text-brand-950' : 'bg-surface-2 text-muted')}>
                        {good ? <Check className="size-4" /> : wrong ? <X className="size-4" /> : c.status === 'lost' || c.status === 'extra' ? <AlertTriangle className="size-4" /> : <span className="text-sm font-bold">?</span>}
                      </span>
                      <div className="min-w-0 flex-1 space-y-1">
                        <div dir="ltr" className="overflow-x-auto overflow-y-hidden whitespace-nowrap text-xl rtl:text-end">{c.status === 'unreadable' ? <span dir="auto">{r.text}</span> : <RichInline text={maths(r.text)} />}</div>
                        <p className={cn('text-sm font-semibold', good ? 'text-emerald-700 dark:text-emerald-300' : wrong ? 'text-coral-700 dark:text-coral-300' : 'text-muted')}>
                          <span className="sr-only">{tb.line(i + 1)}: </span>{tb.status[c.status]}{r.helped && <span className="font-normal text-muted"> · {tb.helped}</span>}
                        </p>
                        {note && <p className="animate-fade-in"><RichInline text={note} /></p>}
                        {wrong && (
                          <div className="flex flex-wrap gap-2 pt-1">
                            <Button size="sm" onClick={() => setEditing({ i, text: r.text })}>{tb.fix}</Button>
                            {!told.includes(r.text) && <Button size="sm" variant="secondary" onClick={() => setTold((x) => [...x, r.text])}>{tb.tell}</Button>}
                            <Button size="sm" variant="ghost" icon={<MessageCircle className="size-4" />} onClick={openChat}>{tb.ask}</Button>
                          </div>
                        )}
                      </div>
                      {!wrong && <Button variant="ghost" size="icon" aria-label={tb.edit(i + 1)} title={tb.edit(i + 1)} onClick={() => setEditing({ i, text: r.text })}><Pencil className="size-4" aria-hidden="true" /></Button>}
                      <Button variant="ghost" size="icon" aria-label={tb.removeLine(i + 1)} title={tb.removeLine(i + 1)} onClick={() => write(rows.filter((_, j) => j !== i), -1)}><Trash2 className="size-4" aria-hidden="true" /></Button>
                    </div>
                  )}
                </li>
              );
            })}
          </ol>

          {done && firstWrong < 0 ? (
            <Solved board={board} comma={comma} onAgain={() => give(board.slips[0] ? EXERCISE_FOR[board.slips[0]] : board.kind ?? 'linear')} />
          ) : !editing && firstWrong < 0 && (
            <div className="space-y-4 border-t border-line p-4 sm:p-6">
              <MathInput wide={wide} label={tb.next} value={draft} onChange={setDraft} onEnter={add} />
              {hint > 0 && (
                <div role="status" className="animate-fade-in space-y-2 rounded-2xl bg-accent-200 p-4 text-brand-950">
                  {!move ? <p>{tb.noHint}</p> : (
                    <>
                      <p className="font-semibold">{tb.ask1[move.move]}</p>
                      {hint > 1 && <p className="animate-fade-in"><RichInline text={/^(gather|constant)$/.test(move.move) && move.what.startsWith('-') ? tb.ask2.add(inText(move.what.slice(1))) : tb.ask2[move.move](inText(move.what))} /></p>}
                    </>
                  )}
                </div>
              )}
              <div className="flex flex-wrap gap-2">
                <Button onClick={add} disabled={!draft.trim()}>{tb.check}</Button>
                {(hint < 2 || !move
                  ? <Button variant="secondary" icon={<Lightbulb className="size-4" />} disabled={hint > 0 && !move} onClick={() => setHint((h) => h + 1)}>{hint ? tb.moreHint : tb.hint}</Button>
                  : <Button variant="secondary" icon={<Pencil className="size-4" />} onClick={() => write([...rows, { text: move.line, helped: true }], rows.length, true)}>{tb.write}</Button>)}
                <Button variant="ghost" icon={<MessageCircle className="size-4" />} onClick={openChat}>{tb.ask}</Button>
              </div>
            </div>
          )}
        </section>
      </div>

      {chat && (
        <aside ref={chatBox} aria-label={tb.chatTitle} className="min-w-0 self-start rounded-[var(--radius-card)] bg-surface p-4 shadow-[var(--shadow-soft)] @3xl:sticky @3xl:top-24 @3xl:mt-13 @3xl:max-h-[calc(100dvh-8rem)] @3xl:overflow-y-auto">
          <div className="mb-2 flex items-center justify-between"><h2 className="font-display text-lg font-bold">{tb.chatTitle}</h2>
            <Button variant="ghost" size="icon" aria-label={t.common.close} onClick={() => setChat(false)}><X className="size-4" aria-hidden="true" /></Button></div>
          <ChatPanel inPanel inline quick={t.tutor.quick.tutor.slice(0, 2)} sessionKey={`bw.boardChat.${problem}`} context={context} emptyTitle={tb.chatEmpty} starters={tb.chatStarters} />
        </aside>
      )}
    </div></div>
  );
}

const GROUPS: { name: 'numbers' | 'equations' | 'derivatives'; kinds: ExerciseKind[] }[] = [
  { name: 'numbers', kinds: ['order', 'fractions', 'expand'] },
  { name: 'equations', kinds: ['linear', 'brackets', 'bothSides', 'inequality', 'quadratic', 'system'] },
  { name: 'derivatives', kinds: ['derivative', 'product', 'quotient', 'chain'] },
];
const SAMPLE: Record<ExerciseKind, string> = {
  system: '$\\begin{cases}x+y=5\\\\x-y=1\\end{cases}$', derivative: "$(x^3)'$", product: "$(x\\sin x)'$", quotient: "$\\left(\\frac{\\ln x}{x}\\right)'$", chain: "$((3x+2)^4)'$",
  order: '$2+3\\cdot 4$', fractions: '$\\frac12+\\frac13$', linear: '$3x+2=11$', brackets: '$2(x+3)=10$', bothSides: '$5x=2x+9$', inequality: '$-2x<6$', expand: '$(x+2)(x-1)$', quadratic: '$x^2+3x=10$',
};

/** The end of an exercise: proof that it works, what went well, and one more. */
const Solved = ({ board, comma, onAgain }: { board: Board; comma: boolean; onAgain: () => void }) => {
  const { t } = useI18n();
  const tb = t.tutor.board;
  const proof = proofOf(board.problem, comma);
  return (
    <div role="status" className="animate-fade-in flex flex-wrap items-center gap-4 border-t border-line bg-emerald-50 p-4 sm:p-6 dark:bg-emerald-950/30">
      <LiveWave expression="starry" size={72} className="shrink-0" />
      <div className="min-w-0 flex-[1_1_14rem] space-y-2">
        <h2 className="font-display text-xl font-bold">{tb.solved}</h2>
        {(board.missed || !board.helped) && <p>{board.missed ? tb.fixed : tb.alone}</p>}
        {proof.length > 0 && (
          <div className="space-y-1">
            <p className="text-sm text-muted">{tb.proof}</p>
            {proof.map((p) => <p key={p.line} dir="ltr" className="overflow-x-auto overflow-y-hidden text-lg rtl:text-end"><RichInline text={`$${p.line}$`} /></p>)}
          </div>
        )}
        {board.missed && solutionsOf(board.problem, comma)?.length === 1 && <p className="text-sm text-muted">{tb.saved}</p>}
      </div>
      <Button onClick={onAgain}>{tb.again}</Button>
    </div>
  );
};
