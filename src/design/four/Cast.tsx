import { useEffect, useId, useRef, type ReactNode, type RefObject } from 'react';
import { BAR, BAR_SHADE, BEAN, BEAN_SHADE, FOOT, FOOT_SHADE, LEAF, LEAF_SHADE, LEG, LEG_SHADE, SPARK, WAVE, WAVE_SHADE } from './castPaths';

/**
 * - rest: nothing to do, asleep
 * - look: looks at the thing to do next
 * - listen: a lecture is being recorded
 * - think: a question is open
 * - near: a mistake was made; comes closer
 * - cheer: something was finished
 */
export type Mood = 'look' | 'think' | 'near' | 'cheer' | 'listen' | 'rest';

const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const between = (a: number, b: number) => a + Math.random() * (b - a);

/** Marks an element as `data-live` while it can be seen; everything that moves by itself stands still otherwise. */
export const useLive = (ref: RefObject<Element | null>) => {
  useEffect(() => {
    const el = ref.current; if (!el) return;
    const io = new IntersectionObserver(([e]) => el.toggleAttribute('data-live', e.isIntersecting), { rootMargin: '40px' });
    io.observe(el);
    return () => io.disconnect();
  }, [ref]);
};

/** Blinks and, now and then, a glance somewhere else and back, never twice the same. */
const useEyes = (ref: RefObject<SVGSVGElement | null>, awake: boolean) => {
  useEffect(() => {
    const el = ref.current; if (!el || !awake || still()) return;
    let blink = 0, glance = 0, open = 0, back = 0;
    const live = () => el.hasAttribute('data-live') && !document.hidden;
    const doBlink = () => {
      if (live()) { el.classList.add('blink'); open = window.setTimeout(() => el.classList.remove('blink'), 110); }
      blink = window.setTimeout(doBlink, Math.random() < 0.2 ? 260 : between(2200, 5200));
    };
    const doGlance = () => {
      if (live()) {
        el.style.setProperty('--gx', `${between(-70, 70).toFixed(0)}px`); el.style.setProperty('--gy', `${between(-55, 25).toFixed(0)}px`);
        back = window.setTimeout(() => { el.style.removeProperty('--gx'); el.style.removeProperty('--gy'); }, between(500, 1100));
      }
      glance = window.setTimeout(doGlance, between(3500, 8000));
    };
    blink = window.setTimeout(doBlink, between(900, 2500)); glance = window.setTimeout(doGlance, between(2500, 5000));
    return () => { [blink, glance, open, back].forEach(clearTimeout); el.classList.remove('blink'); };
  }, [ref, awake]);
};

/** Two plain pills, or what they turn into: the whole face of everyone in this world. */
const Eyes = ({ mood, a, b, size = 1, turn = 0 }: { mood: Mood; a: [number, number]; b: [number, number]; size?: number; turn?: number }) => {
  const pill = ([x, y]: [number, number], h = 262, w = 132) => <rect key={x} x={x - (w * size) / 2} y={y - (h * size) / 2} width={w * size} height={h * size} rx={(w * size) / 2} transform={`rotate(${turn} ${x} ${y})`} />;
  const arc = ([x, y]: [number, number], up: number) => <path key={x} transform={`rotate(${turn} ${x} ${y})`} d={`M${x - 92 * size} ${y + 38 * up * size}q${92 * size} ${-128 * up * size} ${184 * size} 0`} />;
  if (mood === 'cheer' || mood === 'rest') return <g className="eyes" fill="none" stroke="#fff" strokeWidth={58 * size} strokeLinecap="round">{[a, b].map((e) => arc(e, mood === 'cheer' ? 1 : -1))}</g>;
  if (mood === 'near') return <g className="eyes" fill="#fff">{[a, b].map((e) => pill(e, 292, 158))}</g>;
  if (mood === 'think') return <g className="eyes" fill="#fff">{pill(a, 176, 132)}{pill(b)}</g>;
  return <g className="eyes" fill="#fff">{[a, b].map((e) => pill(e))}</g>;
};

