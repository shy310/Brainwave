import { Play } from '@/ui/icons';
import { cn } from '@/lib/cn';
import type { MediaKind } from '@shared/media';

/** A stable number from a string, so each video or episode keeps the same cover. */
const hash = (s: string) => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0; };

/** Solid blues that carry white; which one is chosen by the id. */
const FIELDS = ['#0064e6', '#16397d', '#0b6fc0', '#3a48c4'];

/** The cover of a video lesson (16:9: what is drawn on the board) or an episode (square: two voices). Chosen from the id, so covers differ but never change. Decorative. */
export const Cover = ({ kind, seed, plain, className }: { kind: MediaKind; seed: string; /** Without the play mark: there is a button beside it. */ plain?: boolean; className?: string }) => {
  const h = hash(seed), bit = (i: number, of: number) => (h >>> (i % 24)) % of;
  return (
    <div className={cn('relative overflow-hidden text-white', kind === 'video' ? 'aspect-video' : 'aspect-square', className)} style={{ background: FIELDS[h % 4] }} aria-hidden="true">
      {kind === 'podcast' ? (
        <svg viewBox="0 0 100 100" className="absolute inset-0 size-full">
          <path fill="#fff" d="M14 26a7 7 0 0 1 7-7h38a7 7 0 0 1 7 7v17a7 7 0 0 1-7 7H29l-10 8v-9a7 7 0 0 1-5-6.700z" />
          <path fill="#bcd3f8" d="M86 55a7 7 0 0 0-7-7H43a7 7 0 0 0-7 7v16a7 7 0 0 0 7 7h28l10 8v-9a7 7 0 0 0 5-6.700z" />
          {[0, 1].map((r) => <g key={r} stroke={FIELDS[h % 4]} strokeWidth="3.6" strokeLinecap="round">{Array.from({ length: 5 }, (_, i) => { const x = (r ? 47 : 26) + i * 7, y = r ? 63 : 34.500, k = 2.500 + bit(i * 3 + r * 5, 6); return <path key={i} d={`M${x} ${y - k}v${k * 2}`} />; })}</g>)}
        </svg>
      ) : (
        <svg viewBox="0 0 160 90" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 size-full" fill="none" stroke="#fff" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round">
          {h % 3 === 0 && <><path strokeOpacity=".45" d="M24 16v52h70" /><path d={`M30 62c14-2 18-${20 + bit(5, 20)} 32-${24 + bit(8, 14)}s16 ${10 + bit(3, 16)} 28 ${bit(6, 10)}`} /><path strokeOpacity=".6" d="M112 26h26M112 38h20M112 50h24" /></>}
          {h % 3 === 1 && <><circle cx="42" cy="42" r="13" /><circle cx={80 + bit(4, 8)} cy={24 + bit(7, 12)} r="9" /><circle cx={78 + bit(9, 10)} cy="62" r="7" /><path strokeOpacity=".6" d={`M54 37l${17 + bit(4, 8)}-${7 - bit(7, 5)}M54 48l${17 + bit(9, 8)} 11M112 28h28M112 40h18`} /></>}
          {h % 3 === 2 && <>{[0, 1, 2, 3].map((i) => { const y = 14 + bit(i * 4, 34); return <path key={i} fill={i === h % 4 ? '#fff' : undefined} d={`M${26 + i * 18} 68V${y}h10V68z`} />; })}<path strokeOpacity=".6" d="M20 70h78M112 30h26M112 42h16" /></>}
        </svg>
      )}
      {kind === 'video' && !plain && (
        <span className="absolute bottom-2.5 end-2.5 flex size-11 items-center justify-center rounded-full bg-white text-brand-950"><Play className="size-5 rtl:-scale-x-100" weight="fill" /></span>
      )}
    </div>
  );
};
