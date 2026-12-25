import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Check, Lightbulb, RotateCcw, X } from '@/ui/icons';
import { useI18n } from '@/i18n';
import { cn } from '@/lib/cn';
import { Button } from '@/ui/Button';
import { LiveWave } from '@/ui/LiveWave';
import { Rich } from '@/ui/Rich';
import { QUIZ_ME_TEXTS, startOf } from './quizMeTexts';
import { useKeepAwake } from './useKeepAwake';

const KEY = 'flex min-h-16 items-center justify-center gap-2 rounded-3xl p-3 text-center text-lg font-bold leading-tight transition-transform duration-150 active:scale-[0.97]';

/**
 * Somebody else holds the screen and asks: they see the question and the answer, and judge what the student says out loud.
 * With a partner students judge better what they really know (docs/nonstop/RESEARCH.md, cycle 84).
 */
export const QuizMe = ({ card, turn, left, onAnswer, onClose }: {
  /** The card to ask; none when all are done. */
  card: { front: string; back: string } | undefined;
  /** Changes with every card, also when the same one comes back. */
  turn: string;
  left: string; onAnswer: (knew: boolean) => void; onClose: () => void;
}) => {
  const { locale } = useI18n();
  const tx = QUIZ_ME_TEXTS[locale];
  const box = useRef<HTMLDialogElement>(null);
  const [step, setStep] = useState<'hand' | 'ask' | 'tell'>('hand');
  const [hinted, setHinted] = useState(false);
  /** Questions asked in this talk, and whether the first answer was right. */
  const [first, setFirst] = useState<Map<string, boolean>>(() => new Map());
  const go = useRef<HTMLButtonElement>(null);
  // A dialog puts the keyboard on its first button, and that one closes it.
  useEffect(() => { const el = box.current; el?.showModal(); go.current?.focus(); return () => el?.close(); }, []);
  useKeepAwake(!!card && step !== 'hand');

  // Every card begins at its question, for the eyes, the keyboard and a screen reader.
  const top = useRef<HTMLDivElement>(null);
  const since = useRef(0);
  // Before the eye sees it: the next question must not flash up in the shape of the last one.
  useLayoutEffect(() => { since.current = Date.now(); setHinted(false); setStep((s) => (s === 'tell' ? 'ask' : s)); top.current?.scrollTo({ top: 0 }); }, [turn]);
  useEffect(() => { if (step !== 'hand') top.current?.focus({ preventScroll: true }); }, [step, turn]);

  const answer = (knew: boolean) => {
    // The keys stand in the same place for every card: a double tap must not answer the next one too.
    if (!card || Date.now() - since.current < 500) return;
    if (!first.has(card.front)) setFirst(new Map(first).set(card.front, knew));
    if (knew) onAnswer(true); else { since.current = Date.now(); setStep('tell'); }
  };
  const next = () => { if (Date.now() - since.current >= 500) onAnswer(false); };

  const hint = card ? startOf(card.back) : '';
  return (
    <dialog ref={box} aria-label={tx.title} onCancel={(e) => { e.preventDefault(); onClose(); }} data-step={card ? step : 'end'}
      className="m-0 h-dvh max-h-none w-screen max-w-none bg-brand-950 p-0 text-white backdrop:bg-brand-950">
      <div className="mx-auto flex h-full max-w-xl flex-col gap-3 px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-[max(0.75rem,env(safe-area-inset-top))]">
        <div className="flex items-center gap-3">
          <div className="min-w-0 flex-1"><h2 className="font-display text-lg font-bold leading-tight">{tx.title}</h2>{card && step !== 'hand' && <p className="text-sm tabular-nums text-white/75">{left}</p>}</div>
          <button type="button" aria-label={tx.close} title={tx.close} onClick={onClose} className="flex size-12 shrink-0 items-center justify-center rounded-full bg-white/12 hover:bg-white/20"><X className="size-5" aria-hidden="true" /></button>
        </div>

        <div ref={top} className="flex min-h-0 flex-1 flex-col overflow-y-auto rounded-2xl outline-offset-[-2px]" tabIndex={0} role="region" aria-label={card && step !== 'hand' ? tx.read : tx.title}>
          <div className="my-auto space-y-4 py-2 [overflow-wrap:anywhere]">
            {!card ? (
              <div className="space-y-4 text-center">
                <LiveWave expression="laughing" size={112} className="mascot-live mx-auto" />
                <p className="font-display text-2xl font-bold">{tx.ended}</p>
                {first.size > 0 && <p className="text-lg">{tx.result([...first.values()].filter(Boolean).length, first.size)}</p>}
                <Button variant="sun" size="lg" autoFocus onClick={onClose}>{tx.back}</Button>
              </div>
            ) : step === 'hand' ? <>
              <div className="text-center"><LiveWave expression="happy" size={96} className="mascot-live mx-auto [@media(max-height:36rem)]:hidden" /><p className="font-display text-2xl font-bold">{tx.hand}</p><p className="mt-1 text-white/85">{tx.body}</p></div>
              <ol className="space-y-3 rounded-3xl bg-white/10 p-4">
                {tx.rules.map((r, i) => (
                  <li key={r} className="flex items-start gap-3"><span aria-hidden="true" className="flex size-7 shrink-0 items-center justify-center rounded-full bg-accent-400 text-sm font-bold text-brand-950">{i + 1}</span><span className="pt-0.5">{r}</span></li>
                ))}
              </ol>
            </> : <>
              <div className={cn('transition-opacity duration-200', step === 'tell' && 'opacity-80')}>
                <p className="mb-1 text-sm font-semibold text-accent-300">{tx.read}</p>
                <Rich text={card.front} className={cn('font-display font-bold', step === 'tell' ? 'text-lg' : 'text-2xl')} />
              </div>
              <div className={cn('rounded-3xl px-4 py-3', step === 'tell' ? 'bg-white text-brand-950' : 'bg-white/10')}>
                <p role="status" className={cn('mb-1 text-sm font-semibold', step === 'tell' ? 'text-brand-700' : 'text-white/80')}>{step === 'tell' ? tx.tell : tx.answer}</p>
                <Rich text={card.back} className={step === 'tell' ? 'text-xl' : 'text-lg'} />
              </div>
              {step === 'ask' && hint && (hinted
                ? <p role="status" className="flex min-h-11 items-center gap-2 px-1"><Lightbulb className="size-5 shrink-0 text-accent-300" aria-hidden="true" /><span>{tx.hintIs} <bdi className="font-bold">{hint}…</bdi></span></p>
                : <button type="button" onClick={() => { setHinted(true); top.current?.focus({ preventScroll: true }); }} className="flex min-h-11 items-center gap-2 rounded-full bg-white/12 px-4 font-semibold hover:bg-white/20"><Lightbulb className="size-5" aria-hidden="true" />{tx.hint}</button>)}
            </>}
          </div>
        </div>

        {card && (step === 'hand' ? <button ref={go} type="button" onClick={() => { since.current = Date.now(); setStep('ask'); }} className={cn(KEY, 'bg-accent-400 text-brand-950')}>{tx.start}</button>
          : step === 'tell' ? <button type="button" onClick={next} className={cn(KEY, 'bg-white text-brand-800')}>{tx.next}</button>
          : <div className="grid shrink-0 grid-cols-2 gap-3">
              <button type="button" onClick={() => answer(false)} className={cn(KEY, 'bg-white/15')}><RotateCcw className="size-6" aria-hidden="true" />{tx.notYet}</button>
              <button type="button" onClick={() => answer(true)} className={cn(KEY, 'bg-accent-400 text-brand-950')}><Check className="size-6" weight="bold" aria-hidden="true" />{tx.right}</button>
            </div>)}
      </div>
    </dialog>
  );
};
