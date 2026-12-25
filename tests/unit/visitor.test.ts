import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { FREE_GAMES, openToVisitors } from '@/features/auth/visitor';
import { TRY_TEXTS } from '@/features/auth/tryTexts';
import { EXAMPLE_IDS } from '@/features/videos/examples';
import { LOCALES } from '@shared/locales';
import { PILL_LESSON } from '@shared/examples/pill';
import { NIGHT_LESSON } from '@shared/examples/night';
import { PUMP_EPISODE } from '@shared/examples/pump';

describe('what somebody without an account can open', () => {
  it('is what comes with the app, and nothing that belongs to a student', () => {
    for (const p of ['/play', '/play/clock', '/play/fingers', '/videos/example', '/videos/example-pill', '/podcasts/example-pump', '/play/moths/']) expect(openToVisitors(p), p).toBe(true);
    for (const p of ['/', '/videos', '/podcasts', '/lectures', '/videos/3f2a', '/podcasts/guest', '/play/dive', '/play/glide', '/play/rush', '/tutor/math', '/settings', '/groups/g1']) expect(openToVisitors(p), p).toBe(false);
    expect(openToVisitors('/play/clock', '?part=half')).toBe(true);
    expect(openToVisitors('/play/fingers', '?lecture=1')).toBe(false);
    expect(openToVisitors('/play/fingers', '?group=1&share=2')).toBe(false);
  });

  it('holds every game that the games page offers without lectures', () => {
    const page = readFileSync('src/features/game/GamesPage.tsx', 'utf8');
    for (const list of ['young', 'elementary', 'older']) {
      const ids = [...page.match(new RegExp(`${list}: \\[([^\\]]+)\\]`))![1].matchAll(/'(\w+)'/g)].map((m) => m[1]);
      expect(ids.sort(), list).toEqual([...FREE_GAMES].sort());
    }
    expect(EXAMPLE_IDS).toContain('example-night');
  });

  it('calls the lessons and the episode by their own titles', () => {
    for (const l of LOCALES) expect([TRY_TEXTS[l].pill, TRY_TEXTS[l].night, TRY_TEXTS[l].pump]).toEqual([PILL_LESSON[l].title, NIGHT_LESSON[l].title, PUMP_EPISODE[l].title]);
  });
});
