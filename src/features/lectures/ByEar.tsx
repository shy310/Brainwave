import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { guessLanguage } from '@shared/words';
import { Check, Timer, Pause, Play, RotateCcw, X } from '@/ui/icons';
import { useI18n } from '@/i18n';
import { cn } from '@/lib/cn';
import { storage } from '@/lib/storage';
import { Button } from '@/ui/Button';
import { LiveWave } from '@/ui/LiveWave';
import { Rich } from '@/ui/Rich';
import { linesOf } from '@/features/reading/sayText';
import { useCloudVoices } from '@/features/media/cloudVoice';
import { useVoices } from '@/features/media/speech';
import { sayAll, voiceFor } from '@/features/media/sayAll';
import { EAR_TEXTS } from './earTexts';
import { useKeepAwake } from './useKeepAwake';

const WAITS = [4, 7, 12] as const;
const WAIT_KEY = 'bw.earWait';
/** After the answer: time for one tap. Without it the card is put aside, not guessed. */
const TAP_MS = 4500;
const BIG = 'flex min-h-16 flex-col items-center justify-center gap-1.5 rounded-3xl p-3 text-center text-lg font-bold leading-tight transition-transform duration-150 active:scale-[0.97] [@media(min-height:30rem)]:min-h-20 [@media(min-height:44rem)]:min-h-28 [@media(max-height:30rem)]:flex-row [@media(max-height:30rem)]:text-base';

type Phase = 'front' | 'think' | 'back' | 'tap';
export interface EarCard { front: string; back: string }

export const cardLang = (c: EarCard, fallback: string) => {
  const all = `${c.front}\n${c.back}`.replace(/\$[^$]*\$/g, ' ');
  return /\p{L}{2}/u.test(all) ? guessLanguage([all]) : fallback;
};

