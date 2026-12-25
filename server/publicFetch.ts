// Opening a link for a student. Whoever writes the link chooses the address, so it must lead to the open
// internet and never to the server's own network. The address is checked when the connection is made, not
// before: a name can give a harmless address the first time it's asked, and another one a moment later.
import { lookup as dnsLookup, type LookupAddress } from 'node:dns';
import http, { type IncomingMessage } from 'node:http';
import https from 'node:https';
import { BlockList, isIP, type LookupFunction } from 'node:net';
import { createBrotliDecompress, createGunzip, createInflate } from 'node:zlib';

const v4 = new BlockList(), v6 = new BlockList(), open6 = new BlockList();
for (const [net, bits] of [['0.0.0.0', 8], ['10.0.0.0', 8], ['100.64.0.0', 10], ['127.0.0.0', 8], ['169.254.0.0', 16], ['172.16.0.0', 12], ['192.0.0.0', 24], ['192.0.2.0', 24], ['192.88.99.0', 24],
  ['192.168.0.0', 16], ['198.18.0.0', 15], ['198.51.100.0', 24], ['203.0.113.0', 24], ['224.0.0.0', 3]] as const) v4.addSubnet(net, bits, 'ipv4');
// Of IPv6 only 2000::/3 is the open internet. Inside it, these are for tests, tunnels and addresses that hide an IPv4 one.
open6.addSubnet('2000::', 3, 'ipv6');
for (const [net, bits] of [['2001::', 23], ['2001:db8::', 32], ['2002::', 16], ['3fff::', 20]] as const) v6.addSubnet(net, bits, 'ipv6');

/** Is this an address on the open internet? */
export const isPublicAddress = (ip: string): boolean => {
  const kind = isIP(ip);
  if (kind === 4) return !v4.check(ip, 'ipv4');
  return kind === 6 && open6.check(ip, 'ipv6') && !v6.check(ip, 'ipv6');
};

export class NotPublicError extends Error { code = 'ENOTPUBLIC'; }

type Resolve = (host: string, done: (err: Error | null, all: LookupAddress[]) => void) => void;
/** How names become addresses, and where a page may be. Tests put their own in its place. */
export const net: { resolve: Resolve; isPublic: (ip: string) => boolean; ports: string[] } = {
  resolve: (host, done) => dnsLookup(host, { all: true }, done),
  isPublic: isPublicAddress,
  ports: [''],
};

/** The address lookup of a connection: refuses a name that leads anywhere but the open internet. */
export const publicLookup: LookupFunction = (host, options, done) => {
  net.resolve(host, (err, all) => {
    if (!err && !all.length) err = new Error(`No address for ${host}`);
    if (!err && !all.every((a) => net.isPublic(a.address))) err = new NotPublicError(`${host} is not on the open internet`);
    if (err) { done(err, '', 4); return; }
    if (options.all) done(null, all); else done(null, all[0].address, all[0].family);
  });
};

/** GET without following redirects. The answer's body is unpacked. */
export const publicGet = (url: URL, headers: Record<string, string>, signal: AbortSignal) =>
  new Promise<{ status: number; headers: IncomingMessage['headers']; body: AsyncIterable<Buffer> & { destroy: () => void } }>((resolve, reject) => {
    // An address written as a number is never looked up, so it's checked here.
    const host = url.hostname.replace(/^\[|\]$/g, '');
    if (isIP(host) && !net.isPublic(host)) { reject(new NotPublicError(`${host} is not on the open internet`)); return; }
    const req = (url.protocol === 'https:' ? https : http).get(url, { headers: { ...headers, 'Accept-Encoding': 'gzip, deflate, br' }, lookup: publicLookup, signal, agent: false }, (res) => {
      const packed = String(res.headers['content-encoding'] ?? '').trim().toLowerCase();
      const unpack = packed === 'gzip' || packed === 'x-gzip' ? createGunzip() : packed === 'br' ? createBrotliDecompress() : packed === 'deflate' ? createInflate() : null;
      if (unpack) { res.on('error', (err) => unpack.destroy(err)); unpack.on('close', () => res.destroy()); res.pipe(unpack); }
      resolve({ status: res.statusCode ?? 0, headers: res.headers, body: unpack ?? res });
    });
    req.on('error', reject);
  });

/** For reminders: the browser gives the address they are sent to, so it's no more trusted than a link. */
export const publicAgent = new https.Agent({ lookup: publicLookup });
export const isPublicEndpoint = (endpoint: string): boolean => {
  try { const url = new URL(endpoint); return url.protocol === 'https:' && !url.port && !isIP(url.hostname.replace(/^\[|\]$/g, '')); } catch { return false; }
};
