// A lesson for the very youngest: where the Sun is at night. Short sentences, one new thing per scene,
// a guess before the explanation, and something to do with a lamp and a ball at the end.
// Why like this: docs/nonstop/RESEARCH.md, "Cycle 73".
import type { Locale } from '../locales.js';
import type { LessonDraft } from './lessons.js';

type Three = [string, string, string];
type Ask = [heading: string, prompt: string, options: Three, say: string, replies: Three];
interface Words {
  title: string;
  hook: [chapter: string, heading: string, text: string, say: string];
  guess: Ask;
  turn: [chapter: string, heading: string, say: string];
  next: Ask;
  round: [chapter: string, heading: string, say: string];
  trap: [chapter: string, heading: string, seems: string, is: string, a: [string, string], b: [string, string], c: [string, string], say: string];
  home: [chapter: string, heading: string, lamp: string, ball: string, turn: string, say: string];
  recap: [chapter: string, heading: string, a: string, b: string, c: string, say: string];
  cards: { front: string; back: string }[];
}

const DAY = [{ id: 'd', text: 'day' }];
const lesson = (w: Words): LessonDraft => ({
  title: w.title,
  scenes: [
    { kind: 'hook', chapter: w.hook[0], heading: w.hook[1], items: [{ id: 'sun', icon: 'sun', text: w.hook[2] }], say: w.hook[3] },
    { kind: 'question', heading: w.guess[0], say: w.guess[3], question: { prompt: w.guess[1], options: w.guess[2], replies: w.guess[4], correctIndex: 0 } },
    { kind: 'sky', chapter: w.turn[0], heading: w.turn[1], items: DAY, say: w.turn[2] },
    { kind: 'question', heading: w.next[0], keep: true, say: w.next[3], question: { prompt: w.next[1], options: w.next[2], replies: w.next[4], correctIndex: 0, check: 'after midnight' } },
    { kind: 'sky', chapter: w.round[0], heading: w.round[1], items: DAY, say: w.round[2] },
    { kind: 'compare', chapter: w.trap[0], heading: w.trap[1], columns: [w.trap[2], w.trap[3]], items: [{ id: 'x1', text: w.trap[4][0], note: w.trap[4][1] }, { id: 'x2', text: w.trap[5][0], note: w.trap[5][1] }, { id: 'x3', text: w.trap[6][0], note: w.trap[6][1] }], say: w.trap[7] },
    { kind: 'flow', chapter: w.home[0], heading: w.home[1], items: [{ id: 'lamp', icon: 'bulb', text: w.home[2] }, { id: 'ball', icon: 'ball', text: w.home[3] }, { id: 'turn', icon: 'hand', text: w.home[4] }], say: w.home[5] },
    { kind: 'recap', chapter: w.recap[0], heading: w.recap[1], items: [{ id: 'r1', text: w.recap[2] }, { id: 'r2', text: w.recap[3] }, { id: 'r3', text: w.recap[4] }], say: w.recap[5] },
  ],
  cards: w.cards,
});

