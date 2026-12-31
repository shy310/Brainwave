import { fileContent } from '@/lib/fileContent';
import { drawPicture } from '@/lib/picture';
import { MAX_ATTACHMENT_PAGE_CHARS, MAX_ATTACHMENT_PAGES, MAX_ATTACHMENT_TEXT, type Attachment } from '@shared/learn';
import { MAX_PDF_PAGES } from '@shared/lectures';

/** Files up to this size are sent whole, so the AI also sees pictures and layout. */
export const MAX_FILE_BYTES = 2 * 1024 * 1024;
/** Bigger PDFs, up to this size, are read on the device and sent as text. */
export const MAX_PDF_BYTES = 100 * 1024 * 1024;

const readAsDataUrl = (blob: Blob) => new Promise<string>((resolve, reject) => {
  const reader = new FileReader();
  reader.onload = () => resolve(String(reader.result));
  reader.onerror = () => reject(reader.error);
  reader.readAsDataURL(blob);
});

/** Shrink big photos (phone cameras) so they fit the request limit and upload fast. */
const downscale = async (file: File, asIs: boolean, maxSide = 1600): Promise<Blob> => {
  const { canvas, scale } = await drawPicture(file, maxSide);
  if (asIs && scale === 1 && file.size <= MAX_FILE_BYTES) return file;
  return new Promise((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('encode'))), 'image/jpeg', 0.85));
};

/** A PDF too big to send whole: its text, plus pictures of the first pages if it is a scan. */
const bigPdf = async (file: File): Promise<Attachment> => {
  const { loadPdf, looksScanned, pageImage, pageText } = await import('@/features/lectures/documents');
  const pdf = await loadPdf(file);
  try {
    const parts: string[] = [];
    let length = 0;
    for (let p = 1; p <= Math.min(pdf.numPages, MAX_PDF_PAGES) && length < MAX_ATTACHMENT_TEXT; p++) {
      const text = await pageText(pdf, p);
      if (looksScanned(text)) continue;
      const part = `Page ${p}:\n${text}`;
      parts.push(part);
      length += part.length + 2;
    }
    const text = parts.join('\n\n').slice(0, MAX_ATTACHMENT_TEXT);
    const pages: string[] = [];
    if (!text) {
      for (let p = 1; p <= Math.min(pdf.numPages, MAX_ATTACHMENT_PAGES); p++) pages.push(await pageImage(pdf, p, 1400, MAX_ATTACHMENT_PAGE_CHARS));
    }
    return { kind: 'pdfText', name: file.name, text, pages };
  } finally {
    void pdf.loadingTask.destroy();
  }
};

export type FileProblem = 'type' | 'size' | 'unreadable';

/** Pictures the AI takes as they are; any other one the browser can open is sent as a JPEG. */
const SENT_AS_IS = ['image/png', 'image/jpeg', 'image/webp', 'image/gif'];

/** A file ready to send. It goes by what is inside, not by its name: a PDF called "photo.jpg" would only fail at the AI, every time. */
export const toAttachment = async (file: File): Promise<Attachment | FileProblem> => {
  const inside = await fileContent(file), saysPdf = file.type === 'application/pdf' || /\.pdf$/i.test(file.name);
  if ((inside === 'application/pdf' || saysPdf) && file.size > MAX_PDF_BYTES) return 'size';
  if (inside === 'application/pdf') {
    if (file.size <= MAX_FILE_BYTES) return { kind: 'pdf', name: file.name, dataUrl: await readAsDataUrl(new Blob([file], { type: inside })) };
    return bigPdf(file);
  }
  if (inside?.startsWith('image/')) {
    const picture = await downscale(file, SENT_AS_IS.includes(inside)).catch(() => null);
    if (!picture) return 'unreadable';
    // A big GIF is sent as a still picture of its first frame.
    const blob = inside === 'image/gif' && file.size <= MAX_FILE_BYTES ? file : picture;
    if (blob.size > MAX_FILE_BYTES) return 'size';
    return { kind: 'image', name: file.name, dataUrl: await readAsDataUrl(blob === file ? new Blob([file], { type: inside }) : blob) };
  }
  // It says it is one of them, but it isn't.
  return saysPdf || file.type.startsWith('image/') ? 'unreadable' : 'type';
};
