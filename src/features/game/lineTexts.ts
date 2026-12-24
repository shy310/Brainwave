import type { Locale } from '@shared/locales';
import { inline, tenthsOf, type LineMark, type LineMiss, type LineNumber, type LinePart } from '@shared/line';

export interface LineTexts {
  part: string; parts: Record<LinePart, string>;
  ask: string; how: string; line: string; at: (percent: number, from: string, to: string) => string;
  cut: string; here: string; next: string; result: string; step: (n: number, all: number) => string; again1: string;
  mark: Record<LineMark, string>; miss: Record<LineMiss, (x: LineNumber) => string>;
  /** How to find the place, for exactly this number. */ why: (x: LineNumber) => string;
  same: string; yours: string; place: string;
  done: (n: number, all: number) => string; doneBody: Record<LinePart, string>; again: string; then: Record<LinePart, string>; math: string;
}

/** A number inside a sentence keeps its own order, also between Hebrew and Arabic words. */
const say = (s: string | number) => `\u2066${s}\u2069`;
const num = (x: LineNumber) => say(inline(x));
const part1 = (x: LineNumber) => say(`${x.n < 0 ? '−' : ''}1/${x.d}`);
const hundredths = (x: LineNumber) => Math.round(Math.abs(x.n / x.d) * 100);
const tenth = (n: number, comma = false) => say(comma ? `0,${n}` : `0.${n}`);

