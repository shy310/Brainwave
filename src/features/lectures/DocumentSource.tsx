import { useEffect, useRef, useState } from 'react';
import { ClipboardPaste, FileUp, Link2 } from '@/ui/icons';
import { useLocation } from 'react-router';
import { useT } from '@/i18n';
import { useAiError } from '@/lib/useAiError';
import { Alert } from '@/ui/Alert';
import { Button } from '@/ui/Button';
import { Input, Textarea } from '@/ui/Field';
import { ApiError, getApi } from '@/lib/api';
import { Spinner } from '@/ui/Spinner';
import { MAX_TRANSCRIPT_CHARS, type LectureLanguage } from '@shared/lectures';
import { DOC_ACCEPT, DocumentError, documentText, realKind } from './documentText';
import { PdfSource, type SourceProps } from './PdfSource';
import { PhotoSource } from './PhotoSource';
import { pasteDraft } from './pasteDraft';
import { lectureRepo } from './repo';
import { SlidesPicker, type Slides } from './SlidesPicker';

const MAX_DOC_BYTES = 100 * 1024 * 1024;
const MIN_TEXT = 80;

type Picked = { kind: 'pdf' | 'image'; files: File[] } | null;

/**
 * A lecture from a document: PDF and photos go to their own screens (choose
 * pages, read handwriting); Word, PowerPoint, OpenDocument and text files are
 * read right here in the browser. Or paste the text.
 */
