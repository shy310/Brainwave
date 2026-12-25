// A twelfth lesson that comes with the app: why it's warm in summer. It starts with the fact that most answers
// can't explain, that the Earth is closest to the Sun in January, and refutes that answer openly:
// docs/nonstop/RESEARCH.md, "Cycle 60". Hours of daylight are worked out for each place on the longest and the shortest day.
import type { Locale } from '../locales.js';
import type { LessonDraft } from './lessons.js';

type Ask = [heading: string, prompt: string, options: [string, string, string], say: string, replies: [string, string, string]];
interface Words {
  title: string;
  hook: [chapter: string, heading: string, text: string, say: string];
  guess: Ask;
  lean: [chapter: string, heading: string, say: string];
  south: Ask;
  slant: [chapter: string, heading: string, high: string, low: string, say: string];
  hours: [heading: string, june: string, december: string, unit: string, values: [number, number], say: string];
  trap: [chapter: string, heading: string, seems: string, is: string, a: [string, string], b: [string, string], c: [string, string], say: string];
  recap: [chapter: string, heading: string, a: string, b: string, c: string, say: string];
  cards: { front: string; back: string }[];
}

const YEAR = [{ id: 'y', text: 'year' }];
/** Three rays, as far from each other on both sides: coming in low they cover twice as much ground. */
const HIGH = [14, 20, 26].map((x, i) => ({ id: `h${i + 1}`, shape: 'arrow' as const, x, y: 5, x2: x, y2: 34, color: 'yellow' as const }));
const LOW = [66, 78, 90].map((x, i) => ({ id: `l${i + 1}`, shape: 'arrow' as const, x: x - 26, y: 19, x2: x, y2: 34, color: 'yellow' as const }));
const lesson = (w: Words): LessonDraft => ({
  title: w.title,
  scenes: [
    { kind: 'hook', chapter: w.hook[0], heading: w.hook[1], items: [{ id: 'sun', icon: 'sun', text: w.hook[2] }], say: w.hook[3] },
    { kind: 'question', heading: w.guess[0], say: w.guess[3], question: { prompt: w.guess[1], options: w.guess[2], replies: w.guess[4], correctIndex: 1 } },
    { kind: 'sky', chapter: w.lean[0], heading: w.lean[1], items: YEAR, say: w.lean[2] },
    { kind: 'question', heading: w.south[0], keep: true, say: w.south[3], question: { prompt: w.south[1], options: w.south[2], replies: w.south[4], correctIndex: 2 } },
    { kind: 'board', chapter: w.slant[0], heading: w.slant[1], shapes: [
      ...HIGH, { id: 'small', shape: 'path', points: '14,37 26,37', color: 'red' }, { id: 'high', shape: 'text', label: w.slant[2], x: 20, y: 43 },
      ...LOW, { id: 'big', shape: 'path', points: '66,37 90,37', color: 'blue' }, { id: 'low', shape: 'text', label: w.slant[3], x: 78, y: 43 }], say: w.slant[4] },
    { kind: 'bars', heading: w.hours[0], items: [{ id: 'j', text: w.hours[1], value: w.hours[4][0], note: w.hours[3] }, { id: 'd', text: w.hours[2], value: w.hours[4][1], note: w.hours[3] }], say: w.hours[5] },
    { kind: 'compare', chapter: w.trap[0], heading: w.trap[1], columns: [w.trap[2], w.trap[3]], items: [{ id: 'x1', text: w.trap[4][0], note: w.trap[4][1] }, { id: 'x2', text: w.trap[5][0], note: w.trap[5][1] }, { id: 'x3', text: w.trap[6][0], note: w.trap[6][1] }], say: w.trap[7] },
    { kind: 'recap', chapter: w.recap[0], heading: w.recap[1], items: [{ id: 'r1', text: w.recap[2] }, { id: 'r2', text: w.recap[3] }, { id: 'r3', text: w.recap[4] }], say: w.recap[5] },
  ],
  cards: w.cards,
});

