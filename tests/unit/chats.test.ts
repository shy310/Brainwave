import { afterAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { fitting, forgetChats, lectureChat, loadChat, newChatId, removeChat, restoreChat, saveChat, tutorChats, type SavedChat } from '../../src/features/tutor/chats';
import { toTurns } from '../../src/features/tutor/ChatPanel';
import { tutorOp } from '../../server/ai/ops/tutor';
import type { Attachment } from '../../shared/learn';

/** Like the browser's: the saved keys are its own properties. */
const fakeStorage = () => Object.defineProperties({} as Storage, {
  getItem: { value(this: Record<string, string>, k: string) { return this[k] ?? null; } },
  setItem: { value(this: Record<string, string>, k: string, v: string) { this[k] = v; } },
  removeItem: { value(this: Record<string, string>, k: string) { delete this[k]; } },
});
afterAll(() => vi.unstubAllGlobals());

const said = (n: number) => Array.from({ length: n }, (_, i) => ({ role: i % 2 ? 'assistant' as const : 'user' as const, content: `turn ${i}` }));

describe('conversations with the tutor', () => {
  beforeEach(() => { vi.stubGlobal('localStorage', fakeStorage()); vi.stubGlobal('sessionStorage', fakeStorage()); });

  it('are kept with their topic, newest first, named by the first question', () => {
    const a = newChatId(), b = newChatId();
    saveChat(a, [{ role: 'user', content: 'What is\n a cell?' }], { topicId: 'x', mode: 'explain' }, 1);
    saveChat(b, said(2), {}, 2);
    saveChat(lectureChat('l1'), said(2), {}, 3);
    expect(tutorChats().map((c) => c.id)).toEqual([b, a]);
    expect(loadChat(a)).toMatchObject({ title: 'What is a cell?', topicId: 'x', mode: 'explain' });
    expect(loadChat(lectureChat('l1'))?.messages).toHaveLength(2);
  });
  it('keep their name when the beginning is cut, and never an answer that did not start', () => {
    saveChat('tutor.a', said(2));
    saveChat('tutor.a', [...said(101), { role: 'assistant', content: '' }]);
    const c = loadChat('tutor.a')!;
    expect(c.title).toBe('turn 0');
    expect(c.messages).toHaveLength(80);
    expect(c.messages.at(-1)?.content).toBe('turn 100');
  });
  it('can be deleted and put back in the same place', () => {
    saveChat('tutor.a', said(2), {}, 1);
    saveChat('tutor.b', said(2), {}, 2);
    const a = loadChat('tutor.a')!;
    removeChat('tutor.a');
    expect(tutorChats().map((c) => c.id)).toEqual(['tutor.b']);
    restoreChat(a);
    expect(tutorChats().map((c) => c.id)).toEqual(['tutor.b', 'tutor.a']);
    saveChat('tutor.a', []);
    expect(loadChat('tutor.a')).toBeUndefined();
  });
  it('make room by dropping the oldest, but never the newest', () => {
    const chat = (at: number, size: number): SavedChat => ({ id: `tutor.${at}`, title: '', at, messages: [{ role: 'user', content: 'x'.repeat(size) }] });
    expect(fitting([chat(1, 500), chat(3, 500), chat(2, 500)], 1300).map((c) => c.at)).toEqual([3, 2]);
    expect(fitting([chat(1, 10), chat(2, 5000)], 1300).map((c) => c.at)).toEqual([2]);
  });
  it('are gone after signing out, for every account on this device; other data stays', () => {
    saveChat('tutor.a', said(2));
    localStorage.setItem('bw.chats.someone', '[]');
    sessionStorage.setItem('bw.boardChat.2x=4', '[]');
    sessionStorage.setItem('bw.chatNow.', 'tutor.a');
    localStorage.setItem('bw.lectures', '[]');
    forgetChats();
    expect(Object.keys(localStorage)).toEqual(['bw.lectures']);
    expect(Object.keys(sessionStorage)).toEqual([]);
  });
  it('survive broken storage', () => {
    localStorage.setItem('bw.chats.demo', '{"no":1}');
    expect(tutorChats()).toEqual([]);
  });
});

describe('the photo stays with the conversation', () => {
  const photo: Attachment = { kind: 'image', name: 'hw.png', dataUrl: 'data:image/png;base64,AAAA' };
  const withPhoto = (n: number) => said(n).map((m, i) => (i === 2 ? { ...m, file: { kind: 'image' as const, name: 'hw.png' } } : m));

  it('is sent again with later questions, in its own place', () => {
    const turns = toTurns(withPhoto(7), new Map([[2, photo]]));
    expect(turns.attachmentBack).toBe(4);
    const input = tutorOp.input.parse(turns);
    const sent = tutorOp.build(input, { userId: null, profile: null, locale: 'en' } as never);
    expect(sent[3].content).toEqual([{ type: 'text', text: 'turn 2' }, { type: 'image_url', image_url: { url: photo.dataUrl } }]);
    expect(sent.at(-1)?.content).toBe('turn 6');
  });
  it('is only named when it is gone, so the tutor asks for it instead of guessing', () => {
    const turns = toTurns(withPhoto(7), new Map());
    expect(turns.attachment).toBeUndefined();
    expect(turns.messages[2].content).toBe('[file: hw.png]\nturn 2');
  });
  it('long chats stay within what the server accepts', () => {
    const long = said(61).map((m) => ({ ...m, content: 'x'.repeat(9000) }));
    const turns = toTurns(long, new Map([[2, photo]]));
    expect(turns.attachment).toBeUndefined();
    expect(tutorOp.input.safeParse(turns).success).toBe(true);
    expect(turns.messages).toHaveLength(20);
  });
});

describe('stuck in the middle of a question', () => {
  const exercise = { question: 'Which planet is the largest?', options: ['Mars', 'Jupiter'], hints: ['It is a gas giant.'], answer: 'Jupiter', explanation: 'Ten times as wide as Earth.' };
  const system = (extra: object) => String(tutorOp.build(tutorOp.input.parse({ messages: [{ role: 'user', content: 'help' }], ...extra }), { userId: null, profile: null, locale: 'en' } as never)[0].content);
  it('the tutor knows the question, the hints and the answer, and is told to keep the answer to itself', () => {
    const text = system({ exercise });
    for (const part of ['Which planet is the largest?', '- Mars', 'It is a gas giant.', 'only you see it): Jupiter', 'Never say, write or confirm which answer is right']) expect(text).toContain(part);
    expect(system({})).not.toContain('quiz question and got stuck');
  });
});
