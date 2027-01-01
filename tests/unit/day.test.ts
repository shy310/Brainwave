import { describe, expect, it } from 'vitest';
import { sayDay, sayTime } from '@/lib/day';

const NOW = new Date(2027, 0, 1, 15, 0); // a Friday
describe('a day the way people say it', () => {
  it('is today, yesterday or tomorrow, in every language', () => {
    expect(sayDay(NOW, 'en', NOW)).toBe('Today');
    expect(sayDay(new Date(2026, 11, 31, 23, 59), 'en', NOW)).toBe('Yesterday');
    expect(sayDay('2027-01-02', 'en', NOW)).toBe('Tomorrow');
    expect(['he', 'ar', 'ru'].map((l) => sayDay('2027-01-01', l as 'he', NOW))).toEqual(['היום', 'اليوم', 'Сегодня']);
  });
  it('is the name of the day within a week, on both sides', () => {
    expect(sayDay(new Date(2026, 11, 29), 'en', NOW)).toBe('Tuesday');
    expect(sayDay('2027-01-07', 'en', NOW)).toBe('Thursday');
    expect(sayDay('2027-01-08', 'en', NOW)).toBe('8 Jan');
    expect(sayDay('2027-01-06', 'ru', NOW)).toBe('Среда');
  });
  it('is the date after that, with the year only when it is far away', () => {
    expect(sayDay(new Date(2026, 11, 23), 'en', NOW)).toBe('23 Dec');
    expect(sayDay(new Date(2026, 2, 3), 'en', NOW)).toBe('3 Mar 2026');
  });
  it('can have the time behind it', () => {
    expect(sayTime(new Date(2027, 0, 1, 9, 5), 'en', NOW)).toMatch(/^Today, 0?9:05/);
    expect(sayTime(new Date(2027, 0, 1, 9, 5), 'ar', NOW)).toMatch(/^اليوم، /);
  });
});
