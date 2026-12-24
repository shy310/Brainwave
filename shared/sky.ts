/** The sky as a program knows it: the Moon's phases, day and night, the seasons. Everything as seen from above the North Pole, with the sunlight coming from the left. */
import type { Locale } from './locales.js';
import { namedIn } from './parts.js';

export const SKY_VIEWS = ['moon', 'day', 'year'] as const;
export type SkyView = (typeof SKY_VIEWS)[number];
/** A place on the way round. `at` in degrees, the way everything up there turns: against the clock. 180 is towards the sun. */
export interface SkyStop { id: string; at: number; name: Record<Locale, string> }
const s = (id: string, at: number, en: string, he: string, ar: string, ru: string): SkyStop => ({ id, at, name: { en, he, ar, ru } });

export const SKY: Record<SkyView, SkyStop[]> = {
  moon: [
    s('new-moon', 180, 'new moon', 'מולד הירח', 'المحاق', 'новолуние'),
    s('waxing-crescent', 225, 'waxing crescent', 'סהר מתמלא', 'الهلال المتزايد', 'растущий серп'),
    s('first-quarter', 270, 'first quarter', 'רבע ראשון', 'التربيع الأول', 'первая четверть'),
    s('waxing-gibbous', 315, 'waxing gibbous', 'ירח גבנוני מתמלא', 'الأحدب المتزايد', 'растущая Луна'),
    s('full-moon', 0, 'full moon', 'ירח מלא', 'البدر', 'полнолуние'),
    s('waning-gibbous', 45, 'waning gibbous', 'ירח גבנוני מתמעט', 'الأحدب المتناقص', 'убывающая Луна'),
    s('last-quarter', 90, 'last quarter', 'רבע אחרון', 'التربيع الأخير', 'последняя четверть'),
    s('waning-crescent', 135, 'waning crescent', 'סהר מתמעט', 'الهلال المتناقص', 'убывающий серп'),
  ],
  day: [
    s('noon', 180, 'noon', 'צהריים', 'الظهر', 'полдень'),
    s('sunset', 270, 'sunset', 'שקיעה', 'الغروب', 'закат'),
    s('midnight', 0, 'midnight', 'חצות הלילה', 'منتصف الليل', 'полночь'),
    s('sunrise', 90, 'sunrise', 'זריחה', 'الشروق', 'восход'),
  ],
  // The Earth's axis leans to the right all year, so on the left side the north leans towards the sun.
  year: [
    s('june', 180, 'June', 'יוני', 'حزيران / يونيو', 'июнь'),
    s('september', 270, 'September', 'ספטמבר', 'أيلول / سبتمبر', 'сентябрь'),
    s('december', 0, 'December', 'דצמבר', 'كانون الأول / ديسمبر', 'декабрь'),
    s('march', 90, 'March', 'מרץ', 'آذار / مارس', 'март'),
  ],
};
/** The cue for once around: a month, a day, a year. */
export const ROUND = 'round';

export interface SkyWords { space: string; earth: string; sunlight: string; scale: string; seasons: Record<string, string> }
export const SKY_WORDS: Record<Locale, SkyWords> = {
  en: { space: 'From space', earth: 'What we see', sunlight: 'sunlight', scale: 'Not to scale', seasons: { june: 'Summer in the north, winter in the south', september: 'Autumn in the north, spring in the south', december: 'Winter in the north, summer in the south', march: 'Spring in the north, autumn in the south' } },
  he: { space: 'מהחלל', earth: 'מה שאנחנו רואים', sunlight: 'אור השמש', scale: 'לא בקנה מידה', seasons: { june: 'קיץ בצפון, חורף בדרום', september: 'סתיו בצפון, אביב בדרום', december: 'חורף בצפון, קיץ בדרום', march: 'אביב בצפון, סתיו בדרום' } },
  ar: { space: 'من الفضاء', earth: 'ما نراه نحن', sunlight: 'ضوء الشمس', scale: 'الأحجام ليست حقيقية', seasons: { june: 'صيف في الشمال، شتاء في الجنوب', september: 'خريف في الشمال، ربيع في الجنوب', december: 'شتاء في الشمال، صيف في الجنوب', march: 'ربيع في الشمال، خريف في الجنوب' } },
  ru: { space: 'Из космоса', earth: 'Что видим мы', sunlight: 'свет Солнца', scale: 'Не в масштабе', seasons: { june: 'На севере лето, на юге зима', september: 'На севере осень, на юге весна', december: 'На севере зима, на юге лето', march: 'На севере весна, на юге осень' } },
};

