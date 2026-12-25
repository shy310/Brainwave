import { createServer, type IncomingMessage, type ServerResponse } from 'node:http';
import type { AddressInfo } from 'node:net';
import { gzipSync } from 'node:zlib';
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { isPublicAddress, isPublicEndpoint, net } from '../../server/publicFetch';
import { webpageHandler } from '../../server/webpage';

const ARTICLE = `<html><head><title>Cells</title></head><body><nav>Menu</nav><article><h1>Cells</h1><p>${'Cells are the basic unit of life. '.repeat(20)}</p></article></body></html>`;

// A real little website on this computer, reached through made-up names.
let answer: (req: IncomingMessage, res: ServerResponse) => void = () => {};
const asked: string[] = [];
const site = createServer((req, res) => { asked.push(`${req.headers.host?.split(':')[0]}${req.url}`); answer(req, res); });
const PUBLIC = '93.184.216.34';
let dns: Record<string, string[]> = {};
const real = { ...net };
let port = 0;
beforeAll(async () => {
  await new Promise<void>((done) => { site.listen(0, '127.0.0.1', done); });
  port = (site.address() as AddressInfo).port;
});
afterAll(() => { Object.assign(net, real); site.close(); });
const connectHere = () => {
  dns = { 'example.edu': [PUBLIC], 'evil.test': ['10.0.0.5'], 'both.test': [PUBLIC, '127.0.0.1'] };
  net.ports = ['', String(port)];
  // The address is judged as given, and the connection then goes to the little website.
  net.resolve = (host, done) => done(null, (dns[host] ?? []).map((address) => ({ address, family: 4 })));
  net.isPublic = isPublicAddress;
};
const lookHere = () => {
  const names = net.resolve;
  net.resolve = (host, done) => names(host, (err, all) => done(err, all.map((a) => (isPublicAddress(a.address) ? { address: '127.0.0.1', family: 4 } : a))));
  net.isPublic = (ip) => ip === '127.0.0.1' || isPublicAddress(ip);
};
afterEach(() => { asked.length = 0; vi.restoreAllMocks(); });

const call = async (url: string) => {
  let status = 200;
  let body: Record<string, unknown> = {};
  const res = { status: (s: number) => { status = s; return res; }, json: (b: Record<string, unknown>) => { body = b; return res; } };
  await webpageHandler({ query: { url: url.replace(/^(https?:\/\/[^/]+)/, (o) => (o.includes('@') || /:\d+$/.test(o) ? o : `${o}:${port}`)) } } as never, res as never);
  return { status, body };
};
const page = (html: string | Buffer, headers: Record<string, string> = {}, status = 200) => (_: IncomingMessage, res: ServerResponse) => { res.writeHead(status, { 'content-type': 'text/html; charset=utf-8', ...headers }); res.end(html); };