const en: Words = {
  title: 'Where does the Sun go at night?',
  hook: ['The puzzle', 'Where does the Sun go at night?', 'In the evening it’s gone. In the morning it’s back!',
    '{sun} In the evening the Sun goes down, down, down. And then it’s gone! It gets dark, and you go to bed. In the morning the Sun is back. So where was it all night?'],
  guess: ['Take a guess', 'Where is the Sun at night?', ['It shines somewhere else', 'It goes to sleep', 'It hides behind the Moon'],
    'What do you think? Where is the Sun at night? Just guess!',
    ['Yes! Now let’s see where.', 'You go to sleep, but the Sun never does. It’s always shining! Let’s see where.', 'The Moon is much too small to hide it all night. Let’s look from high up!']],
  turn: ['Day and night', 'The Earth is a big ball',
    '{d} Let’s fly up, up, up, and look down. This big blue ball is the Earth. We live on it! {noon} The little yellow person is you. The sunlight comes from the left, so where you stand it’s bright. It’s day. {sunset} Now watch: the Earth turns, and it takes you along. The Sun goes down. {midnight} Now you’re on the dark side. It’s night. Good night!'],
  next: ['Your turn', 'It’s the middle of the night, and the Earth keeps turning. What comes next?', ['Sunrise', 'Sunset', 'Noon'],
    'Look at the picture. It’s the middle of the night, and the Earth keeps turning. What comes next?',
    ['Yes! You turn back into the light, and a new day begins.', 'Sunset is in the evening. That was before the night. What comes after it?', 'Noon is when the Sun is high in the sky. Something has to come first. What do you see when you wake up early?']],
  round: ['All the way around', 'Once around is one day and one night',
    '{d} {sunrise} Good morning! There’s the Sun again. It didn’t come back to us. We turned back to it! {round} And so it goes, on and on. Once around takes twenty-four hours. That’s one day and one night.'],
  trap: ['Careful', 'It looks different from here', 'It looks like', 'Really',
    ['The Sun goes to sleep', 'It always shines'], ['The Sun goes around us', 'The Earth turns'], ['It’s night everywhere', 'On the other side it’s day'],
    'From down here it looks different. {x1} It looks like the Sun goes to sleep. But it always shines. {x2} It looks like the Sun moves around us. But we are the ones who turn. We don’t feel it, because the houses, the trees and the air turn with us. {x3} And when it’s night here, it’s day on the other side of the Earth. While you sleep, other children are playing!'],
  home: ['Try it', 'Make day and night in your room', 'A lamp is the Sun', 'A ball is the Earth', 'Turn the ball slowly',
    'Now you! {lamp} You need a lamp {ball} and a ball. {lamp} The lamp is the Sun. Ask a grown-up to turn off the other lights. {ball} The ball is the Earth. Put a sticker on it. That’s you! {turn} Now turn the ball slowly. When does your sticker have day? And when does it have night?'],
  recap: ['To remember', 'So where is the Sun at night?', 'The Sun always shines', 'The Earth turns', 'Bright side: day. Dark side: night.',
    'So where is the Sun at night? {r1} It’s still shining, on the other side of the Earth. {r2} The Earth turns, and we turn with it. {r3} On the bright side it’s day, and on the dark side it’s night. When you go to bed tonight, you can say: good morning, other side!'],
  cards: [
    { front: 'Where is the Sun at night?', back: 'It’s shining on the other side of the Earth.' },
    { front: 'Why do we have day and night?', back: 'Because the Earth turns. On the bright side it’s day, on the dark side it’s night.' },
    { front: 'How long does the Earth take to turn once?', back: '24 hours: one day and one night.' },
  ],
};

