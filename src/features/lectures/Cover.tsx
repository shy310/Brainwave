import type { LectureSource } from '@shared/lectures';
import { cn } from '@/lib/cn';
import { KIND, PLAIN, type Tone } from './LectureThumb';

/** The same few numbers for the same lecture, so its cover never changes. */
const numbers = (id: string) => {
  let h = 2166136261; for (let i = 0; i < id.length; i++) h = Math.imul(h ^ id.charCodeAt(i), 16777619);
  return () => { h = Math.imul(h ^ (h >>> 15), 2246822507) ^ Math.imul(h ^ (h >>> 13), 3266489909); return ((h ^= h >>> 16) >>> 0) / 4294967296; };
};

/**
 * A lecture's cover: its subject's colour, and a picture of what went in (a sound, a film, pages), drawn from its own
 * number. No two look the same, so a student finds a lecture by its look. Decorative: kind and name are written beside it.
 */
export const Cover = ({ id, source, tone = PLAIN, className }: { id: string; source: LectureSource; tone?: Tone; className?: string }) => {
  const [c, d, l] = tone, kind = KIND[source] ?? 'document', n = numbers(id), x = 40 + n() * 240, y = n() * 200, r = 90 + n() * 50;
  const bars = kind === 'recording' ? Array.from({ length: 15 }, (_, i) => 10 + Math.abs(Math.sin(i * (0.5 + 0.02 * i) + x)) * 34 + n() * 22) : [];
  const tilt = (n() - 0.5) * 14, lines = kind === 'document' ? Array.from({ length: 5 }, () => 34 + n() * 42) : [];
  return (
    <svg viewBox="0 0 320 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true" className={cn('block aspect-[8/5] w-full rounded-[var(--radius-card)]', className)} style={{ background: d }}>
      <circle cx={x} cy={y} r={r} fill={c} />
      <circle cx={320 - x} cy={200 - y} r={r * 0.45} fill={c} opacity=".6" />
      {kind === 'recording' && <g className="cover-sound" stroke="#fff" strokeWidth="7" strokeLinecap="round">{bars.map((b, i) => <path key={i} d={`M${62 + i * 14} ${100 - b}v${b * 2}`} />)}</g>}
      {kind === 'video' && <>
        <g className="cover-play"><circle cx="160" cy="92" r="42" fill="#fff" /><path fill={d} d="M149 74v36c0 3 3.200 4.800 5.800 3.200l28-18c2.300-1.500 2.300-4.900 0-6.400l-28-18c-2.600-1.600-5.800.2-5.800 3.200z" /></g>
        <path stroke="#fff" strokeOpacity=".4" strokeWidth="6" strokeLinecap="round" d="M60 162h200" /><path stroke="#fff" strokeWidth="6" strokeLinecap="round" d={`M60 162h${40 + n() * 110}`} />
      </>}
      {kind === 'document' && <g transform={`rotate(${tilt} 160 100)`}>
        <g className="cover-back"><rect x="118" y="34" width="104" height="140" rx="10" fill={l} transform="rotate(8 160 100)" /></g>
        <g className="cover-front"><rect x="112" y="32" width="104" height="140" rx="10" fill="#fff" />
        <g stroke={c} strokeWidth="6" strokeLinecap="round"><path strokeWidth="9" stroke={d} d="M128 54h48" />{lines.map((w, i) => <path key={i} d={`M128 ${76 + i * 18}h${w}`} />)}</g></g>
      </g>}
    </svg>
  );
};
