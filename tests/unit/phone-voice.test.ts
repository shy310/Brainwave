import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('@capacitor/core', () => ({ registerPlugin: () => ({}), Capacitor: { isPluginAvailable: () => true } }));
const { givePhoneVoice, usable } = await import('../../src/app/phoneVoice');

const VOICES = [
  { name: 'en-us-x-iob-network', lang: 'en-US', local: false, quality: 400 },
  { name: 'en-us-x-iob-local', lang: 'en-US', local: true, quality: 400 },
  { name: 'en-gb-x-old', lang: 'en-GB', local: true, quality: 300 },
  { name: 'he-il-x-net', lang: 'he-IL', local: false, quality: 400 },
];
type Tell = (e: Record<string, unknown>) => void;
const phone = (canListen = true) => {
  const tell: Record<string, Tell> = {}, asked: [string, Record<string, unknown>?][] = [];
  const note = (what: string) => async (o?: Record<string, unknown>) => { asked.push([what, o]); };
  return { tell, asked, voices: async () => ({ voices: VOICES, canListen }), speak: note('speak'), hush: note('hush'), listen: note('listen'), enough: note('enough'), ignore: note('ignore'), addListener: async (e: string, f: Tell) => { tell[e] = f; } };
};
let w: any;
beforeEach(() => { w = {}; vi.stubGlobal('window', w); });
afterEach(() => { vi.unstubAllGlobals(); });
const give = async (p: ReturnType<typeof phone>) => { await givePhoneVoice(p as any, true); return p; };

describe('the phone’s voice in the Android app', () => {
  it('takes voices that work without internet, the best first, and others only where there is nothing else', () => {
    expect(usable(VOICES).map((v) => v.name)).toEqual(['en-us-x-iob-local', 'he-il-x-net', 'en-gb-x-old']);
  });
  it('is there before the first page, and tells it when the voices come', async () => {
    const p = phone(), done = givePhoneVoice(p as any, true);
    expect(w.speechSynthesis.getVoices()).toEqual([]);
    const heard = vi.fn();
    w.speechSynthesis.addEventListener('voiceschanged', heard);
    await done;
    expect(heard).toHaveBeenCalledOnce();
    expect(w.speechSynthesis.getVoices()).toHaveLength(3);
  });
  it('says a sentence, follows its words, and ignores what comes late from the one before', async () => {
    const p = await give(phone());
    const say = (text: string) => { const u = new w.SpeechSynthesisUtterance(text); Object.assign(u, { voice: w.speechSynthesis.getVoices()[0], rate: 1.25, onstart: vi.fn(), onend: vi.fn(), onerror: vi.fn(), onboundary: vi.fn() }); w.speechSynthesis.speak(u); return { u, id: p.asked.at(-1)![1]!.id }; };
    const a = say('First.');
    expect(p.asked.at(-1)).toEqual(['speak', { id: a.id, text: 'First.', voice: 'en-us-x-iob-local', rate: 1.25, pitch: 1 }]);
    w.speechSynthesis.cancel();
    expect(p.asked.at(-1)![0]).toBe('hush');
    const b = say('Second one.');
    p.tell.said({ id: a.id, what: 'end', at: 0 });
    expect(a.u.onend).not.toHaveBeenCalled();
    expect(b.u.onend).not.toHaveBeenCalled();
    p.tell.said({ id: b.id, what: 'start', at: 0 });
    p.tell.said({ id: b.id, what: 'boundary', at: 7 });
    p.tell.said({ id: b.id, what: 'end', at: 0 });
    expect(b.u.onstart).toHaveBeenCalledOnce();
    expect(b.u.onboundary).toHaveBeenCalledWith({ name: 'word', charIndex: 7 });
    expect(b.u.onend).toHaveBeenCalledOnce();
    expect(w.speechSynthesis.speaking).toBe(false);
  });
  it('a phone that can’t say it answers with an error, so the lesson goes on with its captions', async () => {
    const p = phone();
    p.speak = async () => { throw new Error('gone'); };
    await give(p);
    const u = new w.SpeechSynthesisUtterance('x'), error = new Promise((r) => { u.onerror = r; });
    w.speechSynthesis.speak(u);
    expect(await error).toEqual({ error: 'synthesis-failed' });
  });
});

describe('listening in the Android app', () => {
  it('gives the words as they come, and can start again as soon as it has ended', async () => {
    const p = await give(phone());
    const r = new w.webkitSpeechRecognition(), got: string[] = [];
    r.lang = 'he-IL'; r.interimResults = true;
    r.onresult = (e: any) => got.push(`${e.results[0][0].transcript}${e.results[0].isFinal ? '.' : ''}`);
    r.onend = () => { got.push('end'); if (got.length < 5) r.start(); };
    r.start();
    expect(() => r.start()).toThrow();
    const { id } = p.asked.at(-1)![1]!;
    expect(p.asked.at(-1)).toEqual(['listen', { id, lang: 'he-IL' }]);
    p.tell.heard({ id, what: 'partial', text: 'מה' });
    p.tell.heard({ id, what: 'final', text: 'מה זה תא' });
    p.tell.heard({ id, what: 'end', text: '' });
    expect(got).toEqual(['מה', 'מה זה תא.', 'end']);
    expect(p.asked.filter(([a]) => a === 'listen')).toHaveLength(2);
    p.tell.heard({ id, what: 'final', text: 'late' });
    expect(got).toHaveLength(3);
  });
  it('passes on a refused microphone, and isn’t offered where the phone has none', async () => {
    const p = await give(phone());
    const r = new w.webkitSpeechRecognition();
    r.onerror = vi.fn(); r.onend = vi.fn();
    r.start();
    p.tell.heard({ id: p.asked.at(-1)![1]!.id, what: 'error', text: 'not-allowed' });
    p.tell.heard({ id: p.asked.at(-1)![1]!.id, what: 'end', text: '' });
    expect(r.onerror).toHaveBeenCalledWith({ error: 'not-allowed' });
    expect(r.onend).toHaveBeenCalledOnce();
    w = { SpeechRecognition: class {} }; vi.stubGlobal('window', w);
    await give(phone(false));
    expect(w.SpeechRecognition).toBeUndefined();
    expect(w.webkitSpeechRecognition).toBeUndefined();
    expect(w.speechSynthesis).toBeDefined();
  });
});
