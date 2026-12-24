import { useCallback, useEffect, useRef, useState } from 'react';
import type { Locale } from '@shared/locales';

// The browser's own speech recognition (Chrome, Edge, Safari). Where it is
// missing, the question is typed instead.

interface Recognition {
  lang: string; interimResults: boolean; continuous: boolean;
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal: boolean }> }) => void) | null;
  onend: (() => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  start: () => void; stop: () => void; abort: () => void;
}
type RecognitionCtor = new () => Recognition;

const ctor = (): RecognitionCtor | undefined => {
  if (typeof window === 'undefined') return undefined;
  const w = window as unknown as { SpeechRecognition?: RecognitionCtor; webkitSpeechRecognition?: RecognitionCtor };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition;
};

/** For `pause`: people stop in the middle of a sentence to think, most of all in a language they are learning. A tap still sends at once. */
export const THINKING = 2000;

const LANG: Record<Locale, string> = { en: 'en-US', he: 'he-IL', ar: 'ar-SA', ru: 'ru-RU' };

/**
 * Speak instead of typing: `text` fills in as you talk; `onDone` gets the final words.
 * `long`: for explaining something. The browser stops listening at the first pause, so it is asked to
 * go on until the student stops it, or says nothing for a whole turn.
 * `pause`: how long (ms) a student may be silent in the middle of a sentence before it counts as finished.
 */
export const useDictation = (locale: Locale, { long = false, pause = 0 }: { long?: boolean; pause?: number } = {}) => {
  const [listening, setListening] = useState(false);
  const [text, setText] = useState('');
  const [denied, setDenied] = useState(false);
  const rec = useRef<Recognition | null>(null);
  const wanted = useRef(false);
  const quiet = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const supported = !!ctor();

  useEffect(() => () => { wanted.current = false; clearTimeout(quiet.current); rec.current?.abort(); }, []);

  const start = useCallback((onDone: (words: string) => void) => {
    const Ctor = ctor();
    if (!Ctor || rec.current) return;
    const r = new Ctor();
    r.lang = LANG[locale];
    r.interimResults = true;
    r.continuous = false;
    let before = '', words = '';
    const all = () => [before, words].filter(Boolean).join(' ');
    r.onresult = (e) => {
      clearTimeout(quiet.current);
      words = Array.from(e.results).map((res) => res[0].transcript).join(' ').replace(/\s+/g, ' ').trim();
      setText(all());
    };
    r.onerror = (e) => { if (e.error === 'not-allowed' || e.error === 'service-not-allowed') setDenied(true); };
    r.onend = () => {
      if ((long || pause) && wanted.current && words) {
        before = all(); words = '';
        try {
          r.start();
          if (pause) quiet.current = setTimeout(() => { wanted.current = false; r.stop(); }, pause);
          return;
        } catch { /* the browser refuses: what was said so far counts */ }
      }
      clearTimeout(quiet.current);
      rec.current = null;
      wanted.current = false;
      setListening(false);
      if (all()) onDone(all());
    };
    rec.current = r;
    wanted.current = true;
    setText('');
    setDenied(false);
    setListening(true);
    try { r.start(); } catch { rec.current = null; setListening(false); }
  }, [locale, long, pause]);

  const stop = useCallback(() => { wanted.current = false; rec.current?.stop(); }, []);

  return { supported, listening, text, denied, start, stop };
};
