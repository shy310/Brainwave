import { Fragment, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { Check } from '@/ui/icons';
import { RichInline } from '@/ui/Rich';
import { cn } from '@/lib/cn';
import type { Picture } from '@shared/pictures';
import { programOf } from '@shared/codeScene';
import type { LessonItem, LessonScene, Stage } from '@shared/videoLesson';
import { PICTURE } from './pictures';
import { Atoms } from './stage/Atoms';
import { Board } from './stage/Board';
import { Circuit } from './stage/Circuit';
import { Forces } from './stage/Forces';
import { Genes } from './stage/Genes';
import { Strips } from './stage/Strips';
import { Trade } from './stage/Trade';
import { Herd } from './stage/Herd';
import { Throws } from './stage/Throws';
import { Parts } from './stage/Parts';
import { Sky } from './stage/Sky';
import { Sound } from './stage/Sound';
import { Market } from './stage/Market';
import { Walk } from './stage/Walk';
import { Figure } from './stage/Figure';
import { WorldMap } from './stage/WorldMap';
import { INK } from './stage/ink';
import { NumberLine, Plot } from './stage/Plot';
import { Memory, StepInWords, useWalk, Verdict } from './stage/Program';

/** Shrinks its content when it would not fit: long formulas and long lists stay whole on a small phone. */
const Fit = ({ children, className, wide }: { children: ReactNode; className?: string; /** One-line content that may be wider than the stage. */ wide?: boolean }) => {
  const outer = useRef<HTMLDivElement>(null), inner = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  useLayoutEffect(() => {
    const measure = () => {
      const o = outer.current, i = inner.current;
      if (!o || !i || !i.scrollHeight) return;
      setScale(Math.max(0.4, Math.min(1, o.clientHeight / i.scrollHeight, o.clientWidth / i.offsetWidth, o.clientWidth / i.scrollWidth)));
    };
    measure();
    const watch = new ResizeObserver(measure);
    watch.observe(outer.current!); watch.observe(inner.current!);
    return () => watch.disconnect();
  }, []);
  return (
    <div ref={outer} className="flex min-h-0 w-full flex-1 items-center justify-center">
      <div ref={inner} className={cn(wide ? 'w-max min-w-full shrink-0' : 'w-full', className)} style={scale < 1 ? { transform: `scale(${scale})` } : undefined}>{children}</div>
    </div>
  );
};

/** Room for a drawing twice as wide as it is high, as big as fits; everything in it is sized by its width. */
const Canvas = ({ children }: { children: ReactNode }) => (
  <div className="flex min-h-0 w-full flex-1 items-center justify-center [container-type:size]" dir="ltr">
    <div className="relative aspect-[2/1] w-[min(100cqw,200cqh)] [container-type:inline-size]">{children}</div>
  </div>
);

/** Which way a sentence runs: a lesson in Hebrew can take an English sentence apart. */
const textDir = (text: string) => (/^[^\p{L}]*[\u0590-\u08ff]/u.test(text) ? 'rtl' : 'ltr');

const show = (on: boolean) => cn('stage-item', on && 'stage-on');
const Pic = ({ name, className, color }: { name: string; className?: string; color?: string }) => {
  const Icon = PICTURE[name as Picture];
  return Icon ? <Icon weight="duotone" className={className} style={{ color, '--icon-duo': color && `${color}40` } as CSSProperties} aria-hidden="true" /> : null;
};
const BIG = 'text-[clamp(1rem,4.4cqw,3rem)] leading-snug', MID = 'text-[clamp(0.9375rem,3.5cqw,2.4rem)] leading-snug', NOTE = 'text-[clamp(0.8125rem,2.7cqw,1.75rem)] leading-snug text-white/75';

interface ViewProps { scene: LessonScene; stage: Stage }
const has = (stage: Stage, it: LessonItem) => stage.shown.has(it.id);

const Lines = ({ scene, stage }: ViewProps) => {
  const recap = scene.kind === 'recap';
  return (
    <Fit className="px-[2cqw]">
      <ul className={cn('mx-auto w-fit max-w-full space-y-[0.7em] text-start', scene.items.length > 4 ? MID : BIG)}>
        {scene.items.map((it) => (
          <li key={it.id} className={cn('flex items-start gap-[0.6em]', show(has(stage, it)))} aria-hidden={!has(stage, it)}>
            {recap ? <Check className="mt-[0.15em] size-[1.1em] shrink-0 text-accent-400" aria-hidden="true" />
              : it.icon ? <Pic name={it.icon} className="size-[1.6em] shrink-0" color={INK.yellow} />
              : <span className="mt-[0.5em] size-[0.4em] shrink-0 rounded-full bg-accent-400" aria-hidden="true" />}
            <span className="min-w-0 font-semibold" dir="auto"><RichInline text={it.text} />{it.note && <span className={cn('block font-normal', NOTE)}><RichInline text={it.note} /></span>}</span>
          </li>
        ))}
      </ul>
    </Fit>
  );
};

const Maths = ({ scene, stage }: ViewProps) => {
  const last = scene.items.filter((it) => has(stage, it)).at(-1)?.id;
  const lit = stage.focus ?? last;
  return (
    <Fit wide className="px-[1cqw]">
      <div className={cn('mx-auto flex w-max flex-col items-center gap-[0.9em] whitespace-nowrap', scene.items.length > 3 ? 'text-[clamp(1.05rem,4cqw,2.6rem)]' : 'text-[clamp(1.2rem,5cqw,3.4rem)]')}>
        {scene.items.map((it) => (
          <div key={it.id} className={cn('flex flex-col items-center gap-[0.15em] transition-opacity duration-300', show(has(stage, it)))} style={has(stage, it) && it.id !== lit ? { opacity: 0.62 } : undefined} aria-hidden={!has(stage, it)}>
            <span dir="auto"><RichInline text={it.text} /></span>
            {it.note && <span className={NOTE} dir="auto"><RichInline text={it.note} /></span>}
          </div>
        ))}
      </div>
    </Fit>
  );
};

const Compare = ({ scene, stage }: ViewProps) => (
  <Fit>
    <div className={cn('grid grid-cols-2 gap-x-[2cqw] gap-y-[1.6cqw]', MID)}>
      {[0, 1].map((c) => <p key={c} className={cn('rounded-2xl px-[2cqw] py-[1.2cqw] text-center font-display font-bold text-brand-950', c ? 'bg-accent-400' : 'bg-brand-200')} dir="auto"><RichInline text={scene.columns[c] ?? ''} /></p>)}
      {scene.items.flatMap((it) => [it.text, it.note].map((text, c) => (
        <p key={`${it.id}${c}`} className={cn('flex items-center justify-center rounded-2xl bg-white/10 px-[2cqw] py-[1.4cqw] text-center', show(has(stage, it)), stage.focus === it.id && 'bg-white/20')} style={{ transitionDelay: c ? '220ms' : undefined }} aria-hidden={!has(stage, it)} dir="auto">
          <span><RichInline text={text} /></span>
        </p>
      )))}
    </div>
  </Fit>
);

const Timeline = ({ scene, stage }: ViewProps) => (
  <Fit className="px-[1cqw]">
    <ol className={cn('relative mx-auto grid w-fit max-w-full grid-cols-[auto_auto_1fr] gap-x-[0.8em] gap-y-[0.75em]', MID)}>
      {scene.items.map((it, i) => (
        <li key={it.id} className={cn('relative col-span-3 grid grid-cols-[auto_auto_1fr] items-center gap-x-[0.8em] supports-[grid-template-columns:subgrid]:grid-cols-subgrid', show(has(stage, it)))} aria-hidden={!has(stage, it)}>
          <span className="min-w-[5em] text-end font-display font-bold text-accent-400" dir="auto">{it.note}</span>
          <span className="relative flex size-[1em] items-center justify-center" aria-hidden="true">
            {i > 0 && <span className="absolute bottom-1/2 h-[calc(100%+1.6em)] w-[0.14em] bg-white/35" />}
            <span className={cn('relative size-[0.8em] rounded-full border-[0.18em] border-accent-400 transition-colors duration-300', stage.focus === it.id ? 'bg-accent-400' : 'bg-brand-950')} />
          </span>
          <span className="font-semibold" dir="auto"><RichInline text={it.text} /></span>
        </li>
      ))}
    </ol>
  </Fit>
);

const Bars = ({ scene, stage }: ViewProps) => {
  const max = Math.max(...scene.items.map((x) => x.value), 1e-9);
  const colors = [INK.yellow, INK.blue, INK.green, INK.purple, INK.red];
  return (
    <Fit>
      {/* One scale for all: the longest number and unit gets its room first, in every row, so no bar is squeezed by its own label. */}
      <div className={cn('grid grid-cols-[minmax(25%,1fr)_auto] gap-x-[0.6em]', MID)}>
        {scene.items.map((it, i) => {
          const on = has(stage, it), part = it.value / max, number = `${it.value.toLocaleString('en-US', { maximumFractionDigits: 3 })} ${it.note}`;
          return (
            <Fragment key={it.id}>
              <p className={cn('col-span-2 font-semibold', i > 0 && 'pt-[0.7em]', show(on))} aria-hidden={!on} dir="auto"><RichInline text={it.text} /></p>
              <div className={cn('relative mt-[0.2em] h-[1.5em]', show(on))} aria-hidden={!on}>
                <span data-testid="bar" className="absolute inset-y-0 start-0 rounded-e-lg rounded-s-sm transition-[width] duration-[900ms] ease-[var(--ease-out)] motion-reduce:transition-none"
                  style={{ width: on ? `max(0.3em, ${part * 100}%)` : 0, background: colors[i % colors.length] }} aria-hidden="true" />
                <span className="absolute inset-y-0 flex items-center whitespace-nowrap font-display font-bold tabular-nums" style={{ insetInlineStart: `calc(max(0.3em, ${part * 100}%) + 0.6em)` }}><bdi>{number}</bdi></span>
              </div>
              <span className="invisible h-0 whitespace-nowrap font-display font-bold tabular-nums" aria-hidden="true">{number}</span>
            </Fragment>
          );
        })}
      </div>
    </Fit>
  );
};

/** One thing leads to the next: side by side where there is room, under each other on a phone. */
const Flow = ({ scene, stage }: ViewProps) => (
  <Fit>
    <ol className={cn('mx-auto flex w-fit max-w-full flex-col @xl:w-full @xl:flex-row @xl:flex-wrap @xl:items-stretch @xl:justify-center @xl:gap-y-[0.8em]', MID)}>
      {scene.items.map((it, i) => (
        <li key={it.id} className={cn('flex flex-col items-center @xl:flex-row', show(has(stage, it)))} aria-hidden={!has(stage, it)}>
          {i > 0 && <svg viewBox="0 0 24 12" className="my-[0.25em] w-[1.3em] shrink-0 rotate-90 @xl:my-0 @xl:w-[1.9em] @xl:rotate-0 @xl:px-[0.2em] @xl:rtl:-scale-x-100" aria-hidden="true"><path d="M1 6h20M16 1.5 21.5 6 16 10.5" fill="none" stroke={INK.yellow} strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" /></svg>}
          <span className={cn('flex w-full items-center gap-[0.6em] rounded-2xl bg-white/10 px-[0.9em] py-[0.45em] text-start font-semibold @xl:h-full @xl:max-w-[11em] @xl:flex-col @xl:justify-center @xl:gap-[0.3em] @xl:py-[0.6em] @xl:text-center transition-colors duration-300', stage.focus === it.id && 'bg-brand-600')} dir="auto">
            {it.icon && <Pic name={it.icon} className="size-[1.5em] shrink-0 @xl:size-[2em]" color={INK.yellow} />}<span><RichInline text={it.text} /></span>
          </span>
        </li>
      ))}
    </ol>
  </Fit>
);

/** Steps that come back to the start, on a ring, clockwise. */
const Cycle = ({ scene, stage }: ViewProps) => {
  const n = scene.items.length;
  const spot = (i: number) => { const a = -Math.PI / 2 + (2 * Math.PI * i) / n; return { x: 50 + 33 * Math.cos(a), y: 25 + 18 * Math.sin(a) }; };
  return (
    <Canvas>
      <svg viewBox="0 0 100 50" className="absolute inset-0 size-full" aria-hidden="true">
        {scene.items.map((it, i) => {
          const from = -Math.PI / 2 + (2 * Math.PI * (i + (n > 4 ? 0.42 : 0.36))) / n, to = -Math.PI / 2 + (2 * Math.PI * (i + (n > 4 ? 0.6 : 0.64))) / n;
          const p = (a: number) => [50 + 33 * Math.cos(a), 25 + 18 * Math.sin(a)];
          const [x1, y1] = p(from), [x2, y2] = p(to), angle = (Math.atan2(18 * Math.cos(to), -33 * Math.sin(to)) * 180) / Math.PI;
          // The arrow to the next step comes with that step; the last one closes the ring at the end.
          const on = i < n - 1 ? has(stage, scene.items[i + 1]) : scene.items.every((x) => has(stage, x));
          return on && <g key={it.id} className="stage-fade"><path d={`M${x1},${y1}A33,18 0 0 1 ${x2},${y2}`} fill="none" stroke={INK.yellow} strokeWidth={0.8} strokeLinecap="round" /><path transform={`translate(${x2} ${y2}) rotate(${angle})`} d="M-2.2,-1.5L0.4,0L-2.2,1.5" fill="none" stroke={INK.yellow} strokeWidth={0.8} strokeLinecap="round" strokeLinejoin="round" /></g>;
        })}
      </svg>
      {scene.items.map((it, i) => (
        <span key={it.id} className="absolute w-[27cqw] -translate-x-1/2 -translate-y-1/2" style={{ left: `${spot(i).x}%`, top: `${spot(i).y * 2}%` } as CSSProperties} aria-hidden={!has(stage, it)}>
          <span className={cn('mx-auto flex w-fit items-center gap-[1cqw] rounded-[2cqw] bg-brand-800 px-[1.6cqw] py-[1cqw] text-center text-[3.2cqw] font-semibold leading-[1.15]', show(has(stage, it)), stage.focus === it.id && 'bg-brand-600')} dir="auto">
            {it.icon && <Pic name={it.icon} className="size-[4.4cqw] shrink-0" color={INK.yellow} />}<span><RichInline text={it.text} /></span>
          </span>
        </span>
      ))}
    </Canvas>
  );
};

/** The program, and once it runs, what every variable holds after the line that is lit up. */
const Code = ({ scene, stage }: ViewProps) => {
  const steps = programOf(scene.code).steps;
  // Only a script that runs its program shows the table.
  const runs = Boolean(steps && (scene.ran || /\{\s*run\b/i.test(scene.say)));
  const at = useWalk(stage.ran);
  const step = runs ? steps![at - 1] : undefined;
  const lines = scene.code.split('\n');
  const notes = new Map(scene.items.map((it) => [it.id, it.text]));
  // Room at the end of a line for what it decides or gives back, so the box keeps its width.
  const broken = runs ? steps!.at(-1)!.error && steps!.at(-1)! : undefined;
  const wide = Math.max(...lines.map((x, i) => x.length + (broken?.line === i + 1 ? broken.error!.type.length + 3 : runs ? (/^\s*(if|elif|while|for)\b/.test(x) ? 7 : /^\s*return\b/.test(x) ? 9 : 0) : 0)));
  const lit = stage.focus ?? (step && `l${step.line}`);
  return (
    <div className="mx-auto flex w-fit flex-col justify-center gap-[0.6em] text-[1.125rem] @2xl:flex-row @2xl:items-center @2xl:gap-[2.5cqw] @2xl:text-[clamp(1rem,2.7cqw,1.75rem)]" dir="ltr">
      <pre className="rounded-2xl bg-black/35 px-[2.5cqw] py-[1.8cqw] font-mono leading-[1.65]" style={{ minWidth: `calc(${wide + 2}ch + 7.4cqw)` }} data-testid="program">
        {lines.map((line, i) => {
          const id = `l${i + 1}`, on = lit === id, here = step?.line === i + 1;
          return (
            <code key={id} data-on={on || undefined} className={cn('-mx-[1cqw] block rounded-lg px-[1cqw] transition-[background-color,opacity] duration-300', on ? 'bg-brand-600' : lit && 'opacity-60')}>
              <span className="me-[1.2em] inline-block w-[1.2em] select-none text-end text-white/50">{i + 1}</span>{line || ' '}
              {here && <Verdict step={step} loop={/^\s*for\b/.test(line)} />}
              {stage.focus === id && notes.get(id) && <span className="ms-[1.5em] font-sans text-accent-300" dir="auto">{notes.get(id)}</span>}
            </code>
          );
        })}
      </pre>
      {runs && <Memory steps={steps!} at={at} box={wide + 4} />}
      <StepInWords step={step} />
    </div>
  );
};

/** A sentence taken apart: all of it can be read from the start, and each part gets its job (or its translation) when it is said. */
const Sentence = ({ scene, stage }: ViewProps) => {
  const inks = [INK.yellow, INK.blue, INK.green, INK.purple, INK.red];
  // Parts with the same job share a colour, so what belongs together is seen at once.
  const jobs = [...new Set(scene.items.map((it) => it.note).filter(Boolean))];
  const dir = textDir(scene.items.map((it) => it.text).join(' '));
  return (
    <Fit>
      <p className={cn('flex flex-wrap items-start justify-center gap-x-[0.45em] gap-y-[0.7em] font-display font-bold', scene.items.length > 5 ? 'text-[clamp(1.2rem,5cqw,3.25rem)]' : 'text-[clamp(1.35rem,6.4cqw,4.25rem)]')} dir={dir}>
        {scene.items.map((it) => {
          const on = has(stage, it), ink = it.note ? inks[jobs.indexOf(it.note) % inks.length] : '#fff';
          return (
            <span key={it.id} className="flex flex-col items-center">
              <span className={cn('relative px-[0.12em] leading-[1.25] transition-colors duration-300', stage.focus === it.id && 'stage-lit')} style={{ color: on ? ink : '#fff' }}>
                <RichInline text={it.text} />
                <span className="absolute inset-x-0 -bottom-[0.06em] h-[0.09em] origin-left rounded-full transition-transform duration-[420ms] ease-[var(--ease-out)] motion-reduce:transition-none rtl:origin-right" style={{ background: ink, transform: `scaleX(${on && it.note ? 1 : 0})` }} aria-hidden="true" />
              </span>
              {it.note && <span className={cn('mt-[0.55em] max-w-[11em] text-center font-sans text-[max(0.8125rem,0.52em)] font-semibold leading-tight', show(on))} aria-hidden={!on} dir="auto"><RichInline text={it.note} /></span>}
            </span>
          );
        })}
      </p>
    </Fit>
  );
};

/** One big idea in words: the opening puzzle, or a new term with its meaning. */
const Words = ({ scene, stage }: ViewProps) => {
  const [first, ...rest] = scene.items;
  return (
    <Fit className="flex flex-col items-center gap-[2.4cqw] px-[4cqw] text-center">
      {first?.icon && has(stage, first) && <Pic name={first.icon} className="size-[17cqw] stage-pop" color={INK.yellow} />}
      <h3 className="font-display text-[clamp(1.5rem,7cqw,4.75rem)] font-bold leading-[1.08]" dir="auto"><RichInline text={scene.heading} /></h3>
      {[first, ...rest].filter(Boolean).map((it) => it.text && <p key={it.id} className={cn(MID, 'text-white/85', show(has(stage, it)))} aria-hidden={!has(stage, it)} dir="auto"><RichInline text={it.text} /></p>)}
    </Fit>
  );
};

const BODY = { board: Board, figure: Figure, map: WorldMap, atoms: Atoms, circuit: Circuit, forces: Forces, genes: Genes, herd: Herd, chance: Throws, parts: Parts, sky: Sky, walk: Walk, market: Market, trade: Trade, strips: Strips, sound: Sound, graph: Plot, line: NumberLine } as const;

/** Only the drawing of a scene, to look at while answering a question about it. */
export const ScenePicture = ({ scene, stage }: ViewProps) => {
  if (scene.kind === 'code') return <div className="flex w-full min-w-0 [container-type:inline-size]" data-testid="question-picture"><Fit wide><Code scene={scene} stage={stage} /></Fit></div>;
  const Picture = scene.kind in BODY ? BODY[scene.kind as keyof typeof BODY] : null;
  return Picture && <div className="relative aspect-[2/1] w-full [container-type:inline-size]" dir="ltr" data-testid="question-picture"><Picture scene={scene} stage={{ ...stage, asked: true }} /></div>;
};

/** One scene of a lesson, exactly as it is at this moment (`stage`). Sizes follow the stage's width. */
export const SceneView = ({ scene, stage, aside, children }: ViewProps & {
  /** Sits at the end of the heading row (Wave, the teacher). */
  aside?: ReactNode;
  /** Takes the picture's place (a question). */
  children?: ReactNode;
}) => {
  const body = useMemo(() => {
    switch (scene.kind) {
      case 'board': case 'figure': case 'map': case 'atoms': case 'circuit': case 'forces': case 'genes': case 'herd': case 'chance': case 'parts': case 'sky': case 'walk': case 'market': case 'trade': case 'strips': case 'sound': case 'graph': case 'line': { const Picture = BODY[scene.kind]; return <Canvas><Picture scene={scene} stage={stage} /></Canvas>; }
      case 'math': return <Maths scene={scene} stage={stage} />;
      case 'compare': return <Compare scene={scene} stage={stage} />;
      case 'timeline': return <Timeline scene={scene} stage={stage} />;
      case 'bars': return <Bars scene={scene} stage={stage} />;
      case 'flow': return <Flow scene={scene} stage={stage} />;
      case 'cycle': return <Cycle scene={scene} stage={stage} />;
      case 'sentence': return <Sentence scene={scene} stage={stage} />;
      case 'code': return <Fit wide><Code scene={scene} stage={stage} /></Fit>;
      case 'hook': case 'term': return <Words scene={scene} stage={stage} />;
      case 'question': return null;
      default: return <Lines scene={scene} stage={stage} />;
    }
  }, [scene, stage]);
  const own = scene.kind === 'hook' || scene.kind === 'term';
  return (
    <div className="flex h-full flex-col gap-[1.2cqw] p-[3cqw]">
      <div className="flex min-h-[8cqw] items-center justify-between gap-[2cqw]">
        {own ? <span /> : <h3 className="min-w-0 font-display text-[clamp(1.0625rem,4.4cqw,3rem)] font-bold leading-tight" dir="auto"><RichInline text={scene.heading} /></h3>}
        <span className="size-[8cqw] shrink-0" aria-hidden="true">{aside}</span>
      </div>
      {children ?? body}
    </div>
  );
};