describe('reading a web page for a lecture', () => {
  it('returns the article text and title, also from a packed page', async () => {
    connectHere(); lookHere();
    answer = page(gzipSync(ARTICLE), { 'content-encoding': 'gzip' });
    const { status, body } = await call('http://example.edu/cells');
    expect(status).toBe(200);
    expect(body).toMatchObject({ url: `http://example.edu:${port}/cells`, title: 'Cells' });
    expect(body.text).toMatch(/^Cells\n\nCells are the basic unit of life\./);
    expect(body.text).not.toContain('Menu');
  });

  it('checks every redirect, and refuses one into a private network', async () => {
    connectHere(); lookHere();
    answer = page('', { location: `http://evil.test:${port}/admin` }, 302);
    expect(await call('http://example.edu/go')).toMatchObject({ status: 400 });
    expect(asked).toEqual(['example.edu/go']);
    // Round and round.
    answer = page('', { location: '/again' }, 302);
    expect(await call('http://example.edu/go')).toMatchObject({ status: 502 });
    expect(asked).toHaveLength(5);
  });

  it('refuses a name that changes its address between two questions', async () => {
    connectHere();
    let times = 0;
    net.resolve = (_host, done) => done(null, [{ address: times++ ? '127.0.0.1' : PUBLIC, family: 4 }]);
    // The connection asks once and goes where that answer says. Asking again finds this computer, and that is refused.
    await new Promise<void>((done) => { net.resolve('rebind.test', () => done()); });
    answer = page(ARTICLE);
    expect(await call('http://rebind.test/')).toMatchObject({ status: 400 });
    expect(await call('http://both.test/')).toMatchObject({ status: 400 });
    expect(asked).toEqual([]);
  });

  it('refuses non-pages, pages without text, unknown hosts and bad links', async () => {
    connectHere(); lookHere();
    answer = page('%PDF', { 'content-type': 'application/pdf' });
    expect((await call('http://example.edu/a.pdf')).status).toBe(415);
    answer = page('<body><p>Too short</p></body>');
    expect((await call('http://example.edu/empty')).status).toBe(422);
    answer = page('no', {}, 403);
    expect((await call('http://example.edu/members')).status).toBe(502);
    answer = (_, res) => { res.socket?.destroy(); };
    expect((await call('http://example.edu/broken')).status).toBe(502);
    answer = page('not packed at all', { 'content-encoding': 'gzip' });
    expect((await call('http://example.edu/odd')).status).toBe(502);
    expect((await call('http://nowhere.example/')).status).toBe(502);
    asked.length = 0;
    for (const link of ['javascript:alert(1)', 'http://user:pw@example.edu/', 'http://10.0.0.1/', 'http://127.0.0.2/', 'http://[::ffff:127.0.0.1]/', 'http://[::1]/', 'http://2130706433/', 'http://example.edu:6379/', 'file:///etc/passwd']) {
      net.isPublic = isPublicAddress;
      expect((await call(link)).status, link).toBe(400);
    }
    expect(asked).toEqual([]);
  });

  it('stops reading a page that never ends', async () => {
    connectHere(); lookHere();
    let sent = 0;
    answer = (_, res) => {
      res.writeHead(200, { 'content-type': 'text/html' });
      res.write('<body><p>');
      const more = () => { while (!res.destroyed && res.write('Cells are small. '.repeat(4000))) sent++; };
      res.on('drain', more);
      more();
    };
    const { status, body } = await call('http://example.edu/endless');
    expect(status).toBe(200);
    expect(body.cut).toBe(true);
    expect(sent * 68_000).toBeLessThan(12 * 1024 * 1024);
  });

  it('decodes pages in other character sets (old Hebrew sites)', async () => {
    connectHere(); lookHere();
    answer = page(Buffer.from([...new TextEncoder().encode('<body><p>'), ...Array<number>(300).fill(0xf9), ...new TextEncoder().encode('</p></body>')]), { 'content-type': 'text/html; charset=windows-1255' });
    const { body } = await call('http://example.edu/he');
    expect(String(body.text).slice(0, 3)).toBe('ששש');
  });
});

describe('the open internet', () => {
  it('leaves out this computer, private networks, cloud metadata, and IPv6 addresses that hide them', () => {
    for (const ip of ['127.0.0.1', '10.1.2.3', '192.168.0.10', '172.20.1.1', '169.254.169.254', '0.0.0.0', '100.64.0.1', '224.0.0.1', '255.255.255.255', '198.18.0.1', '::', '::1', 'fd00::1', 'fe80::1', 'fec0::1',
      '::ffff:127.0.0.1', '::ffff:7f00:1', '::ffff:a9fe:a9fe', '::7f00:1', '64:ff9b::7f00:1', '2002:7f00:1::', '2001:0:7f00:1::', '2001:db8::1', 'example.edu', '']) expect(isPublicAddress(ip), ip).toBe(false);
    for (const ip of ['8.8.8.8', '151.101.1.69', '172.32.0.1', '2606:4700::1111', '2001:4860:4860::8888', '2a00:1450::1']) expect(isPublicAddress(ip), ip).toBe(true);
  });

  it('reminders go only to names on the ordinary secure port', () => {
    for (const ok of ['https://fcm.googleapis.com/fcm/send/abc', 'https://web.push.apple.com/x', 'https://updates.push.services.mozilla.com/wpush/v2/x', 'https://wns2-by3p.notify.windows.com/w/?token=x']) expect(isPublicEndpoint(ok)).toBe(true);
    for (const no of ['http://push.example/1', 'https://127.0.0.1/', 'https://[::1]/', 'https://push.example:8443/', 'nonsense']) expect(isPublicEndpoint(no)).toBe(false);
  });
});
