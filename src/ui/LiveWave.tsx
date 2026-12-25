import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { cn } from '@/lib/cn';
import { WAVE_BODY, WAVE_PLACE, WAVE_SHADE, WAVE_SPARKLE, WAVE_TAIL, WAVE_VIEWBOX } from './waveBody';
import { SHEET_EYES, SLEEPY_BODY, SLEEPY_EYES } from './waveFaces';
import { PROP_ART, WavePage, type WaveProp } from './waveProps';

export type { WaveProp } from './waveProps';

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
 *
 * Wave also does things: given `doing`, it takes out a prop (a book, a magnifying
 * glass, headphones) and works with it; when the work is done it puts the prop
 * away and holds up the finished page. Given a `hobby`, a big Wave now and then
 * takes that prop out on its own for a while, as something to do.
 */
export const EXPRESSIONS = ['neutral', 'happy', 'wink', 'thinking', 'surprised', 'sleepy', 'love', 'sad', 'determined', 'starry', 'confused', 'laughing'] as const;
export type Expression = (typeof EXPRESSIONS)[number];

const L = 238; // eye centres in the body's coordinates
const R = 350;
const Y = 306;
const W = '#fff';
const stroke = { fill: 'none', stroke: W, strokeWidth: 17, strokeLinecap: 'round', strokeLinejoin: 'round' } as const;

const pill = (cx: number, h = 112, rot = 0, dy = 0) => (
  <rect x={cx - 23.5} y={Y + dy - h / 2} width={47} height={h} rx={23.5} fill={W} transform={rot ? `rotate(${rot} ${cx} ${Y + dy})` : undefined} />
);
const heart = (cx: number) => (
  <path fill={W} d={`M${cx} ${Y + 40} C${cx - 70} ${Y - 5} ${cx - 45} ${Y - 60} ${cx} ${Y - 25} C${cx + 45} ${Y - 60} ${cx + 70} ${Y - 5} ${cx} ${Y + 40}Z`} />
);
const star = (cx: number) => (
  <path fill={W} d={`M${cx} ${Y - 58} Q${cx + 9} ${Y - 9} ${cx + 52} ${Y} Q${cx + 9} ${Y + 9} ${cx} ${Y + 58} Q${cx - 9} ${Y + 9} ${cx - 52} ${Y} Q${cx - 9} ${Y - 9} ${cx} ${Y - 58}Z`} />
);
/** A face drawn on the expression sheet (public/brand/mascot), shape for shape. */
const sheet = (face: keyof typeof SHEET_EYES) => <>
  {SHEET_EYES[face].white.map((d, i) => <path key={i} d={d} fill={W} />)}
  {SHEET_EYES[face].holes.map((d, i) => <path key={`h${i}`} d={d} fill="#007EFD" />)}
</>;

/** Faces whose eyes are open shapes, so they blink. */
const BLINKS: ReadonlySet<Expression> = new Set(['neutral', 'thinking', 'surprised', 'sad', 'determined', 'confused', 'love', 'starry']);

const EYES: Record<Expression, ReactNode> = {
  // The six faces on the sheet are the drawn ones.
  neutral: sheet('neutral'),
  happy: sheet('happy'),
  wink: sheet('wink'),
  thinking: sheet('thinking'),
  surprised: sheet('surprised'),
  sleepy: SLEEPY_EYES.map((d, i) => <path key={i} d={d} fill={W} />),
  love: <>{heart(L)}{heart(R)}</>,
  // Soft eyes tilted down at the outer corners, and a tear.
  sad: <>
    {pill(L, 84, 16, 10)}{pill(R, 84, -16, 10)}
    <path className="wave-tear" fill="#9cc9ff" d={`M${R + 32} ${Y + 44} q-18 28 0 38 q18 -10 0 -38Z`} />
  </>,
  // Shorter, steady eyes: focused.
  determined: <>{pill(L, 88, 0, 6)}{pill(R, 88, 0, 6)}</>,
  starry: <>{star(L)}{star(R)}</>,
  // One eye big, one small and raised.
  confused: <>{pill(L, 112)}{pill(R + 4, 66, 10, -22)}</>,
  laughing: <>
    <path {...stroke} d={`M${L - 30} ${Y - 36} L${L + 26} ${Y} L${L - 30} ${Y + 36}`} />
    <path {...stroke} d={`M${R + 30} ${Y - 36} L${R - 26} ${Y} L${R + 30} ${Y + 36}`} />
  </>,
};

