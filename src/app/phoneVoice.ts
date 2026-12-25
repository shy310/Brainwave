// The Android app only: a web view has no speechSynthesis and no speech recognition, though Chrome on the
// same phone has both. This gives the pages the phone's own (PhoneVoicePlugin.java) under the browser's
// names, so nothing else has to know. Only what the app uses is here: one sentence at a time, no queue.
import { Capacitor, registerPlugin } from '@capacitor/core';

export interface PhoneVoiceInfo { name: string; lang: string; local: boolean; quality: number }
interface Said { id: string; what: 'start' | 'end' | 'error' | 'boundary'; at: number }
interface Heard { id: string; what: 'partial' | 'final' | 'error' | 'end'; text: string }
interface PhoneVoice {
  voices(): Promise<{ voices: PhoneVoiceInfo[]; canListen: boolean }>;
  speak(o: { id: string; text: string; voice: string; rate: number; pitch: number }): Promise<void>;
  hush(): Promise<void>;
  listen(o: { id: string; lang: string }): Promise<void>;
  enough(o: { id: string }): Promise<void>;
  ignore(o: { id: string }): Promise<void>;
  addListener(event: 'said', hear: (e: Said) => void): Promise<unknown>;
  addListener(event: 'heard', hear: (e: Heard) => void): Promise<unknown>;
}

/** The best first. A voice that needs the internet is only taken where the phone has no other for that language. */
export const usable = (all: readonly PhoneVoiceInfo[]) => {
  const language = (v: PhoneVoiceInfo) => v.lang.split('-')[0];
  return all.filter((v) => v.local || !all.some((o) => o.local && language(o) === language(v)))
    .sort((a, b) => b.quality - a.quality || (a.name < b.name ? -1 : 1))
    .map((v) => ({ name: v.name, voiceURI: v.name, lang: v.lang, localService: v.local, default: false }));
};
type PageVoice = ReturnType<typeof usable>[number];

class Utterance {
  text: string;
  lang = ''; voice: PageVoice | null = null; rate = 1; pitch = 1; volume = 1;
  onstart: (() => void) | null = null; onend: (() => void) | null = null;
  onerror: ((e: { error: string }) => void) | null = null;
  onboundary: ((e: { name: string; charIndex: number }) => void) | null = null;
  constructor(text = '') { this.text = text; }
}

let count = 0;
const define = (name: string, value: unknown) => Object.defineProperty(window, name, { value, configurable: true, writable: true });

/** Puts both in place at once; the voices themselves arrive a moment later, as in a browser. */
export const givePhoneVoice = (phone = registerPlugin<PhoneVoice>('PhoneVoice'), there = Capacitor.isPluginAvailable('PhoneVoice')) => {
  if (!there) return;
  let voices: PageVoice[] = [];
  let now: { id: string; u: Utterance } | null = null;
  const speech = Object.assign(new EventTarget(), {
    getVoices: () => voices,
    speak: (u: Utterance) => {
      const id = `s${++count}`;
      const before = now;
      now = { id, u };
      if (before) before.u.onerror?.({ error: 'interrupted' });
      const failed = () => { if (now?.id === id) { now = null; u.onerror?.({ error: 'synthesis-failed' }); } };
      phone.speak({ id, text: u.text, voice: u.voice?.name ?? voices.find((v) => v.lang.startsWith(u.lang.slice(0, 2)))?.name ?? '', rate: u.rate, pitch: u.pitch }).catch(failed);
    },
    cancel: () => {
      if (!now) return;
      const { u } = now;
      now = null;
      void phone.hush().catch(() => {});
      u.onerror?.({ error: 'canceled' });
    },
  });
  Object.defineProperty(speech, 'speaking', { get: () => now !== null });
  define('speechSynthesis', speech);
  define('SpeechSynthesisUtterance', Utterance);
  void phone.addListener('said', ({ id, what, at }) => {
    if (now?.id !== id) return; // of a sentence that was stopped
    const { u } = now;
    if (what === 'end' || what === 'error') now = null;
    if (what === 'start') u.onstart?.();
    else if (what === 'boundary') u.onboundary?.({ name: 'word', charIndex: at });
    else if (what === 'end') u.onend?.();
    else u.onerror?.({ error: 'synthesis-failed' });
  });

  let ear: { id: string; r: Recognition } | null = null;
  class Recognition {
    lang = 'en-US'; interimResults = false; continuous = false;
    onresult: ((e: { results: unknown }) => void) | null = null;
    onend: (() => void) | null = null;
    onerror: ((e: { error: string }) => void) | null = null;
    start() {
      if (ear) throw new DOMException('Already listening', 'InvalidStateError');
      const id = `h${++count}`;
      ear = { id, r: this };
      phone.listen({ id, lang: this.lang }).catch(() => { if (ear?.id === id) { ear = null; this.onerror?.({ error: 'aborted' }); this.onend?.(); } });
    }
    stop() { if (ear?.r === this) void phone.enough({ id: ear.id }).catch(() => {}); }
    abort() {
      if (ear?.r !== this) return;
      void phone.ignore({ id: ear.id }).catch(() => {});
      ear = null;
      this.onend?.();
    }
  }
  void phone.addListener('heard', ({ id, what, text }) => {
    if (ear?.id !== id) return;
    const { r } = ear;
    if (what === 'end') { ear = null; r.onend?.(); }
    else if (what === 'error') r.onerror?.({ error: text });
    else if (what === 'final' || r.interimResults) r.onresult?.({ results: [Object.assign([{ transcript: text }], { isFinal: what === 'final' })] });
  });

  return phone.voices().then((got) => {
    voices = usable(got.voices);
    // Some web views carry these names and never answer: the phone's own takes their place, or nothing does.
    for (const name of ['SpeechRecognition', 'webkitSpeechRecognition']) define(name, got.canListen ? Recognition : undefined);
    speech.dispatchEvent(new Event('voiceschanged'));
  }).catch((err) => console.error('The phone gave no voices', err));
};
