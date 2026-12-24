import { useCallback, useEffect, useRef, useState } from 'react';
import { Tree } from '@phosphor-icons/react/dist/csr/Tree';
import { ArrowRight, Check, House, X } from '@/ui/icons';
import { cn } from '@/lib/cn';
import { LiveWave } from '@/ui/LiveWave';
import { reducedMotion } from '@/ui/motion';
import { FAR, SECONDS, TRIP_ROUNDS, placeAt, type Trip } from '@shared/tripGame';
import type { TripTexts } from './tripTexts';

// What the three ways to play "Draw the walk" have in common.

export const card = 'rounded-[var(--radius-card)] bg-surface p-4 shadow-[var(--shadow-soft)] sm:p-5';
export const board = 'rounded-[var(--radius-card)] bg-[#0b2559] p-3 text-white shadow-[var(--shadow-soft)] sm:p-5';
export const Mark = ({ ok }: { ok: boolean }) => (
  <span className={cn('flex size-8 shrink-0 items-center justify-center rounded-full text-white', ok ? 'bg-emerald-600' : 'bg-coral-600')} aria-hidden="true">
    {ok ? <Check className="size-5" weight="bold" /> : <X className="size-5" weight="bold" />}
  </span>
);
export const Onward = () => <ArrowRight className="size-5 rtl:-scale-x-100" aria-hidden="true" />;

export interface RoundProps { n: number; trip: Trip; tx: TripTexts; onFirst: () => void; onNext: () => void }


export const Heading = ({ n, title, body, later, tx }: { n: number; title: string; body: string; /** On a short phone the second line waits until it is needed. */ later?: boolean; tx: TripTexts }) => {
  const head = useRef<HTMLHeadingElement>(null);
  useEffect(() => { if (n > 0) head.current?.focus({ preventScroll: true }); }, [n]);
  return (
    <div>
      <div className="short:flex short:items-baseline short:gap-2">
        <p className="shrink-0 text-sm text-muted">{tx.step(n + 1, TRIP_ROUNDS)}</p>
        <h2 ref={head} tabIndex={-1} className="text-balance font-display text-xl font-bold outline-none short:text-lg sm:text-2xl">{title}</h2>
      </div>
      <p className={cn('mt-1 text-muted short:text-sm', later && 'short:hidden')}>{body}</p>
    </div>
  );
};

/** Six real seconds. With less motion the walkers step once a second instead of gliding. */
export const useWalk = () => {
  const [t, setT] = useState<number | null>(null);
  const stop = useRef<() => void>(() => {});
  useEffect(() => () => stop.current(), []);
  const start = useCallback((onEnd: () => void) => {
    stop.current();
    const began = performance.now(), calm = reducedMotion();
    let id = 0, timer: ReturnType<typeof setTimeout> | undefined;
    stop.current = () => { cancelAnimationFrame(id); clearTimeout(timer); };
    const tick = () => {
      const s = Math.min(SECONDS, (performance.now() - began) / 1000);
      setT(calm ? Math.floor(s + 0.02) : s);
      if (s >= SECONDS) { onEnd(); return; }
      if (calm) timer = setTimeout(tick, 1000 - ((performance.now() - began) % 1000)); else id = requestAnimationFrame(tick);
    };
    setT(0);
    tick();
  }, []);
  const clear = useCallback(() => { stop.current(); setT(null); }, []);
  return { t, start, clear };
};

/** The path from home to the tree, seen from the side. A footprint stays for every second, so a fast walk leaves them far apart. */
export const Path = ({ walkers, t, tx }: { walkers: { who: 'wave' | 'you'; trip: Trip; waits?: boolean }[]; t: number | null; tx: TripTexts }) => {
  /** Somebody who walks past the tree or the house stops just outside. */
  const left = (m: number) => `${Math.max(-6, Math.min(106, (m / FAR) * 100))}%`;
  return (
    <div dir="ltr" className="px-2 pb-1" data-testid="path" aria-hidden="true">
      <div className="mx-6 space-y-1">
        {walkers.map(({ who, trip, waits }) => { const now = waits ? null : t; return (
          <div key={who} className="relative h-12 short:h-10" data-walker={who}>
            <span className="absolute inset-x-0 bottom-1.5 h-1 rounded-full bg-white/25" />
            {now !== null && trip.slice(0, Math.floor(now) + 1).map((m, s) => {
              const before = trip.slice(0, s).filter((x) => x === m).length;
              return <span key={s} className={cn('absolute size-2 -translate-x-1/2 rounded-full', who === 'wave' ? 'bg-accent-400' : 'bg-[#80b8ff]')} style={{ left: left(m), bottom: `${4 + before * 8}px` }} />;
            })}
            <span className="absolute bottom-2 -translate-x-1/2" style={{ left: left(placeAt(trip, now ?? 0)) }}>
              {who === 'wave' ? <LiveWave expression="happy" size={36} /> : (
                <svg viewBox="0 0 36 36" className="size-8"><circle cx="18" cy="18" r="15" fill="#80b8ff" stroke="#fff" strokeWidth="2.5" /><circle cx="13" cy="16" r="2.4" fill="#0b2559" /><circle cx="23" cy="16" r="2.4" fill="#0b2559" /><path d="M12 22q6 5 12 0" fill="none" stroke="#0b2559" strokeWidth="2.2" strokeLinecap="round" /></svg>
              )}
            </span>
          </div>
        ); })}
      </div>
      <div className="flex items-center justify-between text-sm font-semibold">
        <span className="inline-flex items-center gap-1.5"><House className="size-5" weight="fill" />{tx.home}</span>
        <span className="tabular-nums">{t === null ? '' : tx.now(Math.floor(t))}</span>
        <span className="inline-flex items-center gap-1.5">{tx.tree}<Tree className="size-5" weight="fill" aria-hidden="true" /></span>
      </div>
    </div>
  );
};
