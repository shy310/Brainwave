// A ninth lesson that comes with the app, for statistics: why a die never "owes" you a number,
// and why it evens out all the same. It shows what throwing looks like here, and gives the AI a
// model for its own.
// Facts: docs/nonstop/RESEARCH.md, "Cycle 50". Every chance and every throw comes from chance.ts.
import type { Locale } from '../locales.js';
import type { LessonDraft } from './lessons.js';

type Ask = [heading: string, prompt: string, options: [string, string, string], say: string, replies: [string, string, string]];
interface Words {
  title: string;
  /** The word under the number of throws. */
  throws: string;
  hook: [chapter: string, heading: string, text: string, say: string];
  story: [chapter: string, heading: string, say: string];
  ask: Ask;
  many: [chapter: string, heading: string, say: string];
  drown: [heading: string, a: string, b: string, c: string, say: string];
  turn: [chapter: string, ...Ask];
  dice: [heading: string, say: string];
  recap: [chapter: string, heading: string, a: string, b: string, c: string, say: string];
  /** How a decimal is written: 16.5 or 16,5. */
  dot: string;
  cards: { front: string; back: string }[];
}

const CAME = 'came 2 5 1 4 3 3 1 5 2 4';
const lesson = (w: Words): LessonDraft => ({
  title: w.title,
  scenes: [
    { kind: 'hook', chapter: w.hook[0], heading: w.hook[1], items: [{ id: 'die', icon: 'dice', text: w.hook[2] }], say: w.hook[3] },
    { kind: 'chance', chapter: w.story[0], heading: w.story[1], items: [{ id: 'ten', text: `die; 10 throws; ${CAME}`, note: w.throws }], say: w.story[2] },
    { kind: 'question', heading: w.ask[0], keep: true, say: w.ask[3], question: { prompt: w.ask[1], options: w.ask[2], replies: w.ask[4], correctIndex: 0, check: 'chance 6' } },
    { kind: 'chance', chapter: w.many[0], heading: w.many[1], items: [{ id: 'ten', text: `die; 10 throws; ${CAME}`, note: w.throws }, { id: 'more', text: 'die; 300 throws', note: w.throws }, { id: 'lots', text: 'die; 10000 throws', note: w.throws }], say: w.many[2] },
    { kind: 'math', heading: w.drown[0], items: [
      { id: 'm1', text: '$\\frac{0}{10} = 0\\,\\%$', note: w.drown[1], check: '0/10 = 0' },
      { id: 'm2', text: `$\\frac{0 + 165}{1000} = 16${w.dot}5\\,\\%$`, note: w.drown[2], check: '(0 + 165)/1000 = 16.5/100' },
      { id: 'm3', text: `$\\frac{0 + 1665}{10000} = 16${w.dot}65\\,\\%$`, note: w.drown[3], check: '(0 + 1665)/10000 = 16.65/100' },
    ], say: w.drown[4] },
    { kind: 'question', chapter: w.turn[0], heading: w.turn[1], say: w.turn[4], question: { prompt: w.turn[2], options: w.turn[3], replies: w.turn[5], correctIndex: 0, check: 'next chance most' } },
    { kind: 'chance', heading: w.dice[0], items: [{ id: 'two', text: '2 dice; 3600 throws', note: w.throws }], say: w.dice[1] },
    { kind: 'recap', chapter: w.recap[0], heading: w.recap[1], items: [{ id: 'r1', text: w.recap[2] }, { id: 'r2', text: w.recap[3] }, { id: 'r3', text: w.recap[4] }], say: w.recap[5] },
  ],
  cards: w.cards,
});

