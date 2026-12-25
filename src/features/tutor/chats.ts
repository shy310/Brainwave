import type { Attachment, ChatTurn, TutorMode } from '@shared/learn';
import { knownAccount } from '@/lib/account';
import { storage } from '@/lib/storage';

/** Conversations with the tutor, kept on this device until the student deletes them or signs out. */
export interface Message extends ChatTurn { file?: { kind: Attachment['kind']; name: string }; /** This answer stopped before its end. */ broken?: boolean }
export interface ChatPlace { topicId?: string; mode?: TutorMode }
export interface SavedChat extends ChatPlace { id: string; title: string; at: number; messages: Message[] }

const PREFIX = 'bw.chats.';
/** Chats from the tutor page (the others belong to a lecture). */
export const TUTOR = 'tutor.';
export const lectureChat = (lectureId: string) => `lecture.${lectureId}`;

const MAX_MESSAGES = 80;
const MAX_CHATS = 60;
/** Browsers give a site about five million characters: the oldest chats go before that is used up. */
const MAX_CHARS = 1_000_000;

const key = () => `${PREFIX}${knownAccount()?.id ?? 'demo'}`;
const all = (): SavedChat[] => {
  try {
    const list = JSON.parse(storage.get(key()) ?? '[]') as unknown;
    return Array.isArray(list) ? list.filter((c: SavedChat | null) => typeof c?.id === 'string' && Array.isArray(c.messages)) : [];
  } catch { return []; }
};
const newestFirst = (list: SavedChat[]) => list.sort((a, b) => b.at - a.at);

/** The chats there is room for, newest first. The newest one always stays. */
export const fitting = (list: SavedChat[], maxChars = MAX_CHARS): SavedChat[] => {
  let chars = 0;
  return newestFirst([...list]).slice(0, MAX_CHATS)
    .filter((c, i) => { chars += JSON.stringify(c).length; return i === 0 || chars <= maxChars; });
};
const store = (list: SavedChat[]) => { if (list.length) storage.set(key(), JSON.stringify(fitting(list))); else storage.remove(key()); };

export const loadChat = (id: string) => all().find((c) => c.id === id);
export const tutorChats = () => newestFirst(all().filter((c) => c.id.startsWith(TUTOR)));

const titleOf = (messages: Message[]) => {
  const first = messages.find((m) => m.role === 'user');
  return (first?.content || first?.file?.name || '').replace(/\s+/g, ' ').trim().slice(0, 120);
};
/** Save a conversation; an empty one is removed. An answer that never started isn't kept. */
export const saveChat = (id: string, messages: Message[], place: ChatPlace = {}, at = Date.now()) => {
  const said = messages.filter((m) => m.role === 'user' || m.content);
  const list = all(), old = list.find((c) => c.id === id), rest = list.filter((c) => c.id !== id);
  store(said.length ? [{ id, title: old?.title || titleOf(said), at, ...place, messages: said.slice(-MAX_MESSAGES) }, ...rest] : rest);
};
/** Every chat kept on this device for this student. */
export const allChats = () => newestFirst(all());
export const removeChat = (id: string) => store(all().filter((c) => c.id !== id));
/** Put a deleted chat back where it was. */
export const restoreChat = (chat: SavedChat) => store([chat, ...all().filter((c) => c.id !== chat.id)]);

export const newChatId = () => `${TUTOR}${crypto.randomUUID?.() ?? `${Date.now()}${Math.random()}`}`;

/**
 * The files sent in this visit, by the message they came with, so the tutor can look at them again
 * later in the chat, also after a look at another page. They are too big to save, so a refresh loses them.
 */
const sentFiles = new Map<string, Map<number, Attachment>>();
const CHATS_WITH_FILES = 4;
export const chatFiles = (id: string) => {
  const files = sentFiles.get(id) ?? new Map<number, Attachment>();
  sentFiles.delete(id);
  sentFiles.set(id, files); // the chat used last is the last to go
  for (const old of [...sentFiles.keys()].slice(0, -CHATS_WITH_FILES)) sentFiles.delete(old);
  return files;
};

/** Signing out: the next person on this device must not find them. */
export const forgetChats = () => {
  sentFiles.clear();
  for (const store of ['localStorage', 'sessionStorage'] as const) {
    try {
      const s = globalThis[store];
      for (const k of Object.keys(s)) if (/^bw\.(chats\.|chatNow\.|\w+Chat\.)/.test(k)) s.removeItem(k);
    } catch { /* storage is blocked: nothing was kept */ }
  }
};
