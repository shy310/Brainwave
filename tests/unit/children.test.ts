import { createHash } from 'node:crypto';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AGE_CODE, ageForSignUp, birthDay, hideEmail, isUnder13, readAge, turns13 } from '../../shared/age';
import { AgeSchema } from '../../shared/ageSchema';
import { LOCALES } from '../../shared/locales';
import { PARENTS, PRIVACY } from '../../src/features/settings/privacyText';
import { requireSignedIn, requireUser } from '../../server/auth';
import { ageHandler, askParentHandler, parentApproveHandler, parentDataHandler, parentDeleteHandler, parentLinkHandler, parentLookHandler, recordingsHandler, tidyHandler } from '../../server/children';
import { env } from '../../server/env';
import { parentMail } from '../../server/parentMail';

const TODAY = new Date('2026-12-25T10:00:00Z');

describe('how old somebody is', () => {
  it('only takes days that exist', () => {
    expect(birthDay(2016, 2, 29)).toBe('2016-02-29');
    expect(birthDay(2015, 2, 29)).toBeNull();
    expect(birthDay(1850, 1, 1)).toBeNull();
    expect(birthDay(2016, 13, 1)).toBeNull();
    expect(birthDay(NaN, 1, 1)).toBeNull();
  });
  it('is 13 on the birthday, not a day before', () => {
    expect(isUnder13('2013-12-26', TODAY)).toBe(true);
    expect(isUnder13('2013-12-25', TODAY)).toBe(false);
    expect(turns13('2016-02-29')).toBe('2029-03-01');
  });
  it('refuses a day in the future and a parent without an address', () => {
    expect(AgeSchema.safeParse({ birth: '2999-01-01' }).success).toBe(false);
    expect(AgeSchema.safeParse({ birth: '2016-01-01', parent: 'mum' }).success).toBe(false);
    expect(AgeSchema.parse({ birth: '2016-01-01', parent: ' Mum@Test.com ' }).parent).toBe('mum@test.com');
  });
  it('doesn’t send the date of somebody of 13 or older along with a new account', () => {
    expect(ageForSignUp('1990-05-05', '')).toEqual({ grown: true });
    const day = new Date(); day.setUTCFullYear(day.getUTCFullYear() - 10);
    const child = ageForSignUp(day.toISOString().slice(0, 10), 'Mum@Test.com');
    expect(child).toMatchObject({ parent_email: 'mum@test.com' });
    expect(JSON.stringify(child)).not.toContain(day.toISOString().slice(0, 10));
  });
  it('an answer it doesn’t know is no answer', () => {
    expect(readAge(null)).toBeNull();
    expect(readAge({ asked: true })).toBeNull();
    expect(hideEmail('maya@gmail.com')).toBe('m•••@gmail.com');
  });
});

describe('the emails to a parent', () => {
  it('say what the parent needs, in every language', () => {
    for (const locale of LOCALES) for (const kind of ['ask', 'approved', 'link'] as const) {
      const m = parentMail(kind, locale, { account: 'm•••@x.com', link: 'https://site/parent#abc', inbox: 'team@inbox.test', privacy: 'https://site/privacy', until: '2027-01-01T00:00:00Z' });
      for (const body of [m.text, m.html]) {
        expect(body).toContain('https://site/parent#abc');
        expect(body).toContain('https://site/privacy');
        expect(body).toContain('m•••@x.com');
        expect(body).toContain('team@inbox.test'); // replying there is enough to see or delete the data
        expect(body).not.toContain('undefined');
      }
      expect(m.html).toContain(`dir="${locale === 'he' || locale === 'ar' ? 'rtl' : 'ltr'}"`);
      if (kind === 'ask') expect(m.text).toMatch(/7.*|2027/);
    }
  });
  it('can’t be used to slip in code', () => {
    expect(parentMail('link', 'en', { account: '<b>@x', link: 'https://s', inbox: 'i@x', privacy: 'https://p', until: null }).html).not.toContain('<b>@x');
  });
});

/** What the fake database and mail service answer; everything they were asked. */
type Call = { url: string; method: string; body: Record<string, unknown>; headers: Record<string, string> };
let calls: Call[], answers: Record<string, unknown>, mailStatus: number;
const realFetch = globalThis.fetch, saved = { ...env };
const SECRET = 'a'.repeat(43), hash = createHash('sha256').update(SECRET).digest('hex');
const LINK = { user_id: 'u1', parent: 'mum@test.com', until: '2027-01-01T00:00:00Z', approved_at: null, new: false, account: 'maya@test.com', name: 'Maya', locale: 'he' };
const to = (part: string) => calls.filter((c) => c.url.includes(part));
const mails = () => to('api.agentmail.to').map((c) => c.body as unknown as { to: string; subject: string; text: string });

