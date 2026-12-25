import type { Locale } from './locales.js';

/**
 * Telling the time. A time is the minutes since twelve, 0 to 719: a clock with hands knows no more.
 * Why the short hand comes first and which mistakes are expected: docs/nonstop/RESEARCH.md, "Cycle 99".
 */
export const CLOCK_PARTS = ['hour', 'half', 'five'] as const;
export type ClockPart = (typeof CLOCK_PARTS)[number];
/** How far one step turns the hands, in minutes. */
export const STEP: Record<ClockPart, number> = { hour: 60, half: 30, five: 5 };
export const DAY = ['up', 'breakfast', 'school', 'lunch', 'play', 'bed'] as const;
export type Doing = (typeof DAY)[number];
export interface ClockTask { doing: Doing; t: number; kind: 'set' | 'read' }

export const HALF_DAY = 720;
export const wrap = (t: number) => ((t % HALF_DAY) + HALF_DAY) % HALF_DAY;
/** The hour a clock shows (1 to 12) and the minutes. */
export const hourOf = (t: number) => Math.floor(wrap(t) / 60) || 12;
export const minuteOf = (t: number) => wrap(t) % 60;
export const digital = (t: number) => `${hourOf(t)}:${String(minuteOf(t)).padStart(2, '0')}`;

/** One day, in order: to set and to read, in turns. */
export const makeDay = (part: ClockPart, rand: () => number = Math.random): ClockTask[] => {
  const pick = <T,>(list: readonly T[]) => list[Math.floor(rand() * list.length)];
  const mix = <T,>(list: readonly T[]) => { const left = [...list]; return Array.from(list, () => left.splice(Math.floor(rand() * left.length), 1)[0]); };
  // Times a child really lives by: school between seven and nine, bed before nine.
  const up = part === 'half' ? 6 : pick([6, 7]), hours = [up, up + 1, part === 'five' ? up + 1 : up + 2, pick([12, 1]), pick([3, 4, 5]), part === 'hour' ? pick([7, 8, 9]) : pick([7, 8])];
  // Early minutes are easier than the ones "to" the next hour, so each half of the day has some of both.
  const minutes = part === 'hour' ? Array(6).fill(0) : part === 'half' ? [0, ...mix([30, 30, 30, 0, 30])]
    : [pick([15, 20]), pick([5, 10]), pick([35, 40]), pick([45, 50]), pick([20, 25]), pick([45, 55])];
  return DAY.map((doing, i) => ({ doing, t: wrap(hours[i] * 60 + minutes[i]), kind: i % 2 ? 'read' : 'set' }));
};

/** What went wrong when a clock was set: the hour, the minutes, both, or the two hands were taken for each other. */
export type SetSlip = 'hour' | 'minute' | 'swap' | 'other';
export const setSlip = (want: number, got: number, part: ClockPart): SetSlip | null => {
  if (wrap(want) === wrap(got)) return null;
  if (part === 'hour') return 'other';
  if (minuteOf(got) === (hourOf(want) % 12) * 5 && hourOf(got) % 12 === (minuteOf(want) / 5) % 12) return 'swap';
  return minuteOf(got) === minuteOf(want) ? 'hour' : hourOf(got) === hourOf(want) ? 'minute' : 'other';
};

/** Why somebody reads another time: each wrong answer to choose from is one of these. */
export type ReadSlip = /** the number beside the right one */ 'near' | /** the short hand is on its way to the next number */ 'next' | /** the long hand read as the hour */ 'long'
  | /** half an hour is missing */ 'flat' | /** half an hour too many */ 'full' | /** the long hand on the other side */ 'side' | /** the number itself read as minutes */ 'number';
