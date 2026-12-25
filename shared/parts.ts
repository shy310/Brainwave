import type { Locale } from './locales.js';

/**
 * Things in biology whose parts have names: which parts there are, where they are in our drawing
 * (src/features/videos/stage/PartsDrawing.tsx, a field of 50 by 50), and what they're called.
 */
export interface Part { id: string; at: [number, number]; name: Record<Locale, string> }
export const PICTURES = ['animal', 'plant', 'flower', 'heart', 'eye', 'neuron'] as const;
export type PictureId = (typeof PICTURES)[number];

const p = (id: string, x: number, y: number, en: string, he: string, ar: string, ru: string): Part => ({ id, at: [x, y], name: { en, he, ar, ru } });

export const PARTS: Record<PictureId, Part[]> = {
  animal: [
    p('membrane', 3.2, 21, 'cell membrane', 'קרום התא', 'غشاء الخلية', 'клеточная мембрана'),
    p('cytoplasm', 24, 41.5, 'cytoplasm', 'ציטופלזמה', 'السيتوبلازم', 'цитоплазма'),
    p('nucleus', 18, 22, 'nucleus', 'גרעין', 'النواة', 'ядро'),
    p('mitochondrion', 37, 13.5, 'mitochondrion', 'מיטוכונדריון', 'الميتوكوندريا', 'митохондрия'),
    p('er', 29.5, 22, 'endoplasmic reticulum', 'רשתית תוך־תאית', 'الشبكة الإندوبلازمية', 'эндоплазматическая сеть'),
    p('golgi', 36, 33, 'Golgi apparatus', 'מערכת גולג׳י', 'جهاز جولجي', 'аппарат Гольджи'),
    p('ribosome', 14.5, 37, 'ribosome', 'ריבוזום', 'الريبوسوم', 'рибосома'),
  ],
  plant: [
    p('wall', 3, 34, 'cell wall', 'דופן התא', 'جدار الخلية', 'клеточная стенка'),
    p('membrane', 25, 44.3, 'cell membrane', 'קרום התא', 'غشاء الخلية', 'клеточная мембрана'),
    p('vacuole', 30, 24, 'vacuole', 'חלולית', 'الفجوة العصارية', 'вакуоль'),
    p('chloroplast', 12, 36.5, 'chloroplast', 'כלורופלסט', 'البلاستيدة الخضراء', 'хлоропласт'),
    p('nucleus', 12.3, 14.5, 'nucleus', 'גרעין', 'النواة', 'ядро'),
    p('mitochondrion', 11, 26, 'mitochondrion', 'מיטוכונדריון', 'الميتوكوندريا', 'митохондрия'),
  ],
  flower: [
    p('petal', 41, 15, 'petal', 'עלה כותרת', 'البتلة', 'лепесток'),
    p('sepal', 15.5, 36.5, 'sepal', 'עלה גביע', 'السبلة', 'чашелистик'),
    p('anther', 18.2, 12.5, 'anther', 'מאבק', 'المتك', 'пыльник'),
    p('filament', 32, 22, 'filament', 'זיר', 'الخيط', 'тычиночная нить'),
    p('stigma', 25, 7.8, 'stigma', 'צלקת', 'الميسم', 'рыльце'),
    p('style', 25, 18, 'style', 'עמוד העלי', 'القلم', 'столбик'),
    p('ovary', 28.2, 32.5, 'ovary', 'שחלה', 'المبيض', 'завязь'),
    p('ovule', 25, 30.5, 'ovule', 'ביצית', 'البويضة', 'семязачаток'),
  ],
  heart: [
    p('right-atrium', 13, 21.5, 'right atrium', 'עלייה ימנית', 'الأذين الأيمن', 'правое предсердие'),
    p('right-ventricle', 16, 35, 'right ventricle', 'חדר ימני', 'البطين الأيمن', 'правый желудочек'),
    p('left-atrium', 37, 21.5, 'left atrium', 'עלייה שמאלית', 'الأذين الأيسر', 'левое предсердие'),
    p('left-ventricle', 32.5, 35, 'left ventricle', 'חדר שמאלי', 'البطين الأيسر', 'левый желудочек'),
    p('septum', 24.3, 38, 'septum', 'מחיצת הלב', 'الحاجز', 'перегородка'),
    p('valve', 13, 28.2, 'valve', 'מסתם', 'الصمام', 'клапан'),
    p('vena-cava', 11, 5, 'vena cava', 'הווריד הנבוב', 'الوريد الأجوف', 'полая вена'),
    p('pulmonary-artery', 21.3, 15.5, 'pulmonary artery', 'עורק הריאה', 'الشريان الرئوي', 'лёгочная артерия'),
    p('pulmonary-veins', 47, 23.5, 'pulmonary veins', 'ורידי הריאה', 'الأوردة الرئوية', 'лёгочные вены'),
    p('aorta', 38, 4.6, 'aorta', 'אבי העורקים', 'الشريان الأبهر', 'аорта'),
  ],
  eye: [
    p('cornea', 4.4, 25, 'cornea', 'קרנית', 'القرنية', 'роговица'),
    p('iris', 10.2, 16.3, 'iris', 'קשתית', 'القزحية', 'радужка'),
    p('pupil', 10, 25, 'pupil', 'אישון', 'البؤبؤ', 'зрачок'),
    p('lens', 15.3, 25, 'lens', 'עדשה', 'العدسة', 'хрусталик'),
    p('retina', 42.6, 19, 'retina', 'רשתית', 'الشبكية', 'сетчатка'),
    p('vitreous', 28, 30, 'vitreous body', 'גוף הזגוגית', 'الجسم الزجاجي', 'стекловидное тело'),
    p('nerve', 47, 32.6, 'optic nerve', 'עצב הראייה', 'العصب البصري', 'зрительный нерв'),
  ],
  neuron: [
    p('dendrite', 4.5, 9.5, 'dendrite', 'דנדריט', 'التغصّن الشجيري', 'дендрит'),
    p('body', 9, 21.6, 'cell body', 'גוף התא', 'جسم الخلية', 'тело нейрона'),
    p('nucleus', 12.5, 17.5, 'nucleus', 'גרעין', 'النواة', 'ядро'),
    p('axon', 25, 26.4, 'axon', 'אקסון', 'المحور', 'аксон'),
    p('myelin', 29.8, 29.1, 'myelin sheath', 'מעטפת מיאלין', 'الغمد الميليني', 'миелиновая оболочка'),
    p('terminal', 46.3, 45.6, 'axon terminal', 'קצה האקסון', 'نهاية المحور', 'окончание аксона'),
  ],
};
/** What a picture is called. */
export const PICTURE_NAMES: Record<Locale, Record<PictureId, string>> = {
  en: { animal: 'Animal cell', plant: 'Plant cell', flower: 'Flower', heart: 'Heart', eye: 'Eye', neuron: 'Nerve cell' },
  he: { animal: 'תא של בעל חיים', plant: 'תא של צמח', flower: 'פרח', heart: 'לב', eye: 'עין', neuron: 'תא עצב' },
  ar: { animal: 'خلية حيوانية', plant: 'خلية نباتية', flower: 'زهرة', heart: 'القلب', eye: 'العين', neuron: 'خلية عصبية' },
  ru: { animal: 'Животная клетка', plant: 'Растительная клетка', flower: 'Цветок', heart: 'Сердце', eye: 'Глаз', neuron: 'Нервная клетка' },
};

