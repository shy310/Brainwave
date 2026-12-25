// Natural narration voices served by our API (see server/tts.ts).
// Audio is fetched one sentence at a time, prefetched ahead, and kept in the
// browser's Cache Storage so replaying a lesson costs nothing.

import { saySigns } from '@shared/say';
import { useEffect, useState } from 'react';
import { ApiError, fetchSpeech } from '@/lib/api';
import { apiUrl } from '@/lib/platform';
import { encodeWav } from '@/features/lectures/audio';
import type { CloudVoice } from '@shared/tts';
import type { Tone } from '@shared/tone';
import { isVisitor } from '@/features/auth/visitor';

let available: Promise<boolean> | null = null;
let broken = false;
const listeners = new Set<() => void>();

/** Does the server offer natural voices? Asked once per page load. */
export const cloudVoicesAvailable = (): Promise<boolean> => {
  available ??= fetch(apiUrl('/api/health')).then((r) => r.json()).then((h: { tts?: boolean }) => Boolean(h.tts)).catch(() => false);
  return available;
};

/** Stop using natural voices for this session (no credit, not configured, daily allowance used). */
export const markCloudBroken = () => { broken = true; listeners.forEach((l) => l()); };

/** Never for a visitor: they cost money, so the server wants to know who asks. */
export const useCloudVoices = (): boolean => {
  const [ok, setOk] = useState(false);
  useEffect(() => {
    let alive = true;
    const update = () => { void cloudVoicesAvailable().then((v) => { if (alive) setOk(v && !broken && !isVisitor()); }); };
    update();
    listeners.add(update);
    return () => { alive = false; listeners.delete(update); };
  }, []);
  return ok;
};

const memory = new Map<string, Promise<Blob>>();
const CACHE = 'bw-tts-v1';

const cacheKey = async (clip: string) => {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(clip));
  return `/__tts/${[...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('')}.mp3`;
};

/** Get (and remember) the MP3 for one sentence. */
export const loadSpeech = (written: string, voice: CloudVoice, tone: Tone = ''): Promise<Blob> => {
  const text = saySigns(written, voice.slice(0, 2));
  const k = `${voice}|${text}${tone && `|${tone}`}`;
  const hit = memory.get(k);
  if (hit) return hit;
  const p = (async () => {
    let url = '';
    try {
      url = await cacheKey(k);
      const cached = await (await caches.open(CACHE)).match(url);
      if (cached) return await cached.blob();
    } catch { /* Cache Storage unavailable */ }
    const blob = await fetchSpeech(text, voice, tone);
    try { if (url) await (await caches.open(CACHE)).put(url, new Response(blob, { headers: { 'Content-Type': 'audio/mpeg' } })); } catch { /* ignore */ }
    return blob;
  })();
  p.catch((err) => {
    memory.delete(k);
    if (err instanceof ApiError && [401, 402, 429, 503].includes(err.status)) markCloudBroken();
  });
  memory.set(k, p);
  if (memory.size > 300) memory.delete(memory.keys().next().value!);
  return p;
};

/** Where the voice starts and ends inside a clip, in seconds. */
export interface SpeechBounds { start: number; end: number }

/** The first and last moment louder than a whisper, with a little air around them. */
export const findSpeech = (samples: Float32Array, rate: number): SpeechBounds | null => {
  const block = Math.max(1, Math.round(rate / 100));
  let peak = 0;
  const loud: number[] = [];
  for (let i = 0; i < samples.length; i += block) {
    let sum = 0;
    const n = Math.min(block, samples.length - i);
    for (let j = 0; j < n; j++) sum += samples[i + j] ** 2;
    loud.push(Math.sqrt(sum / n));
    peak = Math.max(peak, loud[loud.length - 1]);
  }
  if (peak < 0.001) return null;
  const heard = (x: number) => x > peak * 0.03;
  const first = loud.findIndex(heard), last = loud.findLastIndex(heard);
  return { start: Math.max(0, first / 100 - 0.04), end: Math.min(samples.length / rate, (last + 1) / 100 + 0.09) };
};

let decoder: OfflineAudioContext | null = null;
const bounds = new WeakMap<Blob, Promise<SpeechBounds | null>>();
/**
 * Voice files begin and end with silence of different lengths. Knowing where
 * the words are lets us choose the pauses ourselves and time pictures exactly.
 */
export const speechBounds = (blob: Blob): Promise<SpeechBounds | null> => {
  let p = bounds.get(blob);
  if (!p) {
    p = (async () => {
      try {
        decoder ??= new OfflineAudioContext(1, 1, 24_000);
        const audio = await decoder.decodeAudioData(await blob.arrayBuffer());
        return findSpeech(audio.getChannelData(0), audio.sampleRate);
      } catch { return null; }
    })();
    bounds.set(blob, p);
  }
  return p;
};

// One shared <audio> element. It is "unlocked" during a tap so phones allow
// later sentences to play automatically.
let shared: HTMLAudioElement | null = null;
export const audioElement = () => (shared ??= new Audio());

export const primeAudio = () => {
  const el = audioElement();
  if (el.dataset.primed) return;
  el.dataset.primed = '1';
  const url = URL.createObjectURL(new Blob([encodeWav(new Float32Array(800)).buffer as ArrayBuffer], { type: 'audio/wav' }));
  el.src = url;
  void el.play().catch(() => {}).finally(() => URL.revokeObjectURL(url));
};
