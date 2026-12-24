import { useEffect, useRef, useState } from 'react';
import { dateLocale } from '@shared/locales';
import { useI18n } from '@/i18n';
import { Button } from '@/ui/Button';
import { Sheet } from '@/ui/Sheet';
import { Trash2 } from '@/ui/icons';
import { findTopic } from '@shared/curriculum';
import { removeChat, restoreChat, tutorChats, type SavedChat } from './chats';

/** The conversations kept on this device. A deleted one can be put back until the sheet closes. */
export const EarlierChats = ({ open, onClose, current, onOpen }: { open: boolean; onClose: () => void; current: string; onOpen: (chat: SavedChat) => void }) => {
  const { t, locale } = useI18n();
  const [chats, setChats] = useState<SavedChat[]>([]);
  const [deleted, setDeleted] = useState<string[]>([]);
  const list = useRef<HTMLUListElement>(null);
  useEffect(() => { if (open) { setChats(tutorChats().filter((c) => c.id !== current)); setDeleted([]); } }, [open, current]);

  const when = (at: number) => {
    const d = new Date(at), today = new Date().toDateString() === d.toDateString();
    return today ? d.toLocaleTimeString(dateLocale(locale), { hour: 'numeric', minute: '2-digit' })
      : d.toLocaleDateString(dateLocale(locale), { day: 'numeric', month: 'short' });
  };
  const focusRow = (id: string) => requestAnimationFrame(() => list.current?.querySelector<HTMLElement>(`[data-chat="${id}"] button:last-child`)?.focus());
  const remove = (c: SavedChat) => { removeChat(c.id); setDeleted((d) => [...d, c.id]); focusRow(c.id); };
  const undo = (c: SavedChat) => { restoreChat(c); setDeleted((d) => d.filter((id) => id !== c.id)); focusRow(c.id); };

  return (
    <Sheet open={open} onClose={onClose} title={t.tutor.history}>
      <ul ref={list} className="divide-y divide-line/70">
        {chats.map((c) => {
          const topic = c.topicId ? findTopic(c.topicId)?.topic.title[locale] : undefined;
          return (
            <li key={c.id} data-chat={c.id} className="flex min-h-16 items-center gap-1">
              {deleted.includes(c.id) ? (
                <>
                  <span role="status" className="min-w-0 flex-1 text-muted">{t.tutor.chatDeleted}</span>
                  <Button variant="ghost" size="sm" onClick={() => undo(c)}>{t.tutor.undo}</Button>
                </>
              ) : (
                <>
                  <button type="button" onClick={() => onOpen(c)} className="-ms-2 min-w-0 flex-1 rounded-xl px-2 py-2.5 text-start hover:bg-surface-2">
                    <span className="line-clamp-2 font-medium" dir="auto">{c.title}</span>
                    <span className="block truncate text-sm text-muted">{[topic, when(c.at)].filter(Boolean).join(' · ')}</span>
                  </button>
                  <Button variant="ghost" size="icon" aria-label={t.tutor.deleteChat(c.title)} onClick={() => remove(c)}>
                    <Trash2 className="size-5 text-muted" aria-hidden="true" />
                  </Button>
                </>
              )}
            </li>
          );
        })}
      </ul>
      <p className="mt-3 text-sm text-muted">{t.tutor.historyHint}</p>
    </Sheet>
  );
};