/** A solid shape in the light of this world: a line of light at the top left, a crescent of deeper colour at the bottom right. */
const Solid = ({ d, shade, c, s, l, children }: { d: string; shade: string; c: string; s: string; l: string; children?: ReactNode }) => {
  const id = useId();
  return (
    <g>
      <clipPath id={id}><path d={d} /></clipPath>
      <path fill={l} d={d} />
      <g clipPath={`url(#${id})`}><path fill={c} d={d} transform="translate(30 27)" /><path fill={s} stroke={s} strokeWidth="5" d={shade} /></g>
      {children}
    </g>
  );
};

const Figure = ({ name, mood, className = '', title, children, box = '250 200 1600 1600' }: { name: string; mood: Mood; className?: string; title?: string; children: ReactNode; box?: string }) => {
  const ref = useRef<SVGSVGElement>(null);
  useLive(ref); useEyes(ref, mood !== 'rest' && mood !== 'cheer');
  return <svg ref={ref} className={`who who-${name} is-${mood} ${className}`} viewBox={box} role={title ? 'img' : undefined} aria-label={title} aria-hidden={title ? undefined : true}>{children}</svg>;
};
interface Props { mood?: Mood; className?: string; title?: string }

/** Wave. His own spark always floats in his curl; on anything else a spark means "finished". */
export const Wave = ({ mood = 'look', className, title }: Props) => (
  <Figure name="wave" mood={mood} className={className} title={title} box="330 260 1420 1392">
    <g className="body">
      <Solid d={WAVE} shade={WAVE_SHADE} c="#1482ff" s="#0a48df" l="#6db6ff">
        <Eyes mood={mood} a={[880, 1000]} b={[1175, 965]} turn={-8} />
      </Solid>
      <path className="glint" fill="#ffc02e" d={SPARK} />
      {mood === 'listen' && <g className="phones"><path fill="none" stroke="#1c1440" strokeWidth="64" strokeLinecap="round" d="M470 1010C520 620 800 470 1060 480c260 14 460 190 520 500" /><rect x="380" y="900" width="150" height="330" rx="75" fill="#ff5a47" /><path fill="#cf2f3a" d="M530 960v200a75 75 0 0 1-130 50c70 10 118-90 130-250z" /><rect x="1530" y="850" width="150" height="330" rx="75" fill="#ff5a47" /><path fill="#cf2f3a" d="M1680 910v200a75 75 0 0 1-130 50c70 10 118-90 130-250z" /></g>}
    </g>
  </Figure>
);

/** Science: a bean that has just come up. Curious, leans in to look closer. */
export const Sprout = ({ mood = 'look', className, title }: Props) => (
  <Figure name="sprout" mood={mood} className={className} title={title} box="370 240 1320 1540">
    <g className="body">
      <g className="leaf"><Solid d={LEAF} shade={LEAF_SHADE} c="#1fb866" s="#0b7f5a" l="#7be3a5" /></g>
      <Solid d={BEAN} shade={BEAN_SHADE} c="#1fb866" s="#0b7f5a" l="#7be3a5"><Eyes mood={mood} a={[800, 900]} b={[1030, 950]} size={0.76} turn={12} /></Solid>
    </g>
  </Figure>
);

/** Maths: a living pi. Neat and proud; nods while counting. */
export const Pi = ({ mood = 'look', className, title }: Props) => (
  <Figure name="pi" mood={mood} className={className} title={title} box="290 260 1450 1520">
    <g className="body">
      <Solid d={LEG} shade={LEG_SHADE} c="#ff5a47" s="#cf2f3a" l="#ff9a86" />
      <Solid d={FOOT} shade={FOOT_SHADE} c="#ff5a47" s="#cf2f3a" l="#ff9a86" />
      <g className="head"><Solid d={BAR} shade={BAR_SHADE} c="#ff5a47" s="#cf2f3a" l="#ff9a86"><Eyes mood={mood} a={[880, 540]} b={[1130, 540]} size={0.76} /></Solid></g>
    </g>
  </Figure>
);

/** Something was understood or finished. It is never used for anything else. */
export const Spark = ({ className = '' }: { className?: string }) => <svg className={`spark ${className}`} viewBox="1440 370 260 260" aria-hidden="true"><path fill="#ffc02e" d={SPARK} /></svg>;
