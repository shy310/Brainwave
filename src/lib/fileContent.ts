export type FileContent = 'application/pdf' | 'application/zip' | 'image/png' | 'image/jpeg' | 'image/webp' | 'image/gif' | 'image/heic';

/** What a file really is, from its first bytes: the name and type only say what somebody called it. Null when it isn't one of these. */
export const fileContent = async (file: Blob): Promise<FileContent | null> => {
  const head = new Uint8Array(await file.slice(0, 1024).arrayBuffer());
  const text = Array.from(head, (b) => String.fromCharCode(b)).join('');
  if (text.startsWith('\x89PNG')) return 'image/png';
  if (text.startsWith('\xff\xd8\xff')) return 'image/jpeg';
  if (/^GIF8[79]a/.test(text)) return 'image/gif';
  if (text.startsWith('RIFF') && text.slice(8, 12) === 'WEBP') return 'image/webp';
  if (/^ftyp(hei|hev|mif1|msf1|avif)/.test(text.slice(4, 12))) return 'image/heic';
  if (text.startsWith('PK\x03\x04')) return 'application/zip';
  // Some programs write a few bytes before it, and PDF readers allow that.
  if (text.includes('%PDF-')) return 'application/pdf';
  return null;
};
