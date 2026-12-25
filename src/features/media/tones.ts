import { LOUDNESS, type Tone } from '@shared/sound';

// The tones of a lesson about sound. Made by the browser: no files. They belong to
// the lesson, so they follow its own voice button and not the app's small sounds.

/** How long a tone sounds, and the breath after it, in ms. */
export const TONE_MS = 1400, REST_MS = 350;
let ctx: AudioContext | null = null;
let stop: () => void = () => {};

/** Once, in a tap: phones let a page make sounds only after one. */
export const primeTones = () => {
  try { ctx ??= new AudioContext(); if (ctx.state === 'suspended') void ctx.resume(); } catch { /* no sound here */ }
};
export const stopTones = () => { stop(); stop = () => {}; };
export const hearTones = (tones: readonly Tone[]) => {
  stopTones();
  primeTones();
  if (!ctx) return;
  try {
    const all = tones.map((t, i) => {
      const o = ctx!.createOscillator(), g = ctx!.createGain(), from = ctx!.currentTime + 0.05 + (i * (TONE_MS + REST_MS)) / 1000, to = from + TONE_MS / 1000;
      // An ear, and even more a phone, hears low tones less well: equally loud should sound equally loud.
      const loud = 0.26 * LOUDNESS[t.loud] * Math.min(1.5, Math.max(0.75, Math.sqrt(440 / t.hz)));
      o.frequency.value = t.hz;
      g.gain.setValueAtTime(0, from);
      g.gain.linearRampToValueAtTime(loud, from + 0.05);
      g.gain.setValueAtTime(loud, to - 0.12);
      g.gain.linearRampToValueAtTime(0, to);
      o.connect(g).connect(ctx!.destination);
      o.start(from);
      o.stop(to + 0.02);
      return { o, g };
    });
    stop = () => {
      const now = ctx!.currentTime;
      for (const { o, g } of all) { try { g.gain.cancelScheduledValues(now); g.gain.setTargetAtTime(0, now, 0.015); o.stop(now + 0.08); } catch { /* already over */ } }
    };
  } catch { /* no sound here */ }
};
