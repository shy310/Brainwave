import { forwardRef, useImperativeHandle, useRef, useState } from 'react';
import { ArrowUp } from '@/ui/icons';
import { useT } from '@/i18n';
import { Button } from '@/ui/Button';
import { Input } from '@/ui/Field';
import { MAX_JOT } from '@shared/marks';
import type { Jot } from '@shared/lectures';
import { formatTime } from './audio';

export interface JotBoxHandle { /** Save what still stands in the box (the student pressed Stop). */ flush: () => Promise<void> }

/**
 * A few words of the student's own while the lecture is recorded. A note belongs to the moment its first letter
 * was typed: when it is finished, the teacher is already somewhere else.
 */
export const JotBox = forwardRef<JotBoxHandle, { jots: Jot[]; now: () => number | null; onAdd: (at: number, text: string) => Promise<boolean> }>(({ jots, now, onAdd }, ref) => {
  const tj = useT().lectures.jots;
  const [text, setText] = useState('');
  const [full, setFull] = useState(false);
  const began = useRef<number | null>(null);
  const input = useRef<HTMLInputElement>(null);

  const add = async () => {
    const said = text.trim(), at = began.current ?? now();
    if (!said || at === null) return;
    began.current = null;
    setText('');
    if (await onAdd(at, said)) return;
    setFull(true);
    setText(said); // nothing that was typed disappears
  };
  useImperativeHandle(ref, () => ({ flush: add }));

  return (
    <div className="mx-auto mt-5 max-w-md space-y-2 text-start short:mt-3">
      <form className="flex items-center gap-2" onSubmit={(e) => { e.preventDefault(); void add(); input.current?.focus(); }}>
        <Input ref={input} className="border-white! bg-white! text-brand-950! placeholder:text-[#4a6190]!" dir="auto" value={text} maxLength={MAX_JOT} aria-label={tj.label} placeholder={tj.label} autoComplete="off" enterKeyHint="send"
          onChange={(e) => { if (!e.target.value.trim()) began.current = null; else began.current ??= now(); setText(e.target.value); }} />
        <Button type="submit" variant="white" size="icon" className="size-12" aria-label={tj.add} title={tj.add} disabled={!text.trim()}><ArrowUp className="size-5" aria-hidden="true" /></Button>
      </form>
      {full ? <p role="status" className="text-[0.90625rem] text-on-navy">{tj.full}</p> : jots.length === 0 && <p className="text-[0.90625rem] text-on-navy">{tj.hint}</p>}
      {jots.length > 0 && (
        <ul aria-label={tj.title} className="space-y-1">
          {jots.slice(-3).reverse().map((j) => (
            <li key={`${j.at}${j.text}`} className="flex gap-2 animate-fade-in">
              <span className="shrink-0 pt-0.5 text-[0.90625rem] font-semibold tabular-nums text-on-navy">{formatTime(j.at)}</span>
              <bdi className="min-w-0 truncate">{j.text}</bdi>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
});
JotBox.displayName = 'JotBox';
