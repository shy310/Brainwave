import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { ArrowRight, Check, Undo2, Volume2, X } from '@/ui/icons';
import { useHideTabBar } from '@/app/chrome';
import { cn } from '@/lib/cn';
import { play, touch } from '@/lib/sound';
import { Button } from '@/ui/Button';
import { Card } from '@/ui/Card';
import { LiveWave } from '@/ui/LiveWave';
import { checkWord, compare, isRtlLanguage, looseLetters, nextTurns, specialLetters, startRound, type Pair, type RoundKind, type Turn, type Verdict } from '@shared/words';
import { useWordVoice } from './useWordVoice';
import type { WordTexts } from './wordTexts';

interface Said { typed: string; right: boolean; /** Counted after all: "My answer is right too". */ mine?: boolean }

const shuffled = <T,>(list: T[]): T[] => { const a = [...list]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

/** One round: see a word, recognise it, write it. A miss comes back a little later. */
export const Practice = ({ tx, lang, all, round, isNew, spelling, ear, also, onWritten, onAlso, onStop, more, onMore }: {
  tx: WordTexts; lang: string; all: Pair[]; /** Places in `all`. */ round: number[]; isNew: (i: number) => boolean; spelling: boolean; /** The word is heard instead of its meaning shown. */ ear: boolean; also: Record<string, string[]>;
  /** The first answer for a word in this round. */ onWritten: (i: number, right: boolean, helped: boolean) => void; onAlso: (i: number, answer: string) => void; onStop: () => void;
  /** How many words the next round has. */ more: number; onMore: () => void;
}) => {
  useHideTabBar();
  const { voice, speaking, say } = useWordVoice(lang);
  const meanings = useMemo(() => [...new Set(all.map((p) => p.meaning).filter(Boolean))], [all]);
  const kind: RoundKind = { heard: Boolean(voice), spelling, choices: meanings.length };
  const [queue, setQueue] = useState<Turn[]>(() => startRound(round.map((index) => ({ index, isNew: isNew(index) })), kind));
  const [total] = useState(() => queue.reduce((n, q) => n + (q.step === 'write' ? 1 : spelling || meanings.length < 3 ? 2 : 3), 0));
  /** How the first try went, by word. */
  const [first, setFirst] = useState<Record<number, boolean>>({});
  const [text, setText] = useState('');
  const [hint, setHint] = useState<Exclude<Verdict, 'right' | 'wrong'> | null>(null);
  const [said, setSaid] = useState<Said | null>(null);
  const [picked, setPicked] = useState<string | null>(null);
  const [tiles, setTiles] = useState<{ letters: string[]; used: number[] } | null>(null);
  const [turns, setTurns] = useState(0);
  const input = useRef<HTMLInputElement>(null), main = useRef<HTMLButtonElement>(null), title = useRef<HTMLHeadingElement>(null);

  const turn = queue[0], card = turn && all[turn.word];
  const doneWords = round.length - new Set(queue.map((q) => q.word)).size;
  const byEar = Boolean(voice) && (ear || spelling);
  const dir = isRtlLanguage(lang) ? 'rtl' : 'ltr';
  const keys = useMemo(() => specialLetters(all.map((p) => p.word)), [all]);
  const options = useMemo(() => (turn?.step === 'pick' ? shuffled([card!.meaning, ...shuffled(meanings.filter((m) => m !== card!.meaning)).slice(0, 3)]) : []),
    // New order for every question, not for every render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [turns, turn?.step]);

  // Say the word when it is shown, and when it has to be written by ear.
  useEffect(() => {
    if (!card || !voice) return;
    if (turn.step === 'meet' || (turn.step === 'write' && byEar)) say(card.word);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [turns, voice]);
  useEffect(() => { if (turn?.step === 'write') input.current?.focus({ preventScroll: true }); else if (turn?.step === 'meet') main.current?.focus({ preventScroll: true }); else title.current?.focus({ preventScroll: true }); }, [turns, turn?.step]);
  useEffect(() => { if (said || picked) main.current?.focus({ preventScroll: true }); }, [said, picked]);

  const go = (right: boolean) => {
    const next = nextTurns(queue, right, kind);
    setQueue(next); setText(''); setHint(null); setSaid(null); setPicked(null); setTiles(null); setTurns((n) => n + 1);
    if (!next.length) play('done');
  };
  // What was right moves on by itself; Enter or "Next" is quicker.
  const forward = useRef(go);
  forward.current = go;
  const settled = said ? said.right : picked !== null && picked === card?.meaning;
  useEffect(() => { if (!settled || said?.mine) return; const timer = setTimeout(() => forward.current(true), 1500); return () => clearTimeout(timer); }, [settled, said]);

  const finish = (right: boolean, typed: string) => {
    if (!(turn.word in first)) { setFirst({ ...first, [turn.word]: right && !tiles }); onWritten(turn.word, right, Boolean(tiles)); }
    setSaid({ typed, right });
    play(right ? 'right' : 'wrong');
    touch();
    if (voice) say(card.word);
  };
  const check = (e?: FormEvent) => {
    e?.preventDefault();
    if (said) return go(said.right);
    if (!text.trim()) { input.current?.focus(); return; }
    const v = checkWord(text, card.word, lang, also[card.word]);
    // One more try for a slip. It is never counted as right by itself.
    if (v !== 'right' && v !== 'wrong' && !hint) { setHint(v); input.current?.focus(); return; }
    finish(v === 'right', text);
  };
  const put = (letter: string) => {
    const el = input.current, at = el?.selectionStart ?? text.length, to = el?.selectionEnd ?? at;
    setText(text.slice(0, at) + letter + text.slice(to));
    requestAnimationFrame(() => { el?.focus(); el?.setSelectionRange(at + letter.length, at + letter.length); });
  };
  const tap = (used: number[]) => { if (tiles) { setTiles({ ...tiles, used }); setText(used.map((i) => tiles.letters[i]).join('')); } };

  const hearButton = voice && (
    <Button variant="secondary" icon={<Volume2 className={cn('size-5', speaking && 'text-brand-600 dark:text-brand-300')} weight={speaking ? 'fill' : 'bold'} />} onClick={() => { say(card!.word); if (turn.step === 'write' && !said) input.current?.focus(); }}>{tx.hear}</Button>
  );

  if (!turn) {
    const right = round.filter((i) => first[i]).length;
    return (
      <Card className="animate-fade-in space-y-5 p-5 sm:p-7" data-testid="round-done">
        <div className="flex flex-wrap items-center gap-5">
          <LiveWave expression={right === round.length ? 'starry' : 'happy'} size={96} className="shrink-0" />
          <div className="min-w-0 flex-[1_1_14rem]">
            <h2 ref={title} tabIndex={-1} className="font-display text-2xl font-bold outline-none">{tx.done}</h2>
            <p role="status">{tx.first(right, round.length)}</p>
          </div>
        </div>
        <ul className="divide-y divide-line border-y border-line">
          {round.map((i) => (
            <li key={i} className="flex items-center gap-3 py-2.5">
              <span className={cn('flex size-6 shrink-0 items-center justify-center rounded-full', first[i] ? 'bg-emerald-600 text-white' : 'bg-accent-400 text-brand-950')}>{first[i] ? <Check className="size-3.5" weight="bold" aria-label={tx.right} /> : <Undo2 className="size-3.5" weight="bold" aria-label={tx.moreTime} />}</span>
              <span className="min-w-0 flex-1 [overflow-wrap:anywhere]"><bdi lang={lang} className="font-semibold">{all[i].word}</bdi>{all[i].meaning && <span className="block text-sm text-muted" dir="auto">{all[i].meaning}</span>}</span>
              {voice && <Button size="icon" variant="ghost" aria-label={tx.hearOf(all[i].word)} onClick={() => say(all[i].word)}><Volume2 className="size-5" aria-hidden="true" /></Button>}
            </li>
          ))}
        </ul>
        <p className="text-muted">{tx.tomorrow}</p>
        <div className="flex flex-wrap gap-2">
          {more > 0 && <Button size="lg" onClick={onMore}>{tx.more(more)}</Button>}
          <Button size="lg" variant={more > 0 ? 'ghost' : 'primary'} onClick={onStop}>{tx.enough}</Button>
        </div>
      </Card>
    );
  }

  // <bdi> inside, so an English word stands on the same side as the Hebrew around it.
  const word = <p className="font-display text-4xl font-bold leading-tight [overflow-wrap:anywhere] sm:text-5xl"><bdi lang={lang}>{card.word}</bdi></p>;
  const meaning = card.meaning && <p className="text-xl text-muted [overflow-wrap:anywhere]"><bdi>{card.meaning}</bdi></p>;
  // The bar moves with every step, not only when a word is done.
  const steps = (s: Turn['step']) => (s === 'write' ? 1 : s === 'pick' ? 2 : spelling || kind.choices < 3 ? 2 : 3);
  const toGo = queue.reduce((n, q) => n + steps(q.step), 0);
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <div role="progressbar" aria-label={tx.progress(doneWords, round.length)} aria-valuemin={0} aria-valuemax={round.length} aria-valuenow={doneWords} className="h-2.5 flex-1 overflow-hidden rounded-full bg-line">
          <span className="block h-full rounded-full bg-brand-600 transition-[width] duration-500 ease-out dark:bg-brand-300" style={{ width: `${100 * Math.max(0.03, 1 - toGo / total)}%` }} />
        </div>
        <Button size="icon" variant="ghost" aria-label={tx.stop} title={tx.stop} onClick={onStop}><X className="size-5" aria-hidden="true" /></Button>
      </div>
      <Card key={turns} className="animate-fade-in space-y-5 p-5 sm:p-8">
        {turn.step === 'meet' && (
          <>
            <p ref={title as React.RefObject<HTMLHeadingElement>} className="text-sm font-semibold text-muted">{isNew(turn.word) && !(turn.word in first) ? tx.isNew : tx.look}</p>
            <div className="space-y-2">{word}{meaning}</div>
            <div className="flex flex-wrap gap-2">
              <Button ref={main} size="lg" onClick={() => go(true)} icon={<ArrowRight className="size-5 rtl:-scale-x-100" />}>{spelling && !voice ? tx.cover : tx.gotIt}</Button>
              {hearButton}
            </div>
          </>
        )}

        {turn.step === 'pick' && (
          <>
            <div className="space-y-2"><h2 ref={title} tabIndex={-1} className="text-sm font-semibold text-muted outline-none">{tx.pickAsk}</h2>{word}{hearButton}</div>
            <div role="group" aria-label={tx.pickAsk} className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {options.map((o) => {
                const isRight = o === card.meaning, state = picked === null ? '' : isRight ? 'right' : o === picked ? 'wrong' : 'rest';
                return (
                  <button key={o} type="button" disabled={picked !== null} dir="auto" onClick={() => { setPicked(o); play(isRight ? 'right' : 'wrong'); touch(); }}
                    className={cn('flex min-h-14 items-center gap-3 rounded-2xl border-2 px-4 py-2.5 text-start text-lg font-semibold transition-[background-color,border-color,opacity] duration-200 [overflow-wrap:anywhere]',
                      state === 'right' ? 'border-emerald-600 bg-emerald-50 dark:bg-emerald-950/40' : state === 'wrong' ? 'border-coral-600 bg-coral-50 dark:bg-coral-500/15' : state === 'rest' ? 'border-line opacity-60' : 'border-line bg-surface hover:border-brand-300')}>
                    <span className="min-w-0 flex-1">{o}</span>
                    {state === 'right' && <Check className="size-5 shrink-0 text-emerald-700 dark:text-emerald-300" weight="bold" aria-label={tx.right} />}
                    {state === 'wrong' && <X className="size-5 shrink-0 text-coral-600" weight="bold" aria-hidden="true" />}
                  </button>
                );
              })}
            </div>
            {picked !== null && picked !== card.meaning && <p role="status" className="font-medium"><bdi lang={lang}>{card.word}</bdi> = <bdi>{card.meaning}</bdi>. {tx.later}</p>}
            {picked !== null && <Button ref={main} size="lg" variant={picked === card.meaning ? 'secondary' : 'primary'} onClick={() => go(picked === card.meaning)}>{tx.next}</Button>}
          </>
        )}

        {turn.step === 'write' && (
          <form onSubmit={check} className="space-y-4">
            <div className="space-y-2">
              <h2 className="text-sm font-semibold text-muted">{byEar ? tx.earAsk : spelling ? tx.coverAsk : tx.writeAsk}</h2>
              {byEar ? hearButton : card.meaning && <p className="font-display text-3xl font-bold leading-tight [overflow-wrap:anywhere] sm:text-4xl"><bdi>{card.meaning}</bdi></p>}
              {byEar && said && meaning}
            </div>
            {!said ? (
              <>
                <input ref={input} aria-label={tx.answer} aria-describedby={hint ? 'word-hint' : undefined} value={text} readOnly={Boolean(tiles)} lang={lang} dir={dir} autoComplete="off" autoCorrect="off" autoCapitalize="none" spellCheck={false} enterKeyHint="done" maxLength={160}
                  onChange={(e) => setText(e.target.value)}
                  className="h-16 w-full rounded-2xl border-2 border-line bg-surface px-4 text-2xl font-semibold text-fg transition-[border-color,box-shadow] duration-200 focus:border-brand-500 focus:outline-none focus:ring-4 focus:ring-brand-500/15" />
                <p id="word-hint" role="status" className={cn('rounded-2xl font-medium', !hint && 'sr-only', hint && 'bg-accent-200/70 px-4 py-3 dark:bg-accent-600/20')}>{hint && `${tx.almost[hint]} ${tx.once}`}</p>
                {tiles ? (
                  <div dir={dir} className="flex flex-wrap gap-2">
                    {tiles.letters.map((l, i) => <button key={i} type="button" lang={lang} disabled={tiles.used.includes(i)} onClick={() => tap([...tiles.used, i])} className="flex size-12 items-center justify-center rounded-xl bg-surface-2 text-xl font-bold ring-1 ring-inset ring-line transition-[opacity,transform] duration-150 active:scale-95 disabled:opacity-25">{l}</button>)}
                    <button type="button" aria-label={tx.erase} disabled={!tiles.used.length} onClick={() => tap(tiles.used.slice(0, -1))} className="flex size-12 items-center justify-center rounded-xl ring-1 ring-inset ring-line disabled:opacity-40"><Undo2 className="size-5 rtl:-scale-x-100" aria-hidden="true" /></button>
                  </div>
                ) : keys.length > 0 && (
                  <div dir={dir} className="flex flex-wrap gap-1.5">{keys.map((k) => <button key={k} type="button" lang={lang} onClick={() => put(k)} className="flex h-11 min-w-11 items-center justify-center rounded-xl bg-surface-2 px-2 text-lg font-semibold ring-1 ring-inset ring-line active:scale-95">{k}</button>)}</div>
                )}
                <button type="button" className="-my-1 min-h-11 text-sm font-semibold text-brand-700 underline-offset-4 hover:underline dark:text-brand-300" onClick={() => { setText(''); setTiles(tiles ? null : { letters: looseLetters(card.word.split(/\s*[/;]\s*/)[0].replace(/[()]/g, '')), used: [] }); if (tiles) requestAnimationFrame(() => input.current?.focus()); }}>{tiles ? tx.keyboard : tx.letters}</button>
                <div className="flex flex-wrap items-center gap-2">
                  <Button type="submit" size="lg">{tx.checkIt}</Button>
                  <Button variant="ghost" onClick={() => finish(false, '')}>{tx.dontKnow}</Button>
                </div>
              </>
            ) : (
              <>
                <div role="status" className={cn('animate-fade-in space-y-2 rounded-2xl border-2 px-4 py-4', said.right ? 'border-emerald-600 bg-emerald-50 dark:bg-emerald-950/40' : 'border-coral-600 bg-coral-50 dark:bg-coral-500/15')}>
                  <p className="flex items-center gap-2 text-sm font-semibold">
                    <span aria-hidden="true" className={cn('flex size-6 items-center justify-center rounded-full text-white', said.right ? 'bg-emerald-600' : 'bg-coral-600')}>{said.right ? <Check className="size-3.5" weight="bold" /> : <X className="size-3.5" weight="bold" />}</span>
                    {said.right ? tx.right : tx.itIs}
                  </p>
                  <p className="font-display text-3xl font-bold [overflow-wrap:anywhere]"><bdi lang={lang}>{card.word}</bdi></p>
                  {!said.right && said.typed.trim() && (
                    <p>{tx.yours}: <span className="sr-only">{said.typed}</span><bdi lang={lang} aria-hidden="true" className="font-semibold">{compare(said.typed, card.word).map((c, i) => (c.ok ? <span key={i}>{c.letter}</span> : <span key={i} className="border-b-4 border-coral-600">{c.letter || '\u2002'}</span>))}</bdi></p>
                  )}
                  {!said.right && <p className="text-sm">{tx.later}</p>}
                  {said.mine && <p className="text-sm">{tx.mineSaved}</p>}
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button ref={main} type="submit" size="lg" variant={said.right && !said.mine ? 'secondary' : 'primary'}>{tx.next}</Button>
                  {!said.right && !spelling && said.typed.trim() && !hint && <Button variant="ghost" onClick={() => { onAlso(turn.word, said.typed.trim()); setFirst({ ...first, [turn.word]: true }); setSaid({ ...said, right: true, mine: true }); }}>{tx.mine}</Button>}
                </div>
              </>
            )}
          </form>
        )}
      </Card>
    </div>
  );
};
