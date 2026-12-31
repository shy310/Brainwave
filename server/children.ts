// Children under 13: their parent says yes by email first (migration 0036 keeps who waits, and locks the account).
import { createHash, randomBytes } from 'node:crypto';
import type { Request, Response } from 'express';
import { isUnder13, OWN_TABLES, turns13, hideEmail, isEmail, type ParentView } from '../shared/age.js';
import { AgeSchema } from '../shared/ageSchema.js';
import { isLocale, type Locale } from '../shared/locales.js';
import { DELETE_CONFIRMATION, removeAccount } from './account.js';
import { ageOf, tokenOf, type AuthedRequest } from './auth.js';
import { service, serviceRpc } from './db.js';
import { env } from './env.js';
import { sendMail } from './mail.js';
import { parentMail, type ParentMailKind } from './parentMail.js';
import { fromTimer } from './push.js';

const AUDIO_BUCKET = 'lecture-audio';
/** The secret in a parent's link. The database keeps only its hash. */
const newSecret = () => randomBytes(32).toString('base64url');
const hashOf = (secret: string) => createHash('sha256').update(secret).digest('hex');
/** After "#", which browsers don't send along: so the secret is in no log of the website. */
const linkFor = (secret: string) => `${env.siteUrl}/parent#${secret}`;

const write = async (kind: ParentMailKind, to: string, o: { account: string; secret: string; until?: string | null; locale: unknown }) => {
  try {
    await sendMail({ to, ...parentMail(kind, isLocale(o.locale) ? o.locale as Locale : 'en', { account: hideEmail(o.account), link: linkFor(o.secret), inbox: env.mailInbox, privacy: `${env.siteUrl}/privacy`, until: o.until ?? null }) });
    return true;
  } catch (err) {
    console.error('parent email', err);
    return false;
  }
};

/** POST /api/account/age: the date of birth, once. For a child also the parent's address, and again when it has to be another one. */
export const ageHandler = async (req: AuthedRequest, res: Response) => {
  if (req.demo) return res.status(400).json({ error: 'Demo accounts live only in this browser.' });
  if (!env.supabaseServiceKey) return res.status(503).json({ error: 'Not set up on this server yet.' });
  const parsed = AgeSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Invalid date or address.' });
  const { birth, parent, locale } = parsed.data;
  // Without a date it can only be about a child who is waiting already.
  const before = birth ? null : await ageOf(tokenOf(req));
  if (before && !before.asked) return res.status(400).json({ error: 'The date of birth is needed.' });
  const child = birth ? isUnder13(birth) : before!.child && !before!.open;
  if (child && !parent) return res.status(400).json({ error: 'A parent’s address is needed.', code: 'parent' });
  // A child who writes their own address would be asking themselves.
  if (child && parent === req.email?.trim().toLowerCase()) return res.status(400).json({ error: 'That is the address of this account.', code: 'own' });
  const secret = newSecret();
  const said = await serviceRpc<'kept' | 'grown' | 'mail' | 'slow' | 'later'>('tell_age', {
    p_user: req.userId, p_turns_13: child && birth ? turns13(birth) : null, p_parent: child ? parent : null, p_link_hash: child ? hashOf(secret) : null,
  });
  const mailed = said === 'mail' && await write('ask', parent!, { account: req.email ?? '', secret, until: (await ageOf(tokenOf(req))).until, locale });
  if (said === 'mail' && !mailed) await serviceRpc('parent_mail_failed', { p_user: req.userId });
  return res.json({ age: await ageOf(tokenOf(req)), mailed, slow: said === 'slow', later: said === 'later' });
};

/**
 * POST /api/account/ask-parent: right after signing up with an email address, before the child can sign in. The new account's id is
 * all it takes; the database allows it once, for an account made within the last hour, and knows whom to write to.
 */
export const askParentHandler = async (req: Request, res: Response) => {
  const { user, locale } = (req.body ?? {}) as { user?: unknown; locale?: unknown };
  if (typeof user !== 'string' || !/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(user)) return void res.status(400).json({ error: 'Invalid request.' });
  if (!env.supabaseServiceKey) return void res.status(503).json({ error: 'Not set up on this server yet.' });
  const secret = newSecret();
  const ask = await serviceRpc<{ parent: string; until: string; account: string } | null>('first_parent_mail', { p_user: user, p_link_hash: hashOf(secret) });
  const mailed = ask !== null && await write('ask', ask.parent, { account: ask.account, secret, until: ask.until, locale });
  // Not sent: the app tries again when the child signs in.
  if (ask && !mailed) await serviceRpc('parent_mail_failed', { p_user: user });
  res.json({ mailed });
};

interface Link { user_id: string; parent: string; until: string | null; approved_at: string | null; new: boolean; account: string; name: string; locale: string | null }
/** The child behind the link in this request, or an answer that there is none. */
const linked = async (req: Request, res: Response, nextHash: string | null = null): Promise<{ link: Link; secret: string } | null> => {
  const secret = String((req.body as { token?: unknown } | undefined)?.token ?? '');
  if (!env.supabaseServiceKey) { res.status(503).json({ error: 'Not set up on this server yet.' }); return null; }
  const link = /^[\w-]{43}$/.test(secret) ? await serviceRpc<Link | null>('parent_link', { p_link_hash: hashOf(secret), p_approve: nextHash !== null, p_next_hash: nextHash }) : null;
  if (!link) { res.status(404).json({ error: 'This link doesn’t work any more.' }); return null; }
  return { link, secret };
};
const view = (l: Link): ParentView => ({ status: l.approved_at ? 'open' : 'waiting', account: hideEmail(l.account), name: l.name ?? '', until: l.until, approvedAt: l.approved_at });

