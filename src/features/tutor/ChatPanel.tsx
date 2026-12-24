import { forwardRef, useEffect, useImperativeHandle, useRef, useState, type FormEvent, type KeyboardEvent } from 'react';
import { ReportButton } from '@/ui/ReportButton';
import { ArrowUp, FileText, ImageIcon, Paperclip, Square, X } from '@/ui/icons';
import { useT } from '@/i18n';
import { useProgress } from '@/features/learn/ProgressProvider';
import { weakTopics } from '@/features/learn/progress';
import { streamAi } from '@/lib/api';
import { useAiError } from '@/lib/useAiError';
import { cn } from '@/lib/cn';
import { Alert } from '@/ui/Alert';
import { Button } from '@/ui/Button';
import { Mascot } from '@/ui/Mascot';
import { WaveLoader } from '@/ui/Wave';
import { Rich } from '@/ui/Rich';
import { Spinner } from '@/ui/Spinner';
import type { Attachment, ChatTurn, TutorInput } from '@shared/learn';
import { openMistakes } from '@shared/mistakes';
import { loadMistakes } from '@/features/weak/mistakeRepo';
import { toAttachment } from './files';

interface Message extends ChatTurn { file?: { kind: Attachment['kind']; name: string } }

const load = (key: string): Message[] => {
  try { return (JSON.parse(sessionStorage.getItem(key) ?? '[]') as Message[]) ?? []; } catch { return []; }
};

export interface ChatPanelHandle {
  reset: () => void;
  hasMessages: () => boolean;
  /** Put text in the message box (e.g. a quote to ask about) and focus it. */
  prefill: (text: string) => void;
  /** Send a question straight away. */
  ask: (text: string) => void;
}

interface Props {
  /** Where this conversation is kept for the browser session. */
  sessionKey: string;
  /** Everything the tutor needs besides the messages (mode, topic, lecture…). */
  context: () => Omit<TutorInput, 'messages' | 'attachment'>;
  emptyTitle: string;
  starters: string[];
  onMessagesChange?: (count: number) => void;
  /** Inside a panel (not a full page): the message box sits at the bottom of the panel. */
  inPanel?: boolean;
  /** Part of a page, under or beside something else: takes only the height it needs. */
  inline?: boolean;
}