const en: Words = {
  title: 'Why is it warm in summer?',
  hook: ['The puzzle', 'Closest to the Sun, in January', 'And yet it’s winter in New York.',
    '{sun} Every year, at the beginning of January, the Earth is as close to the Sun as it gets. About five million kilometres closer than in July! And what do people in New York do? They put on a hat and gloves. So what’s going on?'],
  guess: ['Take a guess', 'What makes summer warm?', ['We’re closer to the Sun', 'The Earth leans', 'The Sun burns hotter'],
    'Before we look, take a guess. What makes summer warm?',
    ['Almost everybody says that. But then January would have to be the hottest month, everywhere. Try another one.', 'Yes. And in a moment you’ll see why that’s enough.', 'The Sun shines nearly the same all year. And while we’re cold, it’s summer in Australia. Try another one.']],
  lean: ['The leaning Earth', 'It always leans the same way',
    '{y} Here’s the Earth on its way around the Sun. The yellow tip is the North Pole. See how it leans? {june} In June, the north leans towards the Sun. {september} In September, it leans neither towards the Sun nor away from it. {december} And in December, the north leans away. Now look closely: the Earth never tips over. It always leans the same way. It’s only on the other side of the Sun.'],
  south: ['Your turn', 'It’s December. What’s the season in Australia?', ['Winter too', 'Spring', 'Summer'],
    'It’s December, and the north leans away from the Sun. So what’s the season in Australia, on the southern half?',
    ['When the north leans away, where does the south lean?', 'In spring neither half leans towards the Sun. But look at the picture: which half has the Sun now?', 'When the north leans away, the south leans towards the Sun. Christmas on the beach!']],
  slant: ['Why leaning helps', 'The same light, on more ground', 'high Sun', 'low Sun',
    'But why is it warmer when we lean towards the Sun? First, because of how the light comes in. {h1} When the Sun is high, {h2} its light {h3} comes nearly straight down. {small} All of it lands on a small piece of ground. {high} That’s summer at noon. {l1} When the Sun is low, {l2} the same light {l3} comes in at a slant. {big} Now it has to warm twice as much ground, {low} so every piece gets only half.'],
  hours: ['And for longer', 'New York, in June', 'New York, in December', 'hours of light', [15, 9],
    'And second, the Sun has more time. {j} In New York, the longest day in June has about fifteen hours of light. {d} The shortest one in December has only nine. So in summer the light is stronger, and it warms us for longer.'],
  trap: ['Careful', 'What many people believe', 'Many think', 'Really',
    ['In summer we’re closer to the Sun', 'We’re closest in January'], ['The Earth tips back and forth', 'It always leans the same way'], ['It’s summer everywhere at once', 'North and south take turns'],
    'Three things are easy to get wrong. {x1} Summer isn’t the time when we’re closest to the Sun. That’s in January. The way around the Sun is almost a perfect circle, even if many books draw it long and thin. {x2} The Earth doesn’t tip back and forth. It keeps leaning the same way, all year long. {x3} And summer never comes to the whole Earth at once. The two halves take turns.'],
  recap: ['To remember', 'So why hats in January?', 'The Earth leans, always the same way', 'The half that leans towards the Sun gets stronger light', 'And it gets it for more hours',
    'So why do people in New York wear hats when the Earth is closest to the Sun? {r1} Because the Earth leans, and in January the north leans away. {r2} The light comes in low and spreads out, {r3} and the days are short. A few million kilometres more or less hardly matter. The leaning does!'],
  cards: [
    { front: 'Why is it warm in summer?', back: 'Your half of the Earth leans towards the Sun: the light comes in more steeply, and the days are longer.' },
    { front: 'When is the Earth closest to the Sun?', back: 'At the beginning of January. So distance can’t be the reason for summer.' },
    { front: 'It’s winter in Europe. What’s the season in Australia, and why?', back: 'Summer. When the north leans away from the Sun, the south leans towards it.' },
  ],
};