export const LINE_TEXTS: Record<Locale, LineTexts> = {
  en: {
    part: 'What to place', parts: { fractions: 'Fractions', above: 'Past 1', names: 'Decimals and %', below: 'Below 0' },
    ask: 'Where does it belong?', how: 'Tap the line, or drag Wave along it.', line: 'Place on the line', at: (p, a, b) => `${p}% of the way from ${a} to ${b}`,
    cut: 'Show the parts', here: 'Here!', next: 'Next', result: 'See all six', step: (n, all) => `${n} of ${all}`, again1: 'Once more',
    mark: { right: 'Right on it!', close: 'Close!', far: 'Not there yet.' },
    miss: {
      line: (x) => `This line goes to 2, not to 1. For ${num(x)}, look between 0 and 1 first.`,
      sign: (x) => (x.n < 0 ? `Mind the minus: ${num(x)} is on the left of 0.` : `${num(x)} has no minus, so it is on the right of 0.`),
      tenth: (x) => `That’s ten times as much. ${num(x)} is less than one tenth.`,
      small: (x) => `A big number below doesn’t make it big: cut into ${x.d} parts, each part is small.`,
      end: () => 'That’s as far from 1 as it should be from 0. Start counting at 0.',
      less: () => 'It’s less than that: go further left.', more: () => 'It’s more than that: go further right.',
    },
    why: (x) => {
      const { tenths: t, hundredths: h } = tenthsOf(x), neg = x.n < 0;
      if (x.as === 'fraction' || x.as === 'mixed') {
        const n = Math.abs(x.n);
        if (n === x.d) return `Cut from 0 to 1 into ${x.d} equal parts. All ${n} of them make exactly 1.`;
        return n > x.d ? `Cut every whole into ${x.d} equal parts. ${x.d} parts make 1, and ${n - x.d} more ${n - x.d === 1 ? 'gets' : 'get'} you to ${num(x)}.`
          : `Cut from 0 to ${neg ? say('−1') : 1} into ${x.d} equal parts. Each is ${part1(x)}. ${n === 1 ? 'You need just one.' : `Count ${n} of them.`}`;
      }
      const start = x.as === 'percent' ? `${num(x)} means ${hundredths(x)} out of 100. ` : '', way = neg ? ', to the left of 0' : '';
      if (!h) return `${start}${x.as === 'percent' ? 'That’s' : `${num(x)} is`} ${t} ${t === 1 ? 'tenth' : 'tenths'}${way}.`;
      if (!t) return `${start}That’s less than one tenth: ${h === 5 ? 'halfway' : `${h} small steps out of ten`} between 0 and ${tenth(1)}.`;
      return `${start}${t} ${t === 1 ? 'tenth' : 'tenths'} and ${h} hundredths: ${h === 5 ? 'halfway ' : ''}between ${neg ? say(`−0.${t}`) : tenth(t)} and ${neg ? say(`−0.${t + 1}`) : tenth(t + 1)}.`;
    },
    same: 'The same place:', yours: 'Yours', place: 'Its place',
    done: (n, all) => `${n} of ${all} right on it`, again: 'Six more',
    doneBody: { fractions: 'The number below says how many parts. The number above says how many of them you count.', above: 'A fraction can be more than 1. It just keeps counting past it.', names: 'A fraction, a decimal and a percentage can all stand in the same place.', below: 'Left of 0 it’s a mirror: the same distance, the other way.' },
    then: { fractions: 'Now past 1', above: 'Now decimals and %', names: 'Now below 0', below: 'Back to fractions' }, math: 'Work with fractions in the maths workspace',
  },
  he: {
    part: 'מה לשים על הציר', parts: { fractions: 'שברים', above: 'מעבר ל־1', names: 'עשרוניים ואחוזים', below: 'מתחת ל־0' },
    ask: 'איפה המקום שלו?', how: 'אפשר ללחוץ על הציר או לגרור את Wave.', line: 'מקום על הציר', at: (p, a, b) => `${p}% מהדרך מ־${say(a)} עד ${say(b)}`,
    cut: 'להראות חלקים', here: 'כאן!', next: 'הלאה', result: 'לראות את כל השישה', step: (n, all) => `${n} מתוך ${all}`, again1: 'שוב פעם אחת',
    mark: { right: 'בדיוק במקום!', close: 'קרוב!', far: 'עדיין לא שם.' },
    miss: {
      line: (x) => `הציר הזה מגיע עד 2, לא עד 1. את ${num(x)} מחפשים קודם בין 0 ל־1.`,
      sign: (x) => (x.n < 0 ? `שימו לב למינוס: ${num(x)} נמצא משמאל ל־0.` : `ל־${num(x)} אין מינוס, ולכן הוא מימין ל־0.`),
      tenth: (x) => `זה פי עשרה. ${num(x)} קטן מעשירית אחת.`,
      small: (x) => `מספר גדול למטה לא עושה שבר גדול: כשמחלקים ל־${x.d} חלקים, כל חלק קטן.`,
      end: () => 'זה המרחק מ־1, וצריך אותו מ־0. מתחילים לספור מ־0.',
      less: () => 'הוא קטן יותר: צריך לזוז שמאלה.', more: () => 'הוא גדול יותר: צריך לזוז ימינה.',
    },
    why: (x) => {
      const { tenths: t, hundredths: h } = tenthsOf(x), neg = x.n < 0;
      const tens = t === 1 ? 'עשירית אחת' : t === 2 ? 'שתי עשיריות' : `${t} עשיריות`;
      if (x.as === 'fraction' || x.as === 'mixed') {
        const n = Math.abs(x.n);
        if (n === x.d) return `מחלקים את הדרך מ־0 עד 1 ל־${x.d} חלקים שווים. כל ה־${n} ביחד הם בדיוק 1.`;
        return n > x.d ? `מחלקים כל שלם ל־${x.d} חלקים שווים. ${x.d} חלקים הם 1, ועם עוד ${n - x.d === 1 ? 'חלק אחד' : n - x.d === 2 ? 'שני חלקים' : `${n - x.d} חלקים`} מגיעים ל־${num(x)}.`
          : `מחלקים את הדרך מ־0 עד ${neg ? say('−1') : 1} ל־${x.d} חלקים שווים. כל חלק הוא ${part1(x)}. ${n === 1 ? 'צריך רק אחד.' : n === 2 ? 'סופרים שניים.' : `סופרים ${n} כאלה.`}`;
      }
      const start = x.as === 'percent' ? `${num(x)} הם ${hundredths(x)} מתוך 100. ` : '', way = neg ? ', משמאל ל־0' : '';
      if (!h) return `${start}${x.as === 'percent' ? 'כלומר' : `${num(x)} הם`} ${tens}${way}.`;
      if (!t) return `${start}זה פחות מעשירית אחת: ${h === 5 ? 'באמצע הדרך' : `${h} צעדים קטנים מתוך עשרה`} בין 0 ל־${tenth(1)}.`;
      return `${start}${tens} ו־${h} מאיות: ${h === 5 ? 'באמצע ' : ''}בין ${neg ? say(`−0.${t}`) : tenth(t)} ל־${neg ? say(`−0.${t + 1}`) : tenth(t + 1)}.`;
    },
    same: 'אותו מקום:', yours: 'שלכם', place: 'המקום שלו',
    done: (n, all) => `${n} מתוך ${all} בדיוק במקום`, again: 'עוד שישה',
    doneBody: { fractions: 'המספר למטה אומר לכמה חלקים מחלקים. המספר למעלה אומר כמה מהם סופרים.', above: 'שבר יכול להיות גדול מ־1. פשוט ממשיכים לספור.', names: 'שבר, מספר עשרוני ואחוז יכולים לעמוד באותו מקום.', below: 'משמאל ל־0 זה כמו במראה: אותו מרחק, לצד השני.' },
    then: { fractions: 'עכשיו מעבר ל־1', above: 'עכשיו עשרוניים ואחוזים', names: 'עכשיו מתחת ל־0', below: 'חזרה לשברים' }, math: 'לפתור תרגילי שברים במחברת המתמטיקה',
  },
  ar: {
    part: 'ماذا تضع على الخط', parts: { fractions: 'كسور', above: 'بعد 1', names: 'عشرية ونسب', below: 'تحت الصفر' },
    ask: 'أين مكانه؟', how: 'اضغط على الخط أو اسحب Wave.', line: 'المكان على الخط', at: (p, a, b) => `${p}% من الطريق من ${say(a)} إلى ${say(b)}`,
    cut: 'أظهر الأجزاء', here: 'هنا!', next: 'التالي', result: 'شاهد الستة كلها', step: (n, all) => `${n} من ${all}`, again1: 'مرة أخرى',
    mark: { right: 'في مكانه تمامًا!', close: 'قريب!', far: 'ليس هناك بعد.' },
    miss: {
      line: (x) => `هذا الخط يصل إلى 2 وليس إلى 1. ابحث عن ${num(x)} بين 0 و1 أولًا.`,
      sign: (x) => (x.n < 0 ? `انتبه إلى إشارة السالب: ${num(x)} على يسار 0.` : `${num(x)} بلا إشارة سالب، لذلك هو على يمين 0.`),
      tenth: (x) => `هذا أكبر بعشر مرات. ${num(x)} أصغر من عُشر واحد.`,
      small: (x) => `العدد الكبير في الأسفل لا يجعل الكسر كبيرًا: عند التقسيم إلى أجزاء عددها ${x.d} يكون كل جزء صغيرًا.`,
      end: () => 'هذه هي المسافة من 1، والمطلوب المسافة من 0. ابدأ العدّ من 0.',
      less: () => 'هو أصغر من ذلك: تحرّك إلى اليسار.', more: () => 'هو أكبر من ذلك: تحرّك إلى اليمين.',
    },
    why: (x) => {
      const { tenths: t, hundredths: h } = tenthsOf(x), neg = x.n < 0;
      const tens = t === 1 ? 'عُشر واحد' : t === 2 ? 'عُشران' : `${t} أعشار`;
      if (x.as === 'fraction' || x.as === 'mixed') {
        const n = Math.abs(x.n), more = n - x.d;
        if (n === x.d) return `قسّم المسافة من 0 إلى 1 إلى أجزاء متساوية عددها ${x.d}. كلها معًا تساوي 1 تمامًا.`;
        return n > x.d ? `قسّم كل عدد صحيح إلى أجزاء متساوية عددها ${x.d}. هذه الأجزاء معًا تساوي 1، ومع ${more === 1 ? 'جزء آخر' : more === 2 ? 'جزأين آخرين' : `${more} أجزاء أخرى`} تصل إلى ${num(x)}.`
          : `قسّم المسافة من 0 إلى ${neg ? say('−1') : 1} إلى أجزاء متساوية عددها ${x.d}. كل جزء هو ${part1(x)}. ${n === 1 ? 'تحتاج إلى جزء واحد فقط.' : n === 2 ? 'عُدّ جزأين منها.' : `عُدّ ${n} منها.`}`;
      }
      const start = x.as === 'percent' ? `${num(x)} تعني ${hundredths(x)} من 100. ` : '', way = neg ? '، على يسار 0' : '';
      if (!h) return `${start}${x.as === 'percent' ? 'أي' : `${num(x)} هو`} ${tens}${way}.`;
      if (!t) return `${start}هذا أقل من عُشر واحد: ${h === 5 ? 'في منتصف الطريق' : `${h} خطوات صغيرة من عشر`} بين 0 و${tenth(1)}.`;
      return `${start}${tens} و${h} أجزاء من مئة: ${h === 5 ? 'في المنتصف ' : ''}بين ${neg ? say(`−0.${t}`) : tenth(t)} و${neg ? say(`−0.${t + 1}`) : tenth(t + 1)}.`;
    },
    same: 'المكان نفسه:', yours: 'مكانك', place: 'مكانه',
    done: (n, all) => `${n} من ${all} في مكانها تمامًا`, again: 'ستة أخرى',
    doneBody: { fractions: 'العدد في الأسفل يقول كم جزءًا نقسّم. والعدد في الأعلى يقول كم جزءًا نعدّ.', above: 'يمكن أن يكون الكسر أكبر من 1. نواصل العدّ بعده فقط.', names: 'الكسر والعدد العشري والنسبة المئوية قد تقف كلها في المكان نفسه.', below: 'يسار 0 مثل المرآة: المسافة نفسها في الجهة الأخرى.' },
    then: { fractions: 'الآن بعد 1', above: 'الآن العشرية والنسب', names: 'الآن تحت الصفر', below: 'العودة إلى الكسور' }, math: 'حلّ تمارين الكسور في دفتر الرياضيات',
  },
  ru: {
    part: 'Что ставить', parts: { fractions: 'Дроби', above: 'Больше 1', names: 'Десятичные и %', below: 'Меньше 0' },
    ask: 'Где его место?', how: 'Нажмите на прямую или потяните Wave.', line: 'Место на прямой', at: (p, a, b) => `${p}% пути от ${a} до ${b}`,
    cut: 'Показать части', here: 'Здесь!', next: 'Дальше', result: 'Посмотреть все шесть', step: (n, all) => `${n} из ${all}`, again1: 'Ещё раз',
    mark: { right: 'Точно на месте!', close: 'Близко!', far: 'Пока не там.' },
    miss: {
      line: (x) => `Эта прямая идёт до 2, а не до 1. Число ${ruNum(x)} сначала ищите между 0 и 1.`,
      sign: (x) => (x.n < 0 ? `Обратите внимание на минус: ${ruNum(x)} стоит слева от 0.` : `У ${ruNum(x)} нет минуса, значит, оно справа от 0.`),
      tenth: (x) => `Это в десять раз больше. ${ruNum(x)} меньше одной десятой.`,
      small: (x) => `Большое число внизу не делает дробь большой: если частей ${x.d}, каждая из них маленькая.`,
      end: () => 'Это расстояние от 1, а нужно от 0. Начинайте считать с 0.',
      less: () => 'Число меньше: сдвиньтесь левее.', more: () => 'Число больше: сдвиньтесь правее.',
    },
    why: (x) => {
      const { tenths: t, hundredths: h } = tenthsOf(x), neg = x.n < 0;
      const tens = t === 1 ? 'одна десятая' : t === 2 ? 'две десятых' : `${t} десятых`;
      if (x.as === 'fraction' || x.as === 'mixed') {
        const n = Math.abs(x.n);
        if (n === x.d) return `Разделите путь от 0 до 1 на равные части, их ${x.d}. Все вместе — ровно 1.`;
        return n > x.d ? `Разделите каждое целое на равные части, их ${x.d}. Все вместе — это 1, а ещё ${n - x.d} приведут к ${ruNum(x)}.`.replace('ещё 1 приведут', 'ещё одна приведёт')
          : `Разделите путь от 0 до ${neg ? '−1' : 1} на равные части, их ${x.d}. Каждая — ${neg ? '−' : ''}1/${x.d}. ${n === 1 ? 'Нужна только одна.' : `Отсчитайте ${n}.`}`;
      }
      const start = x.as === 'percent' ? `${ruNum(x)} — это ${hundredths(x)} из 100. ` : '', way = neg ? ' слева от 0' : '';
      if (!h) return `${start}${x.as === 'percent' ? 'То есть' : `${ruNum(x)} — это`} ${tens}${way}.`;
      if (!t) return `${start}Это меньше одной десятой: ${h === 5 ? 'на полпути' : `${h} маленьких шагов из десяти`} между 0 и ${tenth(1, true)}.`;
      return `${start}${tens[0].toUpperCase()}${tens.slice(1)} и ${h} сотых: ${h === 5 ? 'посередине ' : ''}между ${neg ? `−0,${t}` : tenth(t, true)} и ${neg ? `−0,${t + 1}` : tenth(t + 1, true)}.`;
    },
    same: 'То же место:', yours: 'Ваше', place: 'Его место',
    done: (n, all) => `Точно на месте: ${n} из ${all}`, again: 'Ещё шесть',
    doneBody: { fractions: 'Число внизу говорит, на сколько частей делить. Число вверху — сколько из них отсчитать.', above: 'Дробь может быть больше 1. Просто считаем дальше.', names: 'Дробь, десятичное число и проценты могут стоять на одном месте.', below: 'Слева от 0 всё как в зеркале: то же расстояние, но в другую сторону.' },
    then: { fractions: 'Теперь больше 1', above: 'Теперь десятичные и %', names: 'Теперь меньше 0', below: 'Снова дроби' }, math: 'Решать примеры с дробями в математической тетради',
  },
};
function ruNum(x: LineNumber) { return inline(x, true); }