// Each move carries its own easing per step and runs on a linear clock: one springy curve stretched over a whole
// hop made Wave jerk and float. A hop is squash, rise (slowing), fall (speeding up), squash on landing, settle.
const RISE = 'cubic-bezier(0.2, 0.7, 0.4, 1)';
const FALL = 'cubic-bezier(0.6, 0, 0.8, 0.4)';
const SETTLE = 'cubic-bezier(0.23, 1, 0.32, 1)';
const SWAY = 'cubic-bezier(0.45, 0, 0.55, 1)';
type Move = 'hop' | 'wiggle' | 'stretch' | 'perk' | 'turn';
const MOVES: Record<Move, [Keyframe[], number]> = {
  hop: [[
    { transform: 'translateY(0) scale(1, 1)', easing: SETTLE },
    { transform: 'translateY(0) scale(1.07, 0.92)', offset: 0.16, easing: RISE },
    { transform: 'translateY(-10%) scale(0.97, 1.04)', offset: 0.46, easing: FALL },
    { transform: 'translateY(0) scale(1.05, 0.95)', offset: 0.72, easing: SETTLE },
    { transform: 'translateY(0) scale(1, 1)' },
  ], 820],
  wiggle: [[
    { transform: 'rotate(0)', easing: SWAY }, { transform: 'rotate(-6deg)', offset: 0.22, easing: SWAY }, { transform: 'rotate(5deg)', offset: 0.5, easing: SWAY },
    { transform: 'rotate(-2deg)', offset: 0.76, easing: SWAY }, { transform: 'rotate(0)' },
  ], 900],
  stretch: [[
    { transform: 'scale(1, 1)', easing: SWAY }, { transform: 'scale(0.95, 1.07)', offset: 0.45, easing: SWAY }, { transform: 'scale(1.03, 0.98)', offset: 0.78, easing: SWAY }, { transform: 'scale(1, 1)' },
  ], 1200],
  perk: [[{ transform: 'translateY(0) scale(1, 1)', easing: RISE }, { transform: 'translateY(-4%) scale(0.98, 1.03)', offset: 0.4, easing: SETTLE }, { transform: 'translateY(0) scale(1, 1)' }], 420],
  // Looking around: a slow lean one way, then the other.
  turn: [[
    { transform: 'rotate(0)', easing: SWAY }, { transform: 'rotate(-4deg)', offset: 0.3, easing: SWAY }, { transform: 'rotate(-4deg)', offset: 0.42, easing: SWAY },
    { transform: 'rotate(4deg)', offset: 0.72, easing: SWAY }, { transform: 'rotate(4deg)', offset: 0.84, easing: SWAY }, { transform: 'rotate(0)' },
  ], 2600],
};
/** What Wave's face does while it works with each prop. */
const PROP_FACE: Record<WaveProp, Expression> = { book: 'neutral', magnifier: 'determined', headphones: 'happy' };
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

