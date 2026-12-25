// An eleventh lesson that comes with the app, made for young students too: why the Moon changes its shape.
// It shows what a picture of the sky looks like here, and gives the AI a model for its own.
// Most students think of the Earth's shadow: docs/nonstop/RESEARCH.md, "Cycle 59".
import type { Locale } from '../locales.js';
import type { LessonDraft } from './lessons.js';

type Ask = [heading: string, prompt: string, options: [string, string, string], say: string, replies: [string, string, string]];
interface Words {
  title: string;
  hook: [chapter: string, heading: string, text: string, say: string];
  grow: [chapter: string, heading: string, say: string];
  ask: Ask;
  shrink: [chapter: string, heading: string, say: string];
  when: Ask;
  trap: [chapter: string, heading: string, seems: string, is: string, a: [string, string], b: [string, string], c: [string, string], say: string];
  recap: [chapter: string, heading: string, a: string, b: string, c: string, say: string];
  cards: { front: string; back: string }[];
}

const MOON = [{ id: 'm', text: 'moon' }];
const lesson = (w: Words): LessonDraft => ({
  title: w.title,
  scenes: [
    { kind: 'hook', chapter: w.hook[0], heading: w.hook[1], items: [{ id: 'moon', icon: 'moon', text: w.hook[2] }], say: w.hook[3] },
    { kind: 'sky', chapter: w.grow[0], heading: w.grow[1], items: MOON, say: w.grow[2] },
    { kind: 'question', heading: w.ask[0], keep: true, say: w.ask[3], question: { prompt: w.ask[1], options: w.ask[2], replies: w.ask[4], correctIndex: 0, check: 'after waxing-gibbous' } },
    { kind: 'sky', chapter: w.shrink[0], heading: w.shrink[1], items: MOON, say: w.shrink[2] },
    { kind: 'question', heading: w.when[0], say: w.when[3], question: { prompt: w.when[1], options: w.when[2], replies: w.when[4], correctIndex: 0 } },
    { kind: 'compare', chapter: w.trap[0], heading: w.trap[1], columns: [w.trap[2], w.trap[3]], items: [{ id: 'x1', text: w.trap[4][0], note: w.trap[4][1] }, { id: 'x2', text: w.trap[5][0], note: w.trap[5][1] }, { id: 'x3', text: w.trap[6][0], note: w.trap[6][1] }], say: w.trap[7] },
    { kind: 'recap', chapter: w.recap[0], heading: w.recap[1], items: [{ id: 'r1', text: w.recap[2] }, { id: 'r2', text: w.recap[3] }, { id: 'r3', text: w.recap[4] }], say: w.recap[5] },
  ],
  cards: w.cards,
});

