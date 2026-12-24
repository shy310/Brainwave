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
export const partOf = (picture: PictureId, id: string) => PARTS[picture].find((x) => x.id === id);

const mix = <T,>(list: T[], rand: () => number) => { const a = [...list]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
export interface Ask { part: string; options: string[] }
/** Every part once, in a mixed order, with three others from the same picture to choose from. */
export const askParts = (picture: PictureId, rand: () => number = Math.random, only?: string[]): Ask[] =>
  mix(PARTS[picture].map((x) => x.id).filter((id) => !only || only.includes(id)), rand)
    .map((part) => ({ part, options: mix([part, ...mix(PARTS[picture].map((x) => x.id).filter((id) => id !== part), rand).slice(0, 3)], rand) }));
