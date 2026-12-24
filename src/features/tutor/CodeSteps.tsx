import { useEffect, useRef, useState } from 'react';
import { Check, X } from '@/ui/icons';
import { cn } from '@/lib/cn';
import { Button } from '@/ui/Button';
import { RichInline } from '@/ui/Rich';
import { judge, tell, type Guess, type Verdict as Judged } from '@shared/codeBoard';
import type { Step } from '@shared/python';
import { Memory, StepInWords, Verdict } from '@/features/videos/stage/Program';
import type { CodeTexts } from './codeTexts';

export interface Answered { verdict: Judged | 'shown'; said: string; right: string }

/** The program with the line that just ran, an arrow at the next one, and what every variable holds. */
export const Listing = ({ tx, lines, steps, at, next, asking }: { tx: CodeTexts; lines: string[]; steps: Step[]; at: number; next?: number; asking: boolean }) => {
  const step = steps[at - 1], box = useRef<HTMLPreElement>(null);
  const focus = asking ? next : step?.line ?? next;
  // Long programs scroll in their own box; the page stays where it is.
  useEffect(() => {
    const el = box.current, line = el?.children[(focus ?? 1) - 1] as HTMLElement | undefined;
    if (!el || !line) return;
    const top = line.offsetTop - el.offsetTop;
    if (top < el.scrollTop + 28 || top > el.scrollTop + el.clientHeight - 56) el.scrollTo({ top: top - el.clientHeight / 2, behavior: 'smooth' });
  }, [focus]);
  return (
    <div className="@container bg-brand-950 p-3 text-white sm:p-5">
      <div className="flex flex-col gap-4 text-[0.9375rem] @2xl:flex-row @2xl:items-start @2xl:gap-6 @2xl:text-base" dir="ltr">
        <pre ref={box} tabIndex={0} role="region" aria-label={tx.program} className="max-h-[46dvh] min-w-0 overflow-auto rounded-2xl bg-black/35 py-3 font-mono leading-7 @2xl:max-h-[60dvh] @2xl:flex-1" data-testid="program">
          {lines.map((line, i) => {
            const n = i + 1, on = step?.line === n, coming = next === n;
            return (
              <code key={n} data-on={on || undefined} data-next={coming || undefined} className={cn('block w-fit min-w-full pe-4 ps-1 transition-colors duration-200', on ? 'bg-brand-600' : coming && asking && 'bg-white/15')}>
                <span aria-hidden="true" className="inline-block w-4 select-none text-center text-accent-300">{coming ? '▸' : ''}</span>
                <span aria-hidden="true" className={cn('me-2.5 inline-block w-5 select-none text-end', on ? 'text-white' : 'text-white/60')}>{n}</span>{line || ' '}
                {on && <Verdict step={step} loop={/^\s*for\b/.test(line)} />}
              </code>
            );
          })}
        </pre>
        <Memory steps={steps} at={at} box={34} />
      </div>
      <StepInWords step={step} />
    </div>
  );
};

/** A sentence with `code` in it. */
export const StepText = ({ text }: { text: string }) => <RichInline text={text} />;

const inCode = (s: string) => { const one = s.replaceAll('`', "'"); return one.length > 60 ? `${one.slice(0, 59)}…` : one; };