const en: Words = {
  title: 'Why the Moon changes its shape',
  hook: ['The puzzle', 'Who takes bites out of the Moon?', 'Round, half, thin, gone. And then it’s back.',
    '{moon} Some nights the Moon is round like a ball. Some nights it’s thin like a fingernail, and some nights it isn’t there at all! But nobody takes a bite out of it. So where does the rest go?'],
  grow: ['It grows', 'Half of the Moon is always bright',
    '{m} Let’s fly up and look down. The sunlight comes from the left, in the middle is the Earth, and the little ball is the Moon. {new-moon} See? One half of the Moon is always bright, the half that faces the Sun. Right now that half looks away from us, so we see nothing. That’s the new moon. {waxing-crescent} But the Moon goes around us. A few days later we see a thin piece of the bright half. {first-quarter} After one week we see half of the disc, on the right. {waxing-gibbous} And a few days later nearly all of it.'],
  ask: ['Your turn', 'The Moon moves on, until it’s on the side away from the Sun. What do we see then?', ['A full moon', 'A new moon', 'A waxing crescent'],
    'Now stop for a moment and look at the picture. The Moon moves on a little more. Soon it stands on the side away from the Sun, and we’re in the middle. What do we see then?',
    ['We look the same way the sunlight goes, so all of the bright half is in front of us.', 'At new moon it stands on the side of the Sun. Which half looks at us on the other side?', 'That’s how it began, close to the Sun. Has the bright part been growing or shrinking since then?']],
  shrink: ['It shrinks', 'And all the way back',
    '{m} {full-moon} There it is, the full moon! We’re looking at the whole bright half. {waning-gibbous} From now on we see a little less of it every night. {last-quarter} One week later it’s half again, but this time the left half. {waning-crescent} Then only a thin piece is left, and soon it’s gone. {round} And everything starts over. Once around takes about twenty-nine and a half days. That’s nearly a month, and “month” comes from the word “moon”!'],
  when: ['Think ahead', 'Tonight the moon is full. When is it full again?', ['In about a month', 'Tomorrow', 'In about a week'],
    'Now you can tell the future. Tonight the moon is full. When will it be full again?',
    ['It has to go all the way around once more, and that takes about twenty-nine and a half days.', 'Tomorrow it has only gone a small step. How long does it need for the whole way around?', 'After one week it has gone a quarter of the way. Then we see half of it. How much is still missing?']],
  trap: ['Careful', 'What many people believe', 'Many think', 'Really',
    ['The Earth’s shadow covers it', 'We see a piece of its dark half'], ['The Moon makes light', 'The Sun shines on it'], ['It’s only there at night', 'It’s often up in the daytime'],
    'Many people think three things that aren’t so. {x1} The dark part isn’t the shadow of the Earth. It’s simply the half that the Sun doesn’t reach. The shadow of the Earth falls on the Moon only now and then, for a few hours, and that’s an eclipse. {x2} The Moon doesn’t make light. It’s made of grey rock, and the Sun shines on it. {x3} And it isn’t only there at night. Look up on a clear afternoon, a few days before the full moon!'],
  recap: ['To remember', 'So where does the rest go?', 'One half is always bright', 'The Moon goes around us', 'So we see more of it, then less',
    'So where does the rest of the Moon go? Nowhere! {r1} One half is always bright. {r2} The Moon goes around us in about a month, {r3} and on the way we see more and more of the bright half, and then less and less. Look for it tonight. Is the bright side on the right? Then, here in the northern half of the world, it’s still growing.'],
  cards: [
    { front: 'Why does the Moon change its shape?', back: 'It doesn’t. One half is always lit by the Sun, and as the Moon goes around us, we see more or less of that half.' },
    { front: 'How long is it from one full moon to the next?', back: 'About 29 and a half days.' },
    { front: 'When does the Earth’s shadow fall on the Moon?', back: 'Only at a lunar eclipse, for a few hours. It has nothing to do with the changing shape.' },
  ],
};

