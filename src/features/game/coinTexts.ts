import type { CoinPart, MoreSlip } from '@shared/coins';
import type { Locale } from '@shared/locales';

const ltr = (s: string | number) => `\u2066${s}\u2069`;
const ru = (n: number) => { const a = n % 10, b = n % 100; return a === 1 && b !== 11 ? 'рубль' : a >= 2 && a <= 4 && (b < 12 || b > 14) ? 'рубля' : 'рублей'; };
/** An amount as it is written on a price tag. */
export const money = (n: number, locale: Locale) => (locale === 'en' ? `${n}¢` : locale === 'ar' ? String(n) : ltr(`${n} ${locale === 'he' ? '₪' : '₽'}`));
/** The same for a voice, which may not know the sign. */
export const spokenMoney = (n: number, locale: Locale) => (locale === 'en' ? `${n} ${n === 1 ? 'cent' : 'cents'}` : locale === 'he' ? (n === 1 ? 'שקל אחד' : `${n} שקלים`) : locale === 'ru' ? `${n} ${ru(n)}` : String(n));
export const sum = (coins: number[]) => ltr(coins.join(' + '));

/** Short sentences, read aloud to children who can't read yet. Amounts arrive ready to show or to say. */
export interface CoinTexts {
  part: string; parts: Record<CoinPart, string>;
  more: string; left: string; right: string; same: string; coin: (v: string) => string; holds: (hand: string, coins: string) => string;
  slips: Record<MoreSlip, string>;
  pay: (price: string) => string; payHow: string; change: (price: string, paid: string) => string; changeHow: string;
  purse: string; till: string; counter: string; back: string; empty: string; ready: string;
  over: (have: string, by: string) => string; under: (have: string, by: string) => string;
  changeOver: (at: string, paid: string) => string; changeUnder: (at: string, paid: string) => string;
  soFar: (n: string) => string; upTo: (n: string) => string;
  yes: string; told: string; sameWhy: (n: string) => string; moreWhy: (a: string, b: string) => string;
  payWhy: (sum: string, n: string) => string; fewer: (sum: string) => string; changeWhy: (from: string, steps: string, back: string) => string;
  next: string; say: string; stop: string; step: (n: number, all: number) => string;
  done: string; doneBody: Record<CoinPart, string>; again: string; then: Record<CoinPart, string>; note: string;
}