export const DocumentSource = ({ title, language, onBusy, onDone, slides, onSlides }: SourceProps & { slides: Slides | null; onSlides: (s: Slides | null) => void }) => {
  const t = useT();
  const td = t.lectures.doc;
  const toMessage = useAiError();
  const input = useRef<HTMLInputElement>(null);
  const [picked, setPicked] = useState<Picked>(null);
  // Text that was pasted and not used yet comes back, also after leaving the page or closing the browser.
  const [text, setText] = useState(pasteDraft.get);
  const [pasting, setPasting] = useState(() => text.trim() !== '');
  const keepText = (next: string) => { setText(next); pasteDraft.set(next); };
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const { state } = useLocation() as { state: { link?: string } | null };
  const [link, setLink] = useState(state?.link ?? '');

  const save = async (body: string, source: 'document' | 'text', name: string, lang: LectureLanguage, url?: string) => {
    const lecture = await lectureRepo.create({
      title: title.trim() || name, source, language: lang, status: 'ready', slides_text: source === 'text' ? slides?.text ?? null : null,
      // Where it came from, to open the page again (only https links are kept).
      ...(url?.startsWith('https://') && url.length <= 300 ? { source_url: url } : {}),
      segments: [{ start: 0, text: body.slice(0, MAX_TRANSCRIPT_CHARS) }],
    });
    onDone(lecture.id);
  };

  const choose = async (files: File[]) => {
    if (!files.length) return;
    setError('');
    const first = files[0];
    const kinds = await Promise.all(files.map(realKind)), kind = kinds[0];
    if (kind === 'pdf' || kind === 'image') { setPicked({ kind, files: files.filter((_, i) => kinds[i] === kind) }); return; }
    if (first.size > MAX_DOC_BYTES) { setError(t.lectures.fileTooBig); return; }
    setBusy(true);
    onBusy(true);
    try {
      const body = await documentText(first, td.slide);
      await save(body, 'document', first.name.replace(/\.[^.]+$/, ''), language);
    } catch (err) {
      if (err instanceof DocumentError) setError(td[err.reason]);
      else setError(toMessage(err) || t.auth.errors.generic);
    } finally {
      setBusy(false);
      onBusy(false);
    }
  };

  // Opened by the button at the bottom: the box comes up from behind the menu bar.
  const box = useRef<HTMLDivElement>(null), opened = useRef(pasting);
  useEffect(() => { if (pasting && !opened.current) box.current?.scrollIntoView({ block: 'start', behavior: 'instant' }); opened.current = pasting; }, [pasting]);

  // A web page: the server fetches it and keeps the article's text.
  const fromLink = async (e: React.FormEvent) => {
    e.preventDefault();
    const raw = link.trim();
    if (!raw) return;
    const url = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
    setError('');
    setBusy(true);
    onBusy(true);
    try {
      const page = await getApi<{ url: string; title: string; text: string }>(`/api/webpage?url=${encodeURIComponent(url)}`);
      await save(page.text, 'document', page.title || new URL(page.url).hostname, language, page.url);
    } catch (err) {
      const status = err instanceof ApiError ? err.status : 0;
      setError(status === 400 ? td.linkErrors.bad : status === 415 ? td.linkErrors.notPage : status === 422 ? td.linkErrors.noText
        : status === 413 ? td.linkErrors.tooBig : status === 502 ? td.linkErrors.unreachable : toMessage(err) || td.linkFailed);
    } finally {
      setBusy(false);
      onBusy(false);
    }
  };

  const fromText = async () => {
    const body = text.trim();
    if (body.length < MIN_TEXT) { setError(t.lectures.textTooShort); return; }
    setError('');
    setBusy(true);
    onBusy(true);
    try { await save(body, 'text', '', language); pasteDraft.set(''); } catch (err) { setError(toMessage(err) || t.auth.errors.generic); } finally { setBusy(false); onBusy(false); }
  };

  if (picked) {
    const Source = picked.kind === 'pdf' ? PdfSource : PhotoSource;
    return <Source title={title} language={language} onBusy={onBusy} onDone={onDone} initialFiles={picked.files} />;
  }

  return (
    <div className="space-y-4">
      <input ref={input} type="file" accept={DOC_ACCEPT} multiple className="hidden" aria-label={td.choose}
        onChange={(e) => { void choose([...(e.target.files ?? [])]); e.target.value = ''; }} />
      {error && <Alert tone="error">{error}</Alert>}
      {pasting ? (
        <div ref={box} className="scroll-mt-20 space-y-3">
          <p className="text-sm text-muted">{t.lectures.textHint}</p>
          {/* Slides from the class can go with pasted notes too. */}
          <SlidesPicker value={slides} onChange={onSlides} />
          <Textarea aria-label={t.lectures.textPlaceholder} placeholder={t.lectures.textPlaceholder} rows={10} dir="auto"
            value={text} onChange={(e) => { keepText(e.target.value); setError(''); }} maxLength={MAX_TRANSCRIPT_CHARS} disabled={busy} autoFocus data-first-field />
          <Button size="lg" block loading={busy} onClick={() => void fromText()}>{t.lectures.create}</Button>
          <button type="button" onClick={() => { setPasting(false); setError(''); }} className="mx-auto flex min-h-11 items-center px-3 font-semibold text-link hover:underline">{td.file}</button>
        </div>
      ) : busy ? (
        <p className="flex items-center gap-2 text-muted" aria-live="polite"><Spinner className="size-5" />{td.reading}</p>
      ) : (
        <div className="space-y-3">
          <p className="text-muted">{td.hint}</p>
          <Button size="lg" block icon={<FileUp className="size-5" />} onClick={() => input.current?.click()}>{td.choose}</Button>
          <Button size="lg" block variant="secondary" icon={<ClipboardPaste className="size-5" />} onClick={() => { setPasting(true); setError(''); }}>{t.lectures.pasteText}</Button>
          <form onSubmit={(e) => void fromLink(e)} className="flex flex-wrap gap-2">
            <div className="relative min-w-0 flex-[1_1_11rem]">
              <Link2 className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted" aria-hidden="true" />
              <Input type="text" inputMode="url" aria-label={td.link} placeholder={td.linkPlaceholder} value={link} onChange={(e) => { setLink(e.target.value); setError(''); }}
                className="ps-9" dir="ltr" autoComplete="off" />
            </div>
            <Button type="submit" variant="secondary" className="big:grow" disabled={!link.trim()}>{td.read}</Button>
          </form>
        </div>
      )}
    </div>
  );
};
