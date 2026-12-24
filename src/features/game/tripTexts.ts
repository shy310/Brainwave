import type { Locale } from '@shared/locales';
import type { Miss, Phrase, Reading } from '@shared/tripGame';

export interface TripTexts {
  mode: string; modes: { draw: string; read: string }; step: (n: number, all: number) => string;
  home: string; tree: string; time: string; distance: string; now: (s: number) => string; metres: (m: string) => string;
  /** Drawing */
  draw: string; drawBody: string; watch: string; watchAgain: string; walk: string; point: (s: number) => string; graph: string; wave: string; yours: string;
  walked: (places: readonly number[]) => string; fits: string; miss: (m: Miss) => string; show: string; shown: string;
  /** Reading */
  read: string; readBody: string; tell: (story: readonly Phrase[]) => string; yes: string; no: string; why: Record<Reading, string>;
  next: string; result: string; done: (n: number, all: number) => string; doneBody: { draw: string; read: string }; again: string; toRead: string; toDraw: string; lesson: string;
}

const g = (s: string | number) => `\u2066${s}\u2069`;
const teller = (words: Record<Phrase, string>, then: string) => (story: readonly Phrase[]) => {
  const s = story.map((p) => words[p]).join(then);
  return `${s[0].toUpperCase()}${s.slice(1)}.`;
};
/** Russian: 1 секунда, 2 секунды, 5 секунд. */
const metresRu = (n: number) => (n === 1 ? 'метре' : 'метрах');