const en: Words = {
  title: 'The die owes you nothing', throws: 'throws', dot: '.',
  hook: ['The puzzle', 'Ten throws. Still no six.', 'Is it due now?',
    '{die} You need a six to start. You throw, and throw, and throw. Everybody else is already on their way! Ten times, and not one six. And then somebody says: now it has to come. Does it?'],
  story: ['Bad luck', 'Ten throws, no six',
    '{ten} Here’s your die, {throw} and here are your ten throws. Two, five, one, four, and so on. A column for every number, and none for the six. That’s bad luck, but nothing strange: it happens to about one player in six. {chance 6=1/6} The white lines show where the columns belong. In the long run, every number should come one time in six.'],
  ask: ['Your turn', 'What’s the chance of a six on the next throw?', ['1 in 6', '1 in 2: it’s nearly time', '10 in 11: it has to come'],
    'Now you pick up the die for the eleventh time. What’s the chance that this throw is a six?',
    ['The die is the same as before: six sides, and one of them is a six. It can’t remember anything.', 'It feels like that. But what about the die would have changed after ten throws?', 'For that, the die would have to know what came before. How would it?']],
  many: ['The long run', 'But doesn’t it even out?',
    '{ten} But everybody knows it evens out! Let’s see. Here are your ten throws again, {throw} with the gap at the six. {more} Now we keep throwing, three hundred times. {chance 6=1/6} The columns move towards their lines. {lots} And now ten thousand times! Almost no difference left. So it does even out. Did the die give your sixes back after all?'],
  drown: ['Nobody pays you back', 'after your ten throws', '990 more, with the usual number of sixes', '9,990 more, again just the usual',
    '{m1} Let’s count. After ten throws: no six at all. {m2} Now nine hundred and ninety more, and in them exactly as many sixes as usual, a hundred and sixty-five. Not one extra! {m3} And after ten thousand throws? Sixteen point six five percent, and one sixth is sixteen point six seven. Your missing sixes never came back. Among so many throws, they just don’t matter any more.'],
  turn: ['Two dice', 'Your turn', 'You throw two dice and add them up. Which sum comes most often?', ['7', '12', 'All sums come equally often'],
    'So can you never say what’s more likely? You can! Take two dice and add them up. Which sum comes most often?',
    ['More pairs add up to seven than to any other number.', 'How many pairs give twelve? Only two sixes. And how many give seven?', 'Every single side comes equally often. But count the pairs that make two, and then the pairs that make seven.']],
  dice: ['Here one number really is better',
    '{two} Two dice, {throw} thrown again and again. Look where they pile up: in the middle! {chance 7=1/6, 12=1/36} For a twelve, both have to show a six. That’s one way out of thirty-six. For a seven there are six ways: one and six, two and five, three and four, and each of them the other way round. So you can count on seven more often. Not because it’s due, but because more ways lead to it.'],
  recap: ['To remember', 'So does the die owe you a six?', 'A die has no memory', 'The missing ones don’t come back, they stop mattering', 'What can happen in more ways comes more often',
    'So does the die owe you a six now? {r1} No. It doesn’t know what came before, so every throw starts anew. {r2} In the long run it still evens out, because a few missing sixes hardly count among thousands of throws. {r3} And if you want to know what’s more likely, don’t count what came. Count the ways that lead there.'],
  cards: [
    { front: 'You threw a die ten times without a six. What’s the chance of a six now?', back: 'One in six, as always. The die has no memory.' },
    { front: 'Why do the shares even out in the long run, if nothing is paid back?', back: 'A few that are missing at the start hardly count among thousands of throws.' },
    { front: 'Two dice: why is 7 more likely than 12?', back: 'Six of the 36 pairs make 7, but only one makes 12.' },
  ],
};