beforeEach(() => {
  Object.assign(env, { supabaseUrl: 'https://proj.supabase.co', supabaseAnonKey: 'anon', supabaseServiceKey: 'sb_secret_x', agentmailKey: 'am_test', mailInbox: 'team@inbox.test', siteUrl: 'https://site.test' });
  calls = []; mailStatus = 200;
  answers = { tell_age: 'mail', my_age: { asked: true, child: true, open: false, parent: 'mum@test.com', until: '2027-01-01T00:00:00Z', mailed: true }, parent_link: LINK, parents_children: [], children_to_delete: [], parent_mail_failed: '', renew_parent_link: '', first_parent_mail: { parent: 'mum@test.com', until: '2027-01-01T00:00:00Z', account: 'maya@test.com' } };
  globalThis.fetch = vi.fn(async (u: string, init: RequestInit = {}) => {
    const url = String(u);
    calls.push({ url, method: init.method ?? 'GET', body: init.body ? JSON.parse(String(init.body)) as Record<string, unknown> : {}, headers: init.headers as Record<string, string> });
    if (url.includes('agentmail')) return new Response('{"message_id":"1","thread_id":"1"}', { status: mailStatus });
    if (url.endsWith('/auth/v1/user')) return new Response(JSON.stringify({ id: 'u1', email: 'maya@test.com' }));
    if (url.includes('/rest/v1/push_config')) return new Response(JSON.stringify([{ cron_secret: 'tick', vapid_public: 'p', vapid_private: 'q' }]));
    const fn = /\/rpc\/(\w+)/.exec(url)?.[1];
    if (fn) return answers[fn] === undefined ? new Response('{}', { status: 404 }) : new Response(answers[fn] === '' ? '' : JSON.stringify(answers[fn]));
    if (url.includes('/object/list/')) return new Response('[]');
    return new Response('[{"id":"l1"}]');
  }) as unknown as typeof fetch;
});
afterEach(() => { globalThis.fetch = realFetch; Object.assign(env, saved); });

const call = async (handler: (q: never, s: never) => unknown, body: unknown, more: Record<string, unknown> = {}) => {
  const r = { code: 200, body: undefined as unknown, status(c: number) { r.code = c; return r; }, json(b: unknown) { r.body = b; return r; } };
  await handler({ body, headers: { authorization: 'Bearer t1' }, userId: 'u1', email: 'maya@test.com', ...more } as never, r as never);
  return r as { code: number; body: Record<string, unknown> };
};
const TEN = `${new Date().getUTCFullYear() - 10}-01-15`;

describe('telling one’s age', () => {
  it('keeps no date and writes no mail for somebody of 13 or older', async () => {
    answers.tell_age = 'grown'; answers.my_age = { asked: true, child: false, open: true };
    expect((await call(ageHandler, { birth: '1990-05-05', parent: 'x@test.com' })).body).toMatchObject({ mailed: false, age: { open: true } });
    expect(to('tell_age')[0].body).toEqual({ p_user: 'u1', p_turns_13: null, p_parent: null, p_link_hash: null });
    expect(mails()).toEqual([]);
  });
  it('writes to the parent of a child, and the database never sees the secret of the link', async () => {
    const r = await call(ageHandler, { birth: TEN, parent: 'Mum@test.com', locale: 'he' });
    expect(r.body).toMatchObject({ mailed: true, age: { open: false } });
    expect(mails()).toHaveLength(1);
    expect(mails()[0].to).toBe('mum@test.com');
    const secret = /https:\/\/site\.test\/parent#([\w-]{43})/.exec(mails()[0].text)![1];
    expect(to('tell_age')[0].body.p_link_hash).toBe(createHash('sha256').update(secret).digest('hex'));
    expect(JSON.stringify(to('supabase.co'))).not.toContain(secret);
    expect(JSON.stringify(r.body)).not.toContain(secret);
    expect(to('agentmail')[0]).toMatchObject({ url: 'https://api.agentmail.to/v0/inboxes/team%40inbox.test/messages/send', method: 'POST', headers: { Authorization: 'Bearer am_test' } });
  });
  it('a child needs a parent, and not themselves', async () => {
    expect(await call(ageHandler, { birth: TEN })).toMatchObject({ code: 400, body: { code: 'parent' } });
    expect(await call(ageHandler, { birth: TEN, parent: 'MAYA@test.com' })).toMatchObject({ code: 400, body: { code: 'own' } });
    expect(to('tell_age')).toEqual([]);
  });
  it('leaving the date out doesn’t make anybody older', async () => {
    answers.my_age = { asked: false, child: false, open: true };
    expect((await call(ageHandler, {})).code).toBe(400);
    expect((await call(ageHandler, { parent: 'mum@test.com' })).code).toBe(400);
    expect(to('tell_age')).toEqual([]);
  });
  it('a waiting child can ask for another mail without the date', async () => {
    expect((await call(ageHandler, { parent: 'dad@test.com' })).body.mailed).toBe(true);
    expect(to('tell_age')[0].body).toMatchObject({ p_turns_13: null, p_parent: 'dad@test.com' });
    answers.tell_age = 'slow'; calls = [];
    expect((await call(ageHandler, { parent: 'dad@test.com' })).body).toMatchObject({ mailed: false, slow: true });
    expect(mails()).toEqual([]);
  });
  it('says so when the mail can’t go out, and doesn’t count it', async () => {
    mailStatus = 500;
    expect(await call(ageHandler, { birth: TEN, parent: 'mum@test.com' })).toMatchObject({ code: 200, body: { mailed: false, slow: false } });
    expect(to('parent_mail_failed')).toHaveLength(1);
    env.agentmailKey = '';
    expect((await call(ageHandler, { birth: TEN, parent: 'mum@test.com' })).body.mailed).toBe(false);
  });
});