const he: Words = {
  title: 'לאן השמש הולכת בלילה?',
  hook: ['החידה', 'לאן השמש הולכת בלילה?', 'בערב היא נעלמת. בבוקר היא חוזרת!',
    '{sun} בערב השמש יורדת, ויורדת, ויורדת. ואז היא איננה! נהיה חושך, והולכים לישון. ובבוקר השמש שוב כאן. אז איפה היא הייתה כל הלילה?'],
  guess: ['מנחשים', 'איפה השמש בלילה?', ['היא מאירה במקום אחר', 'היא הולכת לישון', 'היא מתחבאת מאחורי הירח'],
    'מה אתם חושבים? איפה השמש בלילה? פשוט נחשו!',
    ['נכון! עכשיו נראה איפה.', 'אתם הולכים לישון, אבל השמש אף פעם לא. היא תמיד מאירה! בואו נראה איפה.', 'הירח קטן מדי בשביל להסתיר אותה כל הלילה. בואו נסתכל מלמעלה!']],
  turn: ['יום ולילה', 'כדור הארץ הוא כדור ענק',
    '{d} בואו נעוף למעלה, למעלה, ונסתכל למטה. הכדור הכחול הגדול הוא כדור הארץ. אנחנו גרים עליו! {noon} האיש הצהוב הקטן זה אתם. אור השמש מגיע משמאל, ולכן אצלכם מואר. עכשיו יום. {sunset} ועכשיו שימו לב: כדור הארץ מסתובב, ולוקח אתכם איתו. השמש יורדת. {midnight} עכשיו אתם בצד החשוך. לילה. לילה טוב!'],
  next: ['עכשיו אתם', 'אמצע הלילה, וכדור הארץ ממשיך להסתובב. מה בא עכשיו?', ['זריחה', 'שקיעה', 'צהריים'],
    'הסתכלו בתמונה. עכשיו אמצע הלילה, וכדור הארץ ממשיך להסתובב. מה בא עכשיו?',
    ['נכון! חוזרים אל האור, ומתחיל יום חדש.', 'השקיעה היא בערב, והיא כבר הייתה לפני הלילה. מה בא אחריו?', 'בצהריים השמש גבוהה בשמיים. לפני זה קורה עוד משהו. מה רואים כשקמים מוקדם מאוד?']],
  round: ['סיבוב שלם', 'סיבוב אחד הוא יום אחד ולילה אחד',
    '{d} {sunrise} בוקר טוב! הנה השמש שוב. היא לא חזרה אלינו. אנחנו הסתובבנו אליה! {round} וככה זה ממשיך, שוב ושוב. סיבוב אחד לוקח עשרים וארבע שעות. זה יום אחד ולילה אחד.'],
  trap: ['זהירות', 'מכאן זה נראה אחרת', 'ככה זה נראה', 'באמת',
    ['השמש הולכת לישון', 'היא תמיד מאירה'], ['השמש מסתובבת סביבנו', 'כדור הארץ מסתובב'], ['בכל העולם לילה', 'בצד השני יום'],
    'מכאן, מלמטה, זה נראה אחרת. {x1} נראה שהשמש הולכת לישון. אבל היא תמיד מאירה. {x2} נראה שהשמש זזה סביבנו. אבל מי שמסתובב זה אנחנו. לא מרגישים את זה, כי הבתים, העצים והאוויר מסתובבים איתנו. {x3} וכשאצלנו לילה, בצד השני של כדור הארץ יום. בזמן שאתם ישנים, ילדים אחרים משחקים!'],
  home: ['מנסים בבית', 'עושים יום ולילה בחדר', 'המנורה היא השמש', 'הכדור הוא כדור הארץ', 'מסובבים את הכדור לאט',
    'עכשיו אתם! {lamp} צריך מנורה {ball} וכדור. {lamp} המנורה היא השמש. בקשו ממבוגר לכבות את שאר האורות. {ball} הכדור הוא כדור הארץ. הדביקו עליו מדבקה. זה אתם! {turn} עכשיו סובבו את הכדור לאט. מתי למדבקה יש יום? ומתי יש לה לילה?'],
  recap: ['לזכור', 'אז איפה השמש בלילה?', 'השמש תמיד מאירה', 'כדור הארץ מסתובב', 'בצד המואר יום, בצד החשוך לילה',
    'אז איפה השמש בלילה? {r1} היא ממשיכה להאיר, בצד השני של כדור הארץ. {r2} כדור הארץ מסתובב, ואנחנו איתו. {r3} בצד המואר יום, ובצד החשוך לילה. כשתלכו לישון הלילה, תוכלו לומר: בוקר טוב, צד שני!'],
  cards: [
    { front: 'איפה השמש בלילה?', back: 'היא מאירה בצד השני של כדור הארץ.' },
    { front: 'למה יש יום ולילה?', back: 'כי כדור הארץ מסתובב. בצד המואר יום, ובצד החשוך לילה.' },
    { front: 'כמה זמן לוקח לכדור הארץ להסתובב פעם אחת?', back: '24 שעות: יום אחד ולילה אחד.' },
  ],
};

