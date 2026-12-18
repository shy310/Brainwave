import { useEffect, useId, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { cn } from '@/lib/cn';
import { WAVE_BODY, WAVE_SHADE, WAVE_SPARKLE, WAVE_TAIL, WAVE_VIEWBOX } from './waveBody';

/**
 * Wave as live vector art: the drawn body from public/brand/mascot, with eyes
 * drawn here so they can change expression, blink and look around. The eyes are
 * always plain white shapes (Wave has no pupils and no mouth), following the
 * expression sheet in public/brand/mascot/expressions.webp.
 *
 * Wave is alive: the drop breathes, blinks (sometimes twice), glances
 * around, now and then hops, wiggles or peeks at the sparkle, leans toward the
 * mouse, perks up when pointed at and bursts into sparks when tapped. Each face
 * has its own body language (sad slumps, surprised stretches, thinking tilts,
 * happy bounces). All of it stops while Wave is off screen or the tab is hidden.
 */
export const EXPRESSIONS = ['neutral', 'happy', 'wink', 'thinking', 'surprised', 'sleepy', 'love', 'sad', 'determined', 'starry', 'confused', 'laughing'] as const;
export type Expression = (typeof EXPRESSIONS)[number];

const L = 238; // eye centres in the body's coordinates
const R = 350;
const Y = 306;
const W = '#fff';
const stroke = { fill: 'none', stroke: W, strokeWidth: 22, strokeLinecap: 'round', strokeLinejoin: 'round' } as const;

const pill = (cx: number, h = 112, rot = 0, dy = 0) => (
  <rect x={cx - 23.5} y={Y + dy - h / 2} width={47} height={h} rx={23.5} fill={W} transform={rot ? `rotate(${rot} ${cx} ${Y + dy})` : undefined} />
);
/** A pill whose top is cut on a slant, lower on the inner side: a focused look without eyebrows. */
const slant = (cx: number, innerRight: boolean) => {
  const hi = Y - 54; const lo = Y - 28;
  return <path fill={W} stroke={W} strokeWidth={8} strokeLinejoin="round"
    d={`M${cx - 21} ${innerRight ? hi : lo} L${cx + 21} ${innerRight ? lo : hi} V${Y + 32} A21 21 0 0 1 ${cx - 21} ${Y + 32} Z`} />;
};
const heart = (cx: number) => (
  <path fill={W} d={`M${cx} ${Y + 40} C${cx - 70} ${Y - 5} ${cx - 45} ${Y - 60} ${cx} ${Y - 25} C${cx + 45} ${Y - 60} ${cx + 70} ${Y - 5} ${cx} ${Y + 40}Z`} />
);
const star = (cx: number) => (
  <path fill={W} d={`M${cx} ${Y - 58} Q${cx + 9} ${Y - 9} ${cx + 52} ${Y} Q${cx + 9} ${Y + 9} ${cx} ${Y + 58} Q${cx - 9} ${Y + 9} ${cx - 52} ${Y} Q${cx - 9} ${Y - 9} ${cx} ${Y - 58}Z`} />
);
const arc = (cx: number, up: boolean) => (
  <path {...stroke} d={up ? `M${cx - 42} ${Y + 14} Q${cx} ${Y - 46} ${cx + 42} ${Y + 14}` : `M${cx - 42} ${Y - 12} Q${cx} ${Y + 44} ${cx + 42} ${Y - 12}`} />
);

/** Faces whose eyes are open shapes, so they blink. */
const BLINKS: ReadonlySet<Expression> = new Set(['neutral', 'thinking', 'surprised', 'sad', 'determined', 'confused', 'love', 'starry']);

const EYES: Record<Expression, ReactNode> = {
  neutral: <>{pill(L)}{pill(R)}</>,
  happy: <>{arc(L, true)}{arc(R, true)}</>,
  wink: <>{pill(L)}<path {...stroke} d={`M${R + 30} ${Y - 38} L${R - 24} ${Y} L${R + 30} ${Y + 38}`} /></>,
  // Looking up and to the side, one eye narrowed: mulling it over.
  thinking: <>{pill(L + 16, 72, 0, -30)}{pill(R + 16, 98, 0, -24)}</>,
  // Wide, tall eyes.
  surprised: <><ellipse cx={L} cy={Y - 6} rx={31} ry={66} fill={W} /><ellipse cx={R} cy={Y - 6} rx={31} ry={66} fill={W} /></>,
  sleepy: <>{arc(L, false)}{arc(R, false)}</>,
  love: <>{heart(L)}{heart(R)}</>,
  // Soft eyes tilted down at the outer corners, and a tear.
  sad: <>
    {pill(L, 84, 16, 10)}{pill(R, 84, -16, 10)}
    <path className="wave-tear" fill="#9cc9ff" d={`M${R + 32} ${Y + 44} q-18 28 0 38 q18 -10 0 -38Z`} />
  </>,
  determined: <>{slant(L, true)}{slant(R, false)}</>,
  starry: <>{star(L)}{star(R)}</>,
  // One eye big, one small and raised.
  confused: <>{pill(L, 112)}{pill(R + 4, 66, 10, -22)}</>,
  laughing: <>
    <path {...stroke} d={`M${L - 30} ${Y - 36} L${L + 26} ${Y} L${L - 30} ${Y + 36}`} />
    <path {...stroke} d={`M${R + 30} ${Y - 36} L${R - 26} ${Y} L${R + 30} ${Y + 36}`} />
  </>,
};

const SPRING = 'cubic-bezier(0.34, 1.56, 0.64, 1)';
type Move = 'hop' | 'wiggle' | 'stretch' | 'perk';
const MOVES: Record<Move, [Keyframe[], number]> = {
  hop: [[
    { transform: 'translateY(0) scale(1, 1)' },
    { transform: 'translateY(0) scale(1.1, 0.88)', offset: 0.15 },
    { transform: 'translateY(-16%) scale(0.94, 1.08)', offset: 0.45 },
    { transform: 'translateY(0) scale(1.06, 0.94)', offset: 0.75 },
    { transform: 'translateY(0) scale(1, 1)' },
  ], 720],
  wiggle: [[
    { transform: 'rotate(0)' }, { transform: 'rotate(-7deg)', offset: 0.2 }, { transform: 'rotate(6deg)', offset: 0.45 },
    { transform: 'rotate(-3deg)', offset: 0.7 }, { transform: 'rotate(0)' },
  ], 820],
  stretch: [[
    { transform: 'scale(1, 1)' }, { transform: 'scale(0.93, 1.09)', offset: 0.4 }, { transform: 'scale(1.04, 0.97)', offset: 0.75 }, { transform: 'scale(1, 1)' },
  ], 1000],
  perk: [[{ transform: 'translateY(0) scale(1, 1)' }, { transform: 'translateY(-5%) scale(0.97, 1.05)', offset: 0.4 }, { transform: 'translateY(0) scale(1, 1)' }], 380],
};
const TAP_FACES: Expression[] = ['happy', 'love', 'laughing', 'starry', 'wink'];
const SPARK = 'M12 0 Q13.6 10.4 24 12 Q13.6 13.6 12 24 Q10.4 13.6 0 12 Q10.4 10.4 12 0Z';
const HEART = 'M12 22 C-2 13 3 2 12 8 C21 2 26 13 12 22Z';
const SVG_NS = 'http://www.w3.org/2000/svg';

const calm = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = () => typeof matchMedia === 'function' && matchMedia('(hover: hover) and (pointer: fine)').matches;
const rand = (a: number, b: number) => a + Math.random() * (b - a);

/** One slow ticker for every live Wave (glances and idle moves; blinks are CSS), idle while the tab is hidden. */
const lives = new Set<(now: number) => void>();
let ticker = 0;
const alive = (tick: (now: number) => void) => {
  lives.add(tick);
  if (!ticker) ticker = window.setInterval(() => { if (!document.hidden) { const now = performance.now(); lives.forEach((t) => t(now)); } }, 2500);
  return () => { lives.delete(tick); if (!lives.size) { clearInterval(ticker); ticker = 0; } };
};

export const LiveWave = ({ expression = 'neutral', size = 96, animate = true, follow = false, interactive = false, look, label, className, style }: {
  expression?: Expression;
  size?: number | string;
  /** Breathing, blinks, glances and idle moves. Always off with reduced motion. */
  animate?: boolean;
  /** Eyes follow the mouse and the body leans toward it (mouse only). */
  follow?: boolean;
  /** Tap or click Wave and it reacts with a hop, a happy face and sparks. */
  interactive?: boolean;
  /** Where the eyes rest, e.g. 'down' for reading. */
  look?: 'down' | 'up' | 'side';
  label?: string;
  className?: string;
  style?: CSSProperties;
}) => {
  const box = useRef<HTMLSpanElement>(null);
  const act = useRef<HTMLSpanElement>(null);
  const eyes = useRef<SVGGElement>(null);
  const sparkle = useRef<SVGPathElement>(null);
  const [tapFace, setTapFace] = useState<Expression | null>(null);
  const taps = useRef<number[]>([]);
  // Breathe and blink out of step with every other Wave.
  const [rhythm] = useState(() => ({ '--breathe-delay': `${-rand(0, 3.4)}s`, '--blink': `${rand(8.5, 12.5)}s`, '--blink-delay': `${-rand(0, 8)}s` }));
  const face = tapFace ?? expression;
  const id = useId().replace(/:/g, '');
  const px = typeof size === 'number' ? size : 96;
  const big = interactive || px >= 56;

  const move = (name: Move) => {
    if (calm()) return;
    const [frames, duration] = MOVES[name];
    act.current?.animate(frames, { duration, easing: name === 'wiggle' || name === 'stretch' ? 'ease-in-out' : SPRING });
  };
  const glanceTo = (x: number, y: number) => { if (eyes.current) eyes.current.style.translate = `${x}px ${y}px`; };
  /** Eyes go to (x, y), hold, and come back, as one animation. */
  const glance = (x: number, y: number, duration: number) => eyes.current?.animate(
    [{ translate: '0 0' }, { translate: `${x}px ${y}px`, offset: 0.18 }, { translate: `${x}px ${y}px`, offset: 0.82 }, { translate: '0 0' }],
    { duration, easing: 'cubic-bezier(0.77, 0, 0.175, 1)' });

  // Life: random blinks, glances and (for bigger Waves) idle moves, only while on screen and the tab is open.
  // Every Wave runs off one shared ticker, so a page full of Waves still costs one timer.
  useEffect(() => {
    const el = box.current;
    if (!animate || calm() || !el) return;
    let visible = typeof IntersectionObserver !== 'function';
    let lastPointer = 0;
    const io = visible ? null : new IntersectionObserver(([e]) => { visible = e.isIntersecting; el.toggleAttribute('data-off', !visible); });
    io?.observe(el);

    const at = performance.now();
    let nextGlance = at + rand(1500, 4000);
    let nextIdle = big ? at + rand(3500, 8000) : Infinity;
    const tick = (now: number) => {
      if (!visible) return;
      const resting = !look && Date.now() - lastPointer > 2500;
      if (now >= nextGlance) {
        if (resting) glance(rand(-20, 20), rand(-12, 8), rand(900, 1900));
        nextGlance = now + rand(2600, 6500);
      }
      if (now >= nextIdle) {
        const pick = Math.random();
        if (pick < 0.3) move('hop');
        else if (pick < 0.55) move('wiggle');
        else if (pick < 0.75) move('stretch');
        else if (resting) {
          // Peek at the sparkle: eyes up and over, and the sparkle twinkles back.
          glance(24, -18, 1400);
          sparkle.current?.animate([{ transform: 'scale(1) rotate(0)' }, { transform: 'scale(1.35) rotate(45deg)', offset: 0.5 }, { transform: 'scale(1) rotate(0)' }], { duration: 700, easing: 'ease-in-out', delay: 250 });
        }
        nextIdle = now + rand(7000, 15000);
        nextGlance = Math.max(nextGlance, now + 1600);
      }
    };
    const stop = alive(tick);

    // Eyes follow the mouse and the body leans toward it: one rAF per frame at most.
    let frame = 0;
    const onPointer = (e: PointerEvent) => {
      if (!visible) return;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const r = el.getBoundingClientRect();
        const dx = e.clientX - (r.left + r.width / 2); const dy = e.clientY - (r.top + r.height * 0.45);
        const d = Math.hypot(dx, dy) || 1; const k = Math.min(1, d / 400);
        lastPointer = Date.now();
        if (!look) glanceTo((dx / d) * 22 * k, (dy / d) * 16 * k);
        if (act.current) act.current.style.rotate = `${Math.max(-6, Math.min(6, dx / 60))}deg`;
      });
    };
    const following = follow && finePointer();
    if (following) window.addEventListener('pointermove', onPointer, { passive: true });
    return () => {
      stop(); io?.disconnect(); cancelAnimationFrame(frame);
      if (following) window.removeEventListener('pointermove', onPointer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [animate, follow, look, big]);

  useEffect(() => {
    if (!tapFace) return;
    const id = setTimeout(() => setTapFace(null), 1500);
    return () => clearTimeout(id);
  }, [tapFace]);

  // A little burst of sparks (or hearts) flies out of Wave, then the pieces remove themselves.
  const burst = (hearts: boolean) => {
    const host = act.current;
    if (!host || calm() || typeof host.animate !== 'function') return;
    const s = Math.max(10, px * 0.14);
    for (let i = 0; i < 6; i++) {
      const a = (-90 + (i - 2.5) * 30 + rand(-8, 8)) * (Math.PI / 180);
      const dist = px * rand(0.55, 0.8);
      const p = document.createElementNS(SVG_NS, 'svg');
      p.setAttribute('viewBox', '0 0 24 24');
      p.setAttribute('class', 'wave-particle');
      p.style.width = p.style.height = `${s}px`;
      const path = document.createElementNS(SVG_NS, 'path');
      path.setAttribute('d', hearts ? HEART : SPARK);
      path.setAttribute('fill', i % 2 ? '#FEBF46' : '#80b8ff');
      p.appendChild(path); host.appendChild(p);
      const x = Math.cos(a) * dist; const y = Math.sin(a) * dist;
      p.animate([
        { transform: 'translate(-50%, -50%) scale(0.4)', opacity: 0 },
        { transform: `translate(calc(-50% + ${x * 0.6}px), calc(-50% + ${y * 0.6}px)) scale(1.1)`, opacity: 1, offset: 0.4 },
        { transform: `translate(calc(-50% + ${x}px), calc(-50% + ${y}px)) scale(0.6) rotate(40deg)`, opacity: 0 },
      ], { duration: 720, easing: 'cubic-bezier(0.23, 1, 0.32, 1)' }).onfinish = () => p.remove();
    }
  };

  const react = () => {
    const now = Date.now();
    taps.current = [...taps.current.filter((t) => now - t < 1600), now];
    const giddy = taps.current.length >= 4;
    const others = TAP_FACES.filter((f) => f !== face);
    const next = giddy ? 'laughing' : others[Math.floor(Math.random() * others.length)];
    setTapFace(next);
    move(giddy ? 'wiggle' : 'hop');
    burst(next === 'love');
  };

  return (
    <span ref={box} data-face={face}
      style={{ ...rhythm, ...(typeof size === 'number' ? { '--wave-size': `${size}px` } : { width: size, height: size }), ...style } as CSSProperties}
      role={label ? 'img' : undefined} aria-label={label} aria-hidden={label ? undefined : true}
      onClick={interactive ? react : undefined}
      onPointerEnter={interactive ? (e) => { if (e.pointerType === 'mouse') move('perk'); } : undefined}
      className={cn('live-wave mascot inline-block shrink-0 select-none align-middle', typeof size === 'number' && 'size-[var(--wave-size)]',
        animate && 'live-wave-on', interactive && 'cursor-pointer', className)}>
      <span className="wave-pose relative block size-full">
        {big && <span className="wave-shadow" />}
        <span ref={act} className="wave-act relative block size-full">
          <svg viewBox={WAVE_VIEWBOX} className="wave-breathe block size-full overflow-visible">
            {/* Depth from light, in the logo's own blues and white: a soft glow up top, the far side
                rolling into shade, and a glossy highlight. The shape stays the drawn drop. */}
            <defs>
              <clipPath id={`${id}c`}><path d={WAVE_BODY} /></clipPath>
              <radialGradient id={`${id}l`} cx="34%" cy="38%" r="68%">
                <stop offset="0" stopColor="#fff" stopOpacity="0.28" />
                <stop offset="0.45" stopColor="#fff" stopOpacity="0" />
                <stop offset="0.78" stopColor="#003EF0" stopOpacity="0" />
                <stop offset="1" stopColor="#003EF0" stopOpacity="0.7" />
              </radialGradient>
            </defs>
            <path d={WAVE_BODY} fill="#007EFD" />
            <g clipPath={`url(#${id}c)`}>
              <rect x="32" y="35" width="575" height="602" fill={`url(#${id}l)`} />
              <path d={WAVE_SHADE} fill="#003EF0" />
              <ellipse className="wave-gloss" cx="96" cy="390" rx="20" ry="52" transform="rotate(18 96 390)" fill="#fff" opacity="0.32" />
              <ellipse cx="132" cy="262" rx="9" ry="11" fill="#fff" opacity="0.45" />
            </g>
            <path d={WAVE_TAIL} fill="#003EF0" />
            <path ref={sparkle} className="wave-sparkle" d={WAVE_SPARKLE} fill="#FEBF46" />
            <g className={cn('wave-look', look && `wave-look-${look}`)}>
              <g ref={eyes} className="wave-follow">
                {/* Keyed by face so a new expression pops in. */}
                <g key={face} className="wave-eyes" data-blink={BLINKS.has(face) ? '' : undefined}>
                  {/* The eyes sit a little into the drop: a darker copy just below each one. */}
                  <g className="wave-eyes-shade" transform="translate(0 8)" aria-hidden="true">{EYES[face]}</g>
                  {EYES[face]}
                </g>
              </g>
            </g>
            {face === 'sleepy' && (
              <g className="wave-zzz" fill="#FEBF46" fontFamily="Bricolage Grotesque, sans-serif" fontWeight={800}>
                <text x={70} y={150} fontSize={96}>z</text><text x={20} y={80} fontSize={68}>z</text>
              </g>
            )}
          </svg>
        </span>
      </span>
    </span>
  );
};
