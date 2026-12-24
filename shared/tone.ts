// How a podcast host says a line. The script names the tone, the natural voice
// acts it out, the device's voice shifts a little, and the host's face shows it.
// No validation library here: the player needs this file.

export const TONES = ['', 'laugh', 'doubt', 'surprise', 'unsure', 'tease', 'excited', 'sigh'] as const;
export type Tone = (typeof TONES)[number];

/** How far the device's voice moves for a tone. Small steps: more sounds like a cartoon. */
export const TONE_SHIFT: Record<Tone, { pitch: number; rate: number }> = {
  '': { pitch: 1, rate: 1 },
  laugh: { pitch: 1.08, rate: 1.04 },
  doubt: { pitch: 0.94, rate: 0.94 },
  surprise: { pitch: 1.14, rate: 1.05 },
  unsure: { pitch: 0.97, rate: 0.88 },
  tease: { pitch: 1.05, rate: 0.97 },
  excited: { pitch: 1.08, rate: 1.1 },
  sigh: { pitch: 0.91, rate: 0.9 },
};

/** The same as a direction for a voice model that acts. */
const DIRECTION: Record<Exclude<Tone, ''>, string> = {
  laugh: '[laughing]', doubt: '[skeptical]', surprise: '[surprised]', unsure: '[hesitant]', tease: '[playfully]', excited: '[excited]', sigh: '[sighs]',
};

/** Eleven v3 and v4 follow a direction in square brackets. Other models would read it out loud. */
export const actsTones = (model: string) => /eleven[-_]v[34]\b/i.test(model);

/** What is sent to the voice model for a line. */
export const directed = (text: string, tone: Tone, model: string) => (tone && actsTones(model) ? `${DIRECTION[tone]} ${text}` : text);