const ar: Words = {
  title: 'أين تذهب الشمس في الليل؟',
  hook: ['اللغز', 'أين تذهب الشمس في الليل؟', 'في المساء تختفي. وفي الصباح تعود!',
    '{sun} في المساء تنزل الشمس، وتنزل، وتنزل. ثم تختفي! يحلّ الظلام، ويحين وقت النوم. وفي الصباح نرى الشمس من جديد. فأين كانت طوال الليل؟'],
  guess: ['خمّن', 'أين الشمس في الليل؟', ['تضيء مكانًا آخر', 'تذهب إلى النوم', 'تختبئ خلف القمر'],
    'ما رأيك؟ أين الشمس في الليل؟ خمّن فقط!',
    ['نعم! والآن لنرَ أين.', 'أنت تنام، أما الشمس فلا تنام أبدًا. إنها تضيء دائمًا! لنرَ أين.', 'القمر أصغر من أن يخفيها طوال الليل. لننظر من مكان عالٍ!']],
  turn: ['النهار والليل', 'الأرض كرة كبيرة',
    '{d} هيا نطير إلى أعلى، إلى أعلى، وننظر إلى أسفل. هذه الكرة الزرقاء الكبيرة هي الأرض. نحن نعيش عليها! {noon} الشخص الأصفر الصغير هو أنت. ضوء الشمس يأتي من اليسار، فالمكان مضيء حيث تقف. إنه النهار. {sunset} والآن انظر: الأرض تدور، وتأخذك معها. الشمس تغيب. {midnight} الآن أنت في الجهة المظلمة. إنه الليل. تصبح على خير!'],
  next: ['دورك', 'نحن في منتصف الليل، والأرض تواصل الدوران. ماذا يأتي بعد ذلك؟', ['الشروق', 'الغروب', 'الظهر'],
    'انظر إلى الصورة. نحن في منتصف الليل، والأرض تواصل الدوران. ماذا يأتي بعد ذلك؟',
    ['نعم! نعود إلى الضوء، ويبدأ يوم جديد.', 'الغروب في المساء، وقد كان قبل الليل. فماذا يأتي بعده؟', 'في الظهر تكون الشمس عالية في السماء. وقبل ذلك يحدث شيء آخر. ماذا ترى إذا استيقظت باكرًا جدًّا؟']],
  round: ['دورة كاملة', 'الدورة الواحدة نهار وليل',
    '{d} {sunrise} صباح الخير! ها هي الشمس من جديد. هي لم ترجع إلينا. نحن درنا إليها! {round} وهكذا يستمر الأمر، مرة بعد مرة. الدورة الواحدة تستغرق أربعًا وعشرين ساعة. هذا نهار واحد وليل واحد.'],
  trap: ['انتبه', 'من هنا يبدو الأمر مختلفًا', 'هكذا يبدو', 'والحقيقة',
    ['الشمس تنام', 'إنها تضيء دائمًا'], ['الشمس تدور حولنا', 'الأرض هي التي تدور'], ['الليل في كل مكان', 'في الجهة الأخرى نهار'],
    'من هنا، من الأسفل، يبدو الأمر مختلفًا. {x1} يبدو أن الشمس تنام. لكنها تضيء دائمًا. {x2} ويبدو أن الشمس تتحرك حولنا. لكننا نحن من يدور. لا نشعر بذلك، لأن البيوت والأشجار والهواء تدور معنا. {x3} وعندما يكون الليل عندنا، يكون النهار في الجهة الأخرى من الأرض. وأنت نائم، يلعب أطفال آخرون!'],
  home: ['جرّب', 'اصنع النهار والليل في غرفتك', 'المصباح هو الشمس', 'الكرة هي الأرض', 'أدر الكرة ببطء',
    'الآن دورك! {lamp} تحتاج إلى مصباح {ball} وكرة. {lamp} المصباح هو الشمس. اطلب من شخص كبير أن يطفئ بقية الأضواء. {ball} والكرة هي الأرض. ضع عليها ملصقًا. هذا أنت! {turn} الآن أدر الكرة ببطء. متى يكون النهار عند الملصق؟ ومتى يكون الليل؟'],
  recap: ['للتذكّر', 'فأين الشمس في الليل؟', 'الشمس تضيء دائمًا', 'الأرض تدور', 'الجهة المضيئة نهار، والمظلمة ليل',
    'فأين الشمس في الليل؟ {r1} إنها ما زالت تضيء، في الجهة الأخرى من الأرض. {r2} الأرض تدور، ونحن ندور معها. {r3} في الجهة المضيئة نهار، وفي الجهة المظلمة ليل. وعندما تذهب إلى النوم الليلة، يمكنك أن تقول: صباح الخير أيتها الجهة الأخرى!'],
  cards: [
    { front: 'أين الشمس في الليل؟', back: 'إنها تضيء الجهة الأخرى من الأرض.' },
    { front: 'لماذا يوجد نهار وليل؟', back: 'لأن الأرض تدور. في الجهة المضيئة نهار، وفي الجهة المظلمة ليل.' },
    { front: 'كم تحتاج الأرض لتدور دورة واحدة؟', back: '24 ساعة: نهار واحد وليل واحد.' },
  ],
};

