import { useId, useMemo } from 'react';
import { useI18n } from '@/i18n';
import { Field, Input, Select } from '@/ui/Field';
import { birthDay, isEmail, turns13 } from '@shared/age';
import { dateLocale } from '@shared/locales';
import { AGE_TEXTS } from './ageTexts';

export interface Birth { day: string; month: string; year: string }
export const NO_BIRTH: Birth = { day: '', month: '', year: '' };
const today = () => new Date().toISOString().slice(0, 10);
/** The date as YYYY-MM-DD, or null while it isn't a real one. */
export const birthOf = (b: Birth): string | null => {
  const d = birthDay(Number(b.year), Number(b.month), Number(b.day));
  return d && d <= today() ? d : null;
};
/** How old somebody is today. */
const ageIn = (birth: string) => {
  const now = new Date(), past = turns13(birth).slice(5) <= today().slice(5);
  return now.getUTCFullYear() - Number(birth.slice(0, 4)) - (past ? 0 : 1);
};

/**
 * The same question for everybody, without saying what it changes. The age under it helps to notice a slip of the finger,
 * because the answer can't be changed later.
 */
export const BirthDate = ({ value, onChange, wrong }: { value: Birth; onChange: (b: Birth) => void; wrong: boolean }) => {
  const { locale } = useI18n();
  const tx = AGE_TEXTS[locale], id = useId(), birth = birthOf(value);
  const months = useMemo(() => Array.from({ length: 12 }, (_, i) => new Intl.DateTimeFormat(dateLocale(locale), { month: 'long', timeZone: 'UTC' }).format(new Date(Date.UTC(2020, i, 1)))), [locale]);
  const digits = (s: string, most: number) => s.replace(/\D/g, '').slice(0, most);
  const note = `${id}-note`;
  return (
    <fieldset className="space-y-1.5" aria-describedby={note}>
      <legend className="mb-1.5 block text-[0.9375rem] font-semibold text-fg">{tx.born}</legend>
      <div className="grid grid-cols-[4.5rem_minmax(0,1fr)_5.5rem] gap-2">
        <Input inputMode="numeric" autoComplete="bday-day" aria-label={tx.day} placeholder={tx.day} aria-invalid={wrong && !birth} value={value.day} onChange={(e) => onChange({ ...value, day: digits(e.target.value, 2) })} />
        <Select autoComplete="bday-month" aria-label={tx.month} aria-invalid={wrong && !birth} value={value.month} onChange={(e) => onChange({ ...value, month: e.target.value })}>
          <option value="" disabled>{tx.month}</option>
          {months.map((m, i) => <option key={m} value={i + 1}>{m}</option>)}
        </Select>
        <Input inputMode="numeric" autoComplete="bday-year" aria-label={tx.year} placeholder={tx.year} aria-invalid={wrong && !birth} value={value.year} onChange={(e) => onChange({ ...value, year: digits(e.target.value, 4) })} />
      </div>
      <p id={note} aria-live="polite" className={wrong && !birth ? 'text-sm text-rose-600 dark:text-rose-300' : 'text-sm text-muted'}>{birth ? tx.age(ageIn(birth)) : wrong ? tx.check : tx.why}</p>
    </fieldset>
  );
};

export const ParentEmail = ({ value, onChange, wrong }: { value: string; onChange: (v: string) => void; wrong: boolean }) => {
  const tx = AGE_TEXTS[useI18n().locale];
  return (
    <Field label={tx.parentEmail} error={wrong && !isEmail(value) ? tx.parentCheck : undefined}>
      {(id, by) => <Input id={id} aria-describedby={by} aria-invalid={wrong && !isEmail(value)} type="email" autoComplete="off" dir="ltr" value={value} onChange={(e) => onChange(e.target.value)} />}
    </Field>
  );
};