describe('right after signing up', () => {
  const NEW = 'aaaaaaaa-0000-4000-8000-000000000001';
  it('writes to the address the database knows, and gives nothing away', async () => {
    const r = await call(askParentHandler, { user: NEW, parent: 'stranger@test.com', locale: 'ru' });
    expect(r.body).toEqual({ mailed: true });
    expect(mails().map((m) => m.to)).toEqual(['mum@test.com']);
    expect(to('first_parent_mail')[0].body.p_link_hash).toBe(createHash('sha256').update(/parent#([\w-]{43})/.exec(mails()[0].text)![1]).digest('hex'));
  });
  it('writes nothing for anybody else, and counts no mail that failed', async () => {
    answers.first_parent_mail = null;
    expect((await call(askParentHandler, { user: NEW })).body).toEqual({ mailed: false });
    expect((await call(askParentHandler, { user: 'x' })).code).toBe(400);
    expect((await call(askParentHandler, undefined)).code).toBe(400);
    expect(mails()).toEqual([]);
    answers.first_parent_mail = { parent: 'mum@test.com', until: null, account: 'maya@test.com' }; mailStatus = 500;
    expect((await call(askParentHandler, { user: NEW })).body).toEqual({ mailed: false });
    expect(to('parent_mail_failed')).toHaveLength(1);
  });
});

describe('the parent’s page', () => {
  it('looking doesn’t approve, and tells only what a parent needs', async () => {
    const r = await call(parentLookHandler, { token: SECRET });
    expect(to('parent_link')[0].body).toEqual({ p_link_hash: hash, p_approve: false, p_next_hash: null });
    expect(r.body).toEqual({ status: 'waiting', account: 'm•••@test.com', name: 'Maya', until: LINK.until, approvedAt: null });
  });
  it('a wrong link opens nothing, and a broken one doesn’t even ask', async () => {
    answers.parent_link = null;
    for (const h of [parentLookHandler, parentApproveHandler, recordingsHandler]) expect((await call(h, { token: SECRET })).code).toBe(404);
    expect((await call(parentDataHandler, { token: SECRET, table: 'lectures', from: 0 })).code).toBe(404);
    expect((await call(parentDeleteHandler, { token: SECRET, confirm: 'DELETE' })).code).toBe(404);
    expect(to('/auth/v1/admin')).toEqual([]);
    calls = [];
    expect((await call(parentLookHandler, { token: 'x' })).code).toBe(404);
    expect((await call(parentLookHandler, undefined)).code).toBe(404);
    expect(calls).toEqual([]);
  });
  it('the yes is confirmed by one mail, also when the button is pressed twice', async () => {
    answers.parent_link = { ...LINK, new: true, approved_at: '2026-12-25T10:00:00Z', until: null };
    const first = (await call(parentApproveHandler, { token: SECRET, locale: 'en' })).body;
    expect(first.status).toBe('open');
    answers.parent_link = { ...LINK, new: false, approved_at: '2026-12-25T10:00:00Z', until: null };
    expect((await call(parentApproveHandler, { token: SECRET, locale: 'en' })).body.token).toBeUndefined();
    expect(mails()).toHaveLength(1);
    // The link in the first email is used up: the database gets the hash of another one, which this email has.
    const next = /parent#([\w-]{43})/.exec(mails()[0].text)![1];
    expect(next).not.toBe(SECRET);
    expect(to('parent_link')[0].body).toEqual({ p_link_hash: hash, p_approve: true, p_next_hash: createHash('sha256').update(next).digest('hex') });
    expect(first).toMatchObject({ token: next, mailed: true });
  });
  it('shows rows of that child only, from known tables only', async () => {
    expect((await call(parentDataHandler, { token: SECRET, table: 'lectures', from: 4 })).body).toEqual({ rows: [{ id: 'l1' }], more: false });
    expect(to('/rest/v1/lectures')[0].url).toContain('user_id=eq.u1&order=id&limit=4&offset=4');
    for (const table of ['account_ages', 'push_config', 'constructor', 'lectures?x', 7]) expect((await call(parentDataHandler, { token: SECRET, table, from: 0 })).code).toBe(400);
    expect((await call(parentDataHandler, { token: SECRET, table: 'lectures', from: -1 })).code).toBe(400);
  });
  it('deletes the account only when it was confirmed', async () => {
    expect((await call(parentDeleteHandler, { token: SECRET })).code).toBe(400);
    expect(to('/auth/v1/admin')).toEqual([]);
    expect((await call(parentDeleteHandler, { token: SECRET, confirm: 'DELETE' })).body).toEqual({ ok: true });
    expect(to('/auth/v1/admin')[0]).toMatchObject({ method: 'DELETE', url: 'https://proj.supabase.co/auth/v1/admin/users/u1' });
  });
  it('a lost link: a new one for each child, and the same answer for an unknown address', async () => {
    expect((await call(parentLinkHandler, { email: 'stranger@test.com', locale: 'en' })).body).toEqual({ ok: true });
    expect(mails()).toEqual([]);
    answers.parents_children = [{ user_id: 'u1', account: 'maya@test.com', locale: 'en', waiting: false }];
    expect((await call(parentLinkHandler, { email: 'Mum@test.com', locale: 'en' })).body).toEqual({ ok: true });
    expect(mails()[0].to).toBe('mum@test.com');
    expect(to('renew_parent_link')[0].body.p_user).toBe('u1');
    expect((await call(parentLinkHandler, { email: 'nonsense' })).code).toBe(400);
  });
});

describe('after seven days', () => {
  it('only the timer may delete, and one failure doesn’t stop the rest', async () => {
    answers.children_to_delete = ['u1', 'u2'];
    expect((await call(tidyHandler, {}, { headers: { 'x-cron-secret': 'wrong' } })).code).toBe(401);
    expect(to('children_to_delete')).toEqual([]);
    const inner = globalThis.fetch;
    globalThis.fetch = (async (u: string, i: RequestInit) => (u.includes('/users/u1') ? new Response('x', { status: 500 }) : inner(u, i))) as typeof fetch;
    expect((await call(tidyHandler, {}, { headers: { 'x-cron-secret': 'tick' } })).body).toEqual({ deleted: 1, failed: 1 });
  });
});

describe('the lock on the server', () => {
  const pass = async (guard: typeof requireUser, token: string) => {
    const out = { code: 0, body: undefined as unknown, went: false };
    await new Promise<void>((done) => {
      const r = { status(c: number) { out.code = c; return r; }, json(b: unknown) { out.body = b; done(); return r; } };
      void guard({ headers: { authorization: `Bearer ${token}` } } as never, r as never, () => { out.went = true; done(); });
    });
    return out;
  };
  it('no AI for a waiting child or an unknown age, and at once after the yes', async () => {
    expect(await pass(requireUser, 'w1')).toMatchObject({ went: false, code: 403, body: { code: AGE_CODE } });
    expect((await pass(requireSignedIn, 'w1')).went).toBe(true); // telling the age and deleting stay possible
    answers.my_age = { asked: false, child: false, open: true };
    expect(await pass(requireUser, 'w1')).toMatchObject({ went: false, code: 403 });
    answers.my_age = { asked: true, child: true, open: true };
    expect((await pass(requireUser, 'w1')).went).toBe(true);
    calls = [];
    expect((await pass(requireUser, 'w1')).went).toBe(true);
    expect(calls).toEqual([]); // a yes is remembered for a minute
  });
  it('without the migration nobody is asked, and a broken database lets nobody through', async () => {
    answers.my_age = undefined;
    expect((await pass(requireUser, 'w2')).went).toBe(true);
    answers.my_age = { nonsense: true };
    expect(await pass(requireUser, 'w3')).toMatchObject({ went: false, code: 503 });
  });
});

describe('the privacy page about children', () => {
  it.each(LOCALES)('says how parents see and delete the data, with the address to write to (%s)', (locale) => {
    const children = PRIVACY[locale].sections.filter((s) => s.child);
    expect(children).toHaveLength(1);
    expect(children[0].a).toHaveLength(6);
    expect(children[0].a).toContain(PARENTS);
    expect(PRIVACY[locale].parents('brainwave-team@agentmail.to')).toContain('brainwave-team@agentmail.to');
  });
});
