import { beforeEach, describe, expect, it, vi } from 'vitest';
import { LOCALES } from '@shared/locales';
import { FEELINGS } from '@/wave/shape';
import { listenForWave, setWaveMode, tellWave, waveMode } from '@/wave/bus';
import { nextParty } from '@/wave/director';
import { LINES } from '@/wave/lines';
import { REST, body, eye, hollow, lit, type Pose } from '@/wave/shape';

const store = new Map<string, string>();
beforeEach(() => { store.clear(); vi.stubGlobal('localStorage', { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => void store.set(k, v) }); });
const paths = (q: Pose) => [body(q), lit(q), hollow(q), eye(q, 0, 0), eye(q, 1, 0.5)];

describe('Wave', () => {
  it('can be drawn in every feeling, however flat or long he is', () => {
    for (const feeling of [{}, ...Object.values(FEELINGS)]) for (const sq of [0.24, 0.7, 1, 1.6]) for (const d of paths({ ...REST, ...feeling, sq } as Pose)) expect(d).toMatch(/^M[^a-zN]*[\d.CLZz\s,-]+$/);
  });
  it('looks different in every feeling', () => {
    const looks = Object.values(FEELINGS).map((f) => { const q = { ...REST, ...f } as Pose; return body(q) + eye(q, 0, 0) + eye(q, 1, 0); });
    expect(new Set(looks).size).toBe(8);
  });
  it('has nothing but a body, a curl, eyes and a spark', () => { expect(Object.keys(REST).filter((k) => /mouth|arm|hand|leg|limb|pencil/.test(k))).toEqual([]); });
  it('has at least two short lines for everything he says, in all four languages', () => {
    for (const l of LOCALES) for (const [what, all] of Object.entries(LINES[l])) { expect(all.length, `${l} ${what}`).toBeGreaterThan(1); expect(new Set(all).size).toBe(all.length); all.forEach((line) => expect(line.length, line).toBeLessThan(48)); }
    for (const l of LOCALES) expect(Object.keys(LINES[l])).toEqual(Object.keys(LINES.en));
  });
  it('has all four parties before one comes back', () => { for (let i = 0; i < 3; i++) expect([nextParty(), nextParty(), nextParty(), nextParty()].sort()).toEqual([0, 1, 2, 3]); });
  it('lets a page go on by itself when he is not there', () => {
    expect(tellWave({ is: 'question' })).toBe(false); const quit = listenForWave((n) => n.is === 'right'); expect(tellWave({ is: 'right', inARow: 1 })).toBe(true); quit(); expect(tellWave({ is: 'right', inARow: 1 })).toBe(false);
  });
  it('hears what brought him in when he loads late, but not when something else happened since', () => {
    const heard: string[] = [], hear = () => listenForWave((n) => { heard.push(n.is); return true; })();
    tellWave({ is: 'hello' }); hear(); hear(); expect(heard).toEqual(['hello']);
    tellWave({ is: 'question' }); tellWave({ is: 'right', inARow: 1 }); hear(); expect(heard).toEqual(['hello']);
  });
  it('remembers how lively he may be', () => { expect(waveMode()).toBe('lively'); setWaveMode('calm'); expect(waveMode()).toBe('calm'); store.set('bw.wave', 'nonsense'); expect(waveMode()).toBe('lively'); });
});
