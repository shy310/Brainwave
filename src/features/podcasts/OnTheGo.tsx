import { useEffect, useRef, type ReactNode } from 'react';
import { Pause, Play, RotateCcw, Star, X } from '@/ui/icons';
import { useT } from '@/i18n';
import { cn } from '@/lib/cn';
import { Button } from '@/ui/Button';
import { useKeepAwake } from '@/features/lectures/useKeepAwake';
import type { MomentTexts } from './momentTexts';

/** A button that can be hit without looking. */
const BIG = 'flex flex-col items-center justify-center rounded-3xl text-center font-bold leading-tight transition-transform duration-150 active:scale-[0.97]';

/** The player for walking, the bus and the gym: three big buttons, and the screen stays on. */
export const OnTheGo = ({ tx, title, chapter, time, done, speaking, ended, asking, marks, justMarked, onPress, onAgain, onMark, onClose, children }: {
  tx: MomentTexts; title: string; chapter: string; time: string; /** 0–1 */ done: number;
  speaking: boolean; ended: boolean; /** The hosts wait for an answer: the buttons make room for it. */ asking: boolean; marks: number; justMarked: boolean;
  onPress: () => void; onAgain: () => void; onMark: () => void; onClose: () => void;
  /** What is being said, or the question to answer. */ children: ReactNode;
}) => {
  const t = useT();
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => { const el = ref.current; el?.showModal(); return () => el?.close(); }, []);
  useKeepAwake(speaking);
  const big = cn(BIG, asking ? 'min-h-16 gap-1 px-1.5 py-2 text-sm' : 'min-h-20 gap-1.5 p-3 text-lg [@media(min-height:44rem)]:min-h-28');
  const half = asking ? 'col-span-2' : 'col-span-3 [@media(max-height:30rem)]:col-span-2';
  const Main = ended ? RotateCcw : speaking ? Pause : Play;
  return (
    <dialog ref={ref} aria-label={tx.go} onCancel={(e) => { e.preventDefault(); onClose(); }} data-testid="go"
      className="m-0 h-dvh max-h-none w-screen max-w-none bg-brand-950 p-0 text-white backdrop:bg-brand-950">
      <div className="mx-auto flex h-full max-w-xl flex-col gap-3 px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-[max(0.75rem,env(safe-area-inset-top))]">
        <div className="flex items-center gap-3">
          <div className="min-w-0 flex-1"><h2 className="truncate font-display text-lg font-bold" dir="auto">{chapter || title}</h2><p className="text-sm tabular-nums text-white/75"><bdi dir="ltr">{time}</bdi></p></div>
          <button type="button" aria-label={tx.close} title={tx.close} onClick={onClose} className="flex size-12 shrink-0 items-center justify-center rounded-full bg-white/12 hover:bg-white/20"><X className="size-5" aria-hidden="true" /></button>
        </div>
        <div className="h-1.5 shrink-0 overflow-hidden rounded-full bg-white/20" aria-hidden="true"><div className="h-full origin-left bg-accent-400 transition-transform duration-300 rtl:origin-right" style={{ transform: `scaleX(${done})` }} /></div>

        <div className="flex min-h-0 flex-1 flex-col overflow-y-auto"><div className="my-auto py-2">
          {ended ? (
            <div className="space-y-4 text-center"><p className="font-display text-2xl font-bold">{t.podcasts.finished}</p>
              {marks > 0 && <><p className="text-lg">{tx.title(marks)}. {tx.body}</p><Button variant="sun" size="lg" onClick={onClose}>{tx.close}</Button></>}</div>
          ) : children}
        </div></div>

        {!ended && !asking && <p className="min-h-10 text-center text-sm text-white/80 [@media(max-height:30rem)]:hidden">{marks === 0 ? tx.hint : 'mediaSession' in navigator ? tx.phones : ''}</p>}
        <p role="status" className="sr-only">{justMarked ? tx.marked : ''}</p>
        <div className="grid shrink-0 grid-cols-6 gap-3">
          <button type="button" autoFocus onClick={onPress} className={cn(big, 'bg-white text-brand-800', ended ? 'col-span-6' : asking ? 'col-span-2' : 'col-span-6 [@media(max-height:30rem)]:col-span-2')}>
            <Main className={cn(asking ? 'size-6' : 'size-10', 'rtl:data-[play]:-scale-x-100')} data-play={Main === Play || undefined} weight="fill" aria-hidden="true" />{ended ? t.podcasts.replay : speaking ? t.podcasts.pause : t.podcasts.play}
          </button>
          {!ended && <><button type="button" onClick={onAgain} className={cn(big, half, 'bg-white/15')}><RotateCcw className={asking ? 'size-5' : 'size-7'} aria-hidden="true" />{tx.again}</button>
          <button type="button" onClick={onMark} className={cn(big, half, 'bg-accent-400 text-brand-950')}>
            <Star key={marks} className={cn(asking ? 'size-5' : 'size-7', justMarked && 'animate-pop-in')} weight={justMarked ? 'fill' : 'bold'} aria-hidden="true" />{justMarked ? tx.marked : tx.mark}
          </button></>}
        </div>
      </div>
    </dialog>
  );
};
