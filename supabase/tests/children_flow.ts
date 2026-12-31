/**
 * The whole way of a child under 13, through the real server and a real database (the one supabase/tests/run.sh just made).
 * Only the outside is a stand-in: Supabase's web addresses are answered from that database, and AgentMail by a list. No email leaves this computer.
 */
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { createHash, randomUUID } from 'node:crypto';
import type { AddressInfo } from 'node:net';
import { ageForSignUp, AGE_CODE } from '../../shared/age';

const BASE = 'https://db.test', INBOX = 'brainwave-team@agentmail.to', KEY = 'am_only_for_this_test';
Object.assign(process.env, { SUPABASE_URL: BASE, SUPABASE_ANON_KEY: 'anon', SUPABASE_SERVICE_ROLE_KEY: 'sb_secret_test', AGENTMAIL_API_KEY: KEY, AGENTMAIL_INBOX: INBOX, PUBLIC_URL: 'https://site.test', OPENROUTER_API_KEY: '' });

const [psql, ...args] = (process.env.PSQL ?? 'psql').split(' '), DB = process.env.DB ?? 'brainwave_migrations_test';
const text = (v: unknown) => (v === null || v === undefined ? 'null' : `'${String(v).replaceAll("'", "''")}'`);
const run = (sql: string, role = '', user = '') => spawnSync(psql, [...args, '-qAt', '-v', 'ON_ERROR_STOP=1', '-d', DB], {
  encoding: 'utf8', input: `set client_min_messages = error;${role ? `set role ${role};` : ''}\\o /dev/null\nselect set_config('request.jwt.claim.sub', ${text(user)}, false);\n\\o\n${sql}`,
});
const sql = (query: string, role = '', user = '') => { const r = run(query, role, user); assert.equal(r.status, 0, r.stderr); return r.stdout.trim(); };
const refused = (query: string, user: string, why: RegExp) => { const r = run(query, 'authenticated', user); assert.notEqual(r.status, 0, `was allowed: ${query}`); assert.match(r.stderr, why); };

const mails: { to: string; subject: string; text: string; html: string }[] = [];
let mailWorks = true;
const answer = (body: string, status = 200) => new Response(body || null, { status });
const outside = async (input: string, init: RequestInit): Promise<Response> => {
  const url = new URL(input), h = init.headers as Record<string, string>, body = init.body ? JSON.parse(String(init.body)) as Record<string, unknown> : {};
  if (url.hostname === 'api.agentmail.to') {
    assert.equal(url.pathname, `/v0/inboxes/${encodeURIComponent(INBOX)}/messages/send`);
    assert.equal(h.Authorization, `Bearer ${KEY}`);
    if (!mailWorks) return answer('{"error":"no"}', 500);
    mails.push(body as (typeof mails)[number]);
    return answer('{"message_id":"1"}');
  }
  assert.equal(url.origin, BASE, `nothing else may be asked: ${input}`);
  // A student's token is their id; the server's own key makes it the service role.
  const service = h.apikey === 'sb_secret_test', role = service ? 'service_role' : 'authenticated', user = service ? '' : (h.Authorization ?? '').replace('Bearer ', '');
  const [, rpc] = /^\/rest\/v1\/rpc\/(\w+)$/.exec(url.pathname) ?? [], [, table] = /^\/rest\/v1\/(\w+)$/.exec(url.pathname) ?? [], [, gone] = /^\/auth\/v1\/admin\/users\/(.+)$/.exec(url.pathname) ?? [];
  if (url.pathname === '/auth/v1/user') { const found = sql(`select json_build_object('id', id, 'email', email) from auth.users where id = ${text(user)}`); return found ? answer(found) : answer('{}', 401); }
  if (gone) { assert.ok(service && init.method === 'DELETE'); sql(`delete from auth.users where id = ${text(gone)}`); return answer('{}'); }
  if (url.pathname.startsWith('/storage/v1/object/list/')) return answer('[]');
  if (rpc) {
    const call = `public.${rpc}(${Object.entries(body).map(([k, v]) => `${k} => ${text(v)}`).join(', ')})`;
    const [set, kind] = sql(`select proretset, prorettype::regtype from pg_proc where proname = ${text(rpc)} and pronamespace = 'public'::regnamespace`).split('|');
    return answer(sql(set === 't' ? `select coalesce(json_agg(to_json(r)), '[]') from ${call} r` : kind === 'void' ? `select ${call}` : `select to_json(${call})`, role, user));
  }
  const where = [...url.searchParams].filter(([, v]) => v.startsWith('eq.')).map(([k, v]) => `${k} = ${text(v.slice(3))}`);
  assert.ok(table && (init.method ?? 'GET') === 'GET', `not known here: ${init.method} ${input}`);
  return answer(sql(`select coalesce(json_agg(to_json(r)), '[]') from (select * from public.${table} where ${where.join(' and ') || 'true'} limit ${url.searchParams.get('limit') ?? 100} offset ${url.searchParams.get('offset') ?? 0}) r`, role, user));
};

