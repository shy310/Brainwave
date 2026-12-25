import { useId, useRef, type CSSProperties, type ReactNode } from 'react';
import { Spark, Sprout, useLive } from './Cast';
import { Ball } from './Scenes';

type P = [number, number];
const bez = (a: P, b: P, c: P, d: P, t: number): P => [0, 1].map((k) => a[k] * (1 - t) ** 3 + 3 * b[k] * t * (1 - t) ** 2 + 3 * c[k] * t * t * (1 - t) + d[k] * t ** 3) as P;
/** A shoot: one thing you still know. */
const Shoot = ({ at: [x, y], k, i }: { at: P; k: number; i: number }) => (
  <g transform={`translate(${x} ${y + 3}) scale(${k})`}><g className="shoot" style={{ '--i': i } as CSSProperties}>
    <path fill="none" stroke="#7be3a5" strokeWidth="5" strokeLinecap="round" d="M0 0C-2-14 2-22 0-36" /><path fill="#7be3a5" d="M0-14c10-12 20-12 26-8-4 10-14 14-26 8z" />
    <circle cy="-42" r="11" fill={i % 3 ? '#ff5a47' : '#ff86b3'} /><path fill={i % 3 ? '#cf2f3a' : '#dd3f83'} d="M10-46A11 11 0 0 1-6-33c8 1 16-4 16-13z" />
  </g></g>
);
/** Where Sprout stands: always on a hill, never over the title. */
const STANDS = { end: { x: 762, y: -92, width: 206, height: 240 }, start: { x: 128, y: 92, width: 190, height: 221 }, small: { x: 334, y: 18, width: 112, height: 130 } };
/**
 * The lecture's own idea as a landscape: you forget fast at first (the first hill drops), and each time you remember,
 * the next hill falls more slowly. What you still know grows on it.
 */
