// Saving a file, sharing and printing. Browsers do these themselves; the web view of the Android
// app can't (nothing would happen), so there the phone's own share sheet and printing are used.
import { isNativeApp } from './platform';

const phone = () => import('@/app/androidFiles');
/** A name every phone and computer accepts for a file. */
const safeName = (name: string) => name.replace(/[\\/:*?"<>|\u0000-\u001f]+/g, ' ').replace(/\s+/g, ' ').trim().slice(-120) || 'BrainWave';

const click = (href: string, name: string) => Object.assign(document.createElement('a'), { href, download: name }).click();

/** Give the student a file: a download on the web; in the app, a sheet to save it or send it to another app. */
export const saveFile = async (name: string, data: Blob) => {
  if (isNativeApp()) { await (await phone()).shareFile(safeName(name), data); return; }
  const url = URL.createObjectURL(data);
  click(url, name);
  setTimeout(() => URL.revokeObjectURL(url), 5000);
};

/** The same for something that has an address. */
export const saveFrom = async (name: string, url: string) => {
  if (isNativeApp()) { await saveFile(name, await (await fetch(url)).blob()); return; }
  // Files on another server only download when that server is asked to; otherwise the page would leave the app.
  click(url.startsWith('blob:') ? url : `${url}${url.includes('?') ? '&' : '?'}download=${encodeURIComponent(name)}`, name);
};

export const canShare = () => isNativeApp() || typeof navigator.share === 'function';

/** Open the phone's or browser's share sheet. Closing it is fine. */
export const share = async (what: { text?: string; url?: string; title?: string }) => {
  try {
    if (isNativeApp()) await (await phone()).shareText(what); else await navigator.share(what);
  } catch { /* closed the share sheet */ }
};

/** Print this page, or save it as a PDF. */
export const printPage = () => {
  if (isNativeApp()) void phone().then((p) => p.print(document.title)).catch((err) => console.error('Could not print', err));
  else window.print();
};