const he: Words = {
  title: 'למה חם בקיץ?',
  hook: ['החידה', 'הכי קרוב לשמש, בינואר', 'ובכל זאת אצלנו חורף.',
    '{sun} בכל שנה, בתחילת ינואר, כדור הארץ נמצא הכי קרוב לשמש. בערך חמישה מיליון קילומטרים קרוב יותר מאשר ביולי! ומה אנחנו עושים אז? לובשים מעיל. אז מה קורה כאן?'],
  guess: ['מנחשים', 'מה עושה את הקיץ חם?', ['אנחנו קרובים יותר לשמש', 'כדור הארץ נוטה', 'השמש בוערת חזק יותר'],
    'לפני שמסתכלים, נחשו. מה עושה את הקיץ חם?',
    ['כמעט כולם אומרים את זה. אבל אז ינואר היה צריך להיות החודש הכי חם, בכל מקום. נסו משהו אחר.', 'כן. ועוד רגע תראו למה זה מספיק.', 'השמש מאירה כמעט אותו דבר כל השנה. וכשלנו קר, באוסטרליה קיץ. נסו משהו אחר.']],
  lean: ['כדור הארץ הנטוי', 'הוא תמיד נוטה לאותו כיוון',
    '{y} הנה כדור הארץ בדרך שלו סביב השמש. הקצה הצהוב הוא הקוטב הצפוני. רואים איך הוא נוטה? {june} ביוני הצפון נוטה אל השמש. {september} בספטמבר הוא לא נוטה אל השמש וגם לא ממנה. {december} ובדצמבר הצפון נוטה הרחק ממנה. עכשיו שימו לב: כדור הארץ אף פעם לא מתהפך. הוא תמיד נוטה לאותו כיוון. הוא רק נמצא בצד השני של השמש.'],
  south: ['עכשיו אתם', 'דצמבר. איזו עונה עכשיו באוסטרליה?', ['גם חורף', 'אביב', 'קיץ'],
    'דצמבר, והצפון נוטה הרחק מהשמש. אז איזו עונה עכשיו באוסטרליה, בחצי הדרומי?',
    ['כשהצפון נוטה הרחק מהשמש, לאן נוטה הדרום?', 'באביב אף חצי לא נוטה אל השמש. אבל הסתכלו בתמונה: איזה חצי פונה עכשיו אל השמש?', 'כשהצפון נוטה הרחק מהשמש, הדרום נוטה אליה. חנוכה על חוף הים!']],
  slant: ['למה הנטייה עוזרת', 'אותו אור, על יותר קרקע', 'שמש גבוהה', 'שמש נמוכה',
    'אבל למה חם יותר כשנוטים אל השמש? קודם כול, בגלל הדרך שבה האור מגיע. {h1} כשהשמש גבוהה, {h2} האור שלה {h3} מגיע כמעט ישר מלמעלה. {small} כולו נופל על חתיכת קרקע קטנה. {high} ככה זה בצהרי הקיץ. {l1} כשהשמש נמוכה, {l2} אותו אור {l3} מגיע באלכסון. {big} עכשיו הוא צריך לחמם פי שניים קרקע, {low} ולכן כל חתיכה מקבלת רק חצי.'],
  hours: ['וגם ליותר זמן', 'בישראל, ביוני', 'בישראל, בדצמבר', 'שעות אור', [14, 10],
    'ודבר שני: לשמש יש יותר זמן. {j} בישראל, ביום הארוך ביותר ביוני יש בערך ארבע עשרה שעות אור. {d} ביום הקצר ביותר בדצמבר יש רק עשר. אז בקיץ האור חזק יותר, והוא גם מחמם אותנו ליותר זמן.'],
  trap: ['זהירות', 'מה שהרבה אנשים חושבים', 'הרבה חושבים', 'באמת',
    ['בקיץ אנחנו קרובים יותר לשמש', 'הכי קרובים בינואר'], ['כדור הארץ מתנדנד הלוך ושוב', 'הוא תמיד נוטה לאותו כיוון'], ['קיץ בכל העולם ביחד', 'הצפון והדרום מתחלפים'],
    'בשלושה דברים קל לטעות. {x1} הקיץ הוא לא הזמן שבו אנחנו הכי קרובים לשמש. זה קורה בינואר. המסלול סביב השמש הוא כמעט עיגול מושלם, גם אם בהרבה ספרים מציירים אותו ארוך וצר. {x2} כדור הארץ לא מתנדנד הלוך ושוב. הוא נוטה לאותו כיוון כל השנה. {x3} והקיץ אף פעם לא מגיע לכל העולם ביחד. שני החצאים מתחלפים.'],
  recap: ['לזכור', 'אז למה מעיל בינואר?', 'כדור הארץ נוטה, תמיד לאותו כיוון', 'החצי שנוטה אל השמש מקבל אור חזק יותר', 'והוא מקבל אותו ליותר שעות',
    'אז למה אנחנו לובשים מעיל דווקא כשכדור הארץ הכי קרוב לשמש? {r1} כי כדור הארץ נוטה, ובינואר הצפון נוטה הרחק ממנה. {r2} האור מגיע נמוך ומתפזר, {r3} והימים קצרים. כמה מיליוני קילומטרים לכאן או לכאן כמעט לא משנים. הנטייה כן!'],
  cards: [
    { front: 'למה חם בקיץ?', back: 'החצי שלנו של כדור הארץ נוטה אל השמש: האור מגיע מגבוה יותר, והימים ארוכים יותר.' },
    { front: 'מתי כדור הארץ הכי קרוב לשמש?', back: 'בתחילת ינואר. לכן המרחק לא יכול להיות הסיבה לקיץ.' },
    { front: 'בישראל חורף. איזו עונה באוסטרליה, ולמה?', back: 'קיץ. כשהצפון נוטה הרחק מהשמש, הדרום נוטה אליה.' },
  ],
};

