import { useEffect, useRef, useState } from 'react';
import { gradeBand } from '@shared/grades';
import { useI18n } from '@/i18n';
import { storage } from '@/lib/storage';
import { useAuth } from '@/features/auth/AuthProvider';
import { primeAudio, useCloudVoices } from './cloudVoice';
import { useVoices } from './speech';
import { sayAll, voiceFor, type Line } from './sayAll';

/** The same switch as for quiz questions: who has those read aloud, has everything short read aloud. */
export const SAY_KEY = 'bw.sayQuestions';

/** Says short sentences of the app aloud, in its own language. By itself up to grade 2, and for whoever turned it on. */
export const useSayLines = () => {
  const { locale } = useI18n();
  const { profile } = useAuth();
  const voices = useVoices(locale);
  const cloud = useCloudVoices();
  const [saying, setSaying] = useState(false);
  const quiet = useRef<() => void>(() => {});
  useEffect(() => () => quiet.current(), []);
  const early = !!profile && gradeBand(profile.grade) === 'early';
  const can = voiceFor(locale, !!cloud) !== null;
  const on = () => { const saved = storage.get(SAY_KEY); return saved === null ? early && voices.length > 0 : saved === '1'; };
  const stop = () => { quiet.current(); quiet.current = () => {}; setSaying(false); };
  const say = (texts: string[], after: number) => {
    stop();
    const lines: Line[] = texts.map((text) => ({ text, lang: locale, last: true }));
    setSaying(true);
    quiet.current = sayAll(lines, { voice: (l) => voiceFor(l, !!cloud), rate: early ? 0.85 : 1, after }, () => setSaying(false));
  };
  return {
    can, saying, stop,
    /** Whether `auto` speaks. The device's voices can arrive a moment after the page. */
    ready: can && on(),
    /** Said only where reading aloud is on, and once the page was touched (browsers stay silent before that). */
    auto: (texts: string[]) => { if (can && on() && (navigator.userActivation?.hasBeenActive ?? true)) say(texts, 500); else stop(); },
    /** The button: says it, or stops and stays off. */
    press: (texts: string[]) => {
      if (saying) { storage.set(SAY_KEY, '0'); stop(); return; }
      storage.set(SAY_KEY, '1');
      primeAudio();
      say(texts, 0);
    },
  };
};
