import { cn } from '@/lib/cn';
import { useT } from '@/i18n';
import { WaveStill } from '@/wave/Still';
import type { Feeling } from '@/wave/bus';
import { DEEPEST, SIGHTS } from './dive';

/** Pixels per metre: a 300 m dive moves the water 90 px. */
const PX = 0.3;
const MID = 104;

/**
 * The water, from the surface to 3,000 m. Wave stays in the middle and the sea
 * moves past, getting darker at the depths where real light runs out. Each
 * sight waits at its true depth. Decorative: the words next to it say it all.
 */
export const DiveScene = ({ depth, face }: { depth: number; face: Feeling }) => {
  const t = useT().game.dive;
  return (
    <div className="relative h-52 overflow-hidden rounded-[var(--radius-card)] bg-brand-950 text-white shadow-[var(--shadow-soft)]" dir="ltr">
      <div aria-hidden="true" className="absolute inset-x-0 top-0 transition-transform duration-[900ms] ease-[var(--ease-out)] motion-reduce:transition-none"
        style={{ height: DEEPEST * PX + 320, transform: `translateY(${-depth * PX}px)`, background: `linear-gradient(#dbeaff 0, #dbeaff ${MID - 30}px, #3d98ff ${MID - 28}px, #0064e6 ${MID + 60}px, #0b2559 ${MID + 300}px, #061533 100%)` }}>
        <svg className="absolute inset-x-0 h-5 w-full" style={{ top: MID - 44 }} preserveAspectRatio="none" viewBox="0 0 400 20"><path d="M0 12 Q25 2 50 12 T100 12 T150 12 T200 12 T250 12 T300 12 T350 12 T400 12 V20 H0Z" fill="#3d98ff" /></svg>
        {/* Below 1,000 m the only light is the animals' own. */}
        {Array.from({ length: 34 }, (_, i) => (
          <span key={i} className="absolute size-1 rounded-full bg-accent-400" style={{ top: MID + 1050 * PX + i * 18, left: `${(i * 37 + 11) % 97}%`, opacity: 0.25 + ((i * 7) % 5) / 9 }} />
        ))}
        {Array.from({ length: DEEPEST / 100 }, (_, i) => (
          <span key={i} className={cn('absolute start-0 h-px bg-white/50', i % 5 === 4 ? 'w-6' : 'w-3')} style={{ top: MID + (i + 1) * 100 * PX }} />
        ))}
        {SIGHTS.map((s) => (
          <span key={s.id} className={cn('absolute flex max-w-[34%] items-center gap-1.5 text-xs font-semibold leading-tight transition-opacity duration-500', depth >= s.at ? 'opacity-100' : 'opacity-50')} style={{ top: MID + s.at * PX - 8, right: 14 }}>
            <span dir="auto" className="min-w-0">{depth >= s.at ? t.sights[s.id][0] : '?'}</span>
            <span className="size-2.5 shrink-0 rounded-full bg-accent-400" />
          </span>
        ))}
      </div>
      <span className="absolute left-1/2 -translate-x-1/2" style={{ top: MID - 46 }}><WaveStill feeling={face} size={84} /></span>
      <p className="absolute bottom-3 left-4 rounded-xl bg-brand-950/70 px-3 py-1 text-sm font-bold tabular-nums"><span className="sr-only">{t.depth}: </span><span dir="auto">{t.m(depth)}</span></p>
    </div>
  );
};