const he: Words = {
  title: 'הקובייה לא חייבת לכם כלום', throws: 'הטלות', dot: '.',
  hook: ['החידה', 'עשר הטלות. ועדיין אין שש.', 'עכשיו זה חייב לבוא?',
    '{die} צריך שש כדי להתחיל. מטילים, ועוד פעם, ועוד פעם. כל האחרים כבר מזמן בדרך! עשר הטלות, ואף שש. ואז מישהו אומר: עכשיו זה חייב לבוא. באמת?'],
  story: ['מזל רע', 'עשר הטלות, אף שש',
    '{ten} הנה הקובייה שלכם, {throw} והנה עשר ההטלות. שתיים, חמש, אחת, ארבע, וכן הלאה. לכל מספר יש עמודה, ולשש אין. זה מזל רע, אבל לא משהו מוזר: זה קורה בערך לשחקן אחד מתוך שישה. {chance 6=1/6} הקווים הלבנים מראים לאן העמודות שייכות. לאורך זמן, כל מספר אמור לצאת פעם אחת מתוך שש.'],
  ask: ['תורכם', 'מה הסיכוי לשש בהטלה הבאה?', ['1 מתוך 6', '1 מתוך 2: כמעט הגיע הזמן', '10 מתוך 11: זה חייב לבוא'],
    'עכשיו מרימים את הקובייה בפעם האחת־עשרה. מה הסיכוי שההטלה הזאת תהיה שש?',
    ['הקובייה היא אותה קובייה: שש פאות, ורק על אחת מהן שש. היא לא זוכרת כלום.', 'זה מרגיש ככה. אבל מה בעצם השתנה בקובייה אחרי עשר הטלות?', 'בשביל זה הקובייה הייתה צריכה לדעת מה יצא קודם. איך היא תדע?']],
  many: ['לאורך זמן', 'אבל זה הרי מתאזן, לא?',
    '{ten} אבל כולם יודעים שזה מתאזן! בואו נבדוק. הנה שוב עשר ההטלות שלכם, {throw} עם החור בשש. {more} עכשיו ממשיכים להטיל, שלוש מאות פעם. {chance 6=1/6} העמודות מתקרבות אל הקווים שלהן. {lots} ועכשיו עשרת אלפים פעם! כמעט לא נשאר הבדל. אז זה באמת מתאזן. האם הקובייה בכל זאת החזירה לכם את השש?'],
  drown: ['אף אחד לא מחזיר לכם', 'אחרי עשר ההטלות שלכם', 'עוד 990, עם מספר רגיל של שש', 'עוד 9,990, ושוב רק הרגיל',
    '{m1} בואו נספור. אחרי עשר הטלות: אף שש. {m2} עכשיו עוד תשע מאות ותשעים, ובהן שש יוצא בדיוק כמו תמיד, מאה שישים וחמש פעמים. אף לא אחת נוספת! {m3} ואחרי עשרת אלפים הטלות? שש עשרה נקודה שש חמש אחוז, ושישית היא שש עשרה נקודה שש שבע. מה שהיה חסר לא חזר אף פעם. בין כל כך הרבה הטלות, זה פשוט כבר לא משנה.'],
  turn: ['שתי קוביות', 'תורכם', 'מטילים שתי קוביות ומחברים. איזה סכום יוצא הכי הרבה?', ['7', '12', 'כל הסכומים יוצאים באותה מידה'],
    'אז אף פעם אי אפשר לדעת מה סביר יותר? דווקא אפשר! קחו שתי קוביות וחברו אותן. איזה סכום יוצא הכי הרבה?',
    ['יותר זוגות נותנים שבע מכל מספר אחר.', 'כמה זוגות נותנים שתים־עשרה? רק שש ושש. וכמה נותנים שבע?', 'כל פאה לבדה באמת יוצאת באותה מידה. אבל ספרו את הזוגות שנותנים שתיים, ואחר כך את אלה שנותנים שבע.']],
  dice: ['כאן מספר אחד באמת עדיף',
    '{two} שתי קוביות, {throw} שוב ושוב. תראו איפה זה מצטבר: באמצע! {chance 7=1/6, 12=1/36} בשביל שתים־עשרה, שתיהן צריכות להראות שש. זו דרך אחת מתוך שלושים ושש. לשבע יש שש דרכים: אחת ושש, שתיים וחמש, שלוש וארבע, וכל אחת מהן גם הפוך. לכן שבע יוצא לעיתים קרובות יותר. לא כי הגיע תורו, אלא כי יותר דרכים מובילות אליו.'],
  recap: ['לזכור', 'אז הקובייה חייבת לכם שש?', 'לקובייה אין זיכרון', 'מה שחסר לא חוזר, הוא פשוט מפסיק לשנות', 'מה שיכול לקרות ביותר דרכים קורה יותר',
    'אז הקובייה חייבת לכם עכשיו שש? {r1} לא. היא לא יודעת מה היה קודם, וכל הטלה מתחילה מחדש. {r2} לאורך זמן זה בכל זאת מתאזן, כי בין אלפי הטלות כמה שש חסרים כמעט לא נחשבים. {r3} ואם רוצים לדעת מה סביר יותר, לא סופרים מה יצא. סופרים את הדרכים שמובילות לשם.'],
  cards: [
    { front: 'הטלתם קובייה עשר פעמים ולא יצא שש. מה הסיכוי לשש עכשיו?', back: 'אחד מתוך שישה, כמו תמיד. לקובייה אין זיכרון.' },
    { front: 'למה זה מתאזן לאורך זמן, אם שום דבר לא מוחזר?', back: 'כמה תוצאות שחסרות בהתחלה כמעט לא נחשבות בין אלפי הטלות.' },
    { front: 'שתי קוביות: למה 7 סביר יותר מ־12?', back: 'שישה מתוך 36 הזוגות נותנים 7, ורק אחד נותן 12.' },
  ],
};

