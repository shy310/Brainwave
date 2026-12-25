/** Tones in a video lesson: they are really heard, and the app draws the air and the line of each one, so the picture can't be wrong. */
import type { Locale } from './locales.js';

export const LOUDNESS = { quiet: 0.32, medium: 0.62, loud: 1 } as const;
export type Loudness = keyof typeof LOUDNESS;
export interface Tone { hz: number; loud: Loudness }
/** Below, a phone's speaker stays silent; above, the line has too many waves to count. */
export const LOWEST = 200, HIGHEST = 1000;
/** The line shows a hundredth of a second: 400 Hz are four waves. */
export const WINDOW = 0.01;
export const wavesIn = (t: Tone) => t.hz * WINDOW;

export const parseTone = (text: string): Tone | null => {
  const m = /^\s*(\d{2,5})\s*(?:hz)?\s*[,;]?\s*(quiet|medium|loud)?\s*$/i.exec(text);
  const hz = Number(m?.[1]);
  return m && hz >= LOWEST && hz <= HIGHEST ? { hz, loud: (m[2]?.toLowerCase() ?? 'medium') as Loudness } : null;
};
export const toneText = (t: Tone) => `${t.hz} ${t.loud}`;

/** The cue that lights up one bit of air, so a student sees that it stays where it is. */
export const DOT = 'dot';

/** What a question can have checked: which of two is higher or louder, or how many hertz one has. */
export interface SoundCheck { what: 'higher' | 'louder' | 'hz'; who: string }
export const readSoundCheck = (check: string): SoundCheck | null => {
  const m = /^\s*sound\s+(higher|louder|hz)(?:\s+([\p{L}\p{N}_-]+))?\s*$/iu.exec(check);
  return m && { what: m[1].toLowerCase() as SoundCheck['what'], who: m[2]?.toLowerCase() ?? '' };
};
const numbersIn = (s: string) => (s.match(/\d+(?:[.,]\d+)?/g) ?? []).map((n) => Number(n.replace(',', '.')));
/** What is wrong with a question about tones, or null. `tones` are the ones in the picture before it. */
export const wrongSound = (c: SoundCheck, tones: { id: string; name: string; tone: Tone }[], options: string[], right: number): string | null => {
  if (!tones.length) return 'there is no sound before it';
  if (c.what === 'hz') {
    const t = tones.length === 1 ? tones[0] : tones.find((x) => x.id === c.who);
    if (!t) return `say which tone you mean: ${tones.map((x) => x.id).join(' or ')}`;
    const fits = options.map((o) => { const n = numbersIn(o); return n.length === 1 && n[0] === t.tone.hz; });
    return fits.filter(Boolean).length === 1 && fits[right] ? null : `it has ${t.tone.hz} Hz, and exactly that must be the right option, as a number, and only one`;
  }
  if (tones.length < 2) return 'there is only one tone';
  const of = (t: Tone) => (c.what === 'higher' ? t.hz : LOUDNESS[t.loud]), [a, b] = tones.map((x) => of(x.tone));
  const names = (o: string) => tones.map((x) => o.toLowerCase().includes(x.name.toLowerCase()));
  const fits = options.map((o) => { const n = names(o); return a === b ? n[0] === n[1] : n[a > b ? 0 : 1] && !n[a > b ? 1 : 0]; });
  return fits[right] && fits.filter(Boolean).length === 1 ? null
    : a === b ? `both are equally ${c.what === 'higher' ? 'high' : 'loud'}` : `${tones[a > b ? 0 : 1].name} is ${c.what}, and exactly one option must say so by that name`;
};

export const SOUND_WORDS: Record<Locale, { hz: string; window: string; listen: string; loud: Record<Loudness, string> }> = {
  en: { hz: 'Hz', window: 'one hundredth of a second', listen: 'Listen', loud: { quiet: 'quiet', medium: 'medium', loud: 'loud' } },
  he: { hz: 'הרץ', window: 'מאית השנייה', listen: 'להאזין', loud: { quiet: 'חלש', medium: 'בינוני', loud: 'חזק' } },
  ar: { hz: 'هرتز', window: 'جزء من مئة من الثانية', listen: 'استمع', loud: { quiet: 'خافت', medium: 'متوسط', loud: 'مرتفع' } },
  ru: { hz: 'Гц', window: 'одна сотая секунды', listen: 'Послушать', loud: { quiet: 'тихо', medium: 'средне', loud: 'громко' } },
};
