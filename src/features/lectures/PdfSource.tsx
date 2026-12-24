import { useEffect, useRef, useState } from 'react';
import { FileUp, Plus, Sparkles, X } from '@/ui/icons';
import { useT } from '@/i18n';
import { callAi } from '@/lib/api';
import { cn } from '@/lib/cn';
import { useAiError } from '@/lib/useAiError';
import { Alert } from '@/ui/Alert';
import { Button } from '@/ui/Button';
import { Input } from '@/ui/Field';
import { Spinner } from '@/ui/Spinner';
import { MAX_PDF_PAGES, MAX_TRANSCRIPT_CHARS, type LectureLanguage, type Segment } from '@shared/lectures';
import { SCANNED_BELOW, formatPageRange, loadPdf, mapLimit, pageImage, pageText, parsePageRange } from './documents';
import { lectureRepo } from './repo';

const MAX_PDF_BYTES = 100 * 1024 * 1024;
/** Page buttons are shown up to this many pages; longer PDFs use the range box only. */
const MAX_BUTTONS = 300;

export interface SourceProps {
  title: string;
  language: LectureLanguage;
  onBusy: (busy: boolean) => void;
  onDone: (lectureId: string) => void;
  /** Files already chosen (from the document picker), opened right away. */
  initialFiles?: File[];
}

type PdfDoc = Awaited<ReturnType<typeof loadPdf>>;
/** One opened PDF and the pages chosen from it. */
interface Pdf { id: number; name: string; doc: PdfDoc; pages: number; chosen: number[]; range: string }

const allPages = (pages: number) => Array.from({ length: Math.min(pages, MAX_PDF_PAGES) }, (_, i) => i + 1);

/**
 * A lecture made from chosen pages of one or more PDFs (a term's lesson slides, say).
 * Several PDFs become one lecture, in the order they were added, each starting with its file name.
 */
