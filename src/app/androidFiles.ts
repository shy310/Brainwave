// Files, sharing and printing in the Android app (see src/lib/share.ts). Loaded only when used there.
import { registerPlugin } from '@capacitor/core';
import { Directory, Filesystem } from '@capacitor/filesystem';
import { Share } from '@capacitor/share';

const PagePrinter = registerPlugin<{ print(o: { title: string }): Promise<void> }>('PagePrinter');

const PIECE = 768 * 1024; // divisible by 3, so the base64 pieces fit together

const base64 = async (part: Blob) => {
  const bytes = new Uint8Array(await part.arrayBuffer());
  let s = '';
  for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(s);
};

/** Write the file where Android may delete it later, and let the student save it or send it on. */
export const shareFile = async (name: string, data: Blob) => {
  const file = { path: `shared/${name}`, directory: Directory.Cache };
  const { uri } = await Filesystem.writeFile({ ...file, data: await base64(data.slice(0, PIECE)), recursive: true });
  // Recordings are large: in pieces, so a weak phone doesn't run out of memory.
  for (let at = PIECE; at < data.size; at += PIECE) await Filesystem.appendFile({ ...file, data: await base64(data.slice(at, at + PIECE)) });
  await Share.share({ files: [uri] }).catch((err: unknown) => {
    if (!/cancel/i.test(String((err as Error)?.message))) throw err;
  });
};

export const shareText = async (what: { text?: string; url?: string; title?: string }) => { await Share.share(what); };
export const print = (title: string) => PagePrinter.print({ title });
