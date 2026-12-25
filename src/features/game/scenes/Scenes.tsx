import { useId, useRef, type CSSProperties, type ReactNode } from 'react';
import type { FreeGame } from '@/features/game/shelf';
import { useLive } from './useLive';
import './scenes.css';

/** Each colour with its light and its shade (DESIGN.md). Yellow is missing on purpose: it means "finished". */
const C = {
  blue: ['#1482ff', '#0a48df', '#6db6ff'], coral: ['#ef5f9b', '#c23a78', '#f9a3c8'], green: ['#3db8ff', '#0f86d6', '#9addff'],
  sea: ['#2a6be0', '#1a3fa8', '#84aaf5'], clay: ['#5a6df0', '#3a48c4', '#a3aefb'], violet: ['#7d5cf5', '#5433cf', '#b09cff'],
  pink: ['#b9a2ff', '#8a6fe6', '#ddd2ff'], plum: ['#8b5cd6', '#5f36a6', '#c0a0f0'], cream: ['#eaf3ff', '#bcd3f5', '#ffffff'], ink: ['#14316f', '#0b2559', '#34559c'],
} as const;
type Tone = keyof typeof C;

/** A ball in the light of this world, with Wave's crescent. */
export const Ball = ({ x, y, r, c, children, className }: { x: number; y: number; r: number; c: Tone; children?: ReactNode; className?: string }) => {
  const at = (deg: number, k = 1) => `${(x + r * k * Math.cos((deg * Math.PI) / 180)).toFixed(1)} ${(y + r * k * Math.sin((deg * Math.PI) / 180)).toFixed(1)}`;
  return (
    <g className={className}>
      <circle cx={x} cy={y} r={r} fill={C[c][0]} />{children}
      <path fill={C[c][1]} d={`M${at(-22)}A${r} ${r} 0 0 1 ${at(158)}A${r * 1.16} ${r * 1.16} 0 0 0 ${at(-22)}`} />
      <path fill={C[c][2]} d={`M${at(172)}A${r} ${r} 0 0 1 ${at(278)}A${r * 1.02} ${r * 1.02} 0 0 0 ${at(172)}`} />
    </g>
  );
};
/** A block in the same light. */
export const Block = ({ x, y, w, h, r = 8, c, children, className, style }: { x: number; y: number; w: number; h: number; r?: number; c: Tone; children?: ReactNode; className?: string; style?: CSSProperties }) => {
  const q = Math.min(r, w / 2, h / 2), t = Math.min(w, h) * 0.17;
  return (
    <g className={className} style={style}>
      <rect x={x} y={y} width={w} height={h} rx={q} fill={C[c][0]} />
      <path fill={C[c][1]} d={`M${x + w} ${y + q}V${y + h - q}q0 ${q}-${q} ${q}H${x + q}q-${q} 0-${q}-${q}c${t} ${t * 0.5} ${t * 2} ${q - t} ${q + t} ${q - t}H${x + w - t - q}q${q} 0 ${q}-${q}V${y + q + t}q0-${t} ${t}-${t}z`} />
      {children}
    </g>
  );
};
const say = (x: number, y: number, size: number, text: string, fill = '#fff', className?: string) => <text className={className} x={x} y={y} fontSize={size} textAnchor="middle" fontWeight="900" fill={fill}>{text}</text>;
/** Land with one crest that curls over, like the top of Wave's head. */
export const Crest = ({ c, s, y = 0, flip }: { c: string; s: string; y?: number; flip?: boolean }) => (
  <g transform={flip ? `translate(200 ${y}) scale(-1 1)` : `translate(0 ${y})`}><path fill={c} d="M-20 170V118C20 92 70 60 124 58c-16 12-20 26-8 34 14 10 50 8 104 8v70z" /><path fill={s} d="M124 58c-22 8-36 22-34 36 2 16 30 20 62 14-22-2-30-8-36-16-10-10-8-22 8-34z" /></g>
);