/** What moves through a picture, and where: blood, light, a signal, a pollen tube. Each arrow stands at the end of a way: x, y, and where it points in degrees. */
export interface Route { id: string; ways: string[]; arrows: [number, number, number][] }
export const ROUTES: Partial<Record<PictureId, Route[]>> = {
  // Each round begins where the blood is pushed out, and ends where the other one begins.
  heart: [
    { id: 'lungs-loop', ways: ['M12.5,32.5Q16.5,40 20,37.5Q21.3,36 21.3,31V14Q21.3,10.6 25,10.6H51', 'M21.3,14Q21.3,10.6 17.8,10.6H-1', 'M51,18.8H39.5Q35.3,18.8 35.3,23.6V33', 'M51,23.6H38'], arrows: [[51, 10.6, 0], [-1, 10.6, 180], [35.3, 34, 90]] },
    { id: 'body-loop', ways: ['M36,32.5Q33,40 29.6,38Q28.1,36.5 28.1,31V9Q28.1,4.6 32.6,4.6H51', 'M11,-1V18Q13.2,21 13.2,26V33', 'M5.6,51V29Q5.6,25 10,25'], arrows: [[51, 4.6, 0], [13.2, 34, 90]] },
  ],
  // What gets through the opening meets on the retina.
  eye: [{ id: 'light', ways: ['M-3,20.4L5.4,21.4L15.3,22.2L42.4,25', 'M-3,25H42.4', 'M-3,29.6L5.4,28.6L15.3,27.8L42.4,25'], arrows: [[41.5, 25, 0]] }],
  neuron: [{ id: 'signal', ways: ['M2.5,9.2L4.5,9.5L9,14L14,20.5C20,25 26,26 31,30C36,34 39,37 41.5,40L45.8,44.8', 'M12.5,7.5L11.5,13L14,20.5', 'M41.5,40L45.8,38.4', 'M41.5,40L41,46.4'], arrows: [[46.6, 45.8, 48]] }],
  flower: [{ id: 'pollen', ways: ['M25,7V28.5'], arrows: [[25, 29.5, 90]] }],
};
/** In which order something passes the parts: blood goes round and round, light and signals come to an end. */
const PASSES: Partial<Record<PictureId, { order: string[]; round?: boolean }>> = {
  heart: { order: ['vena-cava', 'right-atrium', 'right-ventricle', 'pulmonary-artery', 'pulmonary-veins', 'left-atrium', 'left-ventricle', 'aorta'], round: true },
  eye: { order: ['cornea', 'pupil', 'lens', 'vitreous', 'retina', 'nerve'] },
  neuron: { order: ['dendrite', 'body', 'axon', 'terminal'] },
  flower: { order: ['stigma', 'style', 'ovary', 'ovule'] },
};
/** The part that comes after this one, or null when there is none. */
export const partAfter = (picture: PictureId, id: string): string | null => {
  const way = PASSES[picture], at = way?.order.indexOf(id) ?? -1;
  return !way || at < 0 ? null : way.order[at + 1] ?? (way.round ? way.order[0] : null);
};
/** A question about it: "after left-atrium". */
export const readPartsCheck = (check: string): string | null => /^\s*after\s+([a-z-]+)\s*$/i.exec(check)?.[1].toLowerCase() ?? null;

