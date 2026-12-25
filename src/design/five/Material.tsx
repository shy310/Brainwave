import type { Group, Kind } from './texts';

const TONES = { violet: ['#6d5ce8', '#4a3bc0', '#d9d4ff'], sky: ['#1a9be8', '#0b6fc0', '#c9eaff'], rose: ['#e0589a', '#b23374', '#ffd6e8'] } as const;
export type Tone = Group['tone'];
/** Everything looks like what it is: a sound, a film, a page, a folder. */
export const Thumb = ({ kind, tone }: { kind: Kind; tone: Tone }) => {
  const [c, d, l] = TONES[tone];
  return (
    <svg className={`thumb is-${kind}`} viewBox="0 0 64 48" aria-hidden="true">
      {kind === 'recording' && <><rect width="64" height="48" rx="8" fill={d} /><path stroke="#fff" strokeWidth="3.600" strokeLinecap="round" d="M11 21v6M18 15v18M25 19v10M32 9v30M39 16v16M46 12v24M53 21v6" /></>}
      {kind === 'video' && <><rect width="64" height="48" rx="8" fill={c} /><path fill="#fff" d="M26 12.500v18c0 1.600 1.700 2.600 3.100 1.800l14.600-9c1.300-.8 1.300-2.800 0-3.600l-14.600-9c-1.400-.8-3.100.2-3.100 1.800z" /><path stroke={l} strokeWidth="3" strokeLinecap="round" d="M8 41h48" /><path stroke="#fff" strokeWidth="3" strokeLinecap="round" d="M8 41h34" /></>}
      {kind === 'document' && <><path fill="#fff" stroke={c} strokeWidth="2.400" strokeLinejoin="round" d="M15 5a3 3 0 0 1 3-3h20l11 11v30a3 3 0 0 1-3 3H18a3 3 0 0 1-3-3z" /><path fill={l} stroke={c} strokeWidth="2.400" strokeLinejoin="round" d="M38 2v8a3 3 0 0 0 3 3h8z" /><path stroke={c} strokeWidth="2.800" strokeLinecap="round" d="M22 15h9M22 23h20M22 30h20M22 37h13" /></>}
      {kind === 'folder' && <><path fill={d} d="M4 11a5 5 0 0 1 5-5h14l6 6h26a5 5 0 0 1 5 5v8H4z" /><path fill="#fff" d="M12 15h40v14H12z" /><path fill={c} d="M4 20h56v20a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5z" /></>}
    </svg>
  );
};