const he: Words = {
  title: 'למה הירח משנה צורה',
  hook: ['החידה', 'מי נוגס בירח?', 'עגול, חצי, דק, איננו. ואז הוא חוזר.',
    '{moon} יש לילות שבהם הירח עגול כמו כדור. יש לילות שבהם הוא דק כמו ציפורן, ויש לילות שבהם הוא בכלל לא שם! אבל אף אחד לא נוגס בו. אז לאן נעלם כל השאר?'],
  grow: ['הוא גדל', 'חצי מהירח תמיד מואר',
    '{m} בואו נעוף למעלה ונסתכל למטה. אור השמש מגיע משמאל, באמצע כדור הארץ, והכדור הקטן הוא הירח. {new-moon} רואים? חצי אחד של הירח תמיד מואר, החצי שפונה אל השמש. עכשיו החצי הזה מסתכל לצד השני, ולכן אנחנו לא רואים כלום. זה מולד הירח. {waxing-crescent} אבל הירח מקיף אותנו. כעבור כמה ימים רואים פס דק מהחצי המואר. {first-quarter} אחרי שבוע רואים חצי עיגול, מימין. {waxing-gibbous} וכמה ימים אחר כך כבר כמעט את כולו.'],
  ask: ['עכשיו אתם', 'הירח ממשיך, עד שהוא בצד הרחוק מהשמש. מה רואים אז?', ['ירח מלא', 'מולד הירח', 'סהר מתמלא'],
    'עכשיו עוצרים רגע ומסתכלים בתמונה. הירח ממשיך עוד קצת. עוד מעט הוא יהיה בצד הרחוק מהשמש, ואנחנו באמצע. מה נראה אז?',
    ['אנחנו מסתכלים לאותו כיוון שאליו הולך האור, ולכן כל החצי המואר נמצא מולנו.', 'במולד הירח הוא נמצא בצד של השמש. איזה חצי פונה אלינו בצד השני?', 'ככה זה התחיל, ליד השמש. מאז החלק המואר גדל או קטן?']],
  shrink: ['הוא קטן', 'וכל הדרך חזרה',
    '{m} {full-moon} הנה הוא, ירח מלא! אנחנו רואים את כל החצי המואר. {waning-gibbous} מעכשיו רואים ממנו קצת פחות בכל לילה. {last-quarter} אחרי שבוע הוא שוב חצי, אבל הפעם החצי השמאלי. {waning-crescent} אחר כך נשאר רק פס דק, ועוד מעט הוא נעלם. {round} והכול מתחיל מחדש. סיבוב אחד נמשך בערך עשרים ותשעה ימים וחצי. זה כמעט חודש, ובלוח העברי כל חודש מתחיל עם הירח החדש!'],
  when: ['חושבים קדימה', 'הלילה הירח מלא. מתי הוא יהיה מלא שוב?', ['בעוד חודש בערך', 'מחר', 'בעוד שבוע בערך'],
    'עכשיו אתם יודעים לנבא. הלילה הירח מלא. מתי הוא יהיה מלא שוב?',
    ['הוא צריך להשלים עוד סיבוב שלם, וזה לוקח בערך עשרים ותשעה ימים וחצי.', 'עד מחר הוא מתקדם רק צעד קטן. כמה זמן לוקח לו כל הסיבוב?', 'אחרי שבוע הוא עבר רבע מהדרך, ואז רואים חצי ממנו. כמה עוד חסר?']],
  trap: ['זהירות', 'מה שהרבה אנשים חושבים', 'הרבה חושבים', 'באמת',
    ['הצל של כדור הארץ מכסה אותו', 'רואים חלק מהחצי החשוך שלו'], ['הירח עושה אור', 'השמש מאירה אותו'], ['הוא שם רק בלילה', 'הרבה פעמים הוא שם גם ביום'],
    'הרבה אנשים חושבים שלושה דברים שאינם נכונים. {x1} החלק החשוך הוא לא הצל של כדור הארץ. זה פשוט החצי שאור השמש לא מגיע אליו. הצל שלנו נופל על הירח רק מדי פעם, לכמה שעות, וזה נקרא ליקוי ירח. {x2} הירח לא עושה אור. הוא עשוי סלע אפור, והשמש מאירה אותו. {x3} והוא לא שם רק בלילה. הסתכלו למעלה אחר צהריים בהיר, כמה ימים לפני ירח מלא!'],
  recap: ['לזכור', 'אז לאן נעלם כל השאר?', 'חצי אחד תמיד מואר', 'הירח מקיף אותנו', 'ולכן רואים ממנו יותר, ואז פחות',
    'אז לאן נעלם שאר הירח? לשום מקום! {r1} חצי אחד תמיד מואר. {r2} הירח מקיף אותנו במשך חודש בערך, {r3} ובדרך רואים עוד ועוד מהחצי המואר, ואחר כך פחות ופחות. חפשו אותו הלילה. הצד המואר מימין? אז אצלנו, בחצי הצפוני של העולם, הוא עדיין גדל.'],
  cards: [
    { front: 'למה הירח משנה צורה?', back: 'הוא לא באמת משנה. השמש תמיד מאירה חצי ממנו, וכשהירח מקיף אותנו רואים מהחצי הזה יותר או פחות.' },
    { front: 'כמה זמן עובר מירח מלא אחד עד לבא אחריו?', back: 'בערך 29 ימים וחצי.' },
    { front: 'מתי הצל של כדור הארץ נופל על הירח?', back: 'רק בליקוי ירח, לכמה שעות. זה לא קשור לצורה שמשתנה.' },
  ],
};