/** Words without what differs from one writer to the next: capitals, articles, a plural s. */
const words = (s: string) => s.toLowerCase().replace(/[^\p{L}\s־-]/gu, ' ').split(/[\s־-]+/)
  .filter((w) => w && !['the', 'a', 'an'].includes(w)).map((w) => (w.length > 3 ? w.replace(/^(?:ال|ה)/, '').replace(/([a-z])s$/, '$1') : w));
/** Which of these things an answer names; it may go on after the name. */
export const namedIn = (list: { id: string; name: Record<Locale, string> }[], said: string): string | null => {
  const has = words(said);
  let best: string | null = null, most = 0;
  for (const it of list) for (const name of Object.values(it.name)) {
    const w = words(name);
    if (w.length > most && w.every((x, i) => has[i] === x)) { best = it.id; most = w.length; }
  }
  return best;
};
export const partNamed = (picture: PictureId, said: string) => namedIn(PARTS[picture], said);
/** A picture as an AI asks for it. */
export const pictureOf = (text: string): PictureId | null => {
  const t = text.trim().toLowerCase().replace(/^(?:an?|the|human)\s+/, '').replace(/\s+cell$/, '');
  return PICTURES.find((x) => x === (t === 'nerve' ? 'neuron' : t)) ?? null;
};

export const partOf = (picture: PictureId, id: string) => PARTS[picture].find((x) => x.id === id);

const mix = <T,>(list: T[], rand: () => number) => { const a = [...list]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
export interface Ask { part: string; options: string[] }
/** Every part once, in a mixed order, with three others from the same picture to choose from. */
export const askParts = (picture: PictureId, rand: () => number = Math.random, only?: string[]): Ask[] =>
  mix(PARTS[picture].map((x) => x.id).filter((id) => !only || only.includes(id)), rand)
    .map((part) => ({ part, options: mix([part, ...mix(PARTS[picture].map((x) => x.id).filter((id) => id !== part), rand).slice(0, 3)], rand) }));
