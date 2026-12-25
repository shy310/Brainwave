import { useRef, useState, type KeyboardEvent } from 'react';
import { useI18n } from '@/i18n';
import { Button } from '@/ui/Button';
import { Input } from '@/ui/Field';
import { ChevronDown, X } from '@/ui/icons';
import { LIKE_LENGTH, MAX_LIKES } from '@shared/limits';
import { setLikes, useLikes } from './likes';
import { LIKES_TEXTS } from './likesTexts';

/** The same, closed to one line that says what is chosen. */
export const LikesRow = ({ disabled }: { disabled?: boolean }) => {
  const tl = LIKES_TEXTS[useI18n().locale], likes = useLikes();
  return (
    <details className="group">
      <summary className="flex min-h-11 cursor-pointer list-none items-center gap-2 rounded-xl text-sm [&::-webkit-details-marker]:hidden">
        <span className="shrink-0 font-semibold">{tl.title}</span>
        <span className="min-w-0 flex-1 truncate text-muted" dir="auto">{likes.length ? likes.join(', ') : tl.none}</span>
        <ChevronDown className="size-4 shrink-0 text-muted transition-transform group-open:-scale-y-100" aria-hidden="true" />
      </summary>
      <div className="pt-1.5"><LikesPicker disabled={disabled} /></div>
    </details>
  );
};

/** Up to three things the student likes, which an example may come from. */
export const LikesPicker = ({ disabled }: { disabled?: boolean }) => {
  const { locale } = useI18n();
  const tl = LIKES_TEXTS[locale];
  const likes = useLikes();
  const [draft, setDraft] = useState('');
  const box = useRef<HTMLInputElement>(null), list = useRef<HTMLUListElement>(null);
  const full = likes.length >= MAX_LIKES;
  // "Football, baking" typed in one go are two things.
  const add = () => {
    if (!draft.trim()) { box.current?.focus(); return; }
    const all = [...likes, ...draft.split(/[,،;\n]/)];
    setLikes(all);
    setDraft('');
    // The box goes away with the third one: the focus moves to what was added.
    setTimeout(() => (box.current ?? list.current?.querySelector<HTMLElement>('li:last-child button'))?.focus(), 0);
  };
  const onKey = (e: KeyboardEvent) => { if (e.key === 'Enter' && !e.nativeEvent.isComposing) { e.preventDefault(); add(); } };
  return (
    <div className="space-y-2">
      {likes.length > 0 && (
        <ul ref={list} className="flex flex-wrap gap-2" aria-label={tl.title}>
          {likes.map((like) => (
            <li key={like} className="inline-flex min-h-11 max-w-full items-center gap-1 rounded-2xl border border-brand-200 bg-brand-50 ps-3.5 text-sm font-semibold text-brand-800 dark:border-brand-700 dark:bg-brand-900/40 dark:text-brand-100">
              <bdi className="min-w-0 [overflow-wrap:anywhere]">{like}</bdi>
              <button type="button" aria-label={tl.remove(like)} disabled={disabled}
                onClick={() => { setLikes(likes.filter((l) => l !== like)); setTimeout(() => box.current?.focus({ preventScroll: true }), 0); }}
                className="flex size-11 shrink-0 items-center justify-center rounded-2xl hover:bg-brand-100 disabled:opacity-50 dark:hover:bg-brand-800">
                <X className="size-4" aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      )}
      {!full && (
        <div className="flex gap-2">
          <Input ref={box} aria-label={tl.title} placeholder={tl.placeholder} dir="auto" maxLength={LIKE_LENGTH * MAX_LIKES} value={draft} disabled={disabled} enterKeyHint="done" autoComplete="off"
            onChange={(e) => setDraft(e.target.value)} onKeyDown={onKey} className="min-w-0 flex-1" />
          <Button variant="secondary" disabled={disabled} onClick={add}>{tl.add}</Button>
        </div>
      )}
      <p className="text-sm text-muted">{full ? tl.full : tl.hint} {tl.kept}</p>
    </div>
  );
};
