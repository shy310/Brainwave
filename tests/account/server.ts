/**
 * BrainWave as a student with a real account sees it, without a real Supabase: the built app, and a
 * small stand-in for the parts of Supabase it calls (sign-in tokens and tables, kept in memory).
 * Each test uses its own student, so tests can run at the same time.
 *
 *   POST /__test/<user>  { tables?, down?, refuse? }   set the student's rows, make their requests fail, or say no to changes
 *   GET  /__test/<user>  what's saved for the student, and the requests that changed something
 */
import path from 'node:path';
import express, { type Request, type Response } from 'express';

type Row = Record<string, unknown>;
interface Student { tables: Record<string, Row[]>; down: boolean; /** Requests arrive and never get an answer. */ silent?: boolean; refuse?: boolean; age?: Row | null; /** What our own server answers about the age and to a parent, by path. */ api?: Record<string, { status?: number; body: unknown }>; writes: { method: string; path: string; body: unknown }[] }
const students = new Map<string, Student>();
const student = (id: string) => {
  let s = students.get(id);
  if (!s) students.set(id, s = { tables: {}, down: false, writes: [] });
  return s;
};
const KEY: Record<string, string> = { card_reviews: 'card_key', mistakes: 'key', profiles: 'id' };

const app = express();
app.use(express.json({ limit: '5mb' }));

app.route('/__test/:user')
  .post((req, res) => { Object.assign(student(req.params.user), req.body); res.json({}); })
  .get((req, res) => { res.json(student(req.params.user)); });

/** Tokens are the student's id, or (after Google) a real-looking token that carries it. */
const who = (req: Request) => {
  const token = (req.headers.authorization ?? '').replace('Bearer ', ''), body = token.split('.')[1];
  return body ? String((JSON.parse(Buffer.from(body, 'base64url').toString()) as { sub: string }).sub) : token;
};
const jwt = (id: string) => [{ alg: 'HS256', typ: 'JWT' }, { sub: id, exp: Math.floor(Date.now() / 1000) + 3600 }]
  .map((x) => Buffer.from(JSON.stringify(x)).toString('base64url')).concat('c2ln').join('.');
/** No connection: the request ends without an answer. */
const cut = (req: Request, res: Response) => { req.socket.destroy(); res.destroy(); };

app.post('/auth/v1/token', (req, res) => {
  const body = req.body as { refresh_token?: string; auth_code?: string; /** With a password: the student is the first part of the address. */ email?: string; code_verifier?: string };
  // Back from Google: the one-time code only works together with the secret of the app that asked.
  if (req.query.grant_type === 'pkce' && (body.auth_code === 'bad' || !body.code_verifier)) return res.status(400).json({ code: 'bad_code_verifier', message: 'code challenge does not match' });
  const id = String(body.refresh_token ?? body.auth_code ?? body.email?.split('@')[0] ?? '');
  if (student(id).down) return cut(req, res);
  res.json(req.query.grant_type === 'pkce' ? { ...session(id), access_token: jwt(id) } : session(id));
});
app.get('/auth/v1/settings', (_req, res) => { res.json({ external: { google: true } }); });
app.get('/auth/v1/user', (req, res) => { res.json(session(who(req)).user); });
/** A new password: the first eight letters of the student's id are the old one. */
app.put('/auth/v1/user', (req, res) => {
  const id = who(req), { password } = req.body as { password?: string };
  student(id).writes.push({ method: 'PUT', path: 'user', body: req.body });
  if (password === id.slice(0, 8)) return res.status(422).json({ error_code: 'same_password', msg: 'New password should be different from the old password.' });
  res.json(session(id).user);
});
app.post('/auth/v1/recover', (req, res) => { const { email } = req.body as { email: string }; student(email).writes.push({ method: 'POST', path: 'recover', body: { to: req.query.redirect_to } }); res.json({}); });
app.post('/auth/v1/signup', (req, res) => {
  const { email, data } = req.body as { email: string; data: unknown };
  student(email).writes.push({ method: 'POST', path: 'signup', body: data });
  res.json({ ...session(crypto.randomUUID()).user, email, identities: [{ provider: 'email' }], confirmation_sent_at: '2026-01-01T00:00:00Z' });
});
app.post('/auth/v1/logout', (req, res) => { if (student(who(req)).down) return cut(req, res); student(who(req)).writes.push({ method: 'POST', path: 'logout', body: { scope: req.query.scope } }); res.status(204).end(); });
export const session = (id: string, expiresIn = 3600) => ({
  access_token: id, refresh_token: id, token_type: 'bearer', expires_in: expiresIn,
  expires_at: Math.floor(Date.now() / 1000) + expiresIn,
  user: { id, email: 'student@example.com', aud: 'authenticated', role: 'authenticated', app_metadata: {}, user_metadata: {}, created_at: '2026-01-01T00:00:00Z' },
});

