// @vitest-environment node
import { afterEach, describe, expect, it, vi } from 'vitest';

const visit = async (path: string, stored: Record<string, string> = {}) => {
  vi.resetModules();
  const url = new URL(path, 'http://x.test');
  const box = (all: Record<string, string>) => Object.assign(Object.create({ getItem: (k: string) => all[k] ?? null, setItem: (k: string, v: string) => { all[k] = v; }, removeItem: (k: string) => { delete all[k]; } }), all) as Storage;
  const kept: Record<string, string> = {};
  const replaceState = vi.fn();
  vi.stubGlobal('localStorage', box(stored));
  vi.stubGlobal('sessionStorage', box(kept));
  vi.stubGlobal('window', { location: url, history: { replaceState }, localStorage: globalThis.localStorage });
  vi.doMock('@/lib/supabase', () => ({ supabase: {}, isDemo: false }));
  const { startAtSignIn } = await import('../../src/features/auth/returnTo');
  startAtSignIn();
  return { moved: replaceState.mock.calls.length > 0, kept: kept['bw.returnTo'] };
};
afterEach(() => { vi.unstubAllGlobals(); vi.doUnmock('@/lib/supabase'); });

describe('where a visit starts', () => {
  it('a new visitor starts at sign-in, and the page they wanted is kept', async () => {
    expect(await visit('/')).toEqual({ moved: true, kept: undefined });
    expect(await visit('/join/abc?x=1')).toEqual({ moved: true, kept: '/join/abc?x=1' });
  });
  it('a device with a session goes straight to the page', async () => {
    expect((await visit('/', { 'sb-abc-auth-token': '{}' })).moved).toBe(false);
    expect((await visit('/', { 'sb-abc-auth-token.0': 'x' })).moved).toBe(false);
  });
  it.each(['/?code=abc', '/#access_token=abc&type=recovery', '/?error=access_denied', '/#error_code=otp_expired'])('a link that carries a session is left alone: %s', async (path) => {
    expect((await visit(path)).moved).toBe(false);
  });
  it.each(['/signin', '/privacy', '/parent', '/delete-account', '/s/token'])('%s is open to everyone', async (path) => {
    expect((await visit(path)).moved).toBe(false);
  });
});
