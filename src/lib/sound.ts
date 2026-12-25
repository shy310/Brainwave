import { useSyncExternalStore } from 'react';
import { storage } from './storage';

// Small sounds and touches for answers. Sounds are off until the student turns
// them on: phones are often open in class, and the web can't see the silent
// switch on every phone. Made with oscillators: no files, no licence.

const KEY = 'bw.sounds';
const listeners = new Set<() => void>();
let ctx: AudioContext | null = null;

export const soundsOn = () => storage.get(KEY) === 'on';
export const setSounds = (on: boolean) => {
  storage.set(KEY, on ? 'on' : 'off');
  listeners.forEach((f) => f());
  if (on) play('right');
};
export const useSounds = () => useSyncExternalStore((f) => { listeners.add(f); return () => listeners.delete(f); }, soundsOn);

/** [start (s), frequency (Hz), length (s), loudness] */
type Note = readonly [at: number, hz: number, long: number, loud: number];
const SOUNDS = {
  // Two rising notes, like a drop landing.
  right: [[0, 659.25, 0.16, 0.07], [0.08, 987.77, 0.3, 0.06]],
  // One low, soft note: informs, doesn't scold.
  wrong: [[0, 261.63, 0.26, 0.06]],
  turn: [[0, 523.25, 0.07, 0.025]],
  // The end of a round.
  done: [[0, 523.25, 0.22, 0.06], [0.1, 659.25, 0.22, 0.06], [0.2, 783.99, 0.22, 0.06], [0.32, 1046.5, 0.55, 0.06]],
} satisfies Record<string, readonly Note[]>;
export type Sound = keyof typeof SOUNDS;

export const play = (name: Sound) => {
  if (!soundsOn()) return;
  try {
    ctx ??= new AudioContext();
    if (ctx.state === 'suspended') void ctx.resume();
    const now = ctx.currentTime + 0.01;
    for (const [at, hz, long, loud] of SOUNDS[name] as readonly Note[]) {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = 'triangle';
      o.frequency.value = hz;
      g.gain.setValueAtTime(0.0001, now + at);
      g.gain.exponentialRampToValueAtTime(loud, now + at + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, now + at + long);
      o.connect(g).connect(ctx.destination);
      o.start(now + at);
      o.stop(now + at + long + 0.05);
    }
  } catch { /* no sound here */ }
};

/** A tiny touch on phones that can (Android). */
export const touch = (ms = 8) => { try { navigator.vibrate?.(ms); } catch { /* not allowed */ } };