const ar: Words = {
  title: 'لماذا يكون الصيف حارًّا؟',
  hook: ['اللغز', 'أقرب ما نكون إلى الشمس، في يناير', 'ومع ذلك هو شتاء عندنا.',
    '{sun} في بداية يناير من كل عام تكون الأرض أقرب ما يكون إلى الشمس. أقرب بنحو خمسة ملايين كيلومتر مما هي عليه في يوليو! وماذا نفعل نحن حينها؟ نرتدي المعطف. فما الذي يحدث هنا؟'],
  guess: ['خمّن', 'ما الذي يجعل الصيف حارًّا؟', ['نكون أقرب إلى الشمس', 'الأرض مائلة', 'الشمس تشتعل بقوة أكبر'],
    'قبل أن ننظر، خمّن. ما الذي يجعل الصيف حارًّا؟',
    ['هذا ما يقوله الجميع تقريبًا. لكن كان يجب عندها أن يكون يناير أحرّ شهر، في كل مكان. جرّب إجابة أخرى.', 'نعم. وبعد لحظة سترى لماذا يكفي هذا.', 'الشمس تضيء بالقوة نفسها تقريبًا طوال السنة. وعندما نبرد نحن يكون الصيف في أستراليا. جرّب إجابة أخرى.']],
  lean: ['الأرض المائلة', 'تميل دائمًا إلى الجهة نفسها',
    '{y} هذه هي الأرض في طريقها حول الشمس. الطرف الأصفر هو القطب الشمالي. هل ترى كيف تميل؟ {june} في يونيو يميل الشمال نحو الشمس. {september} وفي سبتمبر لا يميل نحوها ولا بعيدًا عنها. {december} وفي ديسمبر يميل الشمال بعيدًا عنها. والآن دقّق النظر: الأرض لا تنقلب أبدًا. إنها تميل دائمًا إلى الجهة نفسها، لكنها صارت في الجانب الآخر من الشمس.'],
  south: ['دورك', 'نحن في ديسمبر. ما الفصل في أستراليا؟', ['شتاء أيضًا', 'ربيع', 'صيف'],
    'نحن في ديسمبر، والشمال يميل بعيدًا عن الشمس. فما الفصل في أستراليا، في النصف الجنوبي؟',
    ['عندما يميل الشمال بعيدًا، إلى أين يميل الجنوب؟', 'في الربيع لا يميل أي نصف نحو الشمس. لكن انظر إلى الصورة: أي نصف يواجه الشمس الآن؟', 'عندما يميل الشمال بعيدًا يميل الجنوب نحو الشمس. ديسمبر هناك وقت البحر!']],
  slant: ['لماذا يفيد الميل', 'الضوء نفسه على أرض أوسع', 'شمس عالية', 'شمس منخفضة',
    'لكن لماذا يكون الجو أدفأ عندما نميل نحو الشمس؟ أولًا، بسبب الطريقة التي يصل بها الضوء. {h1} عندما تكون الشمس عالية {h2} يصل ضوؤها {h3} من فوقنا مباشرة تقريبًا. {small} فيقع كله على قطعة صغيرة من الأرض. {high} هكذا يكون ظهر الصيف. {l1} وعندما تكون الشمس منخفضة {l2} يصل الضوء نفسه {l3} مائلًا. {big} فعليه الآن أن يدفئ ضعف المساحة، {low} ولا تنال كل قطعة إلا النصف.'],
  hours: ['ولوقت أطول أيضًا', 'القاهرة، في يونيو', 'القاهرة، في ديسمبر', 'ساعة ضوء', [14, 10],
    'وثانيًا، لدى الشمس وقت أطول. {j} في القاهرة يستمر الضوء في أطول أيام يونيو نحو أربع عشرة ساعة. {d} وفي أقصر أيام ديسمبر نحو عشر ساعات فقط. ففي الصيف يكون الضوء أقوى، ويدفئنا وقتًا أطول.'],
  trap: ['انتبه', 'ما يظنه كثيرون', 'كثيرون يظنون', 'والحقيقة',
    ['نحن أقرب إلى الشمس في الصيف', 'نكون الأقرب في يناير'], ['الأرض تتأرجح ذهابًا وإيابًا', 'تميل دائمًا إلى الجهة نفسها'], ['الصيف في كل العالم معًا', 'الشمال والجنوب يتناوبان'],
    'من السهل أن نخطئ في ثلاثة أشياء. {x1} ليس الصيف هو الوقت الذي نكون فيه أقرب إلى الشمس. يحدث ذلك في يناير. والطريق حول الشمس دائرة شبه كاملة، حتى لو رسمته كتب كثيرة طويلًا وضيقًا. {x2} والأرض لا تتأرجح ذهابًا وإيابًا. إنها تميل إلى الجهة نفسها طوال السنة. {x3} والصيف لا يأتي أبدًا إلى العالم كله معًا. النصفان يتناوبان.'],
  recap: ['للتذكّر', 'فلماذا المعطف في يناير؟', 'الأرض مائلة، ودائمًا إلى الجهة نفسها', 'النصف المائل نحو الشمس ينال ضوءًا أقوى', 'ويناله ساعات أكثر',
    'فلماذا نرتدي المعطف عندما تكون الأرض أقرب ما يكون إلى الشمس؟ {r1} لأن الأرض مائلة، وفي يناير يميل الشمال بعيدًا عنها. {r2} فيصل الضوء منخفضًا وينتشر، {r3} وتكون الأيام قصيرة. بضعة ملايين من الكيلومترات لا تغيّر شيئًا يُذكر. أما الميل فيغيّر كل شيء!'],
  cards: [
    { front: 'لماذا يكون الصيف حارًّا؟', back: 'نصفنا من الأرض يميل نحو الشمس: يصل الضوء من أعلى، وتكون الأيام أطول.' },
    { front: 'متى تكون الأرض أقرب ما يكون إلى الشمس؟', back: 'في بداية يناير. لذلك لا يمكن أن تكون المسافة سبب الصيف.' },
    { front: 'الشتاء في مصر. ما الفصل في أستراليا، ولماذا؟', back: 'الصيف. عندما يميل الشمال بعيدًا عن الشمس يميل الجنوب نحوها.' },
  ],
};