const ar: Words = {
  title: 'لماذا يتغيّر شكل القمر',
  hook: ['اللغز', 'من يقضم القمر؟', 'مستدير، نصف، رفيع، اختفى. ثم يعود.',
    '{moon} في بعض الليالي يكون القمر مستديرًا مثل الكرة. وفي ليالٍ أخرى يكون رفيعًا مثل الظفر، وأحيانًا لا نراه أبدًا! لكن لا أحد يقضم منه شيئًا. فأين يذهب الباقي؟'],
  grow: ['يكبر', 'نصف القمر مضيء دائمًا',
    '{m} هيا نطير إلى أعلى وننظر إلى أسفل. ضوء الشمس يأتي من اليسار، وفي الوسط الأرض، والكرة الصغيرة هي القمر. {new-moon} هل ترى؟ نصف القمر مضيء دائمًا، وهو النصف المواجه للشمس. الآن ينظر هذا النصف بعيدًا عنّا، فلا نرى شيئًا. هذا هو المحاق. {waxing-crescent} لكن القمر يدور حولنا. بعد أيام قليلة نرى قطعة رفيعة من النصف المضيء. {first-quarter} وبعد أسبوع نرى نصف القرص، من جهة اليمين. {waxing-gibbous} وبعد أيام أخرى نراه كله تقريبًا.'],
  ask: ['دورك', 'يواصل القمر سيره حتى يصير في الجهة البعيدة عن الشمس. ماذا نرى عندها؟', ['البدر', 'المحاق', 'الهلال المتزايد'],
    'الآن توقّف لحظة وانظر إلى الصورة. يتقدّم القمر قليلًا بعد. وسيصير قريبًا في الجهة البعيدة عن الشمس، ونحن في الوسط. ماذا نرى عندها؟',
    ['ننظر في الاتجاه نفسه الذي يسير فيه الضوء، فيكون النصف المضيء كله أمامنا.', 'في المحاق يكون القمر من جهة الشمس. فأي نصف يواجهنا في الجهة الأخرى؟', 'هكذا بدأ الأمر، قرب الشمس. هل كبر الجزء المضيء منذ ذلك الحين أم صغر؟']],
  shrink: ['يصغر', 'وطريق العودة كله',
    '{m} {full-moon} ها هو البدر! نحن نرى النصف المضيء كله. {waning-gibbous} من الآن نرى منه أقل قليلًا كل ليلة. {last-quarter} وبعد أسبوع يعود نصفًا، لكنه هذه المرة النصف الأيسر. {waning-crescent} ثم تبقى قطعة رفيعة فقط، وبعدها يختفي. {round} ويبدأ كل شيء من جديد. الدورة الواحدة تستغرق نحو تسعة وعشرين يومًا ونصف يوم. هذا شهر تقريبًا، والشهر الهجري يبدأ مع الهلال!'],
  when: ['فكّر إلى الأمام', 'القمر الليلة بدر. متى يصير بدرًا من جديد؟', ['بعد شهر تقريبًا', 'غدًا', 'بعد أسبوع تقريبًا'],
    'الآن تستطيع أن تتوقّع. القمر الليلة بدر. متى يصير بدرًا من جديد؟',
    ['عليه أن يدور دورة كاملة أخرى، وهذا يستغرق نحو تسعة وعشرين يومًا ونصف يوم.', 'حتى الغد يخطو خطوة صغيرة فقط. كم يحتاج للدورة كلها؟', 'بعد أسبوع يكون قد قطع ربع الطريق، وعندها نرى نصفه. كم بقي؟']],
  trap: ['انتبه', 'ما يظنه كثيرون', 'كثيرون يظنون', 'والحقيقة',
    ['ظل الأرض يغطّيه', 'نرى جزءًا من نصفه المظلم'], ['القمر يصنع الضوء', 'الشمس تضيئه'], ['لا يظهر إلا ليلًا', 'كثيرًا ما يظهر في النهار'],
    'كثير من الناس يظنون ثلاثة أشياء غير صحيحة. {x1} الجزء المظلم ليس ظل الأرض. إنه ببساطة النصف الذي لا يصله ضوء الشمس. أما ظلنا فيقع على القمر أحيانًا فقط، ولبضع ساعات، وهذا هو خسوف القمر. {x2} والقمر لا يصنع الضوء. إنه صخر رمادي، والشمس تضيئه. {x3} ولا يظهر في الليل فقط. انظر إلى السماء عصر يوم صافٍ، قبل اكتمال البدر بأيام!'],
  recap: ['للتذكّر', 'فأين يذهب الباقي؟', 'نصف القمر مضيء دائمًا', 'القمر يدور حولنا', 'فنرى منه أكثر، ثم أقل',
    'فأين يذهب باقي القمر؟ لا يذهب إلى أي مكان! {r1} نصفه مضيء دائمًا. {r2} والقمر يدور حولنا في شهر تقريبًا، {r3} وفي الطريق نرى أكثر فأكثر من النصف المضيء، ثم أقل فأقل. ابحث عنه الليلة. هل الجهة المضيئة على اليمين؟ إذن هو ما زال يكبر، عندنا في النصف الشمالي من العالم.'],
  cards: [
    { front: 'لماذا يتغيّر شكل القمر؟', back: 'شكله لا يتغيّر. الشمس تضيء نصفه دائمًا، وعندما يدور القمر حولنا نرى من هذا النصف أكثر أو أقل.' },
    { front: 'كم يمرّ بين بدر والبدر الذي يليه؟', back: 'نحو 29 يومًا ونصف يوم.' },
    { front: 'متى يقع ظل الأرض على القمر؟', back: 'في خسوف القمر فقط، ولبضع ساعات. ولا علاقة لذلك بتغيّر الشكل.' },
  ],
};