const realFetch = globalThis.fetch;
globalThis.fetch = ((input: string, init: RequestInit = {}) => outside(String(input), init)) as typeof fetch;
const { app } = await import('../../server/app');
const server = app.listen(0, '127.0.0.1');
await new Promise((done) => server.once('listening', done));
const at = `http://127.0.0.1:${(server.address() as AddressInfo).port}/api/`;
const post = async (path: string, body: unknown, headers: Record<string, string> = {}) => {
  const res = await realFetch(at + path, { method: 'POST', headers: { 'Content-Type': 'application/json', ...headers }, body: JSON.stringify(body) });
  return { status: res.status, body: await res.json() as Record<string, any> };
};
const as = (id: string) => ({ Authorization: `Bearer ${id}` });
/** May this account use the app's server? (A part without AI, behind the same lock.) */
const lock = async (id: string) => { const r = await realFetch(`${at}push/key`, { headers: as(id) }); return { status: r.status, body: await r.json() as { code?: number } }; };
const isLocked = async (id: string) => { assert.deepEqual([(await lock(id)).status, (await lock(id)).body.code], [403, AGE_CODE]); };

const year = new Date().getUTCFullYear();
const signUp = (birth: string, parent = '') => { const id = randomUUID(); sql(`insert into auth.users (id, email, raw_user_meta_data) values (${text(id)}, ${text(`${id}@child.test`)}, ${text(JSON.stringify(ageForSignUp(birth, parent)))}::jsonb)`); return id; };
const field = (id: string, name: string) => sql(`select ${name} from public.account_ages where user_id = ${text(id)}`);
const there = (id: string) => sql(`select count(*) from auth.users where id = ${text(id)}`) === '1';
const later = (id: string, time: string) => sql(`update public.account_ages set mailed_at = mailed_at - ${text(time)}::interval where user_id = ${text(id)}`);
const secretIn = (mail: { text: string } | undefined) => { const s = /https:\/\/site\.test\/parent#([\w-]{43})/.exec(mail?.text ?? '')?.[1]; assert.ok(s, 'the email has a link'); return s; };
/** Sign up a child and take the link out of the email to the parent. */
const child = async () => { const id = signUp(`${year - 9}-02-03`, 'Mum@parent.test'); await post('account/ask-parent', { user: id, locale: 'en' }); return { id, secret: secretIn(mails.at(-1)) }; };
const step = async (what: string, check: () => Promise<void>) => { mails.length = 0; mailWorks = true; await check(); console.log(`  ok: ${what}`); };

sql(`update public.push_config set vapid_public = 'p', vapid_private = 'q'`);
try {
  await step('from 13 on: signing up works at once, no parent, no email, no date kept', async () => {
    const id = signUp('1990-05-05');
    assert.deepEqual([field(id, 'status'), field(id, 'turns_13_on'), field(id, 'parent_email')], ['active', '', '']);
    assert.equal((await post('account/ask-parent', { user: id })).body.mailed, false);
    assert.equal(mails.length, 0);
    assert.equal((await lock(id)).status, 200);
    sql(`insert into public.lectures (title, source, share_token) values ('Shared', 'text', 'Grown_ef-ghijklmnopqrst')`, 'authenticated', id);
  });

  await step('under 13: the account waits, is locked, and the parent gets one email', async () => {
    const id = signUp(`${year - 10}-01-15`, 'Mum@parent.test');
    assert.equal(field(id, 'status'), 'pending_parent_approval');
    const said = await post('account/ask-parent', { user: id, locale: 'he' });
    assert.deepEqual(said, { status: 200, body: { mailed: true } });
    assert.equal((await post('account/ask-parent', { user: id })).body.mailed, false, 'this way only once');
    assert.equal(mails.length, 1);
    assert.equal(mails[0].to, 'mum@parent.test');
    assert.ok(mails[0].html.includes('dir="rtl"') && mails[0].text.includes(INBOX));
    assert.equal(field(id, 'link_hash'), createHash('sha256').update(secretIn(mails[0])).digest('hex'), 'only the hash is kept');
    assert.equal(field(id, "link_until between now() + interval '6 days 23 hours' and now() + interval '7 days'"), 't');
    await isLocked(id);
    assert.equal(sql(`select count(*) from public.lectures`, 'authenticated', id), '0');
    refused(`insert into public.lectures (title, source) values ('x', 'text')`, id, /row-level security/);
  });

  await step('a yes opens the account; the link in the email works once', async () => {
    const { id, secret } = await child();
    assert.equal((await post('parent/look', { token: secret })).body.status, 'waiting');
    await isLocked(id); // looking is not a yes
    const yes = await post('parent/approve', { token: secret, locale: 'en' });
    assert.equal(yes.body.status, 'open');
    assert.equal(field(id, 'status'), 'active');
    assert.equal((await lock(id)).status, 200, 'and the child gets in at once');
    for (const path of ['look', 'approve', 'recordings', 'delete']) assert.equal((await post(`parent/${path}`, { token: secret, confirm: 'DELETE' })).status, 404, `used up: ${path}`);
    assert.ok(there(id));
    const next = yes.body.token as string;
    assert.notEqual(next, secret);
    assert.equal(secretIn(mails.at(-1)), next, 'the email that confirms it has the new link');
    // The child studies; the parent sees it, and nobody else's.
    sql(`insert into public.lectures (title, source) values ('Volcanoes', 'text')`, 'authenticated', id);
    assert.deepEqual((await post('parent/data', { token: next, table: 'lectures', from: 0 })).body.rows.map((r: { title: string }) => r.title), ['Volcanoes']);
    // No sharing, no groups, no other name.
    refused(`update public.lectures set share_token = 'Child_ef-ghijklmnopqrst'`, id, /not for accounts of children/);
    refused(`select public.create_study_group('x', 'Dana')`, id, /not for accounts of children/);
    // This link ends after seven days too, and the parent can ask for another one.
    sql(`update public.account_ages set link_until = now() - interval '1 minute' where user_id = ${text(id)}`);
    assert.equal((await post('parent/look', { token: next })).status, 404);
    later(id, '1 hour'); mails.length = 0;
    assert.deepEqual((await post('parent/link', { email: 'mum@parent.test', locale: 'en' })).body, { ok: true });
    const newest = mails.map(secretIn);
    const seen = await Promise.all(newest.map((token) => post('parent/look', { token })));
    assert.ok(seen.some((s) => s.body.status === 'open'));
    // "Please delete it": gone, with everything in it.
    const mine = newest[(await Promise.all(newest.map(async (token) => (await post('parent/data', { token, table: 'lectures', from: 0 })).body.rows.length))).indexOf(1)];
    assert.equal((await post('parent/delete', { token: mine, confirm: 'DELETE' })).body.ok, true);
    assert.ok(!there(id));
    assert.equal(sql(`select count(*) from public.lectures where title = 'Volcanoes'`), '0');
  });

  await step('a no deletes the account at once', async () => {
    const { id, secret } = await child();
    assert.equal((await post('parent/delete', { token: secret })).status, 400, 'not without the second step');
    assert.ok(there(id));
    assert.equal((await post('parent/delete', { token: secret, confirm: 'DELETE' })).body.ok, true);
    assert.ok(!there(id));
    assert.equal(sql(`select count(*) from public.profiles where id = ${text(id)}`), '0');
  });

  await step('after seven days the link is dead and the account is deleted, and no other', async () => {
    const late = await child(), other = await child();
    sql(`update public.account_ages set waits_until = now() - interval '1 minute', link_until = now() - interval '1 minute' where user_id = ${text(late.id)}`);
    assert.equal((await post('parent/approve', { token: late.secret })).status, 404);
    await isLocked(late.id);
    assert.equal((await post('children/tidy', {}, { 'x-cron-secret': 'guess' })).status, 401);
    assert.ok(there(late.id));
    assert.deepEqual((await post('children/tidy', {}, { 'x-cron-secret': sql('select cron_secret from public.push_config') })).body, { deleted: 1, failed: 0 });
    assert.ok(!there(late.id) && there(other.id));
  });

  await step('sending it again: one a minute, six a day, the old link stops, the seven days don’t start again', async () => {
    const { id, secret } = await child(), until = field(id, 'waits_until');
    const again = (parent = 'mum@parent.test') => post('account/age', { parent, locale: 'en' }, as(id));
    mails.length = 0;
    assert.deepEqual([(await again()).body.slow, mails.length], [true, 0]);
    later(id, '2 minutes');
    assert.deepEqual([(await again()).body.mailed, mails.length], [true, 1]);
    assert.equal((await post('parent/approve', { token: secret })).status, 404, 'only the newest link works');
    assert.equal(field(id, 'waits_until'), until);
    assert.equal((await again(`${id}@child.test`)).body.code, 'own', 'a child can’t ask themselves');
    for (let i = 0; i < 4; i++) { later(id, '2 minutes'); assert.equal((await again('dad@parent.test')).body.mailed, true); }
    assert.equal(mails.at(-1)!.to, 'dad@parent.test');
    later(id, '2 minutes');
    assert.deepEqual([(await again()).body.later, mails.length], [true, 5]);
    later(id, '1 day');
    assert.equal((await again()).body.mailed, true);
    // Saying another age now changes nothing.
    await post('account/age', { birth: '1990-01-01' }, as(id));
    assert.equal(field(id, 'status'), 'pending_parent_approval');
  });

  await step('an email that wasn’t accepted is said, and can be tried again at once', async () => {
    const id = signUp(`${year - 8}-01-15`, 'mum@parent.test');
    mailWorks = false;
    assert.equal((await post('account/ask-parent', { user: id })).body.mailed, false);
    const said = await post('account/age', { parent: 'mum@parent.test' }, as(id));
    assert.deepEqual([said.body.mailed, said.body.age.mailed], [false, false]);
    mailWorks = true;
    assert.equal((await post('account/age', { parent: 'mum@parent.test' }, as(id))).body.mailed, true);
  });
  console.log('A child’s whole way works, from signing up to a yes, a no, or no answer.');
} finally { server.close(); }
process.exit(0);