export const PdfSource = ({ title, language, onBusy, onDone, initialFiles }: SourceProps) => {
  const t = useT();
  const toMessage = useAiError();
  const input = useRef<HTMLInputElement>(null);
  const nextId = useRef(0);
  /** Text already read, by file and page: a retry after an error doesn't pay twice. */
  const done = useRef(new Map<string, string>());
  const [pdfs, setPdfs] = useState<Pdf[]>([]);
  const docs = useRef<Pdf[]>([]);
  docs.current = pdfs;
  const [opening, setOpening] = useState(false);
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(null);
  const [error, setError] = useState('');

  useEffect(() => () => { docs.current.forEach((f) => void f.doc.loadingTask.destroy()); }, []);
  useEffect(() => { if (initialFiles?.length) void open(initialFiles); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const choose = (id: number, chosen: number[], range = formatPageRange(chosen)) =>
    setPdfs((list) => list.map((f) => (f.id === id ? { ...f, chosen, range } : f)));

  const open = async (files: File[]) => {
    if (!files.length) return;
    setError('');
    setOpening(true);
    const added: Pdf[] = [];
    for (const f of files) {
      if (f.size > MAX_PDF_BYTES) { setError(t.lectures.pdfTooBig); continue; }
      try {
        const doc = await loadPdf(f);
        const chosen = allPages(doc.numPages);
        added.push({ id: nextId.current++, name: f.name.replace(/\.pdf$/i, ''), doc, pages: doc.numPages, chosen, range: formatPageRange(chosen) });
      } catch (err) {
        console.error(err);
        setError(t.lectures.pdfFailed);
      }
    }
    setPdfs((list) => [...list, ...added]);
    setOpening(false);
  };

  const remove = (f: Pdf) => { void f.doc.loadingTask.destroy(); setPdfs((list) => list.filter((x) => x.id !== f.id)); };

  const total = pdfs.reduce((n, f) => n + f.chosen.length, 0);
  const many = pdfs.length > 1;

  const make = async () => {
    if (!pdfs.length || !total || total > MAX_PDF_PAGES) return;
    setError('');
    onBusy(true);
    setProgress({ done: 0, total });
    let count = 0;
    try {
      const pages = pdfs.flatMap((f) => f.chosen.map((p) => ({ f, p })));
      const texts = await mapLimit(pages, 2, async ({ f, p }) => {
        const key = `${f.id}:${p}`;
        let text = done.current.get(key);
        if (text === undefined) {
          text = await pageText(f.doc, p);
          if (text.replace(/\s/g, '').length < SCANNED_BELOW) {
            // A scan: read the page from a picture.
            text = (await callAi<{ text: string }>('imageText', { image: await pageImage(f.doc, p), kind: 'page', language })).text.trim();
          }
          done.current.set(key, text);
        }
        setProgress({ done: ++count, total });
        return text;
      });
      let room = MAX_TRANSCRIPT_CHARS;
      const segments: Segment[] = [];
      pages.forEach(({ f, p }, i) => {
        // With several files, each one starts with its name, so the notes know where a lesson begins.
        const head = many && p === f.chosen[0] ? `${f.name}\n\n` : '';
        const text = (head + texts[i]).slice(0, room);
        if (texts[i].trim()) { segments.push({ start: many ? i + 1 : p, text }); room -= text.length + 2; }
      });
      if (!segments.length) { setError(t.lectures.pdfEmpty); return; }
      const lecture = await lectureRepo.create({
        title: (title.trim() || pdfs.map((f) => f.name).join(', ')).slice(0, 200), source: 'pdf', language, segments, status: 'ready',
      });
      onDone(lecture.id);
    } catch (err) {
      setError(toMessage(err) || t.auth.errors.generic);
    } finally {
      setProgress(null);
      onBusy(false);
    }
  };

  return (
    <div className="space-y-3 border-t border-line pt-5">
      <p className="text-sm text-muted">{t.lectures.pdfHint}</p>
      <input ref={input} type="file" accept="application/pdf,.pdf" multiple className="hidden"
        onChange={(e) => { void open([...(e.target.files ?? [])]); e.target.value = ''; }} />
      {error && <Alert tone="error">{error}</Alert>}

      {!pdfs.length && (
        <Button size="lg" block loading={opening} icon={<FileUp className="size-5" />} onClick={() => input.current?.click()}>{t.lectures.choosePdf}</Button>
      )}

      {pdfs.length > 0 && (
        <div className="space-y-3">
          {pdfs.map((f) => (
            <div key={f.id} className={cn('space-y-3', many && 'rounded-2xl border border-line p-3')}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="min-w-0 flex-1 truncate font-medium" dir="auto">{f.name}</p>
                <p className="text-sm text-muted">{t.lectures.pdfPages(f.pages)}</p>
                {many && !progress && (
                  <button type="button" aria-label={t.lectures.removePdf(f.name)} onClick={() => remove(f)}
                    className="-me-1 flex size-8 items-center justify-center rounded-full text-muted transition-colors hover:bg-surface-2 hover:text-fg">
                    <X className="size-4" aria-hidden="true" />
                  </button>
                )}
              </div>
              <div className="flex flex-wrap items-end gap-2">
                <label className="min-w-0 flex-1 space-y-1">
                  <span className="block text-sm font-medium">{t.lectures.pages}</span>
                  <Input value={f.range} placeholder={t.lectures.pagesHint} dir="ltr" inputMode="numeric" disabled={!!progress}
                    aria-label={many ? `${t.lectures.pages}: ${f.name}` : undefined}
                    onChange={(e) => choose(f.id, parsePageRange(e.target.value, f.pages), e.target.value)} />
                </label>
                <Button variant="secondary" disabled={!!progress} onClick={() => choose(f.id, allPages(f.pages))}>{t.lectures.allPages}</Button>
                <Button variant="secondary" disabled={!!progress} onClick={() => choose(f.id, [])}>{t.lectures.noPages}</Button>
              </div>
              {/* Page buttons for a single PDF; with several, the range boxes keep the list short. */}
              {!many && f.pages <= MAX_BUTTONS && (
                <div className="flex max-h-48 flex-wrap gap-1.5 overflow-y-auto" role="group" aria-label={t.lectures.pages}>
                  {Array.from({ length: f.pages }, (_, i) => i + 1).map((p) => (
                    <button key={p} type="button" aria-pressed={f.chosen.includes(p)} aria-label={t.lectures.pageN(p)} disabled={!!progress}
                      onClick={() => choose(f.id, f.chosen.includes(p) ? f.chosen.filter((x) => x !== p) : [...f.chosen, p].sort((a, b) => a - b))}
                      className={cn('h-9 min-w-9 rounded-lg border px-2 text-sm tabular-nums transition-colors',
                        f.chosen.includes(p) ? 'border-brand-600 bg-brand-600 text-white' : 'border-line bg-surface hover:bg-surface-2')}>
                      {p}
                    </button>
                  ))}
                </div>
              )}
            </div>
          ))}
          <p className={cn('text-sm', total > MAX_PDF_PAGES ? 'text-rose-600' : 'text-muted')} aria-live="polite">
            {total > MAX_PDF_PAGES ? t.lectures.tooManyPages(MAX_PDF_PAGES) : t.lectures.selectedPages(total)}
          </p>
          {progress ? (
            <p className="flex items-center gap-2 text-muted" aria-live="polite"><Spinner className="size-5" />{t.lectures.readingPage(progress.done, progress.total)}</p>
          ) : (
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <Button size="lg" icon={<Sparkles className="size-5" />} disabled={!total || total > MAX_PDF_PAGES} onClick={() => void make()}>{t.lectures.makeNotes}</Button>
              <Button size="lg" variant="secondary" loading={opening} icon={<Plus className="size-5" />} onClick={() => input.current?.click()}>{t.lectures.addPdf}</Button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