app.all('/rest/v1/*', (req, res) => {
  const s = student(who(req));
  if (s.down) return cut(req, res);
  if (s.silent) return;
  const name = req.path.replace('/rest/v1/', '');
  if (req.method !== 'GET') s.writes.push({ method: req.method, path: name, body: req.body });
  if (name === 'rpc/group_daily_today') {
    // Only there when a test says that the database has migration 0035.
    if (!s.tables.has_0035?.length) return res.status(404).json({ code: 'PGRST202', message: 'no such function' });
    const all = (s.tables.group_daily ?? []).filter((r) => r.group_id === (req.body as Row).p_group);
    const mine = all.find((r) => r.user_id === who(req))?.correct ?? null;
    return res.json({ answered: all.map((r) => ({ user_id: r.user_id, display_name: r.display_name })), mine, right: mine !== null && all.length > 2 ? all.filter((r) => r.correct).length : null });
  }
  if (name === 'rpc/answer_group_daily') {
    const b = req.body as { p_group: string; p_correct: boolean };
    (s.tables.group_daily ??= []).push({ group_id: b.p_group, user_id: who(req), day: new Date().toISOString().slice(0, 10), correct: b.p_correct, display_name: 'Maya' });
    return res.json(null);
  }
  if (name === 'rpc/my_age') {
    // null: the database doesn't have migration 0036 yet.
    if (s.age === null) return res.status(404).json({ code: 'PGRST202', message: 'no such function' });
    return res.json(s.age ?? { asked: true, child: false, open: true });
  }
  if (name.startsWith('rpc/')) return res.json(null);
  const rows = (s.tables[name] ??= []);
  const wanted = (row: Row) => Object.entries(req.query).every(([k, v]) => {
    const value = String(v);
    if (value.startsWith('eq.')) return String(row[k]) === value.slice(3);
    if (value.startsWith('in.(')) return value.slice(4, -1).split(',').map((x) => x.replace(/^"|"$/g, '')).includes(String(row[k]));
    return true;
  });
  let found = rows.filter(wanted);
  if (req.method === 'GET' && req.query.offset) found = found.slice(Number(req.query.offset), Number(req.query.offset) + Number(req.query.limit ?? 1000));
  // Like the real one: never more than a thousand rows, and no word about the rest.
  if (req.method === 'GET') found = found.slice(0, 1000);
  if (req.method === 'POST') {
    found = [req.body as Row | Row[]].flat().map((row) => {
      const key = KEY[name] ?? 'id';
      const old = rows.find((r) => r[key] === row[key]);
      if (old) return Object.assign(old, row);
      const made = { ...(key === 'id' && { id: crypto.randomUUID() }), ...row };
      rows.push(made);
      return made;
    });
  }
  if (req.method === 'PATCH' && s.refuse) return res.status(403).json({ code: '42501', message: 'permission denied', details: null, hint: null });
  if (req.method === 'PATCH') found.forEach((r) => Object.assign(r, req.body));
  if (req.method === 'DELETE') s.tables[name] = rows.filter((r) => !found.includes(r));
  if (String(req.headers.accept).includes('pgrst.object')) {
    if (found.length !== 1) return res.status(406).json({ code: 'PGRST116', message: 'no rows', details: null, hint: null });
    return res.json(found[0]);
  }
  res.json(found);
});
app.post('/api/account/ask-parent', (req, res) => { const s = student((req.body as { user: string }).user); s.writes.push({ method: 'POST', path: 'account/ask-parent', body: req.body }); res.json({ mailed: true }); });
app.post(['/api/account/age', '/api/parent/*'], (req, res) => {
  // A parent has no account: the test's student stands in the link.
  const { token } = req.body as { token?: string }, s = student(token ?? who(req)), path = req.path.replace('/api/', '');
  s.writes.push({ method: 'POST', path, body: req.body });
  const answer = s.api?.[path];
  if (!answer) return res.status(503).json({ error: 'unavailable' });
  if (path === 'account/age') s.age = (answer.body as { age?: Row }).age ?? s.age;
  res.status(answer.status ?? 200).json(answer.body);
});
app.all('/api/*', (_req, res) => { res.status(503).json({ error: 'unavailable' }); });

const dist = path.resolve('dist-account');
app.use(express.static(dist));
app.use((_req, res) => { res.sendFile(path.join(dist, 'index.html')); });
const port = Number(process.env.PORT);
app.listen(port, () => console.log(`Account test server on http://localhost:${port}`));