const ar: Words = {
  title: 'النرد لا يدين لك بشيء', throws: 'رمية', dot: '.',
  hook: ['اللغز', 'عشر رميات. ولا ستة بعد.', 'هل حان دورها الآن؟',
    '{die} تحتاج إلى ستة كي تبدأ. ترمي النرد، ثم ترمي، ثم ترمي. والجميع انطلقوا قبلك! عشر مرات، ولا ستة واحدة. ثم يقول أحدهم: الآن لا بد أن تأتي. فهل هذا صحيح؟'],
  story: ['حظ سيئ', 'عشر رميات بلا ستة',
    '{ten} هذا نردك، {throw} وهذه رمياتك العشر. اثنان، خمسة، واحد، أربعة، وهكذا. لكل رقم عمود، ولا عمود للستة. هذا حظ سيئ، لكنه ليس غريبًا: يحدث للاعب واحد من كل ستة تقريبًا. {chance 6=1/6} الخطوط البيضاء تبيّن أين يجب أن تكون الأعمدة. فعلى المدى الطويل يأتي كل رقم مرة من كل ست مرات.'],
  ask: ['دورك', 'ما احتمال أن تأتي ستة في الرمية التالية؟', ['1 من 6', '1 من 2: اقترب دورها', '10 من 11: لا بد أن تأتي'],
    'الآن تمسك النرد للمرة الحادية عشرة. ما احتمال أن تكون هذه الرمية ستة؟',
    ['النرد هو نفسه كما كان: ستة أوجه، وواحد منها فقط عليه ستة. وهو لا يتذكر شيئًا.', 'هكذا نشعر. لكن ما الذي تغيّر في النرد بعد عشر رميات؟', 'لكي يحدث ذلك يجب أن يعرف النرد ما جاء من قبل. فكيف يعرف؟']],
  many: ['على المدى الطويل', 'لكن ألا تتعادل في النهاية؟',
    '{ten} لكن الجميع يعرف أنها تتعادل! لنرَ. هذه رمياتك العشر مرة أخرى، {throw} ومكان الستة فارغ. {more} والآن نواصل الرمي، ثلاثمئة مرة. {chance 6=1/6} تقترب الأعمدة من خطوطها. {lots} والآن عشرة آلاف مرة! لم يبقَ فرق تقريبًا. إذن هي تتعادل فعلًا. فهل أعاد لك النرد ما فاتك؟'],
  drown: ['لا أحد يعوّضك', 'بعد رمياتك العشر', '990 رمية أخرى، وفيها العدد المعتاد من الستات', '9,990 رمية أخرى، والمعتاد فقط من جديد',
    '{m1} لنحسب. بعد عشر رميات: لا ستة أبدًا. {m2} والآن تسعمئة وتسعون رمية أخرى، تأتي فيها الستة كالمعتاد تمامًا، مئة وخمسًا وستين مرة. ولا واحدة زيادة! {m3} وبعد عشرة آلاف رمية؟ ستة عشر فاصلة ستة خمسة بالمئة، والسدس هو ستة عشر فاصلة ستة سبعة. ما فاتك لم يعد قط. لكنه بين كل هذه الرميات لم يعد مهمًا.'],
  turn: ['نردان', 'دورك', 'ترمي نردين وتجمع الرقمين. أي مجموع يأتي أكثر؟', ['7', '12', 'كل المجاميع تأتي بالتساوي'],
    'إذن ألا يمكنك أبدًا أن تعرف ما هو الأرجح؟ بل يمكنك! خذ نردين واجمع الرقمين. أي مجموع يأتي أكثر من غيره؟',
    ['الأزواج التي مجموعها سبعة أكثر من أزواج أي عدد آخر.', 'كم زوجًا يعطي اثني عشر؟ ستة وستة فقط. وكم زوجًا يعطي سبعة؟', 'كل وجه وحده يأتي بالتساوي فعلًا. لكن عُدّ الأزواج التي مجموعها اثنان، ثم الأزواج التي مجموعها سبعة.']],
  dice: ['هنا يوجد رقم أفضل فعلًا',
    '{two} نردان، {throw} نرميهما مرة بعد مرة. انظر أين تتجمع النتائج: في الوسط! {chance 7=1/6, 12=1/36} كي تحصل على اثني عشر يجب أن يظهر ستة على النردين معًا. هذه طريقة واحدة من ست وثلاثين. أما السبعة فلها ست طرق: واحد وستة، اثنان وخمسة، ثلاثة وأربعة، وكل منها بالعكس أيضًا. لذلك تأتي السبعة أكثر. ليس لأن دورها حان، بل لأن طرقًا أكثر تؤدي إليها.'],
  recap: ['للتذكّر', 'فهل يدين لك النرد بستة؟', 'النرد بلا ذاكرة', 'ما ينقص لا يعود، بل يفقد أهميته', 'ما له طرق أكثر يأتي أكثر',
    'فهل يدين لك النرد الآن بستة؟ {r1} لا. هو لا يعرف ما جاء من قبل، وكل رمية تبدأ من جديد. {r2} ومع ذلك تتعادل النتائج على المدى الطويل، لأن نقصًا صغيرًا في البداية لا يكاد يُحسب بين آلاف الرميات. {r3} وإن أردت أن تعرف ما هو الأرجح، فلا تعدّ ما جاء. عُدّ الطرق التي تؤدي إليه.'],
  cards: [
    { front: 'رميت النرد عشر مرات ولم تأتِ ستة. ما احتمال الستة الآن؟', back: 'واحد من ستة، كما هو دائمًا. النرد بلا ذاكرة.' },
    { front: 'لماذا تتعادل النسب على المدى الطويل مع أن لا شيء يُعوَّض؟', back: 'لأن نقصًا صغيرًا في البداية لا يكاد يُحسب بين آلاف الرميات.' },
    { front: 'نردان: لماذا 7 أرجح من 12؟', back: 'ستة أزواج من 36 مجموعها 7، وزوج واحد فقط مجموعه 12.' },
  ],
};