const ru: Words = {
  title: 'Почему Луна меняет форму',
  hook: ['Загадка', 'Кто откусывает от Луны?', 'Круглая, половинка, тонкая, пропала. И снова тут.',
    '{moon} В одни ночи Луна круглая, как мяч. В другие она тонкая, как ноготок, а иногда её совсем нет! Но никто от неё не откусывает. Куда же девается остальное?'],
  grow: ['Она растёт', 'Половина Луны всегда светлая',
    '{m} Давайте взлетим и посмотрим сверху. Солнечный свет идёт слева, в середине Земля, а маленький шарик — это Луна. {new-moon} Видите? Одна половина Луны всегда светлая: та, что повёрнута к Солнцу. Сейчас она смотрит от нас, и мы не видим ничего. Это новолуние. {waxing-crescent} Но Луна ходит вокруг нас. Через несколько дней видна тонкая полоска светлой половины. {first-quarter} Через неделю видна половина круга, справа. {waxing-gibbous} А ещё через несколько дней почти весь круг.'],
  ask: ['Ваша очередь', 'Луна идёт дальше, пока не окажется на стороне, дальней от Солнца. Что мы увидим?', ['Полнолуние', 'Новолуние', 'Растущий серп'],
    'А теперь остановимся и посмотрим на картинку. Луна проходит ещё немного. Скоро она будет на стороне, дальней от Солнца, а мы посередине. Что мы тогда увидим?',
    ['Мы смотрим туда же, куда идёт свет, и вся светлая половина перед нами.', 'В новолуние Луна стоит со стороны Солнца. Какая половина смотрит на нас с другой стороны?', 'Так всё начиналось, рядом с Солнцем. С тех пор светлая часть росла или убывала?']],
  shrink: ['Она убывает', 'И весь путь обратно',
    '{m} {full-moon} Вот оно, полнолуние! Мы видим всю светлую половину. {waning-gibbous} Теперь с каждой ночью видно чуть меньше. {last-quarter} Через неделю снова половина, но уже левая. {waning-crescent} Потом остаётся тонкая полоска, и скоро она пропадёт. {round} И всё начинается сначала. Один круг занимает около двадцати девяти с половиной дней. Это почти месяц, и слово «месяц» раньше значило просто «луна»!'],
  when: ['Подумаем вперёд', 'Сегодня полнолуние. Когда будет следующее?', ['Примерно через месяц', 'Завтра', 'Примерно через неделю'],
    'Теперь вы умеете предсказывать. Сегодня полнолуние. Когда Луна снова будет полной?',
    ['Ей нужно пройти ещё один полный круг, а это около двадцати девяти с половиной дней.', 'До завтра она сделает только маленький шаг. Сколько ей нужно на весь круг?', 'За неделю она пройдёт четверть пути, и мы увидим половину. Сколько ещё останется?']],
  trap: ['Осторожно', 'Что думают многие', 'Многие думают', 'На самом деле',
    ['Её закрывает тень Земли', 'Мы видим часть тёмной половины'], ['Луна светит сама', 'Её освещает Солнце'], ['Она бывает только ночью', 'Часто она видна и днём'],
    'Многие верят в три вещи, которые неверны. {x1} Тёмная часть — это не тень Земли. Это просто половина, до которой не доходит солнечный свет. Наша тень падает на Луну лишь изредка, на несколько часов, и это лунное затмение. {x2} Луна не светит сама. Она из серого камня, и её освещает Солнце. {x3} И видна она не только ночью. Посмотрите на небо ясным днём, за несколько дней до полнолуния!'],
  recap: ['Запомним', 'Так куда же девается остальное?', 'Одна половина всегда светлая', 'Луна ходит вокруг нас', 'И мы видим то больше, то меньше',
    'Так куда девается остальная Луна? Никуда! {r1} Одна половина всегда светлая. {r2} Луна обходит нас примерно за месяц, {r3} и по пути мы видим всё больше светлой половины, а потом всё меньше. Найдите её сегодня вечером. Светлая сторона справа? Значит, у нас, в северной половине мира, она ещё растёт.'],
  cards: [
    { front: 'Почему Луна меняет форму?', back: 'Она её не меняет. Солнце всегда освещает половину Луны, и пока Луна ходит вокруг нас, мы видим то больше, то меньше этой половины.' },
    { front: 'Сколько проходит от полнолуния до полнолуния?', back: 'Около 29 с половиной дней.' },
    { front: 'Когда тень Земли падает на Луну?', back: 'Только во время лунного затмения, на несколько часов. С изменением формы это не связано.' },
  ],
};

export const MOON_LESSON: Record<Locale, LessonDraft> = { en: lesson(en), he: lesson(he), ar: lesson(ar), ru: lesson(ru) };
/** What the AI is shown: how the Moon goes round, and the question after it. */
export const SKY_EXAMPLE = MOON_LESSON.en.scenes.slice(1, 3);
