import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';

/** The app speaks to Russian students with "вы". Only Wave, who is a friend, says "ты", and so do students to the AI. */
it('Russian texts don’t switch between the two ways to say you', () => {
  const lines = readFileSync('src/i18n/ru.ts', 'utf8').split('\n');
  const slips = lines.map((l, i) => [i + 1, l] as const).filter(([, l]) => /(?<!\p{L})(нажми|проверь соединение|проверь интернет|твоя|теперь знаешь|ответь|вспомнишь)(?!\p{L})/iu.test(l));
  expect(slips.map(([i, l]) => `${i}: ${l.trim().slice(0, 120)}`)).toEqual([]);
});