const ru: Words = {
  title: 'Кубик вам ничего не должен', throws: 'бросков', dot: '{,}',
  hook: ['Загадка', 'Десять бросков. И ни одной шестёрки.', 'Теперь-то она должна выпасть?',
    '{die} Чтобы начать игру, нужна шестёрка. Вы бросаете, бросаете и снова бросаете. Все остальные уже давно в пути! Десять раз, и ни одной шестёрки. И тут кто-то говорит: ну теперь-то она должна выпасть. Правда?'],
  story: ['Не везёт', 'Десять бросков без шестёрки',
    '{ten} Вот ваш кубик, {throw} а вот ваши десять бросков. Два, пять, один, четыре и так далее. У каждого числа свой столбик, а у шестёрки пусто. Не повезло, но ничего странного: так бывает примерно у одного игрока из шести. {chance 6=1/6} Белые линии показывают, где столбикам место. Если бросать долго, каждое число выпадает один раз из шести.'],
  ask: ['Ваша очередь', 'Какова вероятность шестёрки в следующем броске?', ['1 из 6', '1 из 2: уже почти пора', '10 из 11: она обязана выпасть'],
    'Теперь вы берёте кубик в одиннадцатый раз. Какова вероятность, что выпадет шестёрка?',
    ['Кубик всё тот же: шесть граней, и только на одной шестёрка. Он ничего не помнит.', 'Так кажется. Но что изменилось в кубике после десяти бросков?', 'Для этого кубик должен знать, что выпало раньше. Откуда ему знать?']],
  many: ['Если бросать долго', 'Но ведь всё выравнивается?',
    '{ten} Но все же знают, что со временем всё выравнивается! Проверим. Вот снова ваши десять бросков, {throw} и у шестёрки пусто. {more} Бросаем дальше, триста раз. {chance 6=1/6} Столбики тянутся к своим линиям. {lots} А теперь десять тысяч раз! Разницы почти не осталось. Значит, и правда выравнивается. Неужели кубик всё-таки вернул вам шестёрки?'],
  drown: ['Никто вам ничего не возвращает', 'после ваших десяти бросков', 'ещё 990, шестёрок как обычно', 'ещё 9990, и снова как обычно',
    '{m1} Посчитаем. После десяти бросков нет ни одной шестёрки. {m2} Теперь ещё девятьсот девяносто, и шестёрок в них ровно столько, сколько обычно: сто шестьдесят пять. Ни одной лишней! {m3} А после десяти тысяч? Шестнадцать целых шестьдесят пять сотых процента, а одна шестая это шестнадцать целых шестьдесят семь сотых. Пропавшие шестёрки так и не вернулись. Просто среди такого множества бросков они уже ничего не значат.'],
  turn: ['Два кубика', 'Ваша очередь', 'Вы бросаете два кубика и складываете числа. Какая сумма выпадает чаще всего?', ['7', '12', 'Все суммы одинаково часто'],
    'Значит, никогда нельзя сказать, что вероятнее? Можно! Возьмите два кубика и сложите числа. Какая сумма выпадает чаще всего?',
    ['Пар, которые дают семь, больше, чем для любого другого числа.', 'Сколько пар дают двенадцать? Только две шестёрки. А сколько дают семь?', 'Каждая грань и правда выпадает одинаково часто. Но посчитайте пары, которые дают два, а потом те, что дают семь.']],
  dice: ['А здесь одно число и правда лучше',
    '{two} Два кубика, {throw} и мы бросаем их снова и снова. Смотрите, где растёт гора: посередине! {chance 7=1/6, 12=1/36} Для двенадцати на обоих должна выпасть шестёрка. Это один способ из тридцати шести. А для семёрки способов шесть: один и шесть, два и пять, три и четыре, и каждый ещё наоборот. Поэтому семёрка выпадает чаще. Не потому, что подошла её очередь, а потому, что к ней ведёт больше путей.'],
  recap: ['Запомнить', 'Так должен ли вам кубик шестёрку?', 'У кубика нет памяти', 'Пропавшее не возвращается, а перестаёт что-то значить', 'Чаще бывает то, к чему ведёт больше путей',
    'Так должен ли вам кубик шестёрку? {r1} Нет. Он не знает, что было раньше, и каждый бросок начинается заново. {r2} И всё же со временем всё выравнивается, потому что среди тысяч бросков несколько пропавших шестёрок почти не заметны. {r3} А если хотите знать, что вероятнее, не считайте, что уже выпало. Считайте пути, которые туда ведут.'],
  cards: [
    { front: 'Вы бросили кубик десять раз, и шестёрки не было. Какова вероятность шестёрки теперь?', back: 'Одна шестая, как всегда. У кубика нет памяти.' },
    { front: 'Почему доли со временем выравниваются, если ничего не возвращается?', back: 'Несколько пропавших в начале почти не заметны среди тысяч бросков.' },
    { front: 'Два кубика: почему 7 вероятнее, чем 12?', back: 'Семь дают шесть пар из 36, а двенадцать только одна.' },
  ],
};

export const SIX_LESSON: Record<Locale, LessonDraft> = { en: lesson(en), he: lesson(he), ar: lesson(ar), ru: lesson(ru) };
/** The model for the AI: a short run, a question about it, and a long run. */
export const CHANCE_EXAMPLE = SIX_LESSON.en.scenes.slice(1, 4);