export const TRIP_TEXTS: Record<Locale, TripTexts> = {
  en: {
    mode: 'What to do', modes: { draw: 'Draw the graph', read: 'Read the graph' }, step: (n, all) => `${n} of ${all}`,
    home: 'Home', tree: 'Tree', time: 'Seconds', distance: 'Metres from home', now: (s) => `${s} s`, metres: (m) => `${m} m`,
    draw: 'Watch Wave walk. Then draw it.', drawBody: 'For every second, drag the point to how far from home Wave was.', watch: 'Watch Wave walk', watchAgain: 'Watch again', walk: 'Walk my graph', point: (s) => `After ${s} s`, graph: 'Your graph', wave: 'Wave', yours: 'Your graph',
    walked: (p) => `Wave’s walk: ${p.map((m, s) => `after ${s} s at ${m} m`).join(', ')}.`, fits: 'Your graph walks just like Wave.',
    miss: (m) => (m.kind === 'start' ? `Wave started ${m.want} m from home. Your graph starts at ${m.got} m.` : m.kind === 'stand' ? `From ${m.from} to ${m.to} s Wave stood still. Time goes on but the distance doesn’t change, so the line stays level.` : m.kind === 'back' ? `From ${m.from} to ${m.to} s Wave walked back home. The distance gets smaller, so the line goes down.` : m.kind === 'away' ? `From ${m.from} to ${m.to} s Wave walked away from home. The distance grows, so the line goes up.` : `After ${m.at} s Wave was at ${m.want} m. Your graph says ${m.got} m.`),
    show: 'Show me', shown: 'The yellow line is Wave’s walk. Compare it with yours.',
    read: 'Which walk is this?', readBody: 'Read the graph, then choose. After that, Wave walks it.',
    tell: teller({ awaySlow: 'walks slowly towards the tree', awayFast: 'runs towards the tree', still: 'stands still', backSlow: 'walks slowly towards home', backFast: 'runs towards home', hillUp: 'walks up a hill', hillSteep: 'climbs a steep hill', hillFlat: 'walks along flat ground', hillDown: 'walks down a hill', hillCliff: 'runs down a steep hill', faster: 'gets faster and faster', same: 'keeps the same speed', slower: 'gets slower and slower' }, ', then '),
    yes: 'Right!', no: 'Not this one.',
    why: { right: 'Level means standing still. The steeper the line, the faster the walk. Down means towards home.', hill: 'It looks like a hill, but the path is flat. The line going up only says: further from home.', speed: 'High doesn’t mean fast, it means far from home. How fast, you see from how steep the line is.', swap: 'Look at how steep the line is: steep is fast, gentle is slow.', turn: 'Up is away from home, down is towards home.' },
    next: 'Next', result: 'Finish', done: (n, all) => `${n} of ${all} at the first try`, doneBody: { draw: 'Level is a break, steep is fast, down is the way home. That’s how to read any distance–time graph.', read: 'A graph isn’t a picture of the path. It tells how far, second by second.' }, again: 'Once more', toRead: 'Now read graphs', toDraw: 'Draw a walk', lesson: 'Watch the lesson about walks',
  },
  he: {
    mode: 'מה עושים', modes: { draw: 'מציירים גרף', read: 'קוראים גרף' }, step: (n, all) => `${n} מתוך ${all}`,
    home: 'בית', tree: 'עץ', time: 'שניות', distance: 'מטרים מהבית', now: (s) => g(`${s} s`), metres: (m) => g(`${m} m`),
    draw: 'צפו בהליכה של Wave, ואז ציירו אותה.', drawBody: 'לכל שנייה גוררים את הנקודה למרחק מהבית שבו Wave היה.', watch: 'לצפות בהליכה', watchAgain: 'לצפות שוב', walk: 'ללכת לפי הגרף שלי', point: (s) => (s === 1 ? 'אחרי שנייה אחת' : `אחרי ${s} שניות`), graph: 'הגרף שלך', wave: 'Wave', yours: 'הגרף שלך',
    walked: (p) => `ההליכה של Wave: ${p.map((m, s) => `בשנייה ${s} במרחק ${m} מטר`).join(', ')}.`, fits: 'הגרף שלך הולך בדיוק כמו Wave.',
    miss: (m) => (m.kind === 'start' ? `ההליכה של Wave התחילה במרחק ${m.want} מטר מהבית. הגרף שלך מתחיל ב־${m.got} מטר.` : m.kind === 'stand' ? `משנייה ${m.from} עד ${m.to} Wave עמד במקום. הזמן עובר והמרחק לא משתנה, ולכן הקו נשאר ישר ומאוזן.` : m.kind === 'back' ? `משנייה ${m.from} עד ${m.to} Wave הלך בחזרה הביתה. המרחק קטן, ולכן הקו יורד.` : m.kind === 'away' ? `משנייה ${m.from} עד ${m.to} Wave התרחק מהבית. המרחק גדל, ולכן הקו עולה.` : `בשנייה ${m.at} Wave היה במרחק ${m.want} מטר. לפי הגרף שלך: ${m.got} מטר.`),
    show: 'להראות לי', shown: 'הקו הצהוב הוא ההליכה של Wave. אפשר להשוות אותו לקו שלך.',
    read: 'איזו הליכה זאת?', readBody: 'קוראים את הגרף ובוחרים. אחר כך Wave הולך לפיו.',
    tell: teller({ awaySlow: 'הליכה לאט לכיוון העץ', awayFast: 'ריצה לכיוון העץ', still: 'עמידה במקום', backSlow: 'הליכה לאט לכיוון הבית', backFast: 'ריצה לכיוון הבית', hillUp: 'עלייה על גבעה', hillSteep: 'טיפוס על גבעה תלולה', hillFlat: 'הליכה בשטח ישר', hillDown: 'ירידה מגבעה', hillCliff: 'ריצה במורד תלול', faster: 'תנועה שהולכת ונעשית מהירה', same: 'תנועה במהירות קבועה', slower: 'תנועה שהולכת ונעשית איטית' }, ', אחר כך '),
    yes: 'נכון!', no: 'לא זאת.',
    why: { right: 'קו מאוזן הוא עמידה במקום. ככל שהקו תלול יותר, ההליכה מהירה יותר. קו יורד הוא בחזרה הביתה.', hill: 'זה נראה כמו גבעה, אבל השביל ישר. קו שעולה אומר רק: רחוק יותר מהבית.', speed: 'גבוה זה לא מהיר, זה רחוק מהבית. את המהירות רואים לפי כמה הקו תלול.', swap: 'שימו לב כמה הקו תלול: תלול זה מהר, מתון זה לאט.', turn: 'למעלה זה להתרחק מהבית, למטה זה לחזור אליו.' },
    next: 'הבא', result: 'סיום', done: (n, all) => `${n} מתוך ${all} בניסיון הראשון`, doneBody: { draw: 'קו מאוזן הוא הפסקה, קו תלול הוא מהר, וקו יורד הוא הדרך הביתה. כך קוראים כל גרף של מרחק וזמן.', read: 'גרף הוא לא ציור של השביל. הוא מספר כמה רחוק, שנייה אחר שנייה.' }, again: 'עוד פעם', toRead: 'עכשיו קוראים גרפים', toDraw: 'לצייר הליכה', lesson: 'לצפות בשיעור על הליכות',
  },
  ar: {
    mode: 'ماذا تفعل', modes: { draw: 'ارسم المنحنى', read: 'اقرأ المنحنى' }, step: (n, all) => `${n} من ${all}`,
    home: 'البيت', tree: 'الشجرة', time: 'الثواني', distance: 'الأمتار عن البيت', now: (s) => g(`${s} s`), metres: (m) => g(`${m} m`),
    draw: 'شاهد Wave يمشي، ثم ارسم مشيته.', drawBody: 'لكل ثانية اسحب النقطة إلى بُعد Wave عن البيت.', watch: 'شاهد Wave يمشي', watchAgain: 'شاهد مرة أخرى', walk: 'امشِ حسب منحناي', point: (s) => (s === 0 ? 'في البداية' : `عند الثانية ${s}`), graph: 'منحناك', wave: 'Wave', yours: 'منحناك',
    walked: (p) => `مشية Wave: ${p.map((m, s) => `عند الثانية ${s} على بُعد ${m} م`).join('، ')}.`, fits: 'منحناك يمشي مثل Wave تمامًا.',
    miss: (m) => (m.kind === 'start' ? `بدأ Wave على بُعد ${m.want} م من البيت، ومنحناك يبدأ عند ${m.got} م.` : m.kind === 'stand' ? `من الثانية ${m.from} إلى ${m.to} وقف Wave في مكانه. الوقت يمضي والمسافة لا تتغير، لذلك يبقى الخط أفقيًا.` : m.kind === 'back' ? `من الثانية ${m.from} إلى ${m.to} عاد Wave نحو البيت. المسافة تصغر، لذلك ينزل الخط.` : m.kind === 'away' ? `من الثانية ${m.from} إلى ${m.to} ابتعد Wave عن البيت. المسافة تكبر، لذلك يصعد الخط.` : `عند الثانية ${m.at} كان Wave على بُعد ${m.want} م، ومنحناك يقول ${m.got} م.`),
    show: 'أرني', shown: 'الخط الأصفر هو مشية Wave. قارنه بخطك.',
    read: 'أي مشية هذه؟', readBody: 'اقرأ المنحنى ثم اختر. بعد ذلك يمشي Wave حسبه.',
    tell: teller({ awaySlow: 'يمشي ببطء نحو الشجرة', awayFast: 'يركض نحو الشجرة', still: 'يقف في مكانه', backSlow: 'يمشي ببطء نحو البيت', backFast: 'يركض نحو البيت', hillUp: 'يصعد تلة', hillSteep: 'يتسلق تلة شديدة الانحدار', hillFlat: 'يمشي على أرض مستوية', hillDown: 'ينزل من تلة', hillCliff: 'يركض نازلًا منحدرًا شديدًا', faster: 'تزداد سرعته شيئًا فشيئًا', same: 'يحافظ على السرعة نفسها', slower: 'تقل سرعته شيئًا فشيئًا' }, '، ثم '),
    yes: 'صحيح!', no: 'ليست هذه.',
    why: { right: 'الخط الأفقي وقوف. وكلما اشتد ميل الخط كانت الحركة أسرع. والخط النازل عودة نحو البيت.', hill: 'يبدو مثل تلة، لكن الطريق مستوٍ. صعود الخط يعني فقط: أبعد عن البيت.', speed: 'الارتفاع لا يعني السرعة، بل البعد عن البيت. أما السرعة فتراها من ميل الخط.', swap: 'انظر إلى ميل الخط: الميل الشديد سريع، والميل الخفيف بطيء.', turn: 'الصعود ابتعاد عن البيت، والنزول عودة إليه.' },
    next: 'التالي', result: 'إنهاء', done: (n, all) => `${n} من ${all} من المحاولة الأولى`, doneBody: { draw: 'الأفقي استراحة، والميل الشديد سرعة، والنازل طريق العودة. هكذا تقرأ أي منحنى للمسافة والزمن.', read: 'المنحنى ليس صورة للطريق، بل يخبرك كم البعد ثانية بعد ثانية.' }, again: 'مرة أخرى', toRead: 'اقرأ المنحنيات الآن', toDraw: 'ارسم مشية', lesson: 'شاهد الدرس عن المشي',
  },
  ru: {
    mode: 'Что делать', modes: { draw: 'Нарисовать', read: 'Прочитать' }, step: (n, all) => `${n} из ${all}`,
    home: 'Дом', tree: 'Дерево', time: 'Секунды', distance: 'Метры от дома', now: (s) => `${s} с`, metres: (m) => `${m.replace('.', ',')} м`,
    draw: 'Как шёл Wave? Нарисуйте.', drawBody: 'Для каждой секунды перетащите точку: как далеко от дома был Wave.', watch: 'Посмотреть', watchAgain: 'Ещё раз', walk: 'Пройти мой график', point: (s) => (s === 0 ? 'В начале' : `Секунда ${s}`), graph: 'Ваш график', wave: 'Wave', yours: 'Ваш график',
    walked: (p) => `Путь Wave: ${p.map((m, s) => `секунда ${s} — ${m} м`).join(', ')}.`, fits: 'Ваш график идёт точно как Wave.',
    miss: (m) => (m.kind === 'start' ? `Wave начал в ${m.want} ${metresRu(m.want)} от дома, а ваш график начинается с ${m.got} м.` : m.kind === 'stand' ? `С ${m.from}-й по ${m.to}-ю секунду Wave стоял. Время идёт, а расстояние не меняется, поэтому линия горизонтальна.` : m.kind === 'back' ? `С ${m.from}-й по ${m.to}-ю секунду Wave возвращался домой. Расстояние уменьшается, поэтому линия идёт вниз.` : m.kind === 'away' ? `С ${m.from}-й по ${m.to}-ю секунду Wave уходил от дома. Расстояние растёт, поэтому линия идёт вверх.` : `На ${m.at}-й секунде Wave был в ${m.want} ${metresRu(m.want)} от дома, а на вашем графике ${m.got} м.`),
    show: 'Покажите', shown: 'Жёлтая линия — путь Wave. Сравните её со своей.',
    read: 'Какая это прогулка?', readBody: 'Прочитайте график и выберите. Потом Wave пройдёт по нему.',
    tell: teller({ awaySlow: 'медленно идёт к дереву', awayFast: 'бежит к дереву', still: 'стоит на месте', backSlow: 'медленно идёт к дому', backFast: 'бежит к дому', hillUp: 'поднимается на холм', hillSteep: 'взбирается на крутой холм', hillFlat: 'идёт по ровному месту', hillDown: 'спускается с холма', hillCliff: 'сбегает с крутого холма', faster: 'движется всё быстрее', same: 'движется с одной скоростью', slower: 'движется всё медленнее' }, ', потом '),
    yes: 'Верно!', no: 'Не эта.',
    why: { right: 'Горизонтальная линия — остановка. Чем круче линия, тем быстрее движение. Вниз — значит к дому.', hill: 'Похоже на холм, но дорожка ровная. Линия вверх говорит только одно: дальше от дома.', speed: 'Высоко — не значит быстро, это значит далеко от дома. Скорость видна по тому, насколько линия крутая.', swap: 'Посмотрите, насколько линия крутая: круто — быстро, полого — медленно.', turn: 'Вверх — прочь от дома, вниз — к дому.' },
    next: 'Дальше', result: 'Закончить', done: (n, all) => `${n} из ${all} с первой попытки`, doneBody: { draw: 'Горизонтально — остановка, круто — быстро, вниз — дорога домой. Так читают любой график расстояния и времени.', read: 'График — не рисунок дорожки. Он рассказывает, как далеко, секунда за секундой.' }, again: 'Ещё раз', toRead: 'Теперь читать графики', toDraw: 'Нарисовать прогулку', lesson: 'Посмотреть урок о прогулках',
  },
};
