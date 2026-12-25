import { describe, expect, it } from 'vitest';
import { CLOCK_PARTS, DAY, STEP, digital, hourOf, makeDay, minuteOf, readChoices, setSlip, timeWords } from '@shared/clock';
import { LOCALES } from '@shared/locales';
import { CLOCK_TEXTS } from '@/features/game/clockTexts';

const at = (h: number, m = 0) => (h % 12) * 60 + m;

describe('a day on the clock', () => {
  it('goes from morning to night in steps the hands can make, and never starts where the hands already stand', () => {
    for (const part of CLOCK_PARTS) for (let n = 0; n < 300; n++) {
      const day = makeDay(part);
      expect(day.map((d) => d.doing)).toEqual([...DAY]);
      expect(day.map((d) => d.kind)).toEqual(['set', 'read', 'set', 'read', 'set', 'read']);
      day.forEach((d, i) => {
        expect(d.t % STEP[part]).toBe(0);
        if (d.kind === 'set') expect(d.t).not.toBe(i ? day[i - 1].t : 0);
      });
      expect(hourOf(day[0].t)).toBeGreaterThanOrEqual(6);
      if (part !== 'hour') expect(day[2].t).toBeLessThan(540);
      expect([7, 8, 9]).toContain(hourOf(day[5].t));
    }
  });

  it('offers one right answer among different ones, whatever the time', () => {
    for (const part of CLOCK_PARTS) for (let t = 0; t < 720; t += STEP[part]) {
      if (part === 'five' && [0, 30].includes(minuteOf(t))) continue;
      const list = readChoices({ t }, part);
      expect(list.filter((c) => c.slip === null).map((c) => c.t)).toEqual([t]);
      expect(new Set(list.map((c) => c.t)).size).toBe(list.length);
      expect(list.length).toBeGreaterThanOrEqual(3);
    }
  });

  it('knows the usual mistakes', () => {
    const slips = (t: number, part: 'half' | 'five') => Object.fromEntries(readChoices({ t }, part).map((c) => [c.slip ?? 'right', digital(c.t)]));
    expect(slips(at(7, 30), 'half')).toEqual({ right: '7:30', next: '8:30', long: '6:00', flat: '7:00' });
    expect(slips(at(8, 10), 'five')).toEqual({ right: '8:10', side: '8:50', long: '2:40', number: '8:02' });
    expect(slips(at(8, 45), 'five')).toEqual({ right: '8:45', next: '9:45', long: '9:40', number: '8:09' });
    expect(setSlip(at(3, 10), at(3, 10), 'five')).toBeNull();
    expect(setSlip(at(3, 10), at(2, 15), 'five')).toBe('swap');
    expect(setSlip(at(3, 10), at(4, 10), 'five')).toBe('hour');
    expect(setSlip(at(3, 10), at(3, 20), 'five')).toBe('minute');
    expect(setSlip(at(3, 10), at(5, 20), 'five')).toBe('other');
  });

  it('says the time the way people do', () => {
    const says = (h: number, m: number) => LOCALES.map((l) => timeWords(at(h, m), l));
    const of = (l: string, h: number, m: number) => says(h, m)[LOCALES.indexOf(l as never)];
    expect([of('en', 7, 0), of('en', 7, 30), of('en', 12, 45), of('en', 3, 20), of('en', 11, 55)]).toEqual(['7 o’clock', 'half past 7', 'quarter to 1', '20 past 3', '5 to 12']);
    expect([of('ru', 1, 0), of('ru', 7, 30), of('ru', 12, 30), of('ru', 12, 45), of('ru', 3, 0), of('ru', 5, 10)]).toEqual(['час', 'половина восьмого', 'половина первого', 'без четверти час', 'три часа', 'десять минут шестого']);
    expect([of('he', 7, 30), of('he', 7, 45), of('he', 12, 15)]).toEqual(['שבע וחצי', 'רבע לשמונה', 'שתים עשרה ורבע']);
    expect([of('ar', 7, 30), of('ar', 7, 45), of('ar', 3, 20)]).toEqual(['السابعة والنصف', 'الثامنة إلا ربعًا', 'الثالثة والثلث']);
    for (const l of LOCALES) {
      const all = Array.from({ length: 144 }, (_, i) => timeWords(i * 5, l));
      expect(new Set(all).size).toBe(144);
      expect(all.join()).not.toMatch(/undefined|NaN/);
      expect(CLOCK_TEXTS[l].hands(7, 8, 6)).toMatch(/7.*8.*6/);
    }
  });
});