/** Streaming tutor chat: message list, attachments and composer. */
export const ChatPanel = forwardRef<ChatPanelHandle, Props>(({ sessionKey, context, emptyTitle, starters, onMessagesChange, inPanel, inline }, ref) => {
  const t = useT();
  const { progress } = useProgress();
  const toMessage = useAiError();
  const [messages, setMessages] = useState<Message[]>(() => load(sessionKey));
  const [draft, setDraft] = useState('');
  const [attachment, setAttachment] = useState<Attachment | null>(null);
  const [streaming, setStreaming] = useState(false);
  const [readingFile, setReadingFile] = useState(false);
  const [error, setError] = useState('');
  /** The message that got no reply, so it can be sent again without typing it again. */
  const [failed, setFailed] = useState<{ content: string; file: Attachment | null; before: Message[] } | null>(null);
  const abort = useRef<AbortController | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  const bottom = useRef<HTMLDivElement>(null);
  const box = useRef<HTMLTextAreaElement>(null);

  useImperativeHandle(ref, () => ({
    reset: () => { abort.current?.abort(); setMessages([]); setError(''); setFailed(null); setAttachment(null); },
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
    ask: (text: string) => { void sendRef.current(text); },
  }), [messages.length]);

  useEffect(() => () => abort.current?.abort(), []);
  useEffect(() => { setMessages(load(sessionKey)); }, [sessionKey]);
  useEffect(() => {
    try { sessionStorage.setItem(sessionKey, JSON.stringify(messages)); } catch { /* ignore */ }
    onMessagesChange?.(messages.length);
  }, [messages, sessionKey, onMessagesChange]);
  useEffect(() => { bottom.current?.scrollIntoView({ block: 'end', behavior: 'smooth' }); }, [messages.length, streaming]);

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
    setMessages([...history, { role: 'assistant', content: '' }]);
    setDraft('');
    setAttachment(null);
    setStreaming(true);
    const ctrl = new AbortController();
    abort.current = ctrl;
    try {
      await streamAi('tutor', {
        weakTopicIds: weakTopics(progress),
        misses: openMistakes(await loadMistakes()).slice(0, 4).map((m) => m.question.prompt.slice(0, 300)),
        ...context(),
        messages: history.map(({ role, content }) => ({ role, content })),
        attachment: file ?? undefined,
      }, (chunk) => {
        setMessages((m) => {
          const copy = m.slice();
          const last = copy[copy.length - 1];
          copy[copy.length - 1] = { ...last, content: last.content + chunk };
          return copy;
        });
      }, ctrl.signal);
    } catch (err) {
      const msg = toMessage(err);
      if (msg) { setError(msg); setFailed({ content: text, file, before }); }
      setMessages((m) => (m[m.length - 1]?.role === 'assistant' && !m[m.length - 1].content ? m.slice(0, -1) : m));
    } finally {
      setStreaming(false);
    }
  };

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

  return (
    <div className="flex flex-col gap-4">
      <section aria-live="polite" aria-busy={streaming} className={cn('space-y-4', !inline && 'min-h-[40vh]')}>
        {messages.length === 0 && (
          <div className={cn('flex flex-col items-center gap-4 text-center', inline ? 'py-3' : 'py-10')}>
            <Mascot mood="waving" size={48} />
            <h2 className="font-display text-lg font-bold">{emptyTitle}</h2>
            <div className="flex flex-wrap justify-center gap-2">
              {starters.map((s) => (
                <button key={s} type="button" onClick={() => void send(s)}
                  className="rounded-full border border-line bg-surface px-3.5 py-2 text-sm hover:bg-surface-2">{s}</button>
              ))}
            </div>
          </div>
        )}
        {messages.map((m, i) => (
          <div key={i} className={cn('flex', m.role === 'user' ? 'justify-end' : 'justify-start')}>
            <div className={cn('max-w-[85%] rounded-2xl px-4 py-3', m.role === 'user' ? 'bg-brand-600 text-white' : 'border border-line bg-surface')}>
              <p className="sr-only">{m.role === 'user' ? t.tutor.you : t.tutor.name}:</p>
              {m.file && (
                <p className="mb-1 inline-flex items-center gap-1 rounded-md bg-white/15 px-2 py-0.5 text-xs">
                  {m.file.kind === 'pdf' ? <FileText className="size-3.5" aria-hidden="true" /> : <ImageIcon className="size-3.5" aria-hidden="true" />}{m.file.name}
                </p>
              )}
              {m.role === 'user'
                ? <p className="whitespace-pre-wrap" dir="auto">{m.content}</p>
                : m.content ? <div className={cn(streaming && i === messages.length - 1 && 'ai-streaming')}><Rich text={m.content} />
                  {!(streaming && i === messages.length - 1) && <ReportButton kind="tutor" iconOnly className="-mb-2 -ms-2 mt-1" text={() => m.content} />}
                </div> : (
                  <WaveLoader className="my-2" label={t.common.loading} />
                )}
            </div>
          </div>
        ))}
        <div ref={bottom} className={cn(inline && 'scroll-mb-44')} />
      </section>

      {error && (
        <Alert tone="error">
          <span className="flex flex-wrap items-center gap-x-3 gap-y-2">
            <span className="min-w-0 flex-[1_1_12rem]">{error}</span>
            {failed && <Button size="sm" variant="secondary" onClick={() => void send(failed.content, failed.file, failed.before)}>{t.common.tryAgain}</Button>}
          </span>
        </Alert>
      )}

      <form onSubmit={onSubmit} className={cn(inline ? 'relative @3xl:sticky @3xl:z-10' : messages.length ? 'sticky z-10' : 'relative', 'space-y-2 rounded-2xl border border-line bg-surface p-2 shadow-[var(--shadow-lift)] transition-shadow focus-within:border-brand-500 focus-within:ring-4 focus-within:ring-brand-500/15', inPanel ? 'bottom-0' : 'bottom-[calc(6rem+env(safe-area-inset-bottom))] md:bottom-4')}>
        {readingFile && <p className="flex items-center gap-2 px-2 pt-1 text-sm text-muted" aria-live="polite"><Spinner className="size-4" />{t.tutor.readingFile}</p>}
        {attachment && (
          <p className="flex items-center gap-2 px-2 pt-1 text-sm">
            {attachment.kind !== 'image' ? <FileText className="size-4" aria-hidden="true" /> : <ImageIcon className="size-4" aria-hidden="true" />}
            <span className="truncate">{attachment.name}</span>
            <button type="button" onClick={() => setAttachment(null)} aria-label={t.tutor.remove} className="rounded p-0.5 hover:bg-surface-2"><X className="size-4" aria-hidden="true" /></button>
          </p>
        )}
        <div className="flex items-end gap-2">
          <input ref={fileInput} type="file" accept="image/png,image/jpeg,image/webp,image/gif,application/pdf" className="hidden"
            onChange={(e) => { void pickFile(e.target.files?.[0]); e.target.value = ''; }} />
          <Button variant="ghost" size="icon" aria-label={t.tutor.attach} title={t.tutor.attach}
            onClick={() => fileInput.current?.click()} disabled={streaming || readingFile}>
            <Paperclip className="size-5" aria-hidden="true" />
          </Button>
          <textarea ref={box} value={draft} onChange={(e) => setDraft(e.target.value)} onKeyDown={onKeyDown} rows={1} dir="auto"
            aria-label={t.tutor.placeholder} placeholder={t.tutor.placeholder} maxLength={8000}
            className="max-h-40 min-h-10 flex-1 resize-none bg-transparent px-1 py-2 text-fg placeholder:text-muted/70 focus:outline-none [field-sizing:content]" />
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
  );
});
ChatPanel.displayName = 'ChatPanel';
