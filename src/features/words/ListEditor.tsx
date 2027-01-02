import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, Camera, Check, Languages, Plus, Upload, X } from '@/ui/icons';
import { useI18n } from '@/i18n';
import { callAi } from '@/lib/api';
import { useAiError } from '@/lib/useAiError';
import { photoToDataUrl } from '@/features/lectures/documents';
import { cn } from '@/lib/cn';
import { Alert } from '@/ui/Alert';
import { Button } from '@/ui/Button';
import { Field, Input, Select, Textarea } from '@/ui/Field';
import { Loading } from '@/ui/WaveLoader';
import { guessLanguage, isTurned, LONGEST_MEANING, LONGEST_WORD, MOST_WORDS, readList, turned, WORD_LANGUAGES, type Pair, type ReadPair } from '@shared/words';
import { languageName } from './lists';
import { ListPhoto } from './ListPhoto';
import type { WordTexts } from './wordTexts';

export interface Draft { name: string; lang: string; pairs: Pair[]; /** Corrected words, so what is known of them stays. */ renamed: [from: string, to: string][] }
interface Row extends Pair { id: number; was?: string; /** Read from a photo and not yet compared with it. */ doubt?: boolean }
interface Photo { url: string; file: File; read?: ReadPair[] }
const MOST_PHOTOS = 4;