export const parentLookHandler = async (req: Request, res: Response) => {
  const found = await linked(req, res);
  if (found) res.json(view(found.link));
};

/** The yes, which the link in the email can give once. A second email, with a new link, confirms it, so a parent whose address was misused notices and can delete the account. */
export const parentApproveHandler = async (req: Request, res: Response) => {
  const next = newSecret(), found = await linked(req, res, hashOf(next));
  if (!found) return;
  const { link } = found;
  const mailed = link.new && await write('approved', link.parent, { account: link.account, secret: next, locale: (req.body as { locale?: unknown }).locale ?? link.locale });
  res.json({ ...view(link), ...(link.new && { token: next, mailed }) });
};

/** What a parent may read: what the student could download themselves, and what they reported. A lecture is big, and one answer may be 4.5 MB. */
const PARENT_TABLES: typeof OWN_TABLES = { ...OWN_TABLES, lectures: ['user_id', 'id', 4], media: ['user_id', 'id', 15], essays: ['user_id', 'id', 8], ai_reports: ['user_id', 'id', 100] };
export const parentDataHandler = async (req: Request, res: Response) => {
  const { table, from } = req.body as { table?: unknown; from?: unknown };
  const plan = typeof table === 'string' && Object.hasOwn(PARENT_TABLES, table) ? PARENT_TABLES[table] : null;
  if (!plan || !Number.isInteger(from) || (from as number) < 0) return void res.status(400).json({ error: 'Invalid request.' });
  const found = await linked(req, res);
  if (!found) return;
  const [owner, key, page] = plan;
  const rows = await service(`/rest/v1/${table}?select=*&${owner}=eq.${found.link.user_id}&order=${key}&limit=${page}&offset=${from as number}`);
  if (rows.status === 404) return void res.json({ rows: [], more: false }); // its migration hasn't been run: nobody has any
  if (!rows.ok) throw new Error(`reading ${table} failed: ${rows.status}`);
  const data = (await rows.json()) as unknown[];
  res.json({ rows: data, more: data.length === page });
};

/** The kept recordings, as links that work for an hour. */
export const recordingsHandler = async (req: Request, res: Response) => {
  const found = await linked(req, res);
  if (!found) return;
  const user = found.link.user_id, names: string[] = [];
  for (;;) {
    const list = await service(`/storage/v1/object/list/${AUDIO_BUCKET}`, { method: 'POST', body: JSON.stringify({ prefix: user, limit: 100, offset: names.length }) });
    if (list.status === 400 || list.status === 404) break; // no recordings can be kept yet
    if (!list.ok) throw new Error(`listing recordings failed: ${list.status}`);
    const items = (await list.json()) as { name?: string }[];
    names.push(...items.flatMap((i) => i.name ?? []));
    if (items.length < 100) break;
  }
  if (!names.length) return void res.json({ recordings: [] });
  const signed = await service(`/storage/v1/object/sign/${AUDIO_BUCKET}`, { method: 'POST', body: JSON.stringify({ expiresIn: 3600, paths: names.map((n) => `${user}/${n}`) }) });
  if (!signed.ok) throw new Error(`signing recordings failed: ${signed.status}`);
  const links = (await signed.json()) as { path: string; signedURL: string | null }[];
  res.json({ recordings: links.flatMap((l) => (l.signedURL ? [{ lecture: l.path.split('/')[1].replace(/\.\w+$/, ''), url: `${env.supabaseUrl}/storage/v1${l.signedURL}` }] : [])) });
};

export const parentDeleteHandler = async (req: Request, res: Response) => {
  if ((req.body as { confirm?: unknown } | undefined)?.confirm !== DELETE_CONFIRMATION) return void res.status(400).json({ error: 'Please confirm the deletion.' });
  const found = await linked(req, res);
  if (!found) return;
  await removeAccount(found.link.user_id);
  res.json({ ok: true });
};

/** A parent lost the link. The answer is the same whether we know the address or not. */
export const parentLinkHandler = async (req: Request, res: Response) => {
  const { email, locale } = (req.body ?? {}) as { email?: unknown; locale?: unknown };
  const to = typeof email === 'string' ? email.trim().toLowerCase() : '';
  if (!isEmail(to)) return void res.status(400).json({ error: 'Invalid address.' });
  if (!env.supabaseServiceKey) return void res.status(503).json({ error: 'Not set up on this server yet.' });
  const children = await serviceRpc<{ user_id: string; account: string; locale: string; waiting: boolean }[]>('parents_children', { p_parent: to });
  for (const c of children) {
    const secret = newSecret();
    await serviceRpc('renew_parent_link', { p_user: c.user_id, p_link_hash: hashOf(secret) });
    await write('link', to, { account: c.account, secret, locale: locale ?? c.locale });
  }
  res.json({ ok: true });
};

/** POST /api/children/tidy: every hour by the database's timer. Deletes the accounts that waited seven days without a yes. */
export const tidyHandler = async (req: Request, res: Response) => {
  if (!env.supabaseServiceKey) return void res.status(503).json({ error: 'not set up' });
  if (!(await fromTimer(req))) return void res.status(401).json({ error: 'unauthorised' });
  const ids = await serviceRpc<string[]>('children_to_delete');
  let deleted = 0;
  // One that fails is tried again in an hour, and doesn't hold up the others.
  for (const id of ids) try { await removeAccount(id); deleted++; } catch (err) { console.error('deleting a waiting account', err); }
  res.json({ deleted, failed: ids.length - deleted });
};
