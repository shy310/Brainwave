import { useId } from 'react';
import { NORTH, NORTH_R } from './land/north';
import { AXIS, litPath, phaseAt, yearAt } from '@shared/sky';

const SUN = '#febf46', NIGHT = '#1d3a78', SEA = '#3d98ff', LINE = '#dbeaff';
const spot = (at: number, r: number) => ({ x: Math.cos((at * Math.PI) / 180) * r, y: -Math.sin((at * Math.PI) / 180) * r });

/** A ball, one side of it lit. `phase` and `turn` say how much of the lit side we see, and where it is. */
const Ball = ({ r, phase, turn = 0, lit }: { r: number; phase: number; turn?: number; lit: string }) => (
  <>
    <circle r={r} fill={NIGHT} />
    <path d={litPath(r, phase)} fill={lit} transform={`rotate(${turn})`} />
    <circle r={r} fill="none" stroke="#fff" strokeOpacity="0.75" strokeWidth="0.35" />
  </>
);

/** Sunlight from the left: the sun itself is far too far away to fit. */
export const Sunlight = ({ from = 0 }: { from?: number }) => (
  <g stroke={SUN} strokeWidth="0.7" strokeLinecap="round" fill="none">
    {[9, 19.67, 30.33, 41].map((y) => <path key={y} d={`M${from},${y}h6M${from + 4.4},${y - 1.4}l1.6,1.4l-1.6,1.4`} />)}
  </g>
);

/** The Moon on its way round the Earth, seen from above. The Earth stands at 0,0. */
export const MoonRound = ({ at, r = 16.5, look = true, moon = true }: { at: number; r?: number; look?: boolean; moon?: boolean }) => {
  const m = spot(at, r);
  return (
    <>
      <circle r={r} fill="none" stroke={LINE} strokeOpacity="0.45" strokeWidth="0.35" strokeDasharray="1.2 1.2" />
      {look && <path d={`M${(m.x / r) * 5.6},${(m.y / r) * 5.6}L${(m.x / r) * (r - 3.6)},${(m.y / r) * (r - 3.6)}`} stroke={LINE} strokeOpacity="0.8" strokeWidth="0.4" strokeDasharray="0.2 1.1" strokeLinecap="round" />}
      <Ball r={4.6} phase={270} lit={SEA} />
      {moon && <g transform={`translate(${m.x} ${m.y})`} data-testid="moon"><Ball r={2.9} phase={270} lit="#fff6dc" /></g>}
    </>
  );
};

/** The Moon in our sky, around 0,0. Dark seas on it, so it looks like the one outside. */
export const MoonFace = ({ at, r }: { at: number; r: number }) => {
  const id = `moon-${useId().replace(/\W/g, '')}`;
  return (
    <>
      <circle r={r} fill="#17305f" />
      <clipPath id={id}><path d={litPath(r, phaseAt(at))} /></clipPath>
      <g clipPath={`url(#${id})`}>
        <circle r={r} fill="#fff6dc" />
        <g fill="#d9cda6" transform={`scale(${r / 10})`}><ellipse cx="-3.6" cy="-3.8" rx="3" ry="2.6" /><ellipse cx="2.2" cy="-4.4" rx="2.1" ry="1.7" /><ellipse cx="4.6" cy="-1.4" rx="2" ry="1.6" /><ellipse cx="-6" cy="0.8" rx="1.8" ry="3" /><ellipse cx="-2" cy="4" rx="2" ry="1.4" /></g>
      </g>
      <circle r={r} fill="none" stroke="#fff" strokeOpacity="0.4" strokeWidth={r / 40} />
    </>
  );
};