/** Paste a list or photograph it, check it in a table, save it. */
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
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [at, setAt] = useState<number>();
  const [reading, setReading] = useState(false);
  const [photoError, setPhotoError] = useState('');
  const toMessage = useAiError();
  const work = useRef<AbortController | null>(null), urls = useRef<string[]>([]);
  useEffect(() => () => { work.current?.abort(); urls.current.forEach((u) => URL.revokeObjectURL(u)); }, []);
  // The table takes the place of what was pressed, so the reading starts at its heading.
  const checking = rows !== null && !start;
  useEffect(() => { if (checking) heading.current?.focus(); }, [checking]);
  const dropPhotos = () => { work.current?.abort(); urls.current.forEach((u) => URL.revokeObjectURL(u)); urls.current = []; setPhotos([]); setReading(false); setPhotoError(''); };
  const table = useRef<HTMLOListElement>(null), heading = useRef<HTMLHeadingElement>(null), saveButton = useRef<HTMLButtonElement>(null);
  const languages = useMemo(() => WORD_LANGUAGES.map((l) => [l, languageName(l, locale)] as const).sort((a, b) => a[1].localeCompare(b[1], locale)), [locale]);

  const read = (from: string, title = '') => {
    const { pairs, tooMany } = readList(from);
    if (!pairs.length) { setNote(tx.nothing); return; }
    const mine = isTurned(pairs, locale) ? turned(pairs) : pairs;
    setRows(rowsOf(mine));
    setLang(guessLanguage(mine.map((p) => p.word)));
    if (title) setName(title);
    setNote(tooMany ? tx.tooMany(tooMany) : '');
  };
  /** Read the photos one after the other. What was read stays when a later one fails, so "Try again" doesn't read it twice. */
  const readPhotos = async (list: Photo[]) => {
    const mine = new AbortController();
    work.current?.abort();
    work.current = mine;
    setReading(true); setPhotoError(''); setNote('');
    try {
      for (const p of list) {
        if (p.read) continue;
        let image: string;
        try { image = await photoToDataUrl(p.file); } catch { if (!mine.signal.aborted) { dropPhotos(); setNote(t.lectures.photoFailed); } return; }
        p.read = (await callAi<{ words: ReadPair[] }>('photoWords', { image }, mine.signal)).words;
      }
      if (mine.signal.aborted) return;
      const all = list.flatMap((p) => p.read ?? []);
      if (!all.length) { dropPhotos(); setNote(tx.noWords); return; }
      const some = all.slice(0, MOST_WORDS), swap = isTurned(some, locale), pairs = swap ? turned(some) : some;
      setRows(rowsOf(pairs).map((r, i) => ({ id: r.id, word: r.word, meaning: r.meaning, doubt: some[i].unsure })));
      setLang(guessLanguage(pairs.map((p) => p.word)));
      setNote(all.length > MOST_WORDS ? tx.tooMany(all.length - MOST_WORDS) : '');
    } catch (err) {
      if (!mine.signal.aborted) setPhotoError(toMessage(err) || t.auth.errors.generic);
    } finally {
      if (work.current === mine) setReading(false);
    }
  };
  const takePhotos = (files: FileList | null) => {
    const list = [...(files ?? [])].filter((f) => f.type.startsWith('image/')).slice(0, MOST_PHOTOS).map((file) => ({ file, url: URL.createObjectURL(file) }));
    if (!list.length) return;
    urls.current = list.map((p) => p.url);
    setPhotos(list);
    void readPhotos(list);
  };
  const readFile = async (file: File | undefined) => {
    if (!file) return;
    const s = file.size < 1_000_000 ? await file.text().catch(() => '') : '';
    // A Word or Excel file read as text is noise.
    if (!s.trim() || /[\u0000\ufffd]/.test(s.slice(0, 4000))) { setNote(tx.badFile); return; }
    read(s, file.name.replace(/\.[^.]+$/, '').slice(0, 80));
  };

  if (!rows && photos.length) return (
    <section className="space-y-4 pt-4">
      <ListPhoto tx={tx} urls={photos.map((p) => p.url)} className="h-[min(22rem,45vh)]" />
      {reading ? <Loading label={tx.reading} /> : <Alert tone="error">{photoError}</Alert>}
      <div className="flex flex-wrap gap-2">
        {!reading && <Button size="lg" onClick={() => void readPhotos(photos)}>{t.common.tryAgain}</Button>}
        <Button size="lg" variant="ghost" onClick={dropPhotos}>{tx.cancel}</Button>
      </div>
    </section>
  );
  if (!rows) return (
    <section className="space-y-4 pt-4">
      <Field label={tx.paste} hint={tx.pasteHint}>{(id, by) => (
        <Textarea id={id} aria-describedby={by} rows={7} className="short:h-28" dir="auto" value={text} spellCheck={false} placeholder={tx.sample.pairs.slice(0, 3).map((p) => `${p.word} - ${p.meaning}`).join('\n')}
          onChange={(e) => { setText(e.target.value); setNote(''); }} />
      )}</Field>
      {note && <Alert>{note}</Alert>}
      <div data-main className="even">
        <Button size="lg" icon={<ArrowRight className="size-5 rtl:-scale-x-100" />} onClick={() => read(text)}>{tx.read}</Button>
        <label className="inline-flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-xl bg-surface-2 px-4 text-center font-semibold leading-tight hover:bg-line focus-within:ring-4 focus-within:ring-brand-500/40">
          <Camera className="size-5" aria-hidden="true" />{tx.photo}
          <input type="file" accept="image/*" multiple className="sr-only" onChange={(e) => { takePhotos(e.target.files); e.target.value = ''; }} />
        </label>
        <label className="inline-flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-xl bg-surface-2 px-4 text-center font-semibold leading-tight hover:bg-line focus-within:ring-4 focus-within:ring-brand-500/40">
          <Upload className="size-5" aria-hidden="true" />{tx.file}
          <input type="file" accept=".txt,.csv,.tsv,text/plain,text/csv" className="sr-only" onChange={(e) => { void readFile(e.target.files?.[0]); e.target.value = ''; }} />
        </label>
        {!text.trim() && <Button variant="secondary" size="lg" className="bg-surface-2 px-4 shadow-none ring-transparent" onClick={() => { setText(tx.sample.pairs.map((p) => `${p.word} - ${p.meaning}`).join('\n')); setName(tx.sample.name); }}>{tx.example}</Button>}
        {onCancel && <Button variant="ghost" size="lg" onClick={onCancel}>{tx.cancel}</Button>}
      </div>
    </section>
  );

  const full = rows.filter((r) => r.word.trim());
  const spelling = full.length > 0 && full.every((r) => !r.meaning.trim());
  const missing = spelling ? [] : rows.filter((r) => (r.word.trim() === '') !== (r.meaning.trim() === ''));
  const doubts = rows.filter((r) => r.doubt);
  const change = (id: number, p: Partial<Pair>) => { setRows(rows.map((r) => (r.id === id ? { ...r, ...p, doubt: false } : r))); setState('idle'); };
  const accept = (id: number) => {
    const next = doubts[doubts.findIndex((r) => r.id === id) + 1] ?? doubts.find((r) => r.id !== id);
    setRows(rows.map((r) => (r.id === id ? { ...r, doubt: false } : r)));
    // On to the next word to compare.
    requestAnimationFrame(() => (next ? table.current?.querySelector<HTMLElement>(`[data-row="${next.id}"] [data-accept]`) : saveButton.current)?.focus());
  };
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
    // Words the photo left open are looked at once: a misread word would be learned by heart.
    if (doubts.length) { table.current?.querySelector<HTMLElement>(`[data-row="${doubts[0].id}"] [data-accept]`)?.focus(); return; }
    setState('saving');
    // Through the reader once more: a word that comes twice becomes one.
    const { pairs } = readList(full.map((r) => `${r.word.replace(/\s+/g, ' ')}\t${r.meaning.replace(/\s+/g, ' ')}`).join('\n'));
    try { await onSave({ name: name.trim() || full.slice(0, 3).map((r) => r.word.trim()).join(', ').slice(0, 80), lang, pairs, renamed: full.flatMap((r): [string, string][] => (r.was && r.was !== r.word.trim() ? [[r.was, r.word.trim()]] : [])) }); } catch { setState('failed'); }
  };

  return (
    <section className="space-y-4 pt-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 ref={heading} tabIndex={-1} className="text-xl font-extrabold tracking-tight outline-none">{start ? tx.edit : tx.check}</h2>
        {!spelling && <Button size="sm" variant="secondary" icon={<Languages className="size-4" />} onClick={() => { const next = turned(rows); setRows(rowsOf(next).map((r, i) => ({ ...r, doubt: rows[i].doubt }))); setLang(guessLanguage(next.map((p) => p.word))); }}>{tx.swap}</Button>}
      </div>
      {spelling && <p className="rounded-xl bg-surface-2 px-4 py-3">{tx.spellingNote}</p>}
      {note && <Alert>{note}</Alert>}
      <div className={cn(photos.length > 0 && 'space-y-4 md:grid md:grid-cols-[2fr_3fr] md:items-start md:gap-4 md:space-y-0')}>
      {photos.length > 0 && <ListPhoto tx={tx} urls={photos.map((p) => p.url)} at={at} className="sticky! top-[4.5rem] z-10 h-[28vh] md:top-20 md:h-[calc(100vh-7rem)] md:max-h-[34rem]" />}
      <div>
        {photos.length > 0 && <p className="pb-3">{tx.compare}</p>}
        <div aria-hidden="true" className="flex gap-2 pb-1 pe-8 text-sm font-semibold text-muted"><span className="flex-1">{tx.word}</span>{!spelling && <span className="flex-1">{tx.meaning}</span>}</div>
        <ol ref={table} className={cn('space-y-2', photos.length > 0 && '[&_:is(input,button)]:scroll-mt-[calc(28vh+9rem)] [&_:is(input,button)]:scroll-mb-24 md:[&_:is(input,button)]:scroll-mt-24')}>
          {rows.map((r, i) => (
            <li key={r.id} data-row={r.id} onFocus={photos.length ? () => setAt((i + 0.5) / rows.length) : undefined} className={cn('flex flex-wrap items-center gap-2', r.doubt && '-mx-2 rounded-xl border-2 border-accent-400 p-2')}>
              <Input aria-label={`${tx.word} ${i + 1}`} lang={lang} dir="auto" maxLength={LONGEST_WORD} value={r.word} spellCheck={false} data-empty={r.word.trim() ? undefined : ''} onChange={(e) => change(r.id, { word: e.target.value })} className="min-w-0 flex-1" />
              {!spelling && <Input aria-label={`${tx.meaning} ${i + 1}`} dir="auto" maxLength={LONGEST_MEANING} value={r.meaning} data-empty={r.meaning.trim() ? undefined : ''} aria-invalid={(r.word.trim() && !r.meaning.trim()) || undefined} onChange={(e) => change(r.id, { meaning: e.target.value })} className={`min-w-0 flex-1 ${r.word.trim() && !r.meaning.trim() ? 'border-accent-500!' : ''}`} />}
              <Button size="icon" variant="ghost" aria-label={tx.remove(r.word.trim())} onClick={() => setRows(rows.filter((x) => x.id !== r.id))} className="-me-2"><X className="size-4" aria-hidden="true" /></Button>
              {r.doubt && <div className="flex w-full items-center justify-between gap-2 ps-1 text-sm"><span className="font-medium">{tx.unsure}</span>
                <Button size="sm" variant="secondary" data-accept="" aria-label={tx.rightOf(r.word.trim() || r.meaning.trim())} icon={<Check className="size-4" />} onClick={() => accept(r.id)}>{tx.itsRight}</Button></div>}
            </li>
          ))}
        </ol>
        {rows.length < MOST_WORDS && <Button variant="ghost" size="sm" className="mt-2" icon={<Plus className="size-4" />} onClick={add}>{tx.add}</Button>}
      </div>
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field label={tx.name}>{(id) => <Input id={id} dir="auto" maxLength={80} value={name} placeholder={tx.namePlaceholder} onChange={(e) => setName(e.target.value)} />}</Field>
        <Field label={tx.lang}>{(id) => <Select id={id} value={lang} onChange={(e) => setLang(e.target.value)}>{languages.map(([l, n]) => <option key={l} value={l}>{n}</option>)}</Select>}</Field>
      </div>
      {missing.length > 0 && <p role="status" className="font-medium">{tx.missing(missing.length)}</p>}
      {doubts.length > 0 && <div className="flex flex-wrap items-center gap-x-4 gap-y-2"><p role="status" className="font-medium">{tx.doubts(doubts.length)}</p>
        {doubts.length > 1 && <Button size="sm" variant="ghost" onClick={() => { setRows(rows.map((r) => ({ ...r, doubt: false }))); saveButton.current?.focus(); }}>{tx.allRight}</Button>}</div>}
      {state === 'failed' && <Alert tone="error">{tx.saveFailed}</Alert>}
      <div data-main className="even">
        <Button ref={saveButton} size="lg" loading={state === 'saving'} disabled={!full.length} onClick={() => void save()}>{start ? tx.saveChanges : tx.save}</Button>
        <Button size="lg" variant="ghost" onClick={() => (start ? onCancel?.() : (setRows(null), setNote(''), dropPhotos()))}>{start ? tx.cancel : t.common.back}</Button>
      </div>
    </section>
  );
};