const SCENES: Record<FreeGame, [bg: string, art: ReactNode]> = {
  where: ['#9addff', <><Globe key="g" x={100} y={92} r={50} /><g className="s-pin"><path fill="#c23a78" d="M112 76c-14-16-20-24-20-33a20 20 0 0 1 40 0c0 9-6 17-20 33z" /><circle cx="112" cy="43" r="7" fill="#fff" /></g></>],
  numbers: ['#5f36a6', <><path fill="#541a63" d="M-140 116c130 6 290-22 480-2v90h-480z" /><g className="s-sum"><Ball className="s-sum-a" x={52} y={92} r={25} c="coral">{say(52, 101, 27, '3')}</Ball><Ball className="s-sum-b" x={142} y={92} r={25} c="pink">{say(142, 101, 27, '8')}</Ball>{say(97, 102, 26, '×', '#fff', 's-sum-x')}<Ball className="s-sum-c" x={97} y={84} r={34} c="violet">{say(97, 96, 34, '24')}</Ball></g></>],
  sides: ['#84aaf5', <><path fill="#1a5fd0" d="M-140 122c130 6 290-22 480-2v90h-480z" /><path fill="#1a3fa8" d="M94 78h12l8 52H86z" /><g className="s-beam"><rect x="26" y="72" width="148" height="9" rx="4.5" fill="#0b2559" /><Ball x={44} y={56} r={16} c="coral" /><Ball x={68} y={62} r={10} c="cream" /><Ball x={132} y={62} r={10} c="cream" /><Ball x={156} y={56} r={16} c="coral" /></g><g className="s-late"><Ball x={108} y={63} r={9} c="cream" /></g></>],
  clock: ['#ddd2ff', <><g className="s-day tc"><circle cx="100" cy="96" r="86" fill="#5433cf" /><path fill="#b9a2ff" d="M14 96a86 86 0 0 1 172 0z" /></g><Ball x={100} y={90} r={46} c="cream" /><g stroke="#0b2559" strokeWidth="4" strokeLinecap="round"><path d="M100 52v6M100 122v6M62 90h6M132 90h6" /></g><g className="s-hour" style={{ transformOrigin: '100px 90px' }}><path stroke="#0b2559" strokeWidth="7" strokeLinecap="round" d="M100 90V68" /></g><g className="s-minute" style={{ transformOrigin: '100px 90px' }}><path stroke="#ef5f9b" strokeWidth="5" strokeLinecap="round" d="M100 90V58" /></g><circle cx="100" cy="90" r="5" fill="#0b2559" /></>],
  line: ['#84aaf5', <><path fill="#ef5f9b" d="M-140 112c130 6 290-22 480-2v90h-480z" /><path stroke="#0b2559" strokeWidth="5" strokeLinecap="round" d="M18 110h164M30 100v20M100 100v20M170 100v20M65 105v10M135 105v10" />{say(30, 140, 17, '0', '#0b2559')}{say(100, 140, 17, '½', '#0b2559')}{say(170, 140, 17, '1', '#0b2559')}<g className="s-hop"><Drop x={30} y={98} /></g></>],
  luck: ['#b09cff', <><path fill="#7d5cf5" d="M-140 120c130 6 290-22 480-2v90h-480z" /><g className="s-die-a tc"><Block x={36} y={66} w={56} h={56} r={14} c="cream">{[[50, 80], [78, 80], [64, 94], [50, 108], [78, 108]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r="5" fill="#0b2559" />)}</Block></g><g className="s-die-b tc"><Block x={112} y={74} w={48} h={48} r={12} c="coral">{[[124, 86], [148, 110]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="5" fill="#fff" />)}</Block></g></>],
  story: ['#a3aefb', <><Block x={18} y={52} w={164} h={30} r={8} c="plum">{say(100, 73, 18, '12')}</Block><g className="s-in-l"><Block x={18} y={90} w={96} h={30} r={8} c="coral">{say(66, 111, 18, '7')}</Block></g><g className="s-in-r"><Block x={120} y={90} w={62} h={30} r={8} c="violet">{say(151, 111, 18, '?')}</Block></g></>],
  columns: ['#ddd2ff', <>{[['4', 76, 52], ['7', 112, 52], ['3', 76, 86], ['6', 112, 86]].map(([n, x, y]) => <Block key={`${n}`} x={x as number} y={y as number} w={32} h={30} r={8} c={x === 76 ? 'violet' : 'pink'}>{say((x as number) + 16, (y as number) + 23, 21, n as string)}</Block>)}{say(56, 109, 26, '+', '#0b2559')}<path stroke="#0b2559" strokeWidth="5" strokeLinecap="round" d="M46 123h104" /><g className="s-carry"><Block x={82} y={26} w={20} h={20} r={7} c="coral">{say(92, 41.5, 15, '1')}</Block></g><g className="s-three">{say(128, 146, 21, '3', '#0b2559')}</g></>],
  coins: ['#cfe0fb', <><path fill="#f9a3c8" d="M-140 122c130 6 290-22 480-2v90h-480z" />{[0, 1, 2, 3].map((i) => <g key={i} className="s-coin" style={{ '--i': i } as CSSProperties}><rect x={34 + (i % 2) * 3} y={104 - i * 13} width="54" height="14" rx="7" fill="#3a48c4" /><rect x={34 + (i % 2) * 3} y={104 - i * 13} width="46" height="10" rx="5" fill="#5a6df0" /></g>)}<g className="s-roll tc"><Ball x={142} y={92} r={27} c="clay">{say(142, 103, 30, '5')}</Ball></g></>],
  ten: ['#ddd2ff', <><g fill="#a62c63">{Array.from({ length: 10 }, (_, i) => <circle key={i} cx={36 + (i % 5) * 32} cy={i < 5 ? 72 : 106} r="13" />)}</g>{Array.from({ length: 10 }, (_, i) => <g key={i} className={i > 6 ? 's-drop' : ''} style={{ '--i': i - 7 } as CSSProperties}><Ball x={36 + (i % 5) * 32} y={i < 5 ? 72 : 106} r={12} c={i > 6 ? 'cream' : 'pink'} /></g>)}</>],
  lights: ['#0f2c66', <><circle className="s-glow tc" cx="100" cy="70" r="44" fill="#5a3b9e" /><path id="wire" fill="none" stroke="#b09cff" strokeWidth="5" strokeLinejoin="round" d="M84 104H36v32h128v-32h-48" /><path fill="#1482ff" d="M74 122h34v28H74z" /><path fill="#0a48df" d="M108 122h14v28h-14z" /><path fill="#eaf3ff" d="M100 34c20 0 32 14 32 30 0 14-10 20-14 30H82c-4-10-14-16-14-30 0-16 12-30 32-30z" /><path fill="#bcd3f5" d="M120 41c8 6 12 14 12 23 0 14-10 20-14 30H98c16-10 28-30 22-53z" /><path fill="none" stroke="#ef5f9b" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" d="M90 92V70l10 9 10-9v22" />{[0, 1, 2].map((i) => <circle key={i} className="s-charge" style={{ '--i': i } as CSSProperties} r="5" fill="#b9a2ff" />)}</>],
  voice: ['#b9a2ff', <><path fill="#8a6fe6" d="M-140 126c130 6 290-22 480-2v90h-480z" /><g className="s-wave"><path fill="none" stroke="#fff" strokeWidth="9" strokeLinecap="round" d="M-100 88q12.500-46 25 0t25 0 25 0 25 0 25 0 25 0 25 0 25 0 25 0 25 0 25 0 25 0" /></g><path fill="#5433cf" d="M0 40h46v96H0z" /><path fill="#7d5cf5" d="M0 40h36v96H0z" />{[58, 76, 94, 112].map((y) => <path key={y} stroke="#0b2559" strokeWidth="5" strokeLinecap="round" d={`M8 ${y}h20`} />)}</>],
  moon: ['#0f2c66', <Moon key="m" />],
  push: ['#cfe0fb', <><path fill="#3db8ff" d="M0 116h200v40H0z" /><path fill="#0f86d6" d="M0 116h200v7H0z" /><g className="s-push"><Block x={76} y={66} w={50} h={50} r={9} c="clay" /><path fill="#0a48df" d="M20 84h30V72l24 19-24 19V98H20z" /><path fill="#1482ff" d="M20 82h28V71l22 18-22 14v-9H20z" /><path fill="#c23a78" d="M164 86h-14v-9l-20 14 20 14v-9h14z" /></g></>],
  moths: ['#9bb4dc', <><path fill="#5f79ad" d="M62 0h76v160H62z" /><path fill="#3d578f" d="M112 0h26v160h-34c10-50 12-110 8-160z" /><path fill="none" stroke="#3d578f" strokeWidth="4" strokeLinecap="round" d="M76 20c6 20-4 30 2 52M90 90c-6 16 4 26-2 50M80 104v20" /><g className="s-fly"><Moth x={150} y={58} c="#eaf3ff" s="#bcd3f5" /></g><Moth x={94} y={92} c="#4c669d" s="#57323b" slow /></>],
  trip: ['#84aaf5', <><path fill="#2a6be0" d="M-140 138C-90 146-40 136 0 132 30 128 40 92 70 92s44 0 60-20 40-30 80-34 80-16 130-6v130h-480z" /><path fill="none" stroke="#1a3fa8" strokeWidth="6" d="M-140 138C-90 146-40 136 0 132 30 128 40 92 70 92s44 0 60-20 40-30 80-34 80-16 130-6" /><g className="s-ride"><g transform="translate(-19 -27)"><path fill="#c23a78" d="M0 12c0-4 3-6 7-6h4l5-6h11l7 7c4 1 5 3 5 7v5H0z" /><path fill="#ef5f9b" d="M0 11c0-4 3-6 7-6h4l5-5h9l7 7c2 1 1 7-3 8H0z" /><circle cx="9" cy="20" r="6" fill="#0b2559" /><circle cx="30" cy="20" r="6" fill="#0b2559" /></g></g></>],
  peas: ['#0f86d6', <><path fill="#0a48df" d="M14 92c24 54 148 54 172 0 6 60-160 66-172 0z" />{[[50, 86], [83, 92], [117, 92], [150, 86]].map(([x, y], i) => <g key={x} className="s-pea" style={{ '--i': i } as CSSProperties}><Ball x={x} y={y} r={i === 2 ? 15 : 18} c={i === 2 ? 'cream' : 'green'}>{i === 2 && <path fill="none" stroke="#bcd3f5" strokeWidth="3" strokeLinecap="round" d="M108 90q6-6 10 0t8-2M112 100q5-4 10 0" />}</Ball></g>)}<path fill="#3db8ff" d="M10 88c30 42 150 42 180 0 6 64-170 72-180 0z" /><path fill="#9addff" d="M10 88c30 42 150 42 180 0-30 34-150 34-180 0z" /></>],
  parts: ['#ddd2ff', <g key="p" className="s-cell tc"><Ball x={98} y={92} r={50} c="pink" /><g className="s-float"><Ball x={90} y={92} r={20} c="plum"><circle cx="86" cy="89" r="7" fill="#c0a0f0" /></Ball></g><g className="s-float" style={{ '--i': 1 } as CSSProperties}><rect x="116" y="68" width="28" height="15" rx="7.500" transform="rotate(35 130 75)" fill="#ef5f9b" /><path transform="rotate(35 130 75)" fill="none" stroke="#c23a78" strokeWidth="3" d="M120 78l4-6 4 6 4-6 4 6 4-6" /></g><g className="s-float" style={{ '--i': 2 } as CSSProperties}><rect x="84" y="120" width="26" height="13" rx="6.500" transform="rotate(-12 97 126)" fill="#ef5f9b" /></g></g>],
  lines: ['#1f3f8f', <><path fill="#0f2c66" d="M22 38h130c10 0 14 4 14 14v100H22z" /><rect x="34" y="54" width="70" height="13" rx="4" fill="#b9a2ff" /><g className="s-swap-a"><rect x="50" y="76" width="92" height="13" rx="4" fill="#84aaf5" /></g><g className="s-swap-b"><rect x="50" y="98" width="60" height="13" rx="4" fill="#f9a3c8" /></g><rect x="34" y="120" width="40" height="13" rx="4" fill="#b9a2ff" /></>],
  when: ['#a3aefb', <><path fill="#5a6df0" d="M-140 116c130 6 290-22 480-2v90h-480z" /><path fill="#3a48c4" d="M42 48 84 114H8z" /><path fill="#cfe0fb" d="M42 48 56 114H8z" /><path fill="#5f36a6" d="M96 114V66h9v8h8v-8h9v8h8v-8h9v48z" /><path fill="#8b5cd6" d="M96 114V66h9v8h8v-8h9v8h2v40z" /><g className="s-rocket"><path fill="#c23a78" d="M160 114c-4-8-3-14 0-18h20c3 4 4 10 0 18z" /><path fill="#eaf3ff" d="M170 46c12 14 14 36 8 58h-16c-6-22-4-44 8-58z" /><path fill="#bcd3f5" d="M170 46c12 14 14 36 8 58h-10c10-18 10-40 2-58z" /><circle cx="169" cy="74" r="5" fill="#1482ff" /></g><path stroke="#0b2559" strokeWidth="5" strokeLinecap="round" d="M14 132h172M46 125v14M117 125v14M170 125v14" /></>],
  price: ['#c0a0f0', <><path fill="#8b5cd6" d="M-140 130c130 6 290-22 480-2v90h-480z" /><path stroke="#0b2559" strokeWidth="6" strokeLinecap="round" fill="none" d="M36 44v90h140" /><path stroke="#5f36a6" strokeWidth="8" strokeLinecap="round" d="M52 54l98 66" /><g className="s-supply"><path stroke="#fff" strokeWidth="8" strokeLinecap="round" d="M52 120l82-66" /></g><g className="s-meet"><Ball x={96} y={84} r={10} c="coral" /></g></>],
  fingers: ['#2a6be0', <><path fill="#84aaf5" d="M52 16h96a14 14 0 0 1 14 14v18a14 14 0 0 1-14 14h-36l-12 13-12-13H52a14 14 0 0 1-14-14V30a14 14 0 0 1 14-14z" /><g fill="#0b2559"><circle cx="78" cy="39" r="6" /><circle cx="100" cy="39" r="6" /><circle cx="122" cy="39" r="6" /></g><g className="s-float" style={{ '--i': 0 } as CSSProperties}><g transform="translate(44 112)"><g fill="none" stroke="#eaf3ff" strokeWidth="11" strokeLinecap="round"><path d="M-15 4V-34" /><path d="M-2 4V-34" /><path d="M11 4V-4" /><path d="M24 4V-4" /></g><path fill="#eaf3ff" d="M-21 0h52v16a17 17 0 0 1-17 17H-4a17 17 0 0 1-17-17z" /><path fill="#bcd3f5" d="M31 0v16a17 17 0 0 1-17 17H-4c22-3 27-14 27-33z" /></g></g><g className="s-float" style={{ '--i': 1 } as CSSProperties}><g transform="translate(146 112)"><g fill="none" stroke="#eaf3ff" strokeWidth="11" strokeLinecap="round"><path d="M-15 4V-34" /><path d="M-2 4V-34" /><path d="M11 4V-34" /><path d="M24 4V-4" /></g><path fill="#eaf3ff" d="M-21 0h52v16a17 17 0 0 1-17 17H-4a17 17 0 0 1-17-17z" /><path fill="#bcd3f5" d="M31 0v16a17 17 0 0 1-17 17H-4c22-3 27-14 27-33z" /></g></g></>],
};
/** The Earth, turning. */
function Globe({ x, y, r }: { x: number; y: number; r: number }) {
  const id = useId(), k = r / 50;
  const land = 'M8 20c14-8 30-4 34 8s-10 16-6 30-8 26-16 16S-8 30 8 20zM60 6c20-2 38 10 40 26-10 8-20-2-28 6s-20-4-18-14-4-16 6-18zM62 62c14-8 30-2 32 10s-16 22-24 20-18-24-8-30zM118 40c8-6 18-2 18 8s-10 14-16 8-8-12-2-16z';
  return (
    <Ball x={x} y={y} r={r} c="sea"><clipPath id={id}><circle cx={x} cy={y} r={r} /></clipPath>
      <g clipPath={`url(#${id})`}><g transform={`translate(${x - r} ${y - r}) scale(${k})`}><g className="s-spin" fill="#3db8ff"><path d={land} /><path d={land} transform="translate(150 0)" /></g></g></g>
    </Ball>
  );
}
/** A small drop as a marker, in coral so that nobody takes it for Wave. */
function Drop({ x, y }: { x: number; y: number }) {
  return <g transform={`translate(${x} ${y})`}><path fill="#5433cf" d="M0 0C-12-16-18-24-18-34a18 18 0 0 1 36 0C18-24 12-16 0 0z" /><path fill="#7d5cf5" d="M-3-4C-13-17-18-25-18-34a18 18 0 0 1 32-11c2 16-8 30-17 41z" /></g>;
}
function Moon() {
  const id = useId();
  return <><path fill="#2f2478" d="M0 126C50 112 120 108 200 122v40H0z" /><clipPath id={id}><circle cx="92" cy="80" r="46" /></clipPath><g clipPath={`url(#${id})`}><circle cx="92" cy="80" r="46" fill="#eaf3ff" /><g fill="#bcd3f5"><circle cx="76" cy="66" r="9" /><circle cx="104" cy="92" r="12" /><circle cx="82" cy="104" r="6" /></g><g className="s-phase"><circle cx="134" cy="80" r="52" fill="#3a2d85" /></g></g></>;
}
function Moth({ x, y, c, s, slow }: { x: number; y: number; c: string; s: string; slow?: boolean }) {
  return <g transform={`translate(${x} ${y})`}><g className={`s-flap ${slow ? 'slow' : ''}`}><path fill={c} d="M0-8c-10-14-30-14-30 0S-14 18 0 6z" /><path fill={s} d="M0-8c10-14 30-14 30 0S14 18 0 6z" /></g><rect x="-3.500" y="-14" width="7" height="26" rx="3.500" fill="#0b2559" /></g>;
}

/** What a game looks like while it's being played: its own small scene, moving only while it can be seen. */
export const Scene = ({ game, wide, still }: { game: FreeGame; wide?: boolean; /** In a long list only the drawing. */ still?: boolean }) => {
  const ref = useRef<SVGSVGElement>(null); useLive(ref);
  const [bg, art] = SCENES[game];
  return <span className="block size-full" style={{ background: bg }}><svg ref={ref} className={still ? 'scene still' : 'scene'} viewBox="0 0 200 150" preserveAspectRatio={wide ? 'xMidYMid meet' : 'xMidYMid slice'} aria-hidden="true"><g direction="ltr">{art}</g></svg></span>;
};
