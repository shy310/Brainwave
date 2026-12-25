import type { Locale } from '@shared/locales';

export interface LuckTexts {
  part: string; race: string; coin: string;
  // The race
  pick: string; rules: string; runner: (n: number) => string; yours: string;
  throw: string; go: string; stop: string; threw: (a: number, b: number) => string;
  won: (n: number) => string; wonLucky: (n: number) => string; lost: (winner: number, mine: number, steps: number, of: number) => string;
  /** Why: in how many of the 36 throws. */
  why: (n: number, ways: number) => string; best: string;
  again: string; many: string; manyTitle: string; times: (n: number) => string; manySays: (n: number, all: number) => string;
  // The coin
  fake: string; fakeHow: (n: number) => string; heads: string; tails: string; h: string; t: string; undo: string; left: (n: number) => string;
  mine: string; real: string; stretch: (n: number) => string; switched: (n: number, of: number) => string;
  jumpy: (of100: string) => string; sticky: (of100: string) => string; ok: string;
  coinWhy: string; otherCoin: string; otherRow: string; lesson: string;
}
const ru = (n: number, one: string, few: string, many: string) => { const t = n % 100, o = n % 10; return t > 10 && t < 20 ? many : o === 1 ? one : o > 1 && o < 5 ? few : many; };
const few = (n: number) => n % 100 >= 3 && n % 100 <= 10;

