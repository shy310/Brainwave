import { useMemo, type ReactNode } from 'react';
import { cn } from '@/lib/cn';
import { DARKEST, LIGHT } from '@shared/mothGame';
import { seeded } from '@shared/numbers';

const PALE = [226, 218, 199], BLACK = [44, 39, 36];
/** The colour of a shade from 0 to 6. The bark is painted with the same scale, so a moth of the bark's shade really is hard to see. */
export const inkOf = (shade: number) => `rgb(${PALE.map((c, i) => Math.round(c + ((BLACK[i] - c) * shade) / DARKEST)).join(' ')})`;

/** A moth with open wings, seen from above. */
export const MothShape = ({ shade, className }: { shade: number; className?: string }) => {
  const ink = inkOf(shade), line = inkOf(shade > 3 ? shade - 1.1 : shade + 1.1);
  return (
    <svg viewBox="0 0 60 44" className={cn('block', className)} aria-hidden="true">
      <path d="M30 14C24 5 9 3 2 8c0 10 6 16 14 18c-3 5-1 12 5 13c5 0 8-5 9-11c1 6 4 11 9 11c6-1 8-8 5-13c8-2 14-8 14-18c-7-5-22-3-28 6z" fill={ink} />
      <path d="M7 12q9 1 15 9M53 12q-9 1-15 9M19 31q5-1 8-5M41 31q-5-1-8-5M13 9q7 2 11 8M47 9q-7 2-11 8" fill="none" stroke={line} strokeWidth="1.5" strokeLinecap="round" />
      <path d="M30 11v21" stroke={line} strokeWidth="4" strokeLinecap="round" />
      <path d="M29 10q-3-6-8-7M31 10q3-6 8-7" fill="none" stroke={line} strokeWidth="1.2" strokeLinecap="round" />
    </svg>
  );
};

/** The trunk, close up: ridges and lichen spots in the shades of the moths. */
export const Bark = ({ shade, children, className }: { shade: number; children?: ReactNode; className?: string }) => {
  const { ridges, spots } = useMemo(() => {
    const rand = seeded('bark');
    return {
      ridges: Array.from({ length: 22 }, (_, i) => {
        const x = i * 19 + rand() * 12, y = rand() * 300, long = 60 + rand() * 150;
        return { d: `M${x} ${y}q${rand() * 14 - 7} ${long / 2} ${rand() * 8 - 4} ${long}`, w: 1.5 + rand() * 3, off: rand() * 1.8 - 0.6 };
      }),
      spots: Array.from({ length: 34 }, () => ({ x: rand() * 400, y: rand() * 400, r: 5 + rand() * 14, off: rand() * 1.6 - 0.8 })),
    };
  }, []);
  const at = (off: number) => inkOf(Math.max(0, Math.min(DARKEST, shade + off)));
  return (
    <div className={cn('relative overflow-hidden rounded-[1.25rem]', className)} style={{ backgroundColor: inkOf(shade) }} data-bark={shade === LIGHT ? 'light' : 'dark'}>
      <svg viewBox="0 0 400 400" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 size-full" aria-hidden="true">
        {spots.map((s, i) => <ellipse key={i} cx={s.x} cy={s.y} rx={s.r * 1.3} ry={s.r} fill={at(s.off)} />)}
        {ridges.map((r, i) => <path key={i} d={r.d} fill="none" stroke={at(r.off)} strokeWidth={r.w} strokeLinecap="round" />)}
      </svg>
      {children}
    </div>
  );
};