const wrap = (deg: number) => ((deg % 360) + 360) % 360;
export const skyStop = (view: SkyView, id: string) => SKY[view].find((x) => x.id === id);
/** The stop closest to a place on the way round. */
export const nearest = (view: SkyView, at: number): SkyStop => SKY[view].reduce((best, x) => {
  const off = (y: SkyStop) => Math.abs(wrap(y.at - at + 180) - 180);
  return off(x) < off(best) ? x : best;
});
export const stopAfter = (view: SkyView, id: string): SkyStop | null => {
  const i = SKY[view].findIndex((x) => x.id === id);
  return i < 0 ? null : SKY[view][(i + 1) % SKY[view].length];
};
/** Always forwards: nothing up there turns back. */
export const forwards = (from: number, to: number) => from + wrap(to - from);
export const stopNamed = (view: SkyView, said: string) => namedIn(SKY[view], said);
/** A view as an AI asks for it. */
export const skyOf = (text: string): SkyView | null => {
  const t = text.trim().toLowerCase();
  if (/moon|phase/.test(t)) return 'moon';
  if (/year|season/.test(t)) return 'year';
  return /day|night|rotat/.test(t) ? 'day' : null;
};

/** How far the Moon is past new moon, 0 to 360, from its place on the way round. */
export const phaseAt = (at: number) => wrap(at - 180);
/** From one new moon to the next. */
export const MONTH_DAYS = 29.53;
export const dayAt = (at: number) => (phaseAt(at) / 360) * MONTH_DAYS;
/** How much of the disc is lit, 0 to 1. */
export const litShare = (phase: number) => (1 - Math.cos((phase * Math.PI) / 180)) / 2;

const f = (n: number) => Math.round(n * 1000) / 1000;
/** The lit part of a disc around 0,0. It grows from the right, and leaves to the left: so it looks from the northern half of the Earth. */
export const litPath = (r: number, phase: number): string => {
  const p = wrap(phase), on = p <= 180 ? 1 : 0, bow = Math.cos((p * Math.PI) / 180);
  // The edge between light and dark is half an ellipse. Up to half a disc it bows to the lit side, then away from it.
  return `M0,${-r}A${r},${r} 0 0 ${on} 0,${r}A${f(Math.abs(bow) * r)},${r} 0 0 ${bow > 0 ? 1 - on : on} 0,${-r}Z`;
};

/** How high the camera stands over the Earth's way round the sun, and how much its axis leans. */
const VIEW_UP = Math.sin((20 * Math.PI) / 180), VIEW_IN = Math.cos((20 * Math.PI) / 180), LEAN = (23.4 * Math.PI) / 180;
/** The Earth on its way round the sun: where it stands (-1 to 1, down is positive), and which side of it is lit. */
export const yearAt = (at: number) => {
  const a = (at * Math.PI) / 180, x = Math.cos(a), y = Math.sin(a);
  return { x, y: -y * VIEW_UP, near: -y, phase: (Math.acos(-y * VIEW_IN) * 180) / Math.PI, turn: (Math.atan2(y * VIEW_UP, -x) * 180) / Math.PI };
};
/** The axis as the camera sees it: where the north end points (down is positive), and how flat the equator looks. */
export const AXIS = { x: Math.sin(LEAN), y: -Math.cos(LEAN) * VIEW_IN, flat: Math.cos(LEAN) * VIEW_UP };

/** The game: six different moons, one after another. */
export const MOON_ROUNDS = 6;
export const moonRounds = (rand: () => number = Math.random): SkyStop[] => {
  const left = [...SKY.moon], out: SkyStop[] = [];
  while (out.length < MOON_ROUNDS) out.push(...left.splice(Math.floor(rand() * left.length), 1));
  return out;
};
/** What is special about a wrong place: as much of the Moon but the other side of it, or exactly the opposite. */
export const missOf = (wanted: SkyStop, put: SkyStop): 'mirrored' | 'opposite' | null => {
  const a = phaseAt(wanted.at), b = phaseAt(put.at);
  if (a % 180 && a + b === 360) return 'mirrored';
  return Math.abs(a - b) === 180 ? 'opposite' : null;
};
export const sideOf = (stop: SkyStop): 'new' | 'growing' | 'full' | 'shrinking' => {
  const p = phaseAt(stop.at);
  return p === 0 ? 'new' : p === 180 ? 'full' : p < 180 ? 'growing' : 'shrinking';
};