/** Flashcards for a walk or the bus: the card is said, time to answer out loud, then the answer, and one big tap. */
export const ByEar = ({ card, turn, left, answered, aside, onAnswer, onSkip, onClose }: {
  /** The card being said; none when all are done. */
  card: EarCard | undefined;
  /** Changes with every card, also when the same one comes back. */
  turn: string;
  left: string; answered: number; aside: number;
  onAnswer: (knew: boolean) => void; onSkip: () => void; onClose: () => void;
}) => {
  const { t, locale } = useI18n();
  const tx = EAR_TEXTS[locale];
  const box = useRef<HTMLDialogElement>(null);
  const [phase, setPhase] = useState<Phase>('front');
  const [paused, setPaused] = useState(false);
  const [wait, setWait] = useState<number>(() => { const n = Number(storage.get(WAIT_KEY)); return (WAITS as readonly number[]).includes(n) ? n : 7; });
  const lang = card ? cardLang(card, locale) : locale;
  useVoices(lang); // Draws again when the device's voices have loaded.
  const cloud = !!useCloudVoices();
  const natural = useMemo(() => { const v = voiceFor(lang, cloud); return !!v && 'cloud' in v; }, [lang, cloud]);

  const quiet = useRef<() => void>(() => {});
  const now = useRef({ wait, onSkip, cloud });
  now.current = { wait, onSkip, cloud };

  const run = (to: Phase) => {
    if (!card) return;
    quiet.current();
    setPhase(to);
    const later = (ms: number, then: () => void) => { const timer = setTimeout(then, ms); quiet.current = () => clearTimeout(timer); };
    if (to === 'think') { later(now.current.wait * 1000, () => run('back')); return; }
    if (to === 'tap') { later(TAP_MS, () => now.current.onSkip()); return; }
    const voice = (l: string) => voiceFor(l, now.current.cloud) ?? voiceFor(lang, now.current.cloud);
    quiet.current = sayAll(linesOf(card[to], lang), { voice, rate: 1, after: to === 'front' ? 500 : 150 }, () => run(to === 'front' ? 'think' : 'tap'));
  };

  useEffect(() => { const el = box.current; el?.showModal(); return () => el?.close(); }, []);
  useEffect(() => { if (!paused) run('front'); return () => { quiet.current(); quiet.current = () => {}; }; }, [turn]);
  useKeepAwake(!!card && !paused);

  // A pressed button can be gone in the next step: the keyboard goes on from the big one.
  const main = useRef<HTMLButtonElement>(null);
  useEffect(() => { const at = document.activeElement; if (!at || at === document.body || at === box.current) main.current?.focus({ preventScroll: true }); }, [phase, turn]);

  const shown = phase === 'back' || phase === 'tap';
  const press = () => {
    if (paused) { setPaused(false); run(shown ? 'back' : 'front'); } else { quiet.current(); setPaused(true); }
  };
  /** The answer keys appear where "Tell me the answer" was: a double tap must not count as one. */
  const revealed = useRef(0);
  const answer = (knew: boolean) => { if (Date.now() - revealed.current < 500) return; setPaused(false); quiet.current(); onAnswer(knew); };
  const reveal = () => { revealed.current = Date.now(); setPaused(false); run('back'); };
  const longer = () => { const next = WAITS[(WAITS.indexOf(wait as (typeof WAITS)[number]) + 1) % WAITS.length]; setWait(next); storage.set(WAIT_KEY, String(next)); };

  // The buttons of headphones and the lock screen.
  const keys = useRef({ press, next: () => {}, back: () => {} });
  keys.current = { press, next: () => (shown ? answer(true) : reveal()), back: () => (shown ? answer(false) : run('front')) };
  const setKeys = useCallback(() => {
    if (!('mediaSession' in navigator)) return () => {};
    const all: [MediaSessionAction, () => void][] = [
      ['play', () => keys.current.press()], ['pause', () => keys.current.press()], ['nexttrack', () => keys.current.next()], ['previoustrack', () => keys.current.back()],
    ];
    const set = (on: boolean) => all.forEach(([a, h]) => { try { navigator.mediaSession.setActionHandler(a, on ? h : null); } catch { /* unsupported */ } });
    set(true);
    return () => set(false);
  }, []);
  useEffect(setKeys, [setKeys]);

  const hint = paused || shown ? '' : tx.say;
  return (
    <dialog ref={box} aria-label={tx.title} onCancel={(e) => { e.preventDefault(); onClose(); }} data-phase={card ? phase : 'end'}
      className="m-0 h-dvh max-h-none w-screen max-w-none bg-brand-950 p-0 text-white backdrop:bg-brand-950">
      <div className="mx-auto flex h-full max-w-xl flex-col gap-3 px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-[max(0.75rem,env(safe-area-inset-top))]">
        <div className="flex items-center gap-3">
          <div className="min-w-0 flex-1"><h2 className="truncate font-display text-lg font-bold">{tx.title}</h2>{card && <p className="text-sm tabular-nums text-white/75">{left}</p>}</div>
          <button type="button" aria-label={tx.close} title={tx.close} onClick={onClose} className="flex size-12 shrink-0 items-center justify-center rounded-full bg-white/12 hover:bg-white/20"><X className="size-5" aria-hidden="true" /></button>
        </div>

        <div className="flex min-h-0 flex-1 flex-col overflow-y-auto" tabIndex={0} role="region" aria-label={tx.title}><div className="my-auto space-y-4 py-2 text-center [overflow-wrap:anywhere]">
          {card ? <>
            {!shown && <LiveWave expression={phase === 'think' ? 'thinking' : 'neutral'} size={96} className="mascot-live mx-auto [@media(max-height:36rem)]:hidden" />}
            <Rich text={card.front} className={cn('font-display font-bold', shown ? 'text-lg text-white/80' : 'text-2xl')} />
            {shown && <Rich text={card.back} className="rounded-3xl bg-white/10 px-4 py-4 text-xl" />}
          </> : <>
            <p className="font-display text-2xl font-bold">{tx.ended}</p>
            <p className="text-lg">{tx.answered(answered)}{aside > 0 && ` ${tx.aside(aside)}`}</p>
            <Button variant="sun" size="lg" autoFocus onClick={onClose}>{tx.close}</Button>
          </>}
        </div></div>

        {card && <>
          <p className="min-h-6 text-center text-white/85 [@media(max-height:30rem)]:hidden">{hint}</p>
          <div className="grid shrink-0 grid-cols-2 gap-3 [@media(max-height:30rem)]:grid-cols-3">
            <button ref={main} type="button" autoFocus onClick={press} className={cn(BIG, 'col-span-2 bg-white text-brand-800 [@media(max-height:30rem)]:col-span-1')}>
              {paused ? <Play className="size-9 rtl:-scale-x-100" weight="fill" aria-hidden="true" /> : <Pause className="size-9" weight="fill" aria-hidden="true" />}{paused ? t.podcasts.play : t.podcasts.pause}
            </button>
            {/* The same places for every card, so a thumb finds them without looking. */}
            {shown ? <>
              <button type="button" onClick={() => answer(false)} className={cn(BIG, 'bg-white/15')}><RotateCcw className="size-7" aria-hidden="true" />{t.lectures.again}</button>
              <button type="button" onClick={() => answer(true)} className={cn(BIG, 'bg-accent-400 text-brand-950')}><Check className="size-7" weight="bold" aria-hidden="true" />{t.lectures.knewIt}</button>
            </> : <button type="button" onClick={reveal} className={cn(BIG, 'col-span-2 bg-white/15')}>{tx.now}</button>}
          </div>
          <button type="button" onClick={longer} className="mx-auto flex min-h-11 shrink-0 items-center gap-2 rounded-full px-4 text-sm font-semibold text-white/85 hover:bg-white/10"><Timer className="size-4" aria-hidden="true" />{tx.think(wait)}</button>
          {natural && <p className="text-center text-xs text-white/75">{tx.phones}</p>}
        </>}
      </div>
    </dialog>
  );
};
