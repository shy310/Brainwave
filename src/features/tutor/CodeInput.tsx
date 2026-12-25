import { useId, useRef, type KeyboardEvent } from 'react';
import { flushSync } from 'react-dom';
import { cn } from '@/lib/cn';
import type { CodeTexts } from './codeTexts';

export const MOST_CODE = 4000;
/** Signs a phone keyboard hides. `|` is where the cursor goes. */
const KEYS = [':', '(|)', '[|]', '"|"', '=', '==', '+=', '<', '>', '%', '_', '#'];
const TAB = '    ';

/** Code as Python can read it: no curly quotes from a phone or a document, no "```" around it, no ">>>" in front. */
export const tidyCode = (s: string) => {
  const code = s.replace(/\r\n?/g, '\n').replace(/\t/g, TAB).replace(/\u00a0/g, ' ').replace(/[“”„]/g, '"').replace(/[‘’]/g, "'").replace(/^\s*```\w*\n([\s\S]*?)\n?```\s*$/, '$1');
  return (/^\s*>>> /.test(code) ? code.split('\n').filter((x) => /^\s*(>>>|\.\.\.)/.test(x)).map((x) => x.replace(/^\s*(>>>|\.\.\.) ?/, '')).join('\n') : code).replace(/[ \t]+$/gm, '').replace(/^\n+|\n+$/g, '');
};

/** A box for code: line numbers, new lines that start in the right place, and the signs a phone hides. Always left to right. */
export const CodeInput = ({ tx, value, onChange, bad, describedBy, boxRef }: {
  tx: CodeTexts; value: string; onChange: (v: string) => void; /** The line that can't be read. */ bad?: number; describedBy?: string; boxRef: React.RefObject<HTMLTextAreaElement | null>;
}) => {
  const id = useId();
  /** After Escape, Tab leaves the box as everywhere else. */
  const leaving = useRef(false);
  const lines = value.split('\n');

  /** Puts text in as if it was typed, so "undo" still works. */
  const put = (from: number, to: number, text: string, cursor: [number, number]) => {
    const el = boxRef.current;
    if (!el) return;
    el.focus();
    el.setSelectionRange(from, to);
    const typed = text ? document.execCommand('insertText', false, text) : from === to || document.execCommand('delete');
    if (!typed) flushSync(() => onChange(value.slice(0, from) + text + value.slice(to)));
    el.setSelectionRange(...cursor);
  };
  const press = (key: string) => {
    const el = boxRef.current;
    if (!el) return;
    const { selectionStart: a, selectionEnd: b } = el, [left, right] = key.split('|');
    if (right === undefined) return put(a, b, key, [a + key.length, a + key.length]);
    put(a, b, left + value.slice(a, b) + right, [a + left.length, b + left.length]);
  };
  const shift = (out: boolean) => {
    const el = boxRef.current;
    if (!el) return;
    const { selectionStart: a, selectionEnd: b } = el, from = value.lastIndexOf('\n', a - 1) + 1, end = value.indexOf('\n', b), to = end < 0 ? value.length : end;
    const old = value.slice(from, to).split('\n'), now = old.map((x) => (out ? x.replace(/^ {1,4}/, '') : x || old.length === 1 ? TAB + x : x));
    const first = now[0].length - old[0].length, all = now.join('\n').length - (to - from);
    if (all) put(from, to, now.join('\n'), [Math.max(from, a + first), Math.max(from, b + all)]);
  };
  const onKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.nativeEvent.isComposing) return;
    if (e.key === 'Escape') { leaving.current = true; return; }
    if (e.key === 'Tab' && !leaving.current && !e.altKey && !e.ctrlKey && !e.metaKey) { e.preventDefault(); shift(e.shiftKey); }
    else if (e.key === 'Enter' && !e.ctrlKey && !e.metaKey) {
      const { selectionStart: a, selectionEnd: b } = e.currentTarget, line = value.slice(value.lastIndexOf('\n', a - 1) + 1, a);
      const text = `\n${/^ */.exec(line)![0]}${/:\s*(#.*)?$/.test(line) ? TAB : ''}`;
      e.preventDefault();
      put(a, b, text, [a + text.length, a + text.length]);
    }
    if (e.key !== 'Shift') leaving.current = false;
  };

  return (
    <div className="space-y-2">
      <label htmlFor={id} className="text-sm font-semibold">{tx.label}</label>
      <div dir="ltr" className="flex overflow-hidden rounded-2xl bg-brand-950 font-mono text-base leading-7 text-white focus-within:ring-4 focus-within:ring-brand-500/40">
        <div aria-hidden="true" className="shrink-0 select-none py-3 ps-3 text-end text-white/60">
          {Array.from({ length: Math.max(lines.length, 5) }, (_, i) => <div key={i} className={cn('rounded-s-md px-2', bad === i + 1 && 'bg-coral-600 text-white')}>{i < lines.length ? i + 1 : '\u00a0'}</div>)}
        </div>
        <textarea ref={boxRef} id={id} value={value} onChange={(e) => onChange(e.target.value)} onKeyDown={onKeyDown} rows={Math.max(lines.length, 5)} wrap="off" maxLength={MOST_CODE} placeholder={`\u2068${tx.placeholder}\u2069`}
          aria-invalid={bad ? true : undefined} aria-describedby={`${id}-tab${describedBy ? ` ${describedBy}` : ''}`} autoComplete="off" autoCorrect="off" autoCapitalize="none" spellCheck={false}
          className="block min-w-0 flex-1 resize-none overflow-x-auto overflow-y-hidden whitespace-pre bg-transparent px-2 py-3 text-white placeholder:text-white/60 focus:outline-none" />
      </div>
      <p id={`${id}-tab`} className="sr-only">{tx.tabHint}</p>
      <div dir="ltr" role="group" aria-label={tx.keys} className="-mx-1 hidden gap-1.5 overflow-x-auto px-1 pb-1 pointer-coarse:flex">
        {([['⇥', () => shift(false), tx.more], ['⇤', () => shift(true), tx.less], ...KEYS.map((k) => [k.replace('|', ''), () => press(k)] as const)] as const).map(([k, act, name]) => (
          // Keeps the cursor (and the phone keyboard) in the box.
          <button key={k} type="button" aria-label={name} title={name} onPointerDown={(e) => e.preventDefault()} onClick={act}
            className="flex h-11 min-w-11 shrink-0 items-center justify-center rounded-xl bg-surface-2 px-2 font-mono font-semibold transition-colors hover:bg-brand-100 active:scale-95 dark:hover:bg-brand-800">{k}</button>
        ))}
      </div>
    </div>
  );
};
