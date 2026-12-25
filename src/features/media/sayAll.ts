import { LOCALES, type Locale } from '@shared/locales';
import { VOICE_PAIRS, type CloudVoice } from '@shared/tts';
import { deviceVoice, speak, type Voice } from './speech';

/** One sentence, its language, and whether its part ends with it. */
export interface Line { text: string; lang: string; last: boolean }

/** The device's own voice first: it costs nothing. The natural one only where the device has none. */
export const voiceFor = (lang: string, cloud: boolean): Voice =>
  deviceVoice(lang) ?? (cloud && (LOCALES as readonly string[]).includes(lang) ? { cloud: VOICE_PAIRS[lang as Locale][0] as CloudVoice } : null);

/** Says one line after the other. Returns a function that stops it without calling `onEnd`. */
export const sayAll = <L extends Line>(lines: L[], opts: { voice: (lang: string) => Voice; rate: number; after?: number; onLine?: (line: L) => void }, onEnd: () => void): (() => void) => {
  let quiet = () => {};
  const step = (i: number, wait: number) => {
    const line = lines[i];
    if (!line) { quiet = () => {}; onEnd(); return; }
    const timer = setTimeout(() => {
      opts.onLine?.(line);
      quiet = speak(line.text, { voice: opts.voice(line.lang), rate: opts.rate }, () => step(i + 1, line.last ? 350 : 120));
    }, wait);
    quiet = () => clearTimeout(timer);
  };
  step(0, opts.after ?? 0);
  return () => quiet();
};
