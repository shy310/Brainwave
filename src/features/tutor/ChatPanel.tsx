import { ltr } from '@/ui/ltr';
import { forwardRef, useEffect, useImperativeHandle, useMemo, useRef, useState, type FormEvent, type KeyboardEvent, type ReactNode } from 'react';
import { SumCheck } from '@/features/learn/SumCheck';
import { ReportButton } from '@/ui/ReportButton';
import { ArrowUp, FileText, ImageIcon, Paperclip, Square, X } from '@/ui/icons';
import { useT } from '@/i18n';
import { useTabBarHidden } from '@/app/chrome';
import { useFollow } from './useFollow';
import { useProgress } from '@/features/learn/ProgressProvider';
import { weakTopics } from '@/features/learn/progress';
import { ApiError, CUT, streamAi } from '@/lib/api';
import { likesInput } from '@/features/media/likes';
import { useAiError } from '@/lib/useAiError';
import { cn } from '@/lib/cn';
import { Alert } from '@/ui/Alert';
import { Button } from '@/ui/Button';
import { WaveLoader } from '@/ui/WaveLoader';
import { Rich } from '@/ui/Rich';
import { Spinner } from '@/ui/Spinner';
import type { Attachment, TutorInput } from '@shared/learn';
import { tellWave } from '@/wave/bus';
import { WaveHere } from '@/wave/Here';
import { splitQuotes } from '@shared/lectureQuotes';
import { openMistakes } from '@shared/mistakes';
import { loadMistakes } from '@/features/weak/mistakeRepo';
import { chatFiles, loadChat, saveChat, type ChatPlace, type Message } from './chats';
import { toAttachment } from './files';
import { RunSlowly } from './RunSlowly';

const slowly = (code: string, lang: string) => (/^(py|python3?)$/i.test(lang) && code.trim().includes('\n') ? <RunSlowly code={code} /> : null);
/** The server reads the last twenty turns. */
const TURNS = 20;
const loadSession = (key: string): Message[] => {
  try { return (JSON.parse(sessionStorage.getItem(key) ?? '[]') as Message[]) ?? []; } catch { return []; }
};

/**
 * What the tutor gets: the last turns, and the newest file again as long as its message is among
 * them, so it can still look at the photo three questions later. A file that is gone is named.
 */
export const toTurns = (history: Message[], files: Map<number, Attachment>): Pick<TutorInput, 'messages' | 'attachment' | 'attachmentBack'> => {
  const from = Math.max(0, history.length - TURNS);
  const at = history.findLastIndex((_, i) => files.has(i));
  const seen = at >= from ? at : -1;
  return {
    messages: history.slice(from).map(({ role, content, file }, i) => ({
      role, content: (file && from + i !== seen ? `[file: ${file.name}]\n${content}` : content).slice(0, 8000),
    })),
    attachment: files.get(seen),
    ...(seen >= 0 && { attachmentBack: history.length - 1 - seen }),
  };
};

export interface ChatPanelHandle {
  reset: () => void;
  hasMessages: () => boolean;
  /** Put text in the message box (e.g. a quote to ask about) and focus it. */
  prefill: (text: string) => void;
  /** What was said so far, as the tutor gets it. */
  turns: () => TutorInput['messages'];
  /** Send a question straight away. */
  ask: (text: string) => void;
}

interface Props {
  /** Where this conversation is kept: until the tab closes, or on this device with `keep`. */
  sessionKey: string;
  keep?: ChatPlace | true;
  /** Ready-made replies under the newest answer. */
  quick?: string[];
  /** Stands after them: something else to do with this chat. */
  afterQuick?: ReactNode;
  /** Everything the tutor needs besides the messages (mode, topic, lecture…). */
  context: () => Omit<TutorInput, 'messages' | 'attachment'>;
  emptyTitle: string;
  starters: string[];
  onMessagesChange?: (count: number) => void;
  /** Inside a panel (not a full page): the message box sits at the bottom of the panel. */
  inPanel?: boolean;
  /** Part of a page, under or beside something else: takes only the height it needs. */
  inline?: boolean;
  /** The chat is the page (the tutor): its box stays at the bottom of the screen, whatever stands above the chat. */
  page?: boolean;
  /** Under a finished answer: the places in the lecture it quoted. */
  sources?: (quotes: string[]) => ReactNode;
}

/** One answer. The marks around the lecture's words are for the app, never for the eye. */
const Answer = ({ content, writing, asked, sources }: { content: string; writing: boolean; asked: string[]; sources?: Props['sources'] }) => {
  const t = useT();
  const { text, quotes } = useMemo(() => splitQuotes(content), [content]);
  if (!text && writing) return <WaveLoader className="my-2" label={t.common.loading} />;
  return (
    <div className={cn(writing && 'ai-streaming')}>
      <Rich text={text} underCode={writing ? undefined : slowly} />
      {!writing && <SumCheck text={text} student={asked} />}
      {!writing && quotes.length > 0 && sources?.(quotes)}
      {!writing && <ReportButton kind="tutor" iconOnly className="-mb-2 -ms-2 mt-1" text={() => text} />}
    </div>
  );
};

