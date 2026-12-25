import { useEffect, useRef, useState } from 'react';
import type { Question } from '@shared/learn';
import { gradeBand } from '@shared/grades';
import { useI18n } from '@/i18n';
import { storage } from '@/lib/storage';
import { useAuth } from '@/features/auth/AuthProvider';
import { primeAudio, useCloudVoices } from '@/features/media/cloudVoice';
import { useVoices } from '@/features/media/speech';
import { sayAll, voiceFor } from '@/features/media/sayAll';
import { SAY_KEY as KEY } from '@/features/media/useSayLines';
import { bitsOf, questionBits, questionLang, type Bit } from './sayQuestion';
import { SAY_TEXTS } from './sayTexts';

/** Browsers stay silent until the student has touched the page once. */
const touched = () => navigator.userActivation?.hasBeenActive ?? true;

/**
 * Reads a question and its answers aloud, for a child who can't read yet and
 * for anyone who reads with effort. Pressed once, it goes on by itself: the
 * next questions, the answer that is tapped, hints and the explanation.
 * Kindergarten to grade 2 starts that way. Stopping it in the middle turns it off.
 */
export const useSayQuestion = (q: Question, main: boolean) => {
  const { locale } = useI18n();
  const { profile } = useAuth();
  const lang = questionLang(q, locale);
  const voices = useVoices(lang);
  const cloud = useCloudVoices();
  const [at, setAt] = useState<Bit['at'] | null>(null);
  const quiet = useRef<() => void>(() => {});
  const early = !!profile && gradeBand(profile.grade) === 'early';

  // The natural voice only when asked for: see `on`.
  const voiceOf = (l: string) => voiceFor(l, !!cloud);
  const can = voiceOf(lang) !== null;
  const on = () => { const saved = storage.get(KEY); return saved === null ? early && voices.length > 0 : saved === '1'; };

  const stop = () => { quiet.current(); quiet.current = () => {}; setAt(null); };
  const say = (bits: Bit[], after = 0) => {
    stop();
    quiet.current = sayAll(bits, { voice: (l) => voiceOf(l) ?? voiceOf(lang), rate: early ? 0.85 : 1, after, onLine: (b) => setAt(b.at) }, () => setAt(null));
  };

  // Voices can arrive a moment after the page.
  const begun = useRef(false);
  useEffect(() => () => { quiet.current(); begun.current = false; }, []);
  useEffect(() => {
    if (!main || begun.current || !can || !on() || !touched()) return;
    begun.current = true;
    say(questionBits(q, lang), 350);
  }, [can, voices]);

  return {
    can, at, texts: SAY_TEXTS[locale],
    press: () => {
      begun.current = true;
      if (at !== null) { storage.set(KEY, '0'); stop(); return; }
      storage.set(KEY, '1');
      primeAudio();
      say(questionBits(q, lang));
    },
    sayOption: (i: number) => { begun.current = true; if (can && on()) say(bitsOf(i, q.options[i] ?? '', lang)); else stop(); },
    sayHint: (hint: string) => { if (can && on()) say(bitsOf('more', hint, lang)); else stop(); },
    /** Wrong, but there is one more try: what to think about. */
    sayAgain: (word: string, help: string) => { if (can && on()) say([...bitsOf('more', word, locale), ...(help ? bitsOf('more', help, lang) : [])], 600); else stop(); },
    /** Right or not, why this one was wrong, the right answer, and the explanation. */
    sayVerdict: (word: string, right: boolean, choice: number | null, feedback: string | undefined, answerWas: string) => {
      if (!can || !on()) { stop(); return; }
      const answer = q.kind === 'choice' ? q.options[q.correctIndex] ?? q.answer : q.answer;
      say([
        ...bitsOf('more', word, locale),
        ...(feedback ? bitsOf('more', feedback, lang) : []),
        ...(right ? [] : [
          ...(choice !== null && q.whyNot?.[choice] ? bitsOf('more', q.whyNot[choice], lang) : []),
          ...bitsOf('more', answerWas, locale), ...bitsOf('more', answer, lang),
        ]),
        ...bitsOf('more', q.explanation ?? '', lang),
      ], 600); // The sound of the answer comes first.
    },
  };
};