export interface Choice { t: number; slip: ReadSlip | null }
export const readChoices = ({ t }: { t: number }, part: ClockPart): Choice[] => {
  const h = hourOf(t) * 60, m = minuteOf(t), wrong: Choice[] = part === 'hour' ? [{ t: h + 60, slip: 'near' }, { t: h - 60, slip: 'near' }]
    : part === 'half' ? (m ? [{ t: h + 90, slip: 'next' }, { t: 360, slip: 'long' }, { t: h, slip: 'flat' }, { t: t - 60, slip: 'near' }] : [{ t: h + 30, slip: 'full' }, { t: 0, slip: 'long' }, { t: h + 60, slip: 'near' }, { t: h - 60, slip: 'near' }])
      : [...(m > 30 ? [{ t: t + 60, slip: 'next' as const }] : [{ t: h + 60 - m, slip: 'side' as const }]), { t: (m / 5) * 60 + (hourOf(t) % 12) * 5, slip: 'long' }, { t: h + m / 5, slip: 'number' }];
  const all: Choice[] = [{ t: wrap(t), slip: null }];
  for (const c of wrong) if (all.length < (part === 'hour' ? 3 : 4) && !all.some((x) => x.t === wrap(c.t))) all.push({ ...c, t: wrap(c.t) });
  // By the time of the day, one after twelve o'clock last: the place says nothing about which is right.
  const from = Math.min(...all.map((c) => c.t)) < 120 && Math.max(...all.map((c) => c.t)) > 600 ? 360 : 0;
  return all.sort((a, b) => wrap(a.t - from) - wrap(b.t - from));
};

const HE = ['שתים עשרה', 'אחת', 'שתיים', 'שלוש', 'ארבע', 'חמש', 'שש', 'שבע', 'שמונה', 'תשע', 'עשר', 'אחת עשרה'];
const HE_PAST: Record<number, string> = { 5: 'וחמישה', 10: 'ועשרה', 15: 'ורבע', 20: 'ועשרים', 25: 'עשרים וחמש', 30: 'וחצי', 35: 'שלושים וחמש' }, HE_TO: Record<number, string> = { 40: 'עשרים', 45: 'רבע', 50: 'עשרה', 55: 'חמישה' };
const AR = ['الثانية عشرة', 'الواحدة', 'الثانية', 'الثالثة', 'الرابعة', 'الخامسة', 'السادسة', 'السابعة', 'الثامنة', 'التاسعة', 'العاشرة', 'الحادية عشرة'];
const AR_PAST: Record<number, string> = { 5: 'وخمس دقائق', 10: 'وعشر دقائق', 15: 'والربع', 20: 'والثلث', 25: 'والنصف إلا خمس دقائق', 30: 'والنصف', 35: 'والنصف وخمس دقائق' }, AR_TO: Record<number, string> = { 40: 'إلا ثلثًا', 45: 'إلا ربعًا', 50: 'إلا عشر دقائق', 55: 'إلا خمس دقائق' };
const RU = ['двенадцать', 'час', 'два', 'три', 'четыре', 'пять', 'шесть', 'семь', 'восемь', 'девять', 'десять', 'одиннадцать'];
const RU_OF = ['двенадцатого', 'первого', 'второго', 'третьего', 'четвёртого', 'пятого', 'шестого', 'седьмого', 'восьмого', 'девятого', 'десятого', 'одиннадцатого'];
const RU_PAST: Record<number, string> = { 5: 'пять минут', 10: 'десять минут', 15: 'четверть', 20: 'двадцать минут', 25: 'двадцать пять минут', 30: 'половина' }, RU_TO: Record<number, string> = { 35: 'двадцати пяти', 40: 'двадцати', 45: 'четверти', 50: 'десяти', 55: 'пяти' };

/** The time as people say it. Only for whole steps of five minutes. In Russian "half past seven" is half of the eighth hour. */
export const timeWords = (t: number, locale: Locale): string => {
  const h = hourOf(t) % 12, next = (h + 1) % 12, m = minuteOf(t);
  if (locale === 'he') return !m ? `השעה ${HE[h]}` : HE_TO[m] ? `${HE_TO[m]} ל${HE[next]}` : `${HE[h]} ${HE_PAST[m]}`;
  if (locale === 'ar') return !m ? `الساعة ${AR[h]}` : AR_TO[m] ? `${AR[next]} ${AR_TO[m]}` : `${AR[h]} ${AR_PAST[m]}`;
  if (locale === 'ru') return !m ? (h === 1 ? 'час' : `${RU[h]} ${h >= 2 && h <= 4 ? 'часа' : 'часов'}`) : RU_TO[m] ? `без ${RU_TO[m]} ${RU[next]}` : `${RU_PAST[m]} ${RU_OF[next]}`;
  const n = (x: number) => x || 12;
  return !m ? `${n(h)} o’clock` : m === 30 ? `half past ${n(h)}` : m === 15 ? `quarter past ${n(h)}` : m === 45 ? `quarter to ${n(next)}` : m < 30 ? `${m} past ${n(h)}` : `${60 - m} to ${n(next)}`;
};