/** What the step did, in a sentence or two, after what the student guessed. */
StepText.Block = ({ tx, steps, at, lines, answered }: { tx: CodeTexts; steps: Step[]; at: number; lines: string[]; answered?: Answered }) => {
  if (!at) return <p role="status" className="text-lg">{tx.ready}</p>;
  const said = tell(steps, at - 1, lines), good = answered && answered.verdict !== 'wrong';
  return (
    <div role="status" className="space-y-2 text-lg" data-testid="told">
      {answered && answered.verdict !== 'shown' && (
        <p className={cn('flex items-start gap-2.5 font-semibold', good ? 'text-emerald-700 dark:text-emerald-300' : 'text-coral-700 dark:text-coral-300')}>
          <span aria-hidden="true" className={cn('mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full text-white', good ? 'bg-emerald-600' : 'bg-coral-600')}>{good ? <Check className="size-3.5" /> : <X className="size-3.5" />}</span>
          <span className="min-w-0"><StepText text={answered.verdict === 'right' ? tx.right : answered.verdict === 'nearly' ? tx.nearly(inCode(answered.right)) : answered.right ? tx.wrong(inCode(answered.right)) : tx.wrongOver} /></span>
        </p>
      )}
      {said.map((x, i) => {
        switch (x.k) {
          case 'call': return <p key={i}><StepText text={tx.call(inCode(x.name))} /></p>;
          case 'back': return <p key={i}><StepText text={tx.gives(inCode(x.name), inCode(x.value))} /></p>;
          case 'round': return <p key={i}><StepText text={tx.round(x.changes.length ? x.changes.map((c) => `\`${inCode(`${c.name} = ${c.now}`)}\``).join(', ') : `\`${inCode(lines[steps[at - 1].line - 1].trim())}\``)} /></p>;
          case 'over': return <p key={i}>{tx.over}</p>;
          case 'test': return <p key={i}>{x.yes ? tx.yes : tx.no}</p>;
          case 'set': return <p key={i}><StepText text={x.change.same ? tx.same(x.change.name, x.change.same) : x.change.old !== undefined ? tx.from(x.change.name, inCode(x.change.old), inCode(x.change.now)) : tx.set(x.change.name, inCode(x.change.now))} /></p>;
          case 'keeps': return <p key={i}><StepText text={tx.keeps(x.name, inCode(x.value))} /></p>;
          case 'print': return <div key={i} className="flex flex-wrap items-baseline gap-x-2"><span>{tx.prints}</span><code dir="ltr" className="min-w-0 whitespace-pre-wrap break-words rounded bg-surface-2 px-1.5 py-0.5 font-mono text-[0.9em]">{x.text}</code></div>;
          case 'error': return (
            <div key={i} className="space-y-2">
              <p className="font-semibold text-coral-700 dark:text-coral-300">{tx.stopped(steps[at - 1].line)}</p>
              <p><StepText text={tx.errors[x.type] ?? tx.errors.other} /></p>
              <p dir="ltr" className="w-fit max-w-full break-words rounded-lg bg-surface-2 px-2.5 py-1 font-mono text-sm rtl:ms-auto">{x.type}: {x.message}</p>
            </div>
          );
          default: return <p key={i}>{tx.nothing}</p>;
        }
      })}
    </div>
  );
};

/** Asks what the next line will do, before it does it. */
export const Question = ({ tx, guess, line, onAnswer }: { tx: CodeTexts; guess: Guess; line: number; onAnswer: (a: Answered) => void }) => {
  const [text, setText] = useState('');
  const right = guess.ask === 'test' ? (guess.right ? 'True' : 'False') : guess.right ?? '';
  const give = (a: string | boolean | null) => onAnswer({ verdict: judge(guess, a), said: a === null ? tx.noMore : typeof a === 'boolean' ? (a ? 'True' : 'False') : a.trim(), right });
  const asked = guess.ask === 'value' ? tx.ask.value(guess.name, line) : guess.ask === 'print' ? tx.ask.print(line) : guess.ask === 'back' ? tx.ask.back : guess.ask === 'test' ? tx.ask.test(inCode(guess.what)) : tx.ask.round(guess.name);
  const show = <Button variant="ghost" onClick={() => onAnswer({ verdict: 'shown', said: '', right })}>{tx.show}</Button>;
  return (
    <form className="animate-fade-in space-y-3" onSubmit={(e) => { e.preventDefault(); if (text.trim()) give(text); }} data-testid="guess">
      <p role="status" className="text-lg font-semibold"><StepText text={asked} /></p>
      {guess.ask === 'test' ? (
        <div className="flex flex-wrap gap-2">
          {[true, false].map((v) => <Button key={String(v)} type="button" variant="secondary" className="min-w-24 font-mono" onClick={() => give(v)}>{v ? 'True' : 'False'}</Button>)}
          {show}
        </div>
      ) : (
        <div className="flex flex-wrap items-center gap-2">
          <input type="text" dir="ltr" value={text} onChange={(e) => setText(e.target.value)} aria-label={`${tx.answer}. ${asked.replaceAll('`', '')}`} placeholder={tx.answer} maxLength={80} autoComplete="off" autoCorrect="off" autoCapitalize="none" spellCheck={false}
            className="h-11 w-24 min-w-0 max-w-44 flex-1 rounded-[var(--radius-control)] border border-line bg-surface px-3.5 font-mono text-base placeholder:font-sans rtl:placeholder:text-end" />
          <Button type="submit" disabled={!text.trim()}>{tx.check}</Button>
          {guess.ask === 'round' && <Button type="button" variant="secondary" onClick={() => give(null)}>{tx.noMore}</Button>}
          {show}
        </div>
      )}
    </form>
  );
};
