// Narration with the browser's built-in voices (free, works offline on most
// devices). When no suitable voice exists, playback falls back to a timer and
// captions, so lessons still play everywhere.

import { saySigns } from '@shared/say';
import { useEffect, useState } from 'react';
import type { CloudVoice } from '@shared/tts';
import { estimateMs } from '@shared/speech';
import { TONE_SHIFT, type Tone } from '@shared/tone';
import { audioElement, loadSpeech, speechBounds } from './cloudVoice';

/** A natural server voice, a built-in device voice, or none (timed captions). */
export type Voice = { cloud: CloudVoice } | SpeechSynthesisVoice | null;
const isCloud = (v: Voice): v is { cloud: CloudVoice } => Boolean(v && 'cloud' in v);

export const hasSpeech = () => typeof window !== 'undefined' && 'speechSynthesis' in window;

export { estimateMs, splitSentences } from '@shared/speech';

const matchesLocale = (v: SpeechSynthesisVoice, locale: string) => {
  const lang = v.lang.toLowerCase();
  return lang.startsWith(locale) || (locale === 'he' && lang.startsWith('iw'));
};

const quality = (v: SpeechSynthesisVoice) =>
  (/natural|neural|premium|enhanced|online/i.test(v.name) ? 4 : 0) + (/google|microsoft/i.test(v.name) ? 2 : 0) + (v.localService ? 0 : 1);

/** The best voice the device has for a language, if it has one. */
export const deviceVoice = (locale: string): SpeechSynthesisVoice | null => {
  if (!hasSpeech()) return null;
  return speechSynthesis.getVoices().filter((v) => matchesLocale(v, locale)).sort((a, b) => quality(b) - quality(a))[0] ?? null;
};

/** The voices available for a language, best first. Loads asynchronously in some browsers. */
export const useVoices = (locale: string): SpeechSynthesisVoice[] => {
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  useEffect(() => {
    if (!hasSpeech()) return;
    const load = () => setVoices(speechSynthesis.getVoices().filter((v) => matchesLocale(v, locale)).sort((a, b) => quality(b) - quality(a)));
    load();
    speechSynthesis.addEventListener('voiceschanged', load);
    return () => speechSynthesis.removeEventListener('voiceschanged', load);
  }, [locale]);
  return voices;
};

/**
 * Say one sentence. Calls `onEnd` exactly once when it finishes (or when the
 * fallback timer runs out). Returns a function that stops it without calling onEnd.
 * `onProgress` hears how far into the sentence the voice is (0–1), so pictures
 * can appear with the right word: from the audio itself for natural voices,
 * from the device's word events, or from the clock.
 */
export const speak = (text: string, opts: { voice: Voice; rate: number; pitch?: number; /** How it is said (podcast hosts). */ tone?: Tone; onProgress?: (at: number) => void }, onEnd: () => void): (() => void) => {
  let done = false;
  let safety: ReturnType<typeof setTimeout> | undefined;
  let ticker: ReturnType<typeof setInterval> | undefined;
  const quiet = () => { done = true; clearTimeout(safety); clearInterval(ticker); };
  const finish = () => { if (!done) { quiet(); onEnd(); } };
  const expected = estimateMs(text, opts.rate);
  const voice = opts.voice;
  const follow = (at: () => number) => { if (opts.onProgress && !done) { clearInterval(ticker); ticker = setInterval(() => opts.onProgress!(Math.min(1, Math.max(0, at()))), 60); } };
  const byClock = () => { const from = Date.now(); follow(() => (Date.now() - from) / expected); };

  if (isCloud(voice)) {
    const audio = audioElement();
    let url = '';
    let stopDevice: (() => void) | null = null;
    // If the natural voice fails, say this sentence with the device's voice (or timed captions).
    const fallback = () => {
      if (done || stopDevice) return;
      clearTimeout(safety);
      clearInterval(ticker);
      stopDevice = speak(text, { ...opts, voice: deviceVoice(voice.cloud.slice(0, 2)) }, finish);
    };
    safety = setTimeout(finish, expected * 3 + 15000);
    loadSpeech(text, voice.cloud, opts.tone).then(async (blob) => {
      const words = await speechBounds(blob);
      if (done) return;
      url = URL.createObjectURL(blob);
      audio.onended = finish;
      audio.onerror = fallback;
      audio.src = url;
      audio.playbackRate = opts.rate;
      // Only the words are played; the silence around them is ours to choose.
      if (words && words.start > 0.08) audio.currentTime = words.start;
      clearInterval(ticker);
      ticker = setInterval(() => {
        const from = words?.start ?? 0.1, to = words?.end ?? audio.duration - 0.35;
        if (to > from) opts.onProgress?.(Math.min(1, Math.max(0, (audio.currentTime - from) / (to - from))));
        if (words && audio.currentTime >= words.end) { audio.pause(); finish(); }
      }, 40);
      void audio.play().catch(fallback);
    }).catch(fallback);
    return () => {
      quiet();
      stopDevice?.();
      audio.onended = null;
      audio.onerror = null;
      audio.pause();
      if (url) URL.revokeObjectURL(url);
    };
  }

  if (!voice || !hasSpeech()) {
    safety = setTimeout(finish, expected);
    byClock();
    return quiet;
  }

  // The captions keep "-5"; the voice says "minus 5".
  const said = saySigns(text, voice.lang.slice(0, 2).toLowerCase());
  const u = new SpeechSynthesisUtterance(said);
  u.voice = voice;
  u.lang = voice.lang;
  const shift = TONE_SHIFT[opts.tone ?? ''];
  u.rate = opts.rate * shift.rate;
  u.pitch = (opts.pitch ?? 1) * shift.pitch;
  u.onend = finish;
  // The clock runs until the first word event; devices that send none keep the clock.
  let heard = 0;
  u.onstart = byClock;
  u.onboundary = (e) => { heard = Math.max(heard, e.charIndex / Math.max(1, said.length)); follow(() => heard); opts.onProgress?.(heard); };
  // An error (no voice allowed yet, interrupted…) still leaves the caption up for its reading time,
  // so a video never races through its scenes.
  const startedAt = Date.now();
  u.onerror = () => { if (done) return; byClock(); clearTimeout(safety); safety = setTimeout(finish, Math.max(0, expected - (Date.now() - startedAt))); };
  // Some browsers occasionally never fire onend — never let playback hang.
  safety = setTimeout(finish, expected * 2.5 + 4000);
  speechSynthesis.cancel();
  speechSynthesis.speak(u);
  return () => { quiet(); speechSynthesis.cancel(); };
};

/** Start downloading a sentence before it is needed, so there is no gap. */
export const prefetch = (text: string, voice: Voice, tone?: Tone) => {
  if (isCloud(voice)) void loadSpeech(text, voice.cloud, tone).then(speechBounds).catch(() => {});
};
