import { afterEach, expect, it, vi } from 'vitest';
import { toAttachment } from '@/features/tutor/files';
import { realKind } from '@/features/lectures/documentText';
import { fileContent } from '@/lib/fileContent';

const bytes = (text: string) => Uint8Array.from(text, (c) => c.charCodeAt(0));
const PDF = bytes('%PDF-1.7\nhello'), PNG = bytes('\x89PNG\r\n\x1a\nrest'), ZIP = bytes('PK\x03\x04rest');
afterEach(() => { vi.unstubAllGlobals(); });

it.each([
  [PDF, 'application/pdf'], [bytes('\n\n%PDF-1.4'), 'application/pdf'], [PNG, 'image/png'], [bytes('\xff\xd8\xff\xe0'), 'image/jpeg'], [bytes('GIF89a..'), 'image/gif'],
  [bytes('RIFF1234WEBPVP8 '), 'image/webp'], [bytes('\0\0\0\x18ftypheic'), 'image/heic'], [ZIP, 'application/zip'], [bytes('Dear diary'), null], [bytes(''), null],
])('knows a file by its first bytes (%#)', async (data, kind) => { expect(await fileContent(new Blob([data]))).toBe(kind); });

it('a PDF called "photo.jpg" is sent as the PDF it is', async () => {
  vi.stubGlobal('FileReader', class { result = ''; onload = () => {}; readAsDataURL(b: Blob) { void b.arrayBuffer().then((a) => { this.result = `data:${b.type};base64,${Buffer.from(a).toString('base64')}`; this.onload(); }); } });
  const sent = await toAttachment(new File([PDF], 'photo.jpg', { type: 'image/jpeg' }));
  expect(sent).toMatchObject({ kind: 'pdf', name: 'photo.jpg', dataUrl: expect.stringMatching(/^data:application\/pdf;base64,/) });
});
it('something else called a PDF or a photo is refused before it is sent', async () => {
  expect(await toAttachment(new File([bytes('just words')], 'homework.pdf', { type: 'application/pdf' }))).toBe('unreadable');
  expect(await toAttachment(new File([bytes('just words')], 'photo.png', { type: 'image/png' }))).toBe('unreadable');
  expect(await toAttachment(new File([ZIP], 'essay.docx', { type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' }))).toBe('type');
});
it('a document for a lecture goes by what is inside too', async () => {
  expect(await realKind(new File([PDF], 'page.jpg', { type: 'image/jpeg' }))).toBe('pdf');
  expect(await realKind(new File([PNG], 'scan.pdf', { type: 'application/pdf' }))).toBe('image');
  expect(await realKind(new File([ZIP], 'essay.docx'))).toBe('docx');
});
