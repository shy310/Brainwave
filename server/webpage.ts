import type { Response } from 'express';
import type { AuthedRequest } from './auth.js';
import { NotPublicError, net, publicGet } from './publicFetch.js';
import { readablePage } from '../shared/webText.js';

const MAX_BYTES = 3 * 1024 * 1024;
const MAX_REDIRECTS = 3;
const MAX_TEXT = 150_000;

class PageError extends Error { constructor(public status: number, message: string) { super(message); } }

/** A link the server may fetch for the user: http(s), no credentials or odd ports. Where it leads is checked by publicFetch. */
const checkUrl = (raw: string): URL => {
  let url: URL;
  try { url = new URL(raw); } catch { throw new PageError(400, 'That isn’t a web link.'); }
  if (!/^https?:$/.test(url.protocol) || url.username || url.password || !net.ports.includes(url.port)) throw new PageError(400, 'That isn’t a web link.');
  return url;
};

const unreachable = (err: unknown) => (err instanceof PageError ? err
  : err instanceof NotPublicError ? new PageError(400, 'That address can’t be opened.') : new PageError(502, 'That site couldn’t be reached.'));

/** Fetch a page, following a few redirects (each one checked again), up to a size limit. */
const fetchPage = async (raw: string) => {
  let url = checkUrl(raw);
  const signal = AbortSignal.timeout(15_000);
  for (let hop = 0; ; hop++) {
    const res = await publicGet(url, { 'User-Agent': 'Mozilla/5.0 (compatible; BrainWave lecture reader)', Accept: 'text/html,text/plain;q=0.9' }, signal);
    const { location } = res.headers;
    if (res.status >= 300 && res.status < 400 && location) {
      res.body.destroy();
      if (hop >= MAX_REDIRECTS) throw new PageError(502, 'That link redirects too many times.');
      url = checkUrl(new URL(location, url).toString());
      continue;
    }
    const type = res.headers['content-type'] ?? '';
    const refuse = (status: number, message: string) => { res.body.destroy(); return new PageError(status, message); };
    if (res.status < 200 || res.status >= 300) throw refuse(502, res.status === 401 || res.status === 403 ? 'That page needs a login, so it can’t be read.' : 'That page couldn’t be opened.');
    if (!/text\/html|application\/xhtml|text\/plain/i.test(type)) throw refuse(415, 'That link isn’t a web page. For a PDF or document, download it and choose the file.');
    if (Number(res.headers['content-length'] ?? 0) > MAX_BYTES) throw refuse(413, 'That page is too big.');
    // Read up to the limit, then decode with the page's own character set.
    const chunks: Uint8Array[] = [];
    let size = 0;
    for await (const chunk of res.body) {
      size += chunk.length;
      chunks.push(chunk);
      if (size > MAX_BYTES) break;
    }
    const bytes = new Uint8Array(size > MAX_BYTES ? MAX_BYTES : size);
    let at = 0;
    for (const c of chunks) { bytes.set(c.subarray(0, bytes.length - at), at); at += c.length; if (at >= bytes.length) break; }
    const charset = /charset=([\w-]+)/i.exec(type)?.[1] ?? 'utf-8';
    let body: string;
    try { body = new TextDecoder(charset).decode(bytes); } catch { body = new TextDecoder().decode(bytes); }
    return { url: url.toString(), plain: /text\/plain/i.test(type), body };
  }
};

/** GET /api/webpage?url=… → the page's title and readable text, for a lecture from a link. */
export const webpageHandler = async (req: AuthedRequest, res: Response) => {
  try {
    const page = await fetchPage(String(req.query.url ?? '').trim().slice(0, 2000)).catch((err: unknown) => { throw unreachable(err); });
    const { title, text } = page.plain ? { title: '', text: page.body.trim() } : readablePage(page.body);
    if (text.length < 200) throw new PageError(422, 'There isn’t enough text on that page. Some sites only show their text in the browser — copy it and paste it instead.');
    res.json({ url: page.url, title: title.slice(0, 200), text: text.slice(0, MAX_TEXT), cut: text.length > MAX_TEXT });
  } catch (err) {
    if (err instanceof PageError) { res.status(err.status).json({ error: err.message }); return; }
    throw err;
  }
};
