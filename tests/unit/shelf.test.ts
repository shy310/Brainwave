import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { FREE_GAMES } from '@/features/auth/visitor';
import { FRONT, played, shelves } from '@/features/game/shelf';
import { GRADES } from '@shared/grades';

const all = [...FREE_GAMES].map((g) => g.replace('/play/', '')).sort();
const games = (s: ReturnType<typeof shelves>) => [...s.front, ...s.rest.flatMap((r) => r.games)];

beforeEach(() => {
  const m = new Map<string, string>();
  vi.stubGlobal('localStorage', { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => m.set(k, v), removeItem: (k: string) => m.delete(k) });
});
afterEach(() => vi.unstubAllGlobals());

it('every game stands there once, for every grade and whatever was played', () => {
  for (const grade of [undefined, ...GRADES]) for (const before of [[], ['sides'], ['ten', 'where'], all] as never[]) {
    const s = shelves(grade, before);
    expect(s.front).toHaveLength(FRONT);
    expect(games(s).sort()).toEqual(all);
    expect(new Set(s.rest.map((r) => r.shelf)).size).toBe(s.rest.length);
    expect(s.rest.every((r) => r.games.length)).toBe(true);
  }
});
it('the last game comes first, then new ones that suit the grade', () => {
  expect(shelves('1', []).front).toEqual(['ten', 'clock', 'coins', 'columns']);
  expect(shelves('1', ['moon', 'ten', 'coins']).front).toEqual(['moon', 'clock', 'columns', 'numbers']);
  expect(shelves('11', []).front[0]).toBe('where');
});
it('remembers what was opened, the last one first, and only games', () => {
  for (const p of ['/play/moon', '/play/ten', '/play/moon', '/play', '/play/glide', '/play/constructor']) played.add(p);
  expect(played.get()).toEqual(['moon', 'ten']);
  localStorage.setItem('bw.played', '["ten",5,"nope","toString","ten"]');
  expect(played.get()).toEqual(['ten']);
  localStorage.setItem('bw.played', '{oops');
  expect(played.get()).toEqual([]);
});