export const COIN_TEXTS: Record<Locale, CoinTexts> = {
  en: {
    part: 'What to play', parts: { more: 'Who has more?', pay: 'Pay', change: 'Give change' },
    more: 'Which side has more money?', left: 'Left', right: 'Right', same: 'Both the same', coin: (v) => `Coin, ${v}`, holds: (hand, coins) => `${hand}: ${coins}`,
    slips: {
      size: 'That coin is bigger, but it’s worth less. Look at the numbers.', many: 'There are more coins there. But what are they worth together?',
      number: 'One coin there has the highest number. Now add up the other side.', same: 'Add up both sides, coin by coin.', count: 'Not quite. Add up both sides, coin by coin.',
    },
    pay: (price) => `It costs ${price}. Pay exactly.`, payHow: 'Tap coins to put them on the counter.',
    change: (price, paid) => `It costs ${price}. The customer gives ${paid}. How much comes back?`, changeHow: 'Start at the price and count on.',
    purse: 'Your purse', till: 'Your till', counter: 'On the counter', back: 'Take back', empty: 'Nothing here yet', ready: 'Done',
    over: (have, by) => `That’s ${have}. It’s ${by} too much.`, under: (have, by) => `That’s ${have}. ${by} still missing.`,
    changeOver: (at, paid) => `Counted on, that’s ${at}. The customer only gave ${paid}.`, changeUnder: (at, paid) => `Counted on, you’re at ${at}. Go on to ${paid}.`,
    soFar: (n) => `So far: ${n}`, upTo: (n) => `Up to ${n}`,
    yes: 'Yes!', told: 'Look, this is how it goes.', sameWhy: (n) => `Both sides are worth ${n}.`, moreWhy: (a, b) => `${a} is more than ${b}.`,
    payWhy: (s, n) => `${s} makes ${n}.`, fewer: (s) => `It also works with fewer coins: ${s}.`, changeWhy: (from, steps, back) => `From ${from}: ${steps}. So ${back} comes back.`,
    next: 'Next', say: 'Read it to me', stop: 'Stop reading', step: (n, all) => `${n} of ${all}`,
    done: 'The shop is closing!', doneBody: { more: 'What counts isn’t how big the coins are, or how many. It’s what they’re worth together.', pay: 'Start with the biggest number that still fits. Then it takes fewer coins.', change: 'To give change, count on from the price to what was paid.' },
    again: 'Once more', then: { more: 'Now go shopping', pay: 'Now you sell', change: 'Back to comparing' }, note: 'US coins, drawn simply: 1, 5, 10 and 25 cents.',
  },
  he: {
    part: 'במה משחקים', parts: { more: 'למי יש יותר?', pay: 'לשלם', change: 'לתת עודף' },
    more: 'באיזה צד יש יותר כסף?', left: 'שמאל', right: 'ימין', same: 'אותו דבר', coin: (v) => `מטבע, ${v}`, holds: (hand, coins) => `${hand}: ${coins}`,
    slips: {
      size: 'המטבע הזה גדול יותר, אבל שווה פחות. הסתכלו על המספרים.', many: 'יש שם יותר מטבעות. אבל כמה הם שווים ביחד?',
      number: 'יש שם מטבע עם המספר הכי גבוה. עכשיו חברו את הצד השני.', same: 'חברו את שני הצדדים, מטבע אחרי מטבע.', count: 'לא בדיוק. חברו את שני הצדדים, מטבע אחרי מטבע.',
    },
    pay: (price) => `זה עולה ${price}. שלמו בדיוק.`, payHow: 'הקישו על מטבעות כדי לשים אותם על הדלפק.',
    change: (price, paid) => `זה עולה ${price}. הלקוח נתן ${paid}. כמה עודף מחזירים?`, changeHow: 'מתחילים מהמחיר וממשיכים לספור.',
    purse: 'הארנק שלכם', till: 'הקופה שלכם', counter: 'על הדלפק', back: 'להחזיר', empty: 'עוד אין כאן כלום', ready: 'סיימתי',
    over: (have, by) => `יש כאן ${have}. זה ${by} יותר מדי.`, under: (have, by) => `יש כאן ${have}. עוד חסר: ${by}.`,
    changeOver: (at, paid) => `סופרים מהמחיר ומגיעים ל־${at}. הלקוח נתן רק ${paid}.`, changeUnder: (at, paid) => `סופרים מהמחיר ומגיעים ל־${at}. ממשיכים עד ${paid}.`,
    soFar: (n) => `בינתיים: ${n}`, upTo: (n) => `עד ${n}`,
    yes: 'נכון!', told: 'הנה, ככה זה הולך.', sameWhy: (n) => `שני הצדדים שווים ${n}.`, moreWhy: (a, b) => `${a} זה יותר מ־${b}.`,
    payWhy: (s, n) => `${s} זה ${n}.`, fewer: (s) => `אפשר גם עם פחות מטבעות: ${s}.`, changeWhy: (from, steps, back) => `מתחילים מ־${from}: ${steps}. מחזירים ${back}.`,
    next: 'הלאה', say: 'הקריאו לי', stop: 'להפסיק להקריא', step: (n, all) => `${n} מתוך ${all}`,
    done: 'החנות נסגרת!', doneBody: { more: 'לא חשוב כמה המטבעות גדולים או כמה יש. חשוב כמה הם שווים ביחד.', pay: 'מתחילים מהמספר הכי גדול שעוד מתאים. ככה צריך פחות מטבעות.', change: 'כדי לתת עודף סופרים מהמחיר עד מה ששילמו.' },
    again: 'עוד פעם', then: { more: 'עכשיו לקניות', pay: 'עכשיו אתם מוכרים', change: 'חזרה להשוואה' }, note: 'מטבעות ישראליים בציור פשוט: 1, 2, 5 ו־10 שקלים.',
  },
  ar: {
    part: 'ماذا نلعب', parts: { more: 'من معه أكثر؟', pay: 'ادفع', change: 'أعد الباقي' },
    more: 'في أي جهة نقود أكثر؟', left: 'اليسار', right: 'اليمين', same: 'متساويتان', coin: (v) => `قطعة نقود، ${v}`, holds: (hand, coins) => `${hand}: ${coins}`,
    slips: {
      size: 'هذه القطعة أكبر حجمًا، لكن قيمتها أقل. انظر إلى الأرقام.', many: 'هناك قطع أكثر. لكن كم قيمتها معًا؟',
      number: 'هناك القطعة ذات الرقم الأعلى. اجمع الآن الجهة الأخرى.', same: 'اجمع الجهتين، قطعةً بعد قطعة.', count: 'ليس تمامًا. اجمع الجهتين، قطعةً بعد قطعة.',
    },
    pay: (price) => `الثمن ${price}. ادفع المبلغ بالضبط.`, payHow: 'انقر على القطع لتضعها على الطاولة.',
    change: (price, paid) => `الثمن ${price}. أعطى الزبون ${paid}. كم الباقي؟`, changeHow: 'ابدأ من الثمن وتابع العدّ.',
    purse: 'محفظتك', till: 'صندوقك', counter: 'على الطاولة', back: 'استرجع', empty: 'لا شيء هنا بعد', ready: 'انتهيت',
    over: (have, by) => `المجموع ${have}. هذا أكثر بـ ${by}.`, under: (have, by) => `المجموع ${have}. ما زال ينقص ${by}.`,
    changeOver: (at, paid) => `بالعدّ من الثمن وصلت إلى ${at}. الزبون أعطى ${paid} فقط.`, changeUnder: (at, paid) => `بالعدّ من الثمن وصلت إلى ${at}. تابع حتى ${paid}.`,
    soFar: (n) => `حتى الآن: ${n}`, upTo: (n) => `حتى ${n}`,
    yes: 'صحيح!', told: 'انظر، هكذا يكون الحل.', sameWhy: (n) => `قيمة كل جهة ${n}.`, moreWhy: (a, b) => `${a} أكثر من ${b}.`,
    payWhy: (s, n) => `${s} يساوي ${n}.`, fewer: (s) => `يمكن أيضًا بقطع أقل: ${s}.`, changeWhy: (from, steps, back) => `من ${from}: ${steps}. الباقي ${back}.`,
    next: 'التالي', say: 'اقرأ لي', stop: 'أوقف القراءة', step: (n, all) => `${n} من ${all}`,
    done: 'حان وقت إغلاق الدكان!', doneBody: { more: 'لا يهم حجم القطع ولا عددها. المهم قيمتها معًا.', pay: 'ابدأ بأكبر رقم ما زال مناسبًا. هكذا تحتاج إلى قطع أقل.', change: 'لتعيد الباقي، عُدّ من الثمن حتى المبلغ المدفوع.' },
    again: 'مرة أخرى', then: { more: 'الآن إلى الشراء', pay: 'الآن أنت البائع', change: 'عودة إلى المقارنة' }, note: 'هذه نقود خاصة باللعبة: 1 و2 و5 و10. لكل بلد نقوده.',
  },
  ru: {
    part: 'Во что играть', parts: { more: 'Где больше?', pay: 'Платить', change: 'Сдача' },
    more: 'С какой стороны больше денег?', left: 'Слева', right: 'Справа', same: 'Поровну', coin: (v) => `Монета, ${v}`, holds: (hand, coins) => `${hand}: ${coins}`,
    slips: {
      size: 'Эта монета больше по размеру, но стоит меньше. Посмотрите на числа.', many: 'Там больше монет. А сколько они стоят вместе?',
      number: 'Там монета с самым большим числом. Теперь сложите другую сторону.', same: 'Сложите обе стороны, монету за монетой.', count: 'Не совсем. Сложите обе стороны, монету за монетой.',
    },
    pay: (price) => `Это стоит ${price}. Заплатите ровно столько.`, payHow: 'Нажимайте на монеты, чтобы положить их на прилавок.',
    change: (price, paid) => `Это стоит ${price}. Покупатель дал ${paid}. Какая сдача?`, changeHow: 'Начните с цены и считайте дальше.',
    purse: 'Ваш кошелёк', till: 'Ваша касса', counter: 'На прилавке', back: 'Забрать', empty: 'Пока пусто', ready: 'Готово',
    over: (have, by) => `Здесь ${have}. Это на ${by} больше, чем нужно.`, under: (have, by) => `Здесь ${have}. Не хватает ещё ${by}.`,
    changeOver: (at, paid) => `Считаем от цены: получилось ${at}. А покупатель дал только ${paid}.`, changeUnder: (at, paid) => `Считаем от цены: пока ${at}. Считайте дальше, до ${paid}.`,
    soFar: (n) => `Пока: ${n}`, upTo: (n) => `До ${n}`,
    yes: 'Верно!', told: 'Смотрите, вот как это делается.', sameWhy: (n) => `С каждой стороны ${n}.`, moreWhy: (a, b) => `${a} больше, чем ${b}.`,
    payWhy: (s, n) => `${s} — это ${n}.`, fewer: (s) => `Можно и меньшим числом монет: ${s}.`, changeWhy: (from, steps, back) => `От ${from}: ${steps}. Сдача — ${back}.`,
    next: 'Дальше', say: 'Прочитать вслух', stop: 'Остановить чтение', step: (n, all) => `${n} из ${all}`,
    done: 'Магазин закрывается!', doneBody: { more: 'Важно не то, какого размера монеты и сколько их. Важно, сколько они стоят вместе.', pay: 'Начинайте с самого большого числа, которое ещё подходит. Так нужно меньше монет.', change: 'Чтобы дать сдачу, считайте от цены до суммы, которую дали.' },
    again: 'Ещё раз', then: { more: 'Теперь за покупками', pay: 'Теперь вы продаёте', change: 'Снова сравнивать' }, note: 'Российские монеты, нарисованы просто: 1, 2, 5 и 10 рублей.',
  },
};
