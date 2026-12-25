/** "See your voice": how high and how loud a sound is, worked out from its samples, and four small tasks that show what each of the two looks like. Pure and tested. */

export interface Reading { /** Swings a second; 0 when there is no clear tone. */ hz: number; /** How strong, 0 to about 0.7. */ level: number }
export const SILENCE: Reading = { hz: 0, level: 0 };

const DEEPEST = 70, HIGHEST = 1600;
/** Weaker than this is the room, not a voice. */
const FAINT = 0.006;
/** How alike two stretches of the sound must be to count as one tone: speech and noise stay below. */
const CLEAR = 0.88;

/** The pitch of the last moment, found by laying the sound over itself (after McLeod and Wyvill, "A smarter way to find pitch", 2005). */
export const listenTo = (samples: Float32Array, rate: number): Reading => {
  // Every second or third value is enough for a voice, and half the work on a weak phone.
  const every = Math.max(1, Math.floor(rate / 22_050)), n = Math.min(1100, Math.floor(samples.length / every)), from = samples.length - n * every;
  const x = new Float32Array(n);
  let mean = 0;
  for (let i = 0; i < n; i++) { let v = 0; for (let k = 0; k < every; k++) v += samples[from + i * every + k]; x[i] = v / every; mean += x[i] / n; }
  let power = 0;
  for (let i = 0; i < n; i++) { x[i] -= mean; power += x[i] * x[i]; }
  const level = Math.sqrt(power / n), real = rate / every;
  if (level < FAINT) return { hz: 0, level };
  const least = Math.floor(real / HIGHEST), most = Math.min(Math.floor(n / 2), Math.ceil(real / DEEPEST)), like = new Float32Array(most + 2);
  for (let lag = 1; lag <= most + 1; lag++) {
    let same = 0, all = 0;
    for (let i = 0; i + lag < n; i++) { same += x[i] * x[i + lag]; all += x[i] * x[i] + x[i + lag] * x[i + lag]; }
    like[lag] = all ? (2 * same) / all : 0;
  }
  // The hills after the first valley; the first one nearly as high as the highest is one swing.
  let best = 0, lag = 1;
  while (lag <= most && like[lag] > 0) lag++;
  const hills: number[] = [];
  for (; lag <= most; lag++) if (lag >= least && like[lag] >= like[lag - 1] && like[lag] > like[lag + 1]) { hills.push(lag); best = Math.max(best, like[lag]); }
  const at = hills.find((h) => like[h] >= best * 0.93);
  if (at === undefined || like[at] < CLEAR) return { hz: 0, level };
  const [a, b, c] = [like[at - 1], like[at], like[at + 1]], off = a - 2 * b + c ? (0.5 * (a - c)) / (a - 2 * b + c) : 0;
  return { hz: real / (at + off), level };
};

/** Where the line on the screen starts: at a swing upwards, so it stands still while the tone does. */
export const startOf = (samples: Float32Array, length: number): number => {
  const last = samples.length - length - 1;
  let steepest = 0, at = 0;
  for (let i = 1; i < Math.min(last, length * 2); i++) if (samples[i - 1] < 0 && samples[i] >= 0) {
    // Of all crossings the one after which the sound swings highest: overtones cross zero more than once a swing.
    let high = 0;
    for (let k = i; k < i + length / 8; k++) high += samples[k];
    if (high > steepest * 1.02) { steepest = high; at = i; }
  }
  return at;
};

export const STEPS = ['hold', 'louder', 'higher', 'double'] as const;
export type Step = (typeof STEPS)[number];
export type Hint = 'silent' | 'steady' | 'keep' | 'louder' | 'slipUp' | 'slipDown' | 'higher' | 'lower';

const NEAR = 0.08, LOUDER = 1.7, HIGHER = 1.3, OCTAVE = 0.05;
/** How long it has to be right, in ms. */
const HOLD: Record<Step, number> = { hold: 900, louder: 350, higher: 500, double: 400 };

/** What is still missing, or null when the sound does what the step asks. */
export const missing = (step: Step, base: Reading | null, r: Reading): Hint | null => {
  if (!r.hz) return 'silent';
  if (step === 'hold' || !base) return null;
  const ratio = r.hz / base.hz;
  if (step === 'louder') return ratio > 1 + NEAR ? 'slipUp' : ratio < 1 - NEAR ? 'slipDown' : r.level < base.level * LOUDER ? 'louder' : null;
  if (step === 'higher') return ratio < HIGHER ? 'higher' : null;
  return ratio < 2 * (1 - OCTAVE) ? 'higher' : ratio > 2 * (1 + OCTAVE) ? 'lower' : null;
};

export interface Task { step: Step; /** The tone from the first step: the others are measured against it. */ base: Reading | null; /** How long it has been right, in ms. */ held: number; /** Where the tone was when it began to be right. */ from: Reading | null; hint: Hint; done: boolean; /** Bad moments in a row: one is forgiven. */ slips: number }
export const taskOf = (step: Step, base: Reading | null = null): Task => ({ step, base, held: 0, from: null, hint: 'silent', done: false, slips: 0 });
/** One more moment of sound, `ms` after the last. */
export const hear = (t: Task, r: Reading, ms: number): Task => {
  if (t.done) return t;
  const wrong = missing(t.step, t.base, r) ?? (t.step === 'hold' && t.from && Math.abs(r.hz / t.from.hz - 1) > 0.05 ? 'steady' : null);
  if (wrong) return t.held > 0 && t.slips < 1 ? { ...t, slips: t.slips + 1 } : { ...t, held: 0, from: null, slips: 0, hint: wrong };
  const held = t.from ? t.held + ms : 0, from = t.from ?? r;
  if (held < HOLD[t.step]) return { ...t, held, from, slips: 0, hint: 'keep' };
  return { ...t, held, from, slips: 0, hint: 'keep', done: true, base: t.base ?? r };
};