/** Texts of "Pure luck?". */
export const LUCK_TEXTS: Record<Locale, LuckTexts> = {
  en: {
    part: 'What to play', race: 'The race', coin: 'Fake a coin',
    pick: 'Who will win?', rules: 'Two dice are thrown. The number they add up to moves one step.', runner: (n) => `Number ${n}`, yours: 'Yours',
    throw: 'Throw the dice', go: 'Throw until someone wins', stop: 'Stop', threw: (a, b) => `${a} and ${b} make ${a + b}`,
    won: (n) => `Your ${n} won!`, wonLucky: (n) => `Your ${n} won! That took a lot of luck.`, lost: (w, m, s, of) => `The ${w} won. Your ${m} got ${s} of ${of} steps.`,
    why: (n, w) => `Of the 36 ways two dice can fall, ${w} ${w === 1 ? 'makes' : 'make'} ${n}.`, best: 'Seven has the most: 1 and 6, 2 and 5, 3 and 4, and the same the other way round. A good choice can still lose one race.',
    again: 'Race again', many: 'Run 1,000 races', manyTitle: 'Who won 1,000 races', times: (n) => `${n} times`, manySays: (n, all) => `Your ${n} won ${all} of 1,000.`,
    fake: 'Can you fake a coin?', fakeHow: (n) => `Don’t throw anything. Make up ${n} flips that look as if a real coin did them.`, heads: 'Heads', tails: 'Tails', h: 'H', t: 'T', undo: 'Take back', left: (n) => `${n} to go`,
    mine: 'You made this up', real: 'A coin did this just now', stretch: (n) => `Longest stretch of one side: ${n}`, switched: (n, of) => `Changed sides ${n} of ${of} times`,
    jumpy: (p) => `Yours changes sides a lot. Only about ${p} of 100 real rows change that often.`, sticky: (p) => `Yours changes sides very little. Only about ${p} of 100 real rows change so rarely.`, ok: 'Well faked. A real coin changes sides about this often.',
    coinWhy: 'Most people switch too often, because a long stretch doesn’t feel like chance. But the coin doesn’t remember what came before.', otherCoin: 'Flip the coin again', otherRow: 'Try to fool it again', lesson: 'Watch the lesson about chance',
  },
  he: {
    part: 'במה לשחק', race: 'המרוץ', coin: 'לזייף מטבע',
    pick: 'מי ינצח?', rules: 'מטילים שתי קוביות. המספר שיוצא בסכום מתקדם צעד אחד.', runner: (n) => `המספר ${n}`, yours: 'שלכם',
    throw: 'להטיל את הקוביות', go: 'להטיל עד שמישהו מנצח', stop: 'לעצור', threw: (a, b) => `${a} ועוד ${b} זה ${a + b}`,
    won: (n) => `ה־${n} שלכם ניצח!`, wonLucky: (n) => `ה־${n} שלכם ניצח! זה דרש הרבה מזל.`, lost: (w, m, s, of) => `ה־${w} ניצח. ה־${m} שלכם הגיע ל־${s} מתוך ${of} צעדים.`,
    why: (n, w) => (w === 1 ? `מתוך 36 הדרכים ששתי קוביות יכולות ליפול, רק אחת נותנת ${n}.` : `מתוך 36 הדרכים ששתי קוביות יכולות ליפול, ${w} נותנות ${n}.`), best: 'לשבע יש הכי הרבה: 1 ו־6, 2 ו־5, 3 ו־4, ואותו הדבר בסדר הפוך. גם בחירה טובה יכולה להפסיד במרוץ אחד.',
    again: 'עוד מרוץ', many: 'להריץ 1,000 מרוצים', manyTitle: 'מי ניצח ב־1,000 מרוצים', times: (n) => (n === 1 ? 'פעם אחת' : `${n} פעמים`), manySays: (n, all) => `ה־${n} שלכם ניצח ב־${all} מתוך 1,000.`,
    fake: 'אפשר לזייף מטבע?', fakeHow: (n) => `בלי להטיל כלום: המציאו ${n} הטלות שנראות כאילו מטבע אמיתי עשה אותן.`, heads: 'עץ', tails: 'פלי', h: 'ע', t: 'פ', undo: 'לבטל אחת', left: (n) => (n === 1 ? 'נשארה אחת' : `נשארו ${n}`),
    mine: 'את זה המצאתם', real: 'את זה עשה מטבע עכשיו', stretch: (n) => `הרצף הארוך ביותר של אותו צד: ${n}`, switched: (n, of) => `הצד התחלף ${n} מתוך ${of} פעמים`,
    jumpy: (p) => `אצלכם הצד מתחלף הרבה. רק בערך ${p} מכל 100 שורות אמיתיות מתחלפות כל כך הרבה.`, sticky: (p) => `אצלכם הצד כמעט לא מתחלף. רק בערך ${p} מכל 100 שורות אמיתיות מתחלפות כל כך מעט.`, ok: 'זיוף טוב. גם במטבע אמיתי הצד מתחלף בערך כל כך הרבה.',
    coinWhy: 'רוב האנשים מחליפים צד יותר מדי, כי רצף ארוך לא מרגיש מקרי. אבל המטבע לא זוכר מה יצא קודם.', otherCoin: 'להטיל את המטבע שוב', otherRow: 'לנסות לזייף שוב', lesson: 'לצפות בשיעור על סיכויים',
  },
  ar: {
    part: 'ماذا تلعب', race: 'السباق', coin: 'زوّر عملة',
    pick: 'من سيفوز؟', rules: 'نرمي نردين، والعدد الذي يساوي مجموعهما يتقدّم خطوة.', runner: (n) => `العدد ${n}`, yours: 'اختيارك',
    throw: 'ارمِ النردين', go: 'ارمِ حتى يفوز أحد', stop: 'توقّف', threw: (a, b) => `${a} و${b} مجموعهما ${a + b}`,
    won: (n) => `فاز اختيارك ${n}!`, wonLucky: (n) => `فاز اختيارك ${n}! احتاج هذا إلى حظ كبير.`, lost: (w, m, s, of) => `فاز العدد ${w}. وصل اختيارك ${m} إلى ${s} من ${of} خطوات.`,
    why: (n, w) => `من بين 36 طريقة يقع بها نردان، ${w === 1 ? 'واحدة فقط تعطي' : w === 2 ? 'اثنتان تعطيان' : `${w} تعطي`} ${n}.`, best: 'للسبعة أكبر عدد: 1 و6، و2 و5، و3 و4، والشيء نفسه بالعكس. وقد يخسر الاختيار الجيد سباقًا واحدًا.',
    again: 'سباق آخر', many: 'أجرِ 1000 سباق', manyTitle: 'من فاز في 1000 سباق', times: (n) => (n === 1 ? 'مرة واحدة' : n === 2 ? 'مرتان' : few(n) ? `${n} مرات` : `${n} مرة`), manySays: (n, all) => `فاز اختيارك ${n} في ${all} من 1000.`,
    fake: 'هل تستطيع تزوير عملة؟', fakeHow: (n) => `لا ترمِ شيئًا. اخترع ${n} رمية تبدو كأن عملة حقيقية أعطتها.`, heads: 'صورة', tails: 'كتابة', h: 'ص', t: 'ك', undo: 'تراجع', left: (n) => (n === 1 ? 'بقيت واحدة' : n === 2 ? 'بقيت اثنتان' : `بقي ${n}`),
    mine: 'هذه من اختراعك', real: 'هذه أعطتها عملة الآن', stretch: (n) => `أطول تتابع لوجه واحد: ${n}`, switched: (n, of) => `تغيّر الوجه ${n} من ${of}`,
    jumpy: (p) => `الوجه يتغيّر عندك كثيرًا. نحو ${p} فقط من كل 100 صف حقيقي يتغيّر بهذه الكثرة.`, sticky: (p) => `الوجه يتغيّر عندك قليلًا جدًا. نحو ${p} فقط من كل 100 صف حقيقي يتغيّر بهذه القلة.`, ok: 'تزوير جيد. العملة الحقيقية تغيّر وجهها بهذا القدر تقريبًا.',
    coinWhy: 'أغلب الناس يغيّرون الوجه أكثر من اللازم، لأن التتابع الطويل لا يبدو صدفة. لكن العملة لا تتذكّر ما جاء قبلها.', otherCoin: 'ارمِ العملة من جديد', otherRow: 'حاول التزوير مرة أخرى', lesson: 'شاهد الدرس عن الاحتمال',
  },
  ru: {
    part: 'Во что играть', race: 'Гонка', coin: 'Подделать монету',
    pick: 'Кто победит?', rules: 'Бросают два кубика. Число, равное их сумме, делает один шаг.', runner: (n) => `Число ${n}`, yours: 'Ваше',
    throw: 'Бросить кубики', go: 'Бросать, пока кто-то не победит', stop: 'Стоп', threw: (a, b) => `${a} и ${b} — это ${a + b}`,
    won: (n) => `Ваше число ${n} победило!`, wonLucky: (n) => `Ваше число ${n} победило! Для этого нужно много везения.`, lost: (w, m, s, of) => `Победило число ${w}. Ваше ${m} прошло ${s} из ${of} шагов.`,
    why: (n, w) => `Два кубика могут упасть 36 способами. ${n} ${w === 1 ? 'даёт только один' : `дают ${w}`} из них.`, best: 'Больше всего у семёрки: 1 и 6, 2 и 5, 3 и 4 и то же самое наоборот. Но и хороший выбор может проиграть одну гонку.',
    again: 'Ещё гонка', many: 'Провести 1000 гонок', manyTitle: 'Кто победил в 1000 гонок', times: (n) => `${n} ${ru(n, 'раз', 'раза', 'раз')}`, manySays: (n, all) => `Ваше число ${n} победило в ${all} из 1000.`,
    fake: 'Сможете подделать монету?', fakeHow: (n) => `Ничего не бросайте. Придумайте ${n} бросков, похожих на броски настоящей монеты.`, heads: 'Орёл', tails: 'Решка', h: 'О', t: 'Р', undo: 'Убрать последний', left: (n) => `Осталось ${n}`,
    mine: 'Это придумали вы', real: 'Это сейчас выпало у монеты', stretch: (n) => `Самая длинная серия одной стороны: ${n}`, switched: (n, of) => `Сторона сменилась ${n} из ${of} раз`,
    jumpy: (p) => `У вас сторона меняется очень часто. Так часто — лишь примерно у ${p} из 100 настоящих рядов.`, sticky: (p) => `У вас сторона почти не меняется. Так редко — лишь примерно у ${p} из 100 настоящих рядов.`, ok: 'Хорошая подделка. У настоящей монеты сторона меняется примерно так же часто.',
    coinWhy: 'Большинство людей меняют сторону слишком часто: длинная серия не похожа на случайность. Но монета не помнит, что выпало раньше.', otherCoin: 'Бросить монету ещё раз', otherRow: 'Попробовать ещё раз', lesson: 'Посмотреть урок о вероятности',
  },
};
