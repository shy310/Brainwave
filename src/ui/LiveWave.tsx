import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { cn } from '@/lib/cn';
import { WAVE_BODY, WAVE_SHADE, WAVE_SPARKLE, WAVE_TAIL, WAVE_VIEWBOX } from './waveBody';

/**
 * Wave as live vector art: the drawn body from public/brand/mascot, with eyes
 * drawn here so they can change expression, blink and look around. The eyes are
 * always plain white shapes (Wave has no pupils and no mouth), following the
 * expression sheet in public/brand/mascot/expressions.webp.
 */
export const EXPRESSIONS = ['neutral', 'happy', 'wink', 'thinking', 'surprised', 'sleepy', 'love', 'sad', 'determined', 'starry', 'confused', 'laughing'] as const;
export type Expression = (typeof EXPRESSIONS)[number];

const L = 238; // eye centres in the body's coordinates
const R = 350;
const Y = 306;
const W = '#fff';
const stroke = { fill: 'none', stroke: W, strokeWidth: 22, strokeLinecap: 'round', strokeLinejoin: 'round' } as const;

const pill = (cx: number, h = 112, rot = 0) => (
  <rect x={cx - 23.5} y={Y - h / 2} width={47} height={h} rx={23.5} fill={W} transform={rot ? `rotate(${rot} ${cx} ${Y})` : undefined} />
);
const heart = (cx: number) => (
  <path fill={W} d={`M${cx} ${Y + 40} C${cx - 70} ${Y - 5} ${cx - 45} ${Y - 60} ${cx} ${Y - 25} C${cx + 45} ${Y - 60} ${cx + 70} ${Y - 5} ${cx} ${Y + 40}Z`} />
);
const star = (cx: number) => (
  <path fill={W} d={`M${cx} ${Y - 58} Q${cx + 9} ${Y - 9} ${cx + 52} ${Y} Q${cx + 9} ${Y + 9} ${cx} ${Y + 58} Q${cx - 9} ${Y + 9} ${cx - 52} ${Y} Q${cx - 9} ${Y - 9} ${cx} ${Y - 58}Z`} />
);
const arc = (cx: number, up: boolean) => (
  <path {...stroke} d={up ? `M${cx - 42} ${Y + 14} Q${cx} ${Y - 46} ${cx + 42} ${Y + 14}` : `M${cx - 42} ${Y - 12} Q${cx} ${Y + 44} ${cx + 42} ${Y - 12}`} />
);

/** Eyes that blink: the ones drawn as open pills or rings. */
const BLINKS: ReadonlySet<Expression> = new Set(['neutral', 'thinking', 'surprised', 'sad', 'determined', 'confused']);

const EYES: Record<Expression, ReactNode> = {
  neutral: <>{pill(L)}{pill(R)}</>,
  happy: <>{arc(L, true)}{arc(R, true)}</>,
  wink: <>{pill(L)}<path {...stroke} d={`M${R + 30} ${Y - 38} L${R - 24} ${Y} L${R + 30} ${Y + 38}`} /></>,
  thinking: <><rect x={L - 46} y={Y - 11} width={92} height={22} rx={11} fill={W} />{pill(R)}</>,
  surprised: <><ellipse cx={L} cy={Y} rx={36} ry={46} fill="none" stroke={W} strokeWidth={20} /><ellipse cx={R} cy={Y} rx={36} ry={46} fill="none" stroke={W} strokeWidth={20} /></>,
  sleepy: <>{arc(L, false)}{arc(R, false)}</>,
  love: <>{heart(L)}{heart(R)}</>,
  sad: <>
    {pill(L, 92, 14)}{pill(R, 92, -14)}
    <rect x={L - 50} y={Y - 74} width={84} height={20} rx={10} fill={W} transform={`rotate(-16 ${L} ${Y - 64})`} />
    <rect x={R - 34} y={Y - 74} width={84} height={20} rx={10} fill={W} transform={`rotate(16 ${R} ${Y - 64})`} />
    <path className="wave-tear" fill="#9cc9ff" d={`M${R + 32} ${Y + 40} q-18 28 0 38 q18 -10 0 -38Z`} />
  </>,
  determined: <>
    {pill(L, 92)}{pill(R, 92)}
    <rect x={L - 48} y={Y - 72} width={92} height={20} rx={10} fill={W} transform={`rotate(14 ${L} ${Y - 62})`} />
    <rect x={R - 44} y={Y - 72} width={92} height={20} rx={10} fill={W} transform={`rotate(-14 ${R} ${Y - 62})`} />
  </>,
  starry: <>{star(L)}{star(R)}</>,
  confused: <>
    <ellipse cx={L} cy={Y} rx={40} ry={40} fill="none" stroke={W} strokeWidth={20} />
    <circle cx={R} cy={Y + 10} r={20} fill={W} />
    <path {...stroke} strokeWidth={14} d={`M${R + 30} ${Y - 70} q4 -26 26 -22 q20 6 8 26 q-10 10 -10 22`} />
    <circle cx={R + 54} cy={Y - 14} r={8} fill={W} />
  </>,
  laughing: <>
    <path {...stroke} d={`M${L - 30} ${Y - 36} L${L + 26} ${Y} L${L - 30} ${Y + 36}`} />
    <path {...stroke} d={`M${R + 30} ${Y - 36} L${R - 26} ${Y} L${R + 30} ${Y + 36}`} />
    <path {...stroke} strokeWidth={12} d={`M${L - 92} ${Y - 18} l-26 -8 M${L - 92} ${Y + 18} l-26 8 M${R + 92} ${Y - 18} l26 -8 M${R + 92} ${Y + 18} l26 8`} />
  </>,
};

