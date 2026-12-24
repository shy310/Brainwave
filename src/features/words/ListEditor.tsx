import { useMemo, useRef, useState } from 'react';
import { ArrowRight, Languages, Plus, Upload, X } from '@/ui/icons';
import { useI18n } from '@/i18n';
import { Alert } from '@/ui/Alert';
import { Button } from '@/ui/Button';
import { Card } from '@/ui/Card';
import { Field, Input, Select, Textarea } from '@/ui/Field';
import { guessLanguage, isTurned, LONGEST_MEANING, LONGEST_WORD, MOST_WORDS, readList, turned, WORD_LANGUAGES, type Pair } from '@shared/words';
import { languageName } from './lists';
import type { WordTexts } from './wordTexts';

export interface Draft { name: string; lang: string; pairs: Pair[]; /** Corrected words, so what is known of them stays. */ renamed: [from: string, to: string][] }
interface Row extends Pair { id: number; was?: string }

/** Paste a list, check it in a table, save it. */
export const ListEditor = ({ tx, start, onSave, onCancel }: {
  tx: WordTexts; /** An existing list to change. */ start?: Omit<Draft, 'renamed'>; onSave: (d: Draft) => Promise<void>; onCancel?: () => void;
}) => {
  const { t, locale } = useI18n();
  const ids = useRef(0);
  const rowsOf = (pairs: Pair[]): Row[] => pairs.map((p) => ({ ...p, id: ids.current++ }));
  const [text, setText] = useState('');
  const [rows, setRows] = useState<Row[] | null>(() => (start ? rowsOf(start.pairs).map((r) => ({ ...r, was: r.word })) : null));
  const [name, setName] = useState(start?.name ?? '');
  const [lang, setLang] = useState(start?.lang ?? 'en');
  const [note, setNote] = useState('');
  const [state, setState] = useState<'idle' | 'saving' | 'failed'>('idle');
  const table = useRef<HTMLOListElement>(null), heading = useRef<HTMLHeadingElement>(null);
  const languages = useMemo(() => WORD_LANGUAGES.map((l) => [l, languageName(l, locale)] as const).sort((a, b) => a[1].localeCompare(b[1], locale)), [locale]);

  const read = (from: string, title = '') => {
    const { pairs, tooMany } = readList(from);
    if (!pairs.length) { setNote(tx.nothing); return; }
    const mine = isTurned(pairs, locale) ? turned(pairs) : pairs;
    setRows(rowsOf(mine));
    setLang(guessLanguage(mine.map((p) => p.word)));
    if (title) setName(title);
    setNote(tooMany ? tx.tooMany(tooMany) : '');
    requestAnimationFrame(() => heading.current?.focus());
  };
  const readFile = async (file: File | undefined) => {
    if (!file) return;
    const s = file.size < 1_000_000 ? await file.text().catch(() => '') : '';
    // A Word or Excel file read as text is noise.
    if (!s.trim() || /[\u0000\ufffd]/.test(s.slice(0, 4000))) { setNote(tx.badFile); return; }
    read(s, file.name.replace(/\.[^.]+$/, '').slice(0, 80));
  };

  if (!rows) return (
    <Card className="space-y-4 p-4 sm:p-6">
      <Field label={tx.paste} hint={tx.pasteHint}>{(id, by) => (
        <Textarea id={id} aria-describedby={by} rows={7} dir="auto" value={text} spellCheck={false} placeholder={tx.sample.pairs.slice(0, 3).map((p) => `${p.word} - ${p.meaning}`).join('\n')}
          onChange={(e) => { setText(e.target.value); setNote(''); }} />
      )}</Field>
      {note && <Alert>{note}</Alert>}
      <div className="flex flex-wrap items-center gap-2">
        <Button size="lg" icon={<ArrowRight className="size-5 rtl:-scale-x-100" />} onClick={() => read(text)}>{tx.read}</Button>
        <label className="inline-flex h-12 cursor-pointer items-center gap-2 rounded-full px-4 text-sm font-bold hover:bg-surface-2 focus-within:ring-4 focus-within:ring-brand-500/40">
          <Upload className="size-4" aria-hidden="true" />{tx.file}
          <input type="file" accept=".txt,.csv,.tsv,text/plain,text/csv" className="sr-only" onChange={(e) => { void readFile(e.target.files?.[0]); e.target.value = ''; }} />
        </label>
        {!text.trim() && <Button variant="ghost" size="lg" onClick={() => { setText(tx.sample.pairs.map((p) => `${p.word} - ${p.meaning}`).join('\n')); setName(tx.sample.name); }}>{tx.example}</Button>}
        {onCancel && <Button variant="ghost" size="lg" onClick={onCancel}>{tx.cancel}</Button>}
      </div>
    </Card>
  );

  const full = rows.filter((r) => r.word.trim());
  const spelling = full.length > 0 && full.every((r) => !r.meaning.trim());
  const missing = spelling ? [] : rows.filter((r) => (r.word.trim() === '') !== (r.meaning.trim() === ''));
  const change = (id: number, p: Partial<Pair>) => { setRows(rows.map((r) => (r.id === id ? { ...r, ...p } : r))); setState('idle'); };
  const add = () => {
    setRows([...rows, { word: '', meaning: '', id: ids.current++ }]);
    requestAnimationFrame(() => table.current?.querySelector<HTMLInputElement>('li:last-child input')?.focus());
  };
  const save = async () => {
    if (!full.length || missing.length) {
      const bad = missing[0] ?? rows[0];
      table.current?.querySelector<HTMLInputElement>(bad ? `[data-row="${bad.id}"] input[data-empty]` : 'input')?.focus();
      return;
    }
    setState('saving');
    // Through the reader once more: a word that comes twice becomes one.
    const { pairs } = readList(full.map((r) => `${r.word.replace(/\s+/g, ' ')}\t${r.meaning.replace(/\s+/g, ' ')}`).join('\n'));
    try { await onSave({ name: name.trim() || full.slice(0, 3).map((r) => r.word.trim()).join(', ').slice(0, 80), lang, pairs, renamed: full.flatMap((r): [string, string][] => (r.was && r.was !== r.word.trim() ? [[r.was, r.word.trim()]] : [])) }); } catch { setState('failed'); }
  };

  return (
    <Card className="space-y-5 p-4 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 ref={heading} tabIndex={-1} className="font-display text-xl font-bold outline-none">{start ? tx.edit : tx.check}</h2>
        {!spelling && <Button size="sm" variant="secondary" icon={<Languages className="size-4" />} onClick={() => { const next = turned(rows); setRows(rowsOf(next)); setLang(guessLanguage(next.map((p) => p.word))); }}>{tx.swap}</Button>}
      </div>
      {spelling && <p className="rounded-2xl bg-brand-50 px-4 py-3 dark:bg-brand-900/40">{tx.spellingNote}</p>}
      {note && <Alert>{note}</Alert>}
      <div>
        <div aria-hidden="true" className="flex gap-2 pb-1.5 pe-11 text-sm font-semibold text-muted"><span className="flex-1">{tx.word}</span>{!spelling && <span className="flex-1">{tx.meaning}</span>}</div>
        <ol ref={table} className="space-y-2">
          {rows.map((r, i) => (
            <li key={r.id} data-row={r.id} className="flex items-center gap-2">
              <Input aria-label={`${tx.word} ${i + 1}`} lang={lang} dir="auto" maxLength={LONGEST_WORD} value={r.word} spellCheck={false} data-empty={r.word.trim() ? undefined : ''} onChange={(e) => change(r.id, { word: e.target.value })} className="min-w-0 flex-1" />
              {!spelling && <Input aria-label={`${tx.meaning} ${i + 1}`} dir="auto" maxLength={LONGEST_MEANING} value={r.meaning} data-empty={r.meaning.trim() ? undefined : ''} aria-invalid={(r.word.trim() && !r.meaning.trim()) || undefined} onChange={(e) => change(r.id, { meaning: e.target.value })} className={`min-w-0 flex-1 ${r.word.trim() && !r.meaning.trim() ? 'border-accent-500!' : ''}`} />}
              <Button size="icon" variant="ghost" aria-label={tx.remove(r.word.trim())} onClick={() => setRows(rows.filter((x) => x.id !== r.id))} className="-me-1.5"><X className="size-4" aria-hidden="true" /></Button>
            </li>
          ))}
        </ol>
        {rows.length < MOST_WORDS && <Button variant="ghost" size="sm" className="mt-2" icon={<Plus className="size-4" />} onClick={add}>{tx.add}</Button>}
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field label={tx.name}>{(id) => <Input id={id} dir="auto" maxLength={80} value={name} placeholder={tx.namePlaceholder} onChange={(e) => setName(e.target.value)} />}</Field>
        <Field label={tx.lang}>{(id) => <Select id={id} value={lang} onChange={(e) => setLang(e.target.value)}>{languages.map(([l, n]) => <option key={l} value={l}>{n}</option>)}</Select>}</Field>
      </div>
      {missing.length > 0 && <p role="status" className="font-medium">{tx.missing(missing.length)}</p>}
      {state === 'failed' && <Alert tone="error">{tx.saveFailed}</Alert>}
      <div className="flex flex-wrap gap-2">
        <Button size="lg" loading={state === 'saving'} disabled={!full.length} onClick={() => void save()}>{start ? tx.saveChanges : tx.save}</Button>
        <Button size="lg" variant="ghost" onClick={() => (start ? onCancel?.() : (setRows(null), setNote('')))}>{start ? tx.cancel : t.common.back}</Button>
      </div>
    </Card>
  );
};