/** Streaming tutor chat: message list, attachments and composer. */
export const ChatPanel = forwardRef<ChatPanelHandle, Props>((props, ref) => <Chat key={props.sessionKey} {...props} ref={ref} />);
ChatPanel.displayName = 'ChatPanel';

const Chat = forwardRef<ChatPanelHandle, Props>(({ sessionKey, keep, quick, afterQuick, context, emptyTitle, starters, onMessagesChange, inPanel, inline, page, sources }, ref) => {
  const t = useT();
  const { progress } = useProgress();
  const toMessage = useAiError();
  const noTabs = useTabBarHidden();
  const [messages, setMessages] = useState<Message[]>(() => (keep ? loadChat(sessionKey)?.messages ?? [] : loadSession(sessionKey)));
  const [draft, setDraft] = useState('');
  const [attachment, setAttachment] = useState<Attachment | null>(null);
  const [streaming, setStreaming] = useState(false);
  const [readingFile, setReadingFile] = useState(false);
  const [error, setError] = useState('');
  /** The message that got no reply, so it can be sent again without typing it again. */
  const [failed, setFailed] = useState<{ content: string; file: Attachment | null; before: Message[] } | null>(null);
  const [files] = useState(() => chatFiles(sessionKey));
  const abort = useRef<AbortController | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  const bottom = useRef<HTMLDivElement>(null);
  const box = useRef<HTMLTextAreaElement>(null);

  useImperativeHandle(ref, () => ({
    reset: () => { abort.current?.abort(); files.clear(); setMessages([]); setError(''); setFailed(null); setAttachment(null); },
    hasMessages: () => messages.length > 0,
    prefill: (text: string) => {
      setDraft(text);
      requestAnimationFrame(() => {
        const el = box.current;
        if (!el || document.activeElement === el) return; // already typing: don't move the cursor
        el.focus();
        el.setSelectionRange(el.value.length, el.value.length);
      });
    },
    turns: () => toTurns(messages, new Map()).messages,
    ask: (text: string) => { void sendRef.current(text); },
  }), [messages, files]);

  useEffect(() => () => abort.current?.abort(), []);
  useEffect(() => { onMessagesChange?.(messages.length); }, [messages.length, onMessagesChange]);

  // Saved when a question is asked, when its answer is complete, and when the page goes away in between.
  const saved = useRef(messages);
  const save = useRef(() => {});
  save.current = () => {
    if (saved.current === messages) return;
    saved.current = messages;
    if (keep) saveChat(sessionKey, messages, keep === true ? {} : keep);
    else try { sessionStorage.setItem(sessionKey, JSON.stringify(messages)); } catch { /* ignore */ }
  };
  useEffect(() => { save.current(); }, [messages.length, streaming]);
  useEffect(() => {
    const now = () => save.current();
    window.addEventListener('pagehide', now);
    return () => { window.removeEventListener('pagehide', now); now(); };
  }, []);
  // A question from last time that never got its answer can be asked again.
  useEffect(() => {
    const last = messages[messages.length - 1];
    if (last?.role === 'user' && !last.file) setFailed({ content: last.content, file: null, before: messages.slice(0, -1) });
    // So can one whose answer broke off: after a refresh it must not look complete.
    const asked = messages[messages.length - 2];
    if (last?.broken && asked?.role === 'user' && !asked.file) { setError(t.errors.cut); setFailed({ content: asked.content, file: null, before: messages.slice(0, -2) }); }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only when a chat is opened
  }, []);

  // The newest answer stays in view, from the student's question on.
  const question = useRef<HTMLDivElement>(null);
  const composer = useRef<HTMLDivElement>(null);
  const follow = useFollow(question, bottom, composer);
  const shown = useRef(0);
  useEffect(() => {
    const before = shown.current;
    shown.current = messages.length;
    if (messages.length) follow(before === 0 && !streaming ? 'jump' : messages.length > before ? 'start' : 'keep');
  }, [messages, streaming, follow, error, failed]);

  const send = async (text: string, file = attachment, before = messages) => {
    const content = text.trim();
    if ((!content && !file) || streaming) return;
    setError('');
    setFailed(null);
    const userTurn: Message = {
      role: 'user', content: content || file?.name || '',
      file: file ? { kind: file.kind, name: file.name } : undefined,
    };
    const history = [...before, userTurn];
    if (file) files.set(before.length, file); else files.delete(before.length);
    setMessages([...history, { role: 'assistant', content: '' }]);
    setDraft('');
    setAttachment(null);
    setStreaming(true);
    tellWave({ is: 'pondering' });
    let began = false;
    const ctrl = new AbortController();
    abort.current = ctrl;
    try {
      await streamAi('tutor', {
        weakTopicIds: weakTopics(progress),
        misses: openMistakes(await loadMistakes().catch(() => [])).slice(0, 4).map((m) => m.question.prompt.slice(0, 300)),
        ...likesInput(),
        ...context(),
        ...toTurns(history, files),
      }, (chunk) => {
        if (!began) { began = true; tellWave({ is: 'explaining' }); }
        setMessages((m) => {
          const copy = m.slice();
          const last = copy[copy.length - 1];
          copy[copy.length - 1] = { ...last, content: last.content + chunk };
          return copy;
        });
      }, ctrl.signal);
    } catch (err) {
      const msg = toMessage(err);
      if (!began) tellWave({ is: 'feel', feeling: 'worried' });
      if (msg) { setError(msg); setFailed({ content: text, file, before }); }
      const broken = err instanceof ApiError && err.message === CUT;
      setMessages((m) => {
        const last = m[m.length - 1];
        if (last?.role !== 'assistant') return m;
        return !last.content ? m.slice(0, -1) : broken ? [...m.slice(0, -1), { ...last, broken }] : m;
      });
    } finally {
      setStreaming(false);
    }
  };

  const asked = useMemo(() => messages.filter((m) => m.role === 'user').map((m) => m.content), [messages]);
  const sendRef = useRef(send);
  sendRef.current = send;

  const onSubmit = (e: FormEvent) => { e.preventDefault(); void send(draft); };
  const onKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); void send(draft); }
  };

  const pickFile = async (file: File | undefined) => {
    if (!file) return;
    setReadingFile(true);
    const result = await toAttachment(file).catch((err) => { console.error(err); return 'unreadable' as const; })
      .finally(() => setReadingFile(false));
    if (result === 'unreadable') setError(t.tutor.fileUnreadable);
    else if (result === 'size') setError(t.tutor.fileTooBig);
    else if (result === 'type') setError(t.tutor.fileType);
    else { setError(''); setAttachment(result); }
  };

  const lastQuestion = messages.findLastIndex((m) => m.role === 'user');
  /** On a page without the tab bar the message box stands at the very bottom, on a strip that hides the text behind it. */
  const docked = !inPanel && !inline && noTabs;

  return (
    // On its own page the box belongs to the whole page, not only to the chat: it stays in sight above it too.
    <div className={page ? 'contents' : 'flex flex-col gap-4'}>
      <div className={cn('flex flex-col gap-4', page ? cn('flex-1', !messages.length && 'justify-center') : !inline && (messages.length ? 'min-h-[40vh]' : 'sm:min-h-[40vh]'))}>
      <section aria-live="polite" aria-busy={streaming} className="space-y-6">
        {messages.length === 0 && (
          <div className={cn('flex flex-col items-center gap-4 text-center', inline ? 'py-3' : 'py-3 sm:py-8 low:gap-2 low:py-1')}>
            <WaveHere at="ask" tell={null} />
            <h2 className={cn('font-extrabold tracking-tight', page ? 'text-xl leading-tight' : 'text-xl')}>{emptyTitle}</h2>
            <div className={cn('flex flex-wrap justify-center gap-2', page && 'w-full max-sm:flex-col max-sm:items-stretch sm:grid sm:grid-cols-3')}>
              {starters.map((s) => (
                <button key={s} type="button" onClick={() => void send(s)}
                  className="press min-h-11 rounded-xl bg-surface-2 px-4 py-2 text-center font-semibold hover:bg-line">{ltr(s)}</button>
              ))}
            </div>
          </div>
        )}
        {messages.map((m, i) => (
          <div key={i} ref={i === lastQuestion ? question : undefined} className={cn('flex', m.role === 'user' ? 'justify-end' : 'justify-start')}>
            <div className={cn(m.role === 'user' ? i === lastQuestion && streaming && 'just-sent' : '', m.role === 'user' ? 'max-w-[85%] rounded-xl rounded-ee-md bg-navy px-4 py-2 text-white dark:bg-brand-600' : 'w-full max-w-[42.5rem] text-[1.0625rem] leading-[1.62]')}>
              {m.role === 'assistant' && i === messages.length - 1 && <WaveHere at="ask" tell={null} />}
              <p className="sr-only">{m.role === 'user' ? t.tutor.you : t.tutor.name}:</p>
              {m.file && (
                <p className="mb-1 inline-flex items-center gap-1 rounded-md bg-white/15 px-2 py-1 text-xs">
                  {m.file.kind === 'pdf' ? <FileText className="size-4" aria-hidden="true" /> : <ImageIcon className="size-4" aria-hidden="true" />}{m.file.name}
                </p>
              )}
              {m.role === 'user'
                ? <p className="whitespace-pre-wrap" dir="auto">{ltr(m.content)}</p>
                : m.content ? <Answer content={m.content} writing={streaming && i === messages.length - 1} asked={asked} sources={sources} />
                  : <WaveLoader className="my-2" label={t.common.loading} />}
            </div>
          </div>
        ))}
      </section>

      {!streaming && !failed && quick && messages[messages.length - 1]?.role === 'assistant' && (
        <div role="group" aria-label={t.tutor.quickLabel} className="flex flex-wrap gap-2">
          {quick.map((q) => (
            <button key={q} type="button" onClick={() => void send(q, null)}
              className="press min-h-11 rounded-xl bg-surface-2 px-4 py-2 font-semibold text-link hover:bg-line">{q}</button>
          ))}
          {afterQuick}
        </div>
      )}
      </div>

      {(error || failed) && (
        <Alert tone={error ? 'error' : 'info'}>
          <span className="flex flex-wrap items-center gap-x-3 gap-y-2">
            <span className="min-w-0 flex-[1_1_12rem]">{error || t.tutor.unanswered}</span>
            {failed && <Button size="sm" variant="secondary" onClick={() => void send(failed.content, failed.file, failed.before)}>{t.common.tryAgain}</Button>}
          </span>
        </Alert>
      )}
      <div ref={bottom} className="-mt-4" />

      {/* "static", not "relative": `bottom` would push a relative box up, over what stands above it. */}
      <div ref={composer} className={cn(docked ? 'sticky bottom-0 z-10 -mx-2 -mt-4 bg-bg px-2 pt-3 pb-[max(1rem,env(safe-area-inset-bottom))]'
        : cn(inline ? 'static @3xl:sticky @3xl:z-10' : messages.length ? 'sticky z-10' : 'static', inPanel ? 'bottom-0' : 'bottom-[calc(6rem+env(safe-area-inset-bottom))] md:bottom-4'))}>
      <form onSubmit={onSubmit} className="space-y-2 rounded-xl border-2 border-line bg-surface p-2 focus-within:border-brand-600 dark:focus-within:border-brand-400">
        {readingFile && <p className="flex items-center gap-2 px-2 pt-1 text-sm text-muted" aria-live="polite"><Spinner className="size-4" />{t.tutor.readingFile}</p>}
        {attachment && (
          <p className="flex items-center gap-2 px-2 pt-1 text-sm">
            {attachment.kind !== 'image' ? <FileText className="size-4" aria-hidden="true" /> : <ImageIcon className="size-4" aria-hidden="true" />}
            <span className="truncate">{attachment.name}</span>
            <button type="button" onClick={() => setAttachment(null)} aria-label={t.tutor.remove} className="rounded p-1 hover:bg-surface-2"><X className="size-4" aria-hidden="true" /></button>
          </p>
        )}
        <div className="flex items-end gap-2 big:flex-wrap big:justify-between">
          <input ref={fileInput} type="file" accept="image/png,image/jpeg,image/webp,image/gif,application/pdf" className="hidden"
            onChange={(e) => { void pickFile(e.target.files?.[0]); e.target.value = ''; }} />
          <Button variant="ghost" size="icon" aria-label={t.tutor.attach} title={t.tutor.attach}
            onClick={() => fileInput.current?.click()} disabled={streaming || readingFile}>
            <Paperclip className="size-5" aria-hidden="true" />
          </Button>
          <textarea ref={box} value={draft} onChange={(e) => { setDraft(e.target.value); if (!messages.length) tellWave({ is: 'asking' }); }} onFocus={() => { if (!messages.length) tellWave({ is: 'asking' }); }} onKeyDown={onKeyDown} rows={1} dir="auto"
            aria-label={t.tutor.placeholder} placeholder={t.tutor.placeholder} maxLength={8000}
            className="max-h-40 min-h-10 flex-1 big:order-first big:basis-full resize-none bg-transparent px-1 py-2 text-fg placeholder:text-muted focus:outline-none [field-sizing:content]" />
          {streaming ? (
            <Button type="button" variant="secondary" size="icon" aria-label={t.tutor.stop} onClick={() => abort.current?.abort()}>
              <Square className="size-4" aria-hidden="true" />
            </Button>
          ) : (
            <Button type="submit" size="icon" aria-label={t.tutor.send} disabled={!draft.trim() && !attachment}>
              <ArrowUp className="size-5" aria-hidden="true" />
            </Button>
          )}
        </div>
      </form>
      </div>
    </div>
  );
});
Chat.displayName = 'Chat';