const ru: Words = {
  title: 'Почему летом тепло?',
  hook: ['Загадка', 'Ближе всего к Солнцу — в январе', 'И всё-таки в Москве зима.',
    '{sun} Каждый год в начале января Земля подходит к Солнцу ближе всего. Примерно на пять миллионов километров ближе, чем в июле! А что делают люди в Москве? Надевают шапки. Так в чём же дело?'],
  guess: ['Угадайте', 'Отчего летом тепло?', ['Мы ближе к Солнцу', 'Земля наклонена', 'Солнце горит жарче'],
    'Прежде чем смотреть, попробуйте угадать. Отчего летом тепло?',
    ['Так отвечают почти все. Но тогда самым жарким месяцем был бы январь, причём везде. Попробуйте ещё.', 'Да. И сейчас станет видно, почему этого достаточно.', 'Солнце светит почти одинаково весь год. И когда нам холодно, в Австралии лето. Попробуйте ещё.']],
  lean: ['Наклон Земли', 'Она всегда наклонена в одну сторону',
    '{y} Вот Земля на своём пути вокруг Солнца. Жёлтый кончик — это Северный полюс. Видите, как она наклонена? {june} В июне север наклонён к Солнцу. {september} В сентябре он не наклонён ни к Солнцу, ни от него. {december} А в декабре север наклонён от Солнца. Теперь присмотритесь: Земля никогда не переворачивается. Наклон всегда в одну сторону, просто она уже по другую сторону Солнца.'],
  south: ['Ваша очередь', 'Декабрь. Какое время года в Австралии?', ['Тоже зима', 'Весна', 'Лето'],
    'Сейчас декабрь, и север наклонён от Солнца. Какое же время года в Австралии, в южной половине?',
    ['Если север наклонён от Солнца, куда наклонён юг?', 'Весной ни одна половина не наклонена к Солнцу. А теперь взгляните на картинку: какая половина повёрнута к нему?', 'Север наклонён от Солнца, значит, юг наклонён к нему. Новый год на пляже!']],
  slant: ['Что даёт наклон', 'Тот же свет на большую площадь', 'высокое Солнце', 'низкое Солнце',
    'Но почему теплее, когда мы наклонены к Солнцу? Во-первых, из-за того, как падает свет. {h1} Когда Солнце высоко, {h2} его свет {h3} падает почти отвесно. {small} Весь он попадает на маленький кусочек земли. {high} Так бывает летом в полдень. {l1} Когда Солнце низко, {l2} тот же свет {l3} падает наискосок. {big} Теперь ему нужно согреть вдвое больше земли, {low} и каждому кусочку достаётся только половина.'],
  hours: ['И к тому же дольше', 'Москва, июнь', 'Москва, декабрь', 'часов света', [17.5, 7],
    'А во-вторых, у Солнца больше времени. {j} В Москве самый длинный день в июне длится около семнадцати с половиной часов. {d} А самый короткий в декабре — только семь. Летом свет сильнее, и греет он нас дольше.'],
  trap: ['Осторожно', 'Что думают многие', 'Многие думают', 'На самом деле',
    ['Летом мы ближе к Солнцу', 'Ближе всего мы в январе'], ['Земля качается туда-сюда', 'Наклон всегда в одну сторону'], ['Лето сразу на всей Земле', 'Север и юг меняются'],
    'В трёх вещах легко ошибиться. {x1} Лето — это не время, когда мы ближе всего к Солнцу. Это бывает в январе. Путь вокруг Солнца — почти ровный круг, хотя во многих книгах его рисуют длинным и узким. {x2} Земля не качается туда-сюда. Весь год она наклонена в одну и ту же сторону. {x3} И лето никогда не приходит сразу на всю Землю. Две половины меняются.'],
  recap: ['Запомним', 'Так почему в январе шапки?', 'Земля наклонена, всегда в одну сторону', 'Половина, наклонённая к Солнцу, получает более сильный свет', 'И получает его дольше',
    'Так почему люди в Москве носят шапки, когда Земля ближе всего к Солнцу? {r1} Потому что Земля наклонена, и в январе север наклонён от Солнца. {r2} Свет падает низко и растекается, {r3} а дни короткие. Несколько миллионов километров почти ничего не меняют. Меняет наклон!'],
  cards: [
    { front: 'Почему летом тепло?', back: 'Наша половина Земли наклонена к Солнцу: свет падает круче, а дни длиннее.' },
    { front: 'Когда Земля ближе всего к Солнцу?', back: 'В начале января. Значит, расстояние не может быть причиной лета.' },
    { front: 'В Москве зима. Какое время года в Австралии и почему?', back: 'Лето. Когда север наклонён от Солнца, юг наклонён к нему.' },
  ],
};

export const SEASONS_LESSON: Record<Locale, LessonDraft> = { en: lesson(en), he: lesson(he), ar: lesson(ar), ru: lesson(ru) };
