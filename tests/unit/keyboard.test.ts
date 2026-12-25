import { describe, expect, it } from 'vitest';
import { otherKeyboards } from '../../shared/keyboard';

describe('typed with the wrong keyboard on', () => {
  it.each([
    ['akuo', 'he', 'שלום'], ['nafu', 'he', 'משכו'], ['ajnjcbyntp', 'ru', 'фотосинтез'], ['Fkut,hf', 'ru', 'алгебра'], ['hgvdhqdhj', 'ar', 'الرياضيات'], ['sghl', 'ar', 'سلام'], ['bhg', 'ar', 'لاال'],
    ['фдпуикф', 'ru', 'algebra'], ['שךעקנרש', 'he', 'algebra'], ['شمةلاقش', 'ar', 'almbra'],
  ] as const)('%s (%s) is %s', (typed, locale, meant) => { expect(otherKeyboards(typed, locale)[0]).toBe(meant); });
  it('works in an app in another language too', () => {
    expect(otherKeyboards('akuo', 'en')).toContain('שלום');
    expect(otherKeyboards('ghbdtn', 'he')).toContain('привет');
  });
  it('knows that one Arabic key writes two letters', () => {
    expect(otherKeyboards('شملثلاقش', 'ar')).toContain('algebra');
    expect(otherKeyboards('مهلاف', 'ar')).toContain('light');
  });
  it('has nothing to say about numbers and very short words', () => {
    for (const x of ['', '12', 'ab', '3+4']) expect(otherKeyboards(x, 'he')).toEqual([]);
  });
});

it('the search in Lectures forgives it too, and never changes a word that is found', async () => {
  const { arrangeLectures } = await import('../../src/features/lectures/folders');
  const items = ['פוטוסינתזה', 'jank', 'חשמל'].map((title) => ({ title, created_at: '2026-01-01' }));
  const names = (query: string) => arrangeLectures(items, { query, folder: 'all', sort: 'newest', untitled: () => '', locale: 'he' }).map((l) => l.title);
  expect(names('puyuxhb')).toEqual(['פוטוסינתזה']);
  expect(names('jank')).toEqual(['jank']);
  expect(names('zzz')).toEqual([]);
});