export const LiveWave = ({ expression = 'neutral', size = 96, animate = true, follow = false, interactive = false, look, doing, hobby, cheer, label, className, style }: {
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
  /** Wave is working with this prop. When it goes back to undefined, Wave puts it away and holds up the result. */
  doing?: WaveProp;
  /** Something a big Wave takes out now and then on its own, between other things. */
  hobby?: WaveProp;
  /** Celebrate on arrival: two happy hops. */
  cheer?: boolean;
  label?: string;
  className?: string;
  style?: CSSProperties;
}) => {
  const box = useRef<HTMLSpanElement>(null);
  const host = useRef<HTMLSpanElement>(null);
  const act = useRef<SVGGElement>(null);
  const eyes = useRef<SVGGElement>(null);
  const sparkle = useRef<SVGPathElement>(null);
  const [tapFace, setTapFace] = useState<Expression | null>(null);
  const taps = useRef<number[]>([]);
  const prop = useRef<SVGGElement>(null);
  // The prop in Wave's hands lags what it's asked to hold, so putting it away can play first.
  const [fidget, setFidget] = useState(false);
  const want = doing ?? (fidget ? hobby : undefined);
  const [held, setHeld] = useState<WaveProp | undefined>(want);
  const [handing, setHanding] = useState(false);
  const fromWork = useRef(Boolean(doing));
  const busy = useRef(false);
  busy.current = Boolean(held || handing);
  // Breathe and blink out of step with every other Wave.
  const [rhythm] = useState(() => ({ '--breathe-delay': `${-rand(0, 3.4)}s`, '--blink': `${rand(8.5, 12.5)}s`, '--blink-delay': `${-rand(0, 8)}s` }));
  const face = tapFace ?? (handing ? 'happy' : held ? PROP_FACE[held] : expression);
  const gaze = held === 'book' ? 'read' : held === 'magnifier' ? 'scan' : look;
  const px = typeof size === 'number' ? size : 96;
  const big = interactive || px >= 56;

  const move = (name: Move) => {
    if (calm()) return;
    const [frames, duration] = MOVES[name];
    act.current?.animate(frames, { duration, easing: 'linear' });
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
    let nextHobby = big && hobby ? at + rand(6000, 14000) : Infinity;
    const tick = (now: number) => {
      if (!visible) return;
      if (now >= nextHobby && !busy.current) {
        // Take the hobby out for a while, then put it away again.
        setFidget(true);
        window.setTimeout(() => setFidget(false), rand(6000, 9000));
        nextHobby = now + rand(22000, 40000);
        nextIdle = Math.max(nextIdle, now + 12000);
        return;
      }
      if (busy.current) return;
      const resting = !look && Date.now() - lastPointer > 2500;
      if (now >= nextGlance) {
        if (resting) glance(rand(-20, 20), rand(-12, 8), rand(900, 1900));
        nextGlance = now + rand(2600, 6500);
      }
      if (now >= nextIdle) {
        const pick = Math.random();
        if (pick < 0.15) move('hop');
        else if (pick < 0.35) move('wiggle');
        else if (pick < 0.55) move('stretch');
        else if (pick < 0.78 && resting) {
          // Look around: lean left and glance left, then right.
          move('turn');
          glance(-22, -4, 1100);
          window.setTimeout(() => glance(22, -4, 1100), 1250);
        } else if (resting) {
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
      setFidget(false);
      stop(); io?.disconnect(); cancelAnimationFrame(frame);
      if (following) window.removeEventListener('pointermove', onPointer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [animate, follow, look, big, hobby]);

  // Take a prop out, swap it, or put it away (and, after work, hold up the result).
  useEffect(() => {
    if (want) { fromWork.current = Boolean(doing); setHanding(false); setHeld(want); return; }
    if (!held) return;
    const away = () => { setHeld(undefined); if (fromWork.current) setHanding(true); };
    const a = calm() ? undefined : prop.current?.animate(
      [{ transform: 'translateY(0)', opacity: 1 }, { transform: 'translateY(24%) scale(0.94)', opacity: 0 }],
      { duration: 240, easing: 'cubic-bezier(0.23, 1, 0.32, 1)', fill: 'forwards' });
    if (a) a.onfinish = away; else away();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [want]);

  // Done: hold up the page with a happy hop and a few sparks, then go back to normal.
  useEffect(() => {
    if (!handing) return;
    move('hop');
    burst(false);
    const id = setTimeout(() => setHanding(false), 2600);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [handing]);

  // Celebrating: two happy hops once Wave has settled in.
  useEffect(() => {
    if (!cheer || !animate) return;
    const ids = [380, 1250].map((ms) => setTimeout(() => move('hop'), ms));
    return () => ids.forEach(clearTimeout);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cheer]);

  useEffect(() => {
    if (!tapFace) return;
    const id = setTimeout(() => setTapFace(null), 1500);
    return () => clearTimeout(id);
  }, [tapFace]);

  // A little burst of sparks (or hearts) flies out of Wave, then the pieces remove themselves.
  const burst = (hearts: boolean) => {
    const el = host.current;
    if (!el || calm() || typeof el.animate !== 'function') return;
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
      p.appendChild(path); el.appendChild(p);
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
    if (busy.current) { move('perk'); return; } // Busy: a little nod, and back to work.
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
        animate && 'live-wave-on', animate && big && 'live-wave-big', held === 'headphones' && 'live-wave-groove', interactive && 'cursor-pointer', className)}>
      <span ref={host} className="relative block size-full">
          <svg viewBox={WAVE_VIEWBOX} className="block size-full overflow-visible">
            {/* Every movement (body language, moves, lean, breathing) transforms groups inside the drawing, never
                an HTML box: the browser then redraws the vector each frame instead of stretching a cached bitmap,
                so Wave stays sharp at any size. */}
            <g className="wave-pose"><g ref={act} className="wave-act"><g className="wave-breathe">
            {face === 'sleepy' ? (
              // Asleep, Wave melts into the flat puddle from the sheet, standing on the same ground.
              <g transform="translate(32 637) scale(0.933) translate(-35 -510)">
                {SLEEPY_BODY.map(([d, fill], i) => <path key={i} d={d} fill={fill} className={fill === '#FEBF46' ? 'wave-sparkle' : undefined} />)}
              </g>
            ) : (
              <g transform={WAVE_PLACE}>
                <path d={WAVE_BODY} fill="#007EFD" />
                <path d={WAVE_SHADE} fill="#003EF0" />
                <path d={WAVE_TAIL} fill="#003EF0" />
                <path ref={sparkle} className="wave-sparkle" d={WAVE_SPARKLE} fill="#FEBF46" />
              </g>
            )}
            <g className={cn('wave-look', gaze && `wave-look-${gaze}`)} transform={face === 'sleepy' ? 'translate(32 637) scale(0.933) translate(-35 -510)' : undefined}>
              <g ref={eyes} className="wave-follow">
                {/* Keyed by face so a new expression pops in. */}
                <g key={face} className="wave-eyes" data-blink={BLINKS.has(face) ? '' : undefined}>{EYES[face]}</g>
              </g>
            </g>
            {/* What Wave holds sits in front, keyed so a new prop comes out fresh. */}
            {held && <g key={held} ref={prop} className="wave-prop">{PROP_ART[held]()}</g>}
            {handing && <WavePage />}
            {face === 'sleepy' && (
              <g className="wave-zzz" fill="#FEBF46" fontFamily="Varela Round, Rubik Variable, sans-serif" fontWeight={800}>
                <text x={70} y={150} fontSize={96}>z</text><text x={20} y={80} fontSize={68}>z</text>
              </g>
            )}
            </g></g></g>
          </svg>
      </span>
    </span>
  );
};