const HILLS: { a: P; b: P; c: P; d: P; grow: number[] }[] = [
  { a: [-10, 96], b: [30, 270], c: [120, 312], d: [300, 318], grow: [0.03, 0.1, 0.17, 0.27, 0.42, 0.8] },
  { a: [322, 108], b: [390, 200], c: [500, 246], d: [690, 254], grow: [0.3, 0.42, 0.55, 0.74, 0.93] },
  { a: [716, 100], b: [800, 142], c: [960, 164], d: [1210, 172], grow: [0.1, 0.22, 0.34, 0.46, 0.58, 0.7, 0.82, 0.93] },
];
const LAND = 'M-10 96C30 270 120 312 300 318C352 312 372 200 322 108C390 200 500 246 690 254C748 246 766 176 716 100C800 142 960 164 1210 172V520H-10z';
export const Memory = ({ box = '0 0 1200 350', friend = 'end' }: { box?: string; friend?: 'end' | 'start' | 'small' }) => {
  const ref = useRef<HTMLSpanElement>(null); useLive(ref);
  return (
    <span className="art memory" ref={ref}>
      <svg viewBox={box} preserveAspectRatio="xMidYMax slice" aria-hidden="true">
        <path fill="#ff9f80" d="M-10 230C80 190 170 120 330 112c-34 20-30 50 10 60 110 28 220 10 330-40 80-36 150-56 230-52-30 20-24 48 20 56 100 18 200 6 300-20v400H-10z" />
        <path fill="#0b7f5a" d={LAND} />
        <path fill="#075c42" d="M322 108c50 92 30 204-22 210-24 1-50 0-74-3 60 0 92-24 104-70 12-44 8-92-8-137zM716 100c50 76 32 146-26 154-26-1-50-3-72-6 58-2 88-18 100-52 10-32 8-66-2-96z" />
        <path fill="#1fb866" d="M-10 96C30 270 120 312 300 318c-150 14-250-10-310-90zM322 108C390 200 500 246 690 254c-160 16-290-20-352-92 0-20-6-38-16-54zM716 100c84 42 244 64 494 72-220 22-400 6-484-32 0-14-4-28-10-40z" />
        {HILLS.map((h, j) => h.grow.map((t, i) => <Shoot key={`${j}${i}`} at={bez(h.a, h.b, h.c, h.d, t)} k={0.9 + ((i * 7 + j) % 4) * 0.1} i={i + j * 3} />))}
        <svg {...STANDS[friend]} overflow="visible"><Sprout /></svg>
      </svg>
    </span>
  );
};
const Leafy = () => {
  const ref = useRef<HTMLSpanElement>(null); useLive(ref);
  return (
    <span className="art leafy" ref={ref}><svg viewBox="0 0 300 400" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <path fill="#0a6b4c" d="M0 300C60 240 160 210 260 190c-20 30-10 60 40 70v160H0z" />
      <path fill="#1fb866" d="M20 400C10 290 90 200 270 170c-26 40-8 70-40 130-38 74-120 100-210 100z" /><path fill="#0f9a5e" d="M270 170c-26 40-8 70-40 130-38 74-120 100-210 100 100-24 160-70 190-140 16-38 26-66 60-90z" />
      <path fill="none" stroke="#7be3a5" strokeWidth="7" strokeLinecap="round" d="M30 396C70 330 130 270 222 212M98 312c-6-22-4-40 4-58M146 268c-4-18 0-32 8-46M110 300c26 6 50 4 72-6" />
      {[[70, 226, 12], [120, 190, 8], [196, 150, 14], [48, 280, 7]].map(([x, y, r], i) => <g key={x} className="bubble" style={{ '--i': i } as CSSProperties}><Ball x={x} y={y} r={r} c="cream" /></g>)}
    </svg></span>
  );
};
const Falling = () => {
  const ref = useRef<HTMLSpanElement>(null); useLive(ref);
  return (
    <span className="art falling" ref={ref}><svg viewBox="0 0 300 400" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <path fill="#e07a3a" d="M0 280c50-30 130-50 210-56-18 22-10 44 90 48v140H0z" /><path fill="#ad4a22" d="M0 342c100-14 200-14 300 0v70H0z" />
      {[[34, 74], [82, 62], [128, 42], [172, 18], [214, 0], [252, 0]].map(([x, a], i) => <g key={x} transform={`translate(${x} 344) rotate(${a})`}><rect x="-20" y="-92" width="20" height="92" rx="5" fill="#a1489c" /><path fill="#6d2478" d="M-7-92h2a5 5 0 0 1 5 5v82a5 5 0 0 1-5 5h-10c8-26 10-60 8-92z" /><circle cx="-13" cy="-70" r="3.500" fill="#fff" />{i % 2 === 0 && <circle cx="-13" cy="-24" r="3.500" fill="#fff" />}</g>)}
    </svg></span>
  );
};
/** How far you got, as water that rises at the foot of the picture. */
const Water = ({ part }: { part: number }) => {
  const id = useId();
  return <svg className="water" style={{ '--part': part } as CSSProperties} viewBox="0 0 300 200" preserveAspectRatio="none" aria-hidden="true"><clipPath id={id}><path d="M0 0h300v200H0z" /></clipPath><g clipPath={`url(#${id})`}><path className="swell" fill="#6db6ff" d="M-150 14q37.500-16 75 0t75 0 75 0 75 0 75 0 75 0V200h-450z" /><path className="swell b" fill="#1482ff" d="M-150 24q37.500-16 75 0t75 0 75 0 75 0 75 0 75 0V200h-450z" /></g></svg>;
};

const LOOK: { bg: string; sh: string; ink: string; art: ReactNode }[] = [
  { bg: '#ffd3bd', sh: '#ff9a7c', ink: '#1c1440', art: <Memory box="262 14 300 262" friend="small" /> },
  { bg: '#0b7f5a', sh: '#064a35', ink: '#ffffff', art: <Leafy /> },
  { bg: '#f6ab74', sh: '#e07a3a', ink: '#1c1440', art: <Falling /> },
];
/** A lecture as a book. The curl at the top is empty until it's finished; then the spark sits in it. */
export const Cover = ({ i, title, part }: { i: number; title: string; part: number }) => (
  <span className="curlbox cover" style={{ '--bg': LOOK[i].bg, '--sh': LOOK[i].sh, '--on': LOOK[i].ink, viewTransitionName: i ? undefined : 'lecture' } as CSSProperties}>
    <span className={`curl look${i}`}>{LOOK[i].art}{part < 1 && <Water part={part} />}<b>{title}</b><i className="spine" /></span>
    {part >= 1 && <Spark />}
  </span>
);