/** Where the little person lives: 35 degrees east. */
const HOME = 35;
/** Someone standing on the turning Earth, seen from above the North Pole. The land turns with them; the dark half stays where it is. */
export const DayRound = ({ at }: { at: number }) => (
  <>
    <circle r="13.5" fill={SEA} />
    <g transform={`rotate(${HOME - at}) scale(${13.5 / NORTH_R})`}><path d={NORTH} fill="#7fd6a0" stroke="#7fd6a0" strokeWidth="4" strokeLinejoin="round" data-testid="land" /></g>
    <path d="M0,-13.5A13.5,13.5 0 0 1 0,13.5Z" fill="#0a1c47" fillOpacity="0.72" />
    <circle r="13.5" fill="none" stroke="#fff" strokeOpacity="0.75" strokeWidth="0.35" />
    <path d="M-10.6,12.6A16.5,16.5 0 0 0 -2.9,16.2M-2.9,16.2l-1.7,-1.5M-2.9,16.2l-1.9,0.9" fill="none" stroke="#fff" strokeOpacity="0.8" strokeWidth="0.5" strokeLinecap="round" />
    <g transform={`rotate(${-at}) translate(13.5 0) rotate(90)`} data-testid="person">
      <path d="M0,0V-3.2M-1.6,-2.3H1.6" stroke={SUN} strokeWidth="1" strokeLinecap="round" /><circle cy="-4.8" r="1.6" fill={SUN} />
    </g>
  </>
);

/** What that person sees looking south: the sun comes up on the left, in the east. 40 wide and 28 high, from 0,0. */
export const DaySky = ({ at }: { at: number }) => {
  const h = ((at - 180) * Math.PI) / 180, high = Math.cos(h), day = Math.max(0, Math.min(1, (high + 0.25) / 0.6));
  return (
    <>
      <clipPath id="day-sky"><rect width="40" height="28" rx="3" /></clipPath>
      <g clipPath="url(#day-sky)">
        <rect width="40" height="28" fill="#0a1c47" />
        <g fill="#fff" fillOpacity={1 - day}>{[[6, 5], [13, 11], [19, 4], [26, 9], [33, 5], [36, 14], [9, 17]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="0.45" />)}</g>
        <rect width="40" height="28" fill="#80b8ff" fillOpacity={day} />
        <circle cx={20 + Math.sin(h) * 15} cy={22 - high * 16} r="3" fill={SUN} stroke="#fff" strokeOpacity="0.6" strokeWidth="0.4" />
        <rect y="22" width="40" height="6" fill={day > 0.5 ? '#2f7d5b' : '#17443a'} />
      </g>
      <rect width="40" height="28" rx="3" fill="none" stroke="#fff" strokeOpacity="0.4" strokeWidth="0.35" />
    </>
  );
};

/** The Earth with its leaning axis; the yellow end is the North Pole. */
const Leaning = ({ at, r }: { at: number; r: number }) => {
  const p = yearAt(at), tip = Math.hypot(AXIS.x, AXIS.y), turn = (Math.atan2(AXIS.x, -AXIS.y) * 180) / Math.PI;
  const x = (AXIS.x / tip) * r * 1.55, y = (AXIS.y / tip) * r * 1.55;
  return (
    <>
      <path d={`M${-x},${-y}L${x},${y}`} stroke="#fff" strokeWidth="0.55" strokeLinecap="round" />
      <Ball r={r} phase={p.phase} turn={p.turn} lit={SEA} />
      <path d={`M${-r},0A${r},${r * AXIS.flat} 0 0 0 ${r},0`} transform={`rotate(${turn})`} fill="none" stroke="#fff" strokeOpacity="0.55" strokeWidth="0.35" />
      <path d={`M${(x / 1.55) * 0.98},${(y / 1.55) * 0.98}L${x},${y}`} stroke={SUN} strokeWidth="0.9" strokeLinecap="round" /><circle cx={x} cy={y} r="0.9" fill={SUN} />
    </>
  );
};

/** The Earth's way round the sun, from a little above. The sun stands at 0,0. */
export const WAY = 34;
export const YearRound = ({ at }: { at: number }) => {
  const p = yearAt(at), earth = <g transform={`translate(${p.x * WAY} ${p.y * WAY})`} data-testid="earth"><Leaning at={at} r={5.3 + p.near * 0.7} /></g>;
  return (
    <>
      <ellipse rx={WAY} ry={yearAt(270).y * WAY} fill="none" stroke={LINE} strokeOpacity="0.45" strokeWidth="0.35" strokeDasharray="1.2 1.2" />
      {p.near < 0 && earth}
      <circle r="6.6" fill={SUN} fillOpacity="0.2" /><circle r="4.8" fill={SUN} />
      {p.near >= 0 && earth}
    </>
  );
};
