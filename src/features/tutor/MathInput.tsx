import { useId, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { flushSync } from 'react-dom';
import { Ellipsis } from '@/ui/icons';
import { useI18n } from '@/i18n';
import { cn } from '@/lib/cn';
import { Input } from '@/ui/Field';
import { RichInline } from '@/ui/Rich';
import { lineTex, readLine } from '@shared/math/steps';

/** Signs a phone keyboard hides. `√(` leaves the cursor inside. */
const KEYS = ['x', '²', '√(', '/', '(', ')', '+', '−', '=', '±', '<', '>', '≤', '≥'];
/** For two unknowns and for derivatives. A function key leaves the cursor inside its bracket. */
const MORE = ['y', ',', '^', "'", 'e', 'π', 'sin(', 'cos(', 'ln('];

/** A maths text box: type plainly, see it as real maths underneath. Always left to right. */
export const MathInput = ({ label, value, onChange, onEnter, onEscape, placeholder, invalid, autoFocus, describedBy, wide = false }: {
  label: string; value: string; onChange: (v: string) => void; onEnter: () => void; onEscape?: () => void;
  placeholder?: string; invalid?: boolean; autoFocus?: boolean; describedBy?: string; /** Start with all the keys open. */ wide?: boolean;
}) => {
  const { t, locale } = useI18n();
  const id = useId();
  const box = useRef<HTMLInputElement>(null);
  const [more, setMore] = useState(wide);
  const tex = useMemo(() => { const named = /^\s*f\s*\(\s*x\s*\)\s*=(.+)$/.exec(value), l = readLine(named?.[1] ?? value, locale === 'ru'); return l ? (named ? 'f(x) = ' : '') + lineTex(l) : ''; }, [value, locale]);

  const press = (k: string) => {
    const el = box.current;
    if (!el) return;
    const from = el.selectionStart ?? value.length, to = el.selectionEnd ?? from;
    // At once, not a frame later: on a slow phone the next letter can be typed before that frame, and would land in the wrong place.
    flushSync(() => onChange(value.slice(0, from) + k + value.slice(to)));
    el.focus();
    el.setSelectionRange(from + k.length, from + k.length);
  };
  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'Enter' && !e.nativeEvent.isComposing) { e.preventDefault(); onEnter(); }
    else if (e.key === 'Escape') onEscape?.();
  };

  return (
    <div className="space-y-2">
      <label htmlFor={id} className="text-sm font-semibold">{label}</label>
      <Input ref={box} id={id} dir="ltr" value={value} onChange={(e) => onChange(e.target.value)} onKeyDown={onKeyDown} placeholder={placeholder} maxLength={200}
        autoFocus={autoFocus} aria-invalid={invalid || undefined} aria-describedby={describedBy} autoComplete="off" autoCorrect="off" autoCapitalize="none" spellCheck={false} className="h-12 text-lg" />
      <div dir="ltr" className="min-h-8 overflow-x-auto px-1 text-xl" aria-hidden="true">{tex && <RichInline text={`$${tex}$`} />}</div>
      <div dir="ltr" role="group" aria-label={t.tutor.board.keys} className="flex flex-wrap gap-1.5">
        {(more ? [...KEYS, ...MORE] : KEYS).map((k) => (
          // Keeps the cursor (and the phone keyboard) in the box.
          <button key={k} type="button" onPointerDown={(e) => e.preventDefault()} onClick={() => press(k)}
            className={cn('flex h-10 min-w-9 items-center justify-center rounded-xl bg-surface-2 px-2 font-semibold transition-colors hover:bg-brand-100 active:scale-95 pointer-coarse:h-11 pointer-coarse:min-w-11 dark:hover:bg-brand-800', 'xye'.includes(k) && 'italic')}>
            {k === '²' ? 'x²' : k === '^' ? 'xⁿ' : k === "'" ? '( )′' : k.replace('(', '') || k}
          </button>
        ))}
        {!more && (
          <button type="button" aria-label={t.tutor.board.moreKeys} title={t.tutor.board.moreKeys} onPointerDown={(e) => e.preventDefault()} onClick={() => { setMore(true); box.current?.focus(); }}
            className="flex h-10 min-w-9 items-center justify-center rounded-xl border border-line px-2 text-fg transition-colors hover:bg-surface-2 active:scale-95 pointer-coarse:h-11 pointer-coarse:min-w-11">
            <Ellipsis className="size-5" aria-hidden="true" />
          </button>
        )}
      </div>
    </div>
  );
};
