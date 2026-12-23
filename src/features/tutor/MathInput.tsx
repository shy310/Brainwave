import { useId, useMemo, useRef, type KeyboardEvent } from 'react';
import { useI18n } from '@/i18n';
import { cn } from '@/lib/cn';
import { Input } from '@/ui/Field';
import { RichInline } from '@/ui/Rich';
import { lineTex, readLine } from '@shared/math/steps';

/** Signs a phone keyboard hides. `√(` leaves the cursor inside. */
const KEYS = ['x', '²', '√(', '/', '(', ')', '+', '−', '=', '±', '<', '>', '≤', '≥'];

/** A maths text box: type plainly, see it as real maths underneath. Always left to right. */
export const MathInput = ({ label, value, onChange, onEnter, onEscape, placeholder, invalid, autoFocus, describedBy }: {
  label: string; value: string; onChange: (v: string) => void; onEnter: () => void; onEscape?: () => void;
  placeholder?: string; invalid?: boolean; autoFocus?: boolean; describedBy?: string;
}) => {
  const { t, locale } = useI18n();
  const id = useId();
  const box = useRef<HTMLInputElement>(null);
  const tex = useMemo(() => { const l = readLine(value, locale === 'ru'); return l ? lineTex(l) : ''; }, [value, locale]);

  const press = (k: string) => {
    const el = box.current;
    if (!el) return;
    const from = el.selectionStart ?? value.length, to = el.selectionEnd ?? from;
    onChange(value.slice(0, from) + k + value.slice(to));
    requestAnimationFrame(() => { el.focus(); el.setSelectionRange(from + k.length, from + k.length); });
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
        {KEYS.map((k) => (
          // Keeps the cursor (and the phone keyboard) in the box.
          <button key={k} type="button" onPointerDown={(e) => e.preventDefault()} onClick={() => press(k)}
            className={cn('flex h-10 min-w-9 items-center justify-center rounded-xl bg-surface-2 px-2 font-semibold transition-colors hover:bg-brand-100 active:scale-95 pointer-coarse:h-11 pointer-coarse:min-w-11 dark:hover:bg-brand-800', k === 'x' && 'italic')}>
            {k === '²' ? 'x²' : k === '√(' ? '√' : k}
          </button>
        ))}
      </div>
    </div>
  );
};