const HOP: Keyframe[] = [
  { transform: 'translateY(0) scale(1, 1)' },
  { transform: 'translateY(0) scale(1.08, 0.9)', offset: 0.15 },
  { transform: 'translateY(-14%) scale(0.95, 1.06)', offset: 0.45 },
  { transform: 'translateY(0) scale(1.05, 0.95)', offset: 0.75 },
  { transform: 'translateY(0) scale(1, 1)' },
];
const TAP_FACES: Expression[] = ['happy', 'love', 'laughing', 'starry'];

const calm = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = () => typeof matchMedia === 'function' && matchMedia('(hover: hover) and (pointer: fine)').matches;

export const LiveWave = ({ expression = 'neutral', size = 96, animate = true, follow = false, interactive = false, look, label, className, style }: {
  expression?: Expression;
  size?: number | string;
  /** Blinks, glances and the sparkle's twinkle. Always off with reduced motion. */
  animate?: boolean;
  /** Eyes follow the pointer (mouse only). */
  follow?: boolean;
  /** Tap or click Wave and it reacts with a hop and a happy face. */
  interactive?: boolean;
  /** Where the eyes rest, e.g. 'down' for reading. */
  look?: 'down' | 'up' | 'side';
  label?: string;
  className?: string;
  style?: CSSProperties;
}) => {
  const root = useRef<SVGSVGElement>(null);
  const eyes = useRef<SVGGElement>(null);
  const [tapFace, setTapFace] = useState<Expression | null>(null);
  const taps = useRef(0);
  const face = tapFace ?? expression;

  // Eyes follow the mouse: one rAF per frame at most, set on the eye group itself.
  useEffect(() => {
    if (!follow || !animate || calm() || !finePointer()) return;
    let frame = 0;
    const move = (e: PointerEvent) => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const el = root.current; const g = eyes.current;
        if (!el || !g) return;
        const r = el.getBoundingClientRect();
        const dx = e.clientX - (r.left + r.width / 2); const dy = e.clientY - (r.top + r.height * 0.45);
        const d = Math.hypot(dx, dy) || 1; const k = Math.min(1, d / 400);
        g.style.translate = `${(dx / d) * 22 * k}px ${(dy / d) * 16 * k}px`;
      });
    };
    window.addEventListener('pointermove', move, { passive: true });
    return () => { cancelAnimationFrame(frame); window.removeEventListener('pointermove', move); };
  }, [follow, animate]);

  useEffect(() => {
    if (!tapFace) return;
    const id = setTimeout(() => setTapFace(null), 1400);
    return () => clearTimeout(id);
  }, [tapFace]);

  const react = () => {
    setTapFace(TAP_FACES[taps.current++ % TAP_FACES.length]);
    if (!calm()) root.current?.animate(HOP, { duration: 700, easing: 'cubic-bezier(0.34, 1.56, 0.64, 1)' });
  };

  const dims = typeof size === 'number' ? { width: size, height: size } : {};
  return (
    <svg ref={root} viewBox={WAVE_VIEWBOX} {...dims}
      style={{ ...(typeof size === 'string' ? { width: size, height: size } : null), ...style }}
      role={label ? 'img' : undefined} aria-label={label} aria-hidden={label ? undefined : true}
      onClick={interactive ? react : undefined}
      className={cn('live-wave mascot shrink-0 select-none overflow-visible', animate && 'live-wave-on', interactive && 'cursor-pointer', className)}>
      <path d={WAVE_BODY} fill="#007EFD" />
      <path d={WAVE_SHADE} fill="#003EF0" />
      <path d={WAVE_TAIL} fill="#003EF0" />
      <path className="wave-sparkle" d={WAVE_SPARKLE} fill="#FEBF46" />
      <g className={cn('wave-look', look && `wave-look-${look}`)}>
        <g ref={eyes} className="wave-follow">
          {/* Keyed by face so a new expression pops in. */}
          <g key={face} className={cn('wave-eyes', BLINKS.has(face) && 'wave-blink')}>{EYES[face]}</g>
        </g>
      </g>
      {face === 'sleepy' && (
        <g className="wave-zzz" fill="#FEBF46" fontFamily="Bricolage Grotesque, sans-serif" fontWeight={800}>
          <text x={70} y={150} fontSize={96}>z</text><text x={20} y={80} fontSize={68}>z</text>
        </g>
      )}
    </svg>
  );
};