const ru: Words = {
  title: 'Куда Солнце уходит ночью?',
  hook: ['Загадка', 'Куда Солнце уходит ночью?', 'Вечером его нет. А утром оно снова тут!',
    '{sun} Вечером Солнце опускается всё ниже, ниже, ниже. И вот его нет! Становится темно, пора спать. А утром Солнце снова тут. Где же оно было всю ночь?'],
  guess: ['Угадайте', 'Где Солнце ночью?', ['Светит в другом месте', 'Ложится спать', 'Прячется за Луной'],
    'Как вы думаете? Где Солнце ночью? Просто угадайте!',
    ['Да! А теперь посмотрим где.', 'Спите вы, а Солнце не спит никогда. Оно светит всегда! Посмотрим где.', 'Луна слишком маленькая, чтобы прятать его всю ночь. Посмотрим сверху!']],
  turn: ['День и ночь', 'Земля — это большой шар',
    '{d} Давайте взлетим высоко-высоко и посмотрим вниз. Этот большой синий шар — Земля. Мы на ней живём! {noon} Жёлтый человечек — это вы. Свет Солнца идёт слева, и там, где вы стоите, светло. Это день. {sunset} А теперь смотрите: Земля поворачивается и везёт вас с собой. Солнце садится. {midnight} Теперь вы на тёмной стороне. Это ночь. Спокойной ночи!'],
  next: ['Ваша очередь', 'Середина ночи, а Земля поворачивается дальше. Что будет потом?', ['Восход', 'Закат', 'Полдень'],
    'Посмотрите на картинку. Сейчас середина ночи, а Земля поворачивается дальше. Что будет потом?',
    ['Да! Мы снова поворачиваемся к свету, и начинается новый день.', 'Закат бывает вечером, он уже был до ночи. А что бывает после неё?', 'В полдень Солнце высоко в небе. Но сначала случится кое-что ещё. Что видно, если проснуться рано-рано?']],
  round: ['Полный круг', 'Один оборот — это день и ночь',
    '{d} {sunrise} Доброе утро! Вот и Солнце. Это не оно вернулось к нам. Это мы повернулись к нему! {round} И так снова и снова. Один оборот занимает двадцать четыре часа. Это один день и одна ночь.'],
  trap: ['Осторожно', 'Отсюда всё выглядит иначе', 'Кажется', 'На самом деле',
    ['Солнце ложится спать', 'Оно светит всегда'], ['Солнце ходит вокруг нас', 'Это вращается Земля'], ['Ночь везде', 'На другой стороне день'],
    'Отсюда, снизу, всё выглядит иначе. {x1} Кажется, что Солнце ложится спать. Но оно светит всегда. {x2} Кажется, что Солнце ходит вокруг нас. Но это вращаемся мы. Мы этого не чувствуем, потому что дома, деревья и воздух вращаются вместе с нами. {x3} А когда у нас ночь, на другой стороне Земли день. Пока вы спите, другие дети играют!'],
  home: ['Попробуйте', 'День и ночь у вас в комнате', 'Лампа — это Солнце', 'Мяч — это Земля', 'Медленно вращайте мяч',
    'А теперь вы! {lamp} Нужны лампа {ball} и мяч. {lamp} Лампа — это Солнце. Попросите взрослого выключить остальной свет. {ball} Мяч — это Земля. Приклейте на него наклейку. Это вы! {turn} Теперь медленно вращайте мяч. Когда у наклейки день? А когда ночь?'],
  recap: ['Запомним', 'Так где же Солнце ночью?', 'Солнце светит всегда', 'Земля вращается', 'На светлой стороне день, на тёмной ночь',
    'Так где же Солнце ночью? {r1} Оно светит, только на другой стороне Земли. {r2} Земля вращается, и мы вместе с ней. {r3} На светлой стороне день, а на тёмной ночь. Сегодня перед сном вы можете сказать: доброе утро, другая сторона!'],
  cards: [
    { front: 'Где Солнце ночью?', back: 'Оно светит на другой стороне Земли.' },
    { front: 'Почему бывают день и ночь?', back: 'Потому что Земля вращается. На светлой стороне день, на тёмной ночь.' },
    { front: 'За сколько Земля делает один оборот?', back: 'За 24 часа: это один день и одна ночь.' },
  ],
};

export const NIGHT_LESSON: Record<Locale, LessonDraft> = { en: lesson(en), he: lesson(he), ar: lesson(ar), ru: lesson(ru) };
