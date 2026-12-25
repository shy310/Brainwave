import { useEffect, useRef, useState } from 'react';
import type { LessonColor } from '@shared/videoLesson';

/** The chalk colours on the navy stage; each reads at 7:1 or more on it. */
export const INK: Record<LessonColor, string> = {
  white: '#ffffff', yellow: '#febf46', blue: '#80b8ff', green: '#6fe0a8', red: '#ff9d8f', purple: '#c6b8ff',
};

/** Names and numbers stay readable on top of lines and tiles, or a coastline. */
export const HALO = '[text-shadow:0_0_0.18em_#0b2559,0_0_0.18em_#0b2559,0_0_0.3em_#0b2559,0_0_0.45em_#0b2559]';

export const stillMotion = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;

export interface Spot { x: number; y: number }
const MOVE_MS = 1100;
/** The part of the time after which the last one starts. */
export const LATEST = 0.55;
const ease = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);

/** Glides every thing from where it is to where it should be, so arrows, graphs and tangents can follow it exactly. */
export const useGlide = (target: Record<string, Spot>): Record<string, Spot> => {
  const [at, setAt] = useState(target);
  const now = useRef(target);
  const key = JSON.stringify(target);
  useEffect(() => {
    const to = JSON.parse(key) as Record<string, Spot>;
    const from = now.current;
    const moving = Object.keys(to).filter((id) => from[id] && (from[id].x !== to[id].x || from[id].y !== to[id].y));
    if (!moving.length || stillMotion()) { now.current = to; setAt(to); return; }
    const start = performance.now();
    let frame = 0;
    const step = (t: number) => {
      const k = ease(Math.min(1, (t - start) / MOVE_MS));
      const next = { ...to };
      for (const id of moving) next[id] = { x: from[id].x + (to[id].x - from[id].x) * k, y: from[id].y + (to[id].y - from[id].y) * k };
      now.current = next;
      setAt(next);
      if (k < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [key]);
  return at;
};

/** The same for whole drawings: each is a list of numbers, and slides to its new place when that list changes. With `lag` (0–1) some start later than others, in the same `ms`. */
export const useSlide = (target: Record<string, number[]>, ms = MOVE_MS, lag?: (id: string) => number): Record<string, number[]> => {
  const [at, setAt] = useState(target);
  const now = useRef(target), key = JSON.stringify(target), late = useRef(lag);
  late.current = lag;
  useEffect(() => {
    const to = JSON.parse(key) as Record<string, number[]>, from = now.current;
    const moving = Object.keys(to).filter((id) => from[id]?.length === to[id].length && from[id].some((v, i) => v !== to[id][i]));
    if (!moving.length || stillMotion()) { now.current = to; setAt(to); return; }
    const start = performance.now();
    let frame = 0;
    const step = (t: number) => {
      const gone = Math.min(1, Math.max(0, t - start) / ms), next = { ...to };
      for (const id of moving) {
        const k = ease(late.current ? Math.min(1, Math.max(0, gone - late.current(id) * LATEST) / (1 - LATEST)) : gone);
        next[id] = to[id].map((v, i) => from[id][i] + (v - from[id][i]) * k);
      }
      now.current = next;
      setAt(next);
      if (gone < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [key, ms]);
  // A drawing that is new right now isn't in the state yet.
  return { ...target, ...Object.fromEntries(Object.entries(at).filter(([id, v]) => target[id]?.length === v.length)) };
};

/** The things that were already there when a scene opened don't get drawn again. */
export const useStill = (shown: Set<string>) => {
  const first = useRef(shown);
  return (id: string) => first.current.has(id);
};
