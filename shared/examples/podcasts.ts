// One good short episode for each language, in four styles. The AI sees the
// one in the student's language, new students can listen to it, and the tests
// play it. BAD_TALK shows the AI (and the tests) what to avoid.
import type { Locale } from '../locales.js';
import type { KeepCard } from '../keep.js';
import type { PodcastStyle } from '../limits.js';
import type { Guess, Pace, PodcastScript } from '../podcast.js';
import type { Tone } from '../tone.js';

type Turn = [speaker: 0 | 1, text: string, more?: { chapter?: string; pace?: Pace; tone?: Tone; check?: string; guess?: Guess }];
export const episode = (title: string, hosts: [[string, string], [string, string]], takeaways: string[], turns: Turn[], cards: [front: string, back: string, check?: string][]): PodcastScript => ({
  title,
  hosts: hosts.map(([name, role]) => ({ name, role })),
  lines: turns.map(([speaker, text, more]) => ({ speaker, text, chapter: more?.chapter ?? '', ...(more?.pace && { pace: more.pace }), ...(more?.tone && { tone: more.tone }), ...(more?.check && { check: more.check }), ...(more?.guess && { guess: more.guess }) })),
  takeaways,
  cards: cards.map(([front, back, check = '']): KeepCard => ({ front, back, check })),
});

export const PODCAST_EXAMPLE_STYLE: Record<Locale, PodcastStyle> = { en: 'chat', he: 'debate', ar: 'story', ru: 'exam' };
export const PODCAST_EXAMPLE_LEVEL: Record<Locale, number> = { en: 10, he: 8, ar: 6, ru: 7 };

export const PODCAST_EXAMPLES: Record<Locale, PodcastScript> = {
  // Roediger & Karpicke (2006), experiment 2: recall after 5 minutes 83% / 71%, after a week 40% / 61%.
  en: episode('Why rereading feels so good', [['Maya', 'has a test tomorrow'], ['Daniel', 'reads the studies']], [
    'A page that looks familiar is not the same as something you know.',
    'Close the book and say what you remember. The struggle is the practice.',
    'Ask yourself again after a couple of days.',
  ], [
    [0, 'I read my biology chapter four times last night. I know it cold.', { chapter: 'Four times' }],
    [1, 'What’s a ribosome?', { pace: 'quick' }],
    [0, 'It’s a small… okay, give me a second.', { tone: 'unsure', pace: 'beat' }],
    [1, 'Four times, Maya.', { tone: 'tease' }],
    [0, 'It was so clear while I was reading! I could have sworn I had it.'],
    [1, 'And that feeling is the trap. Your brain notices that the page looks familiar, and it reports back: we know this. But recognizing something and remembering it are two different jobs.'],
    [0, 'I don’t buy it yet. Reading it four times has to beat reading it once.', { tone: 'doubt' }],
    [1, 'Two researchers, Roediger and Karpicke, tested almost exactly that. Students got a short text. One group read it four times. The other group read it once, put it away, and wrote down whatever they could remember. Three times.', { chapter: 'The experiment' }],
    [0, 'So the second group barely saw the text.'],
    [1, 'Barely. Five minutes later, who did better?', { pace: 'quick' }],
    [0, 'The readers. Please let it be the readers.', { tone: 'unsure' }],
    [1, 'The readers! About eighty-three percent, against seventy-one.'],
    [0, 'Ha! Cramming wins.', { tone: 'laugh', pace: 'quick' }],
    [1, 'Then they came back a week later. You, listening: who’s ahead now, and why?'],
    [0, 'I have a bad feeling that it flipped.', { tone: 'sigh', pace: 'think', guess: {
      options: ['Still the readers', 'They’re about equal', 'The ones who tested themselves'], answer: 2,
      replies: ['So you and Maya are on the same team. Hold on to that.', 'You think a week evens it out. Let’s see.', 'Bold. In the study, the people who kept rereading were the ones who felt sure.'],
    } }],
    [1, 'It flipped. The readers were down to forty percent. The ones who had tested themselves still had sixty-one.'],
    [0, 'Forty-three points gone in one week. And the others lost ten.', { tone: 'surprise', check: '83 - 40 = 43' }],
    [1, 'Same text, same number of sessions. One group practiced looking at it. The other practiced getting it out of their own head.'],
    [0, 'And a test only ever asks for the second one.'],
    [1, 'I should let you host this alone.', { tone: 'tease', pace: 'beat' }],
    [0, 'But testing myself feels awful. I sit there and nothing comes.', { tone: 'sigh', chapter: 'Tonight' }],
    [1, 'That’s the part that works. So tonight: read a page once, close it, say what you remember, then check what you missed. And ask yourself again in two days.'],
    [0, 'Fine. Ribosome: the machine in a cell that builds proteins.'],
    [1, 'Did you look that up while I was talking?', { tone: 'doubt', pace: 'quick' }],
    [0, 'I closed the page first. I’m learning.', { tone: 'laugh' }],
  ], [
    ['Why does rereading make you feel you know a page when you don’t?', 'The page looks familiar, and recognizing something is easier than recalling it.'],
    ['In Roediger and Karpicke’s 2006 study, who remembered more after a week: those who reread or those who tested themselves?', 'Those who tested themselves: 61% against 40%.'],
    ['How do you study a page by testing yourself?', 'Read it once, close it, say what you remember, then check what you missed. Do it again in two days.'],
  ]),

  he: episode('פלוטו: כוכב לכת או לא?', [['נועה', 'בעד פלוטו'], ['איתן', 'בעד שמונה כוכבי לכת']], [
    'כוכב לכת מקיף את השמש, עגול בגלל כוח הכבידה שלו, ושולט במסלול שלו.',
    'פלוטו עומד בשני התנאים הראשונים ונופל בשלישי, ולכן הוא כוכב לכת ננסי.',
    'פלוטו לא השתנה. מה שהשתנה זו ההגדרה.',
  ], [
    [0, 'פלוטו הוא כוכב לכת, ואני מוכנה לריב על זה.', { chapter: 'סיבוב ראשון' }],
    [1, 'הוא קטן מהירח שלנו.', { pace: 'quick' }],
    [0, 'אין מצב. רגע, באמת?', { tone: 'surprise', pace: 'beat' }],
    [1, 'הקוטר של הירח הוא בערך שלושת אלפים וחמש מאות קילומטר. של פלוטו, אלפיים וארבע מאות. חסרים לו אלף ומאה.', { check: '3500 - 2400 = 1100' }],
    [0, 'אז הוא קטן. גם אני קטנה, ואף אחד לא מחק אותי מהרשימה.'],
    [1, 'טוב, הגודל באמת לא הסיבה. הסיבה היא השכנים.'],
    [0, 'אילו שכנים? שם בקצה אין כלום.', { chapter: 'השכנים' }],
    [1, 'ככה חשבו הרבה שנים. ואז התחילו לגלות שם עוד ועוד גופים קפואים. בשנת אלפיים וחמש הודיעו על אחד בשם אריס. הוא כמעט בגודל של פלוטו, ואפילו יותר כבד ממנו.'],
    [0, 'נו, אז שיוסיפו אותו. כוכב לכת עשירי, מסיבה.', { tone: 'tease', pace: 'quick' }],
    [1, 'ומה עם הבא אחריו? ועם זה שאחריו?'],
    [0, 'אה. אז או שמוסיפים עוד ועוד, או שמחליטים איפה עובר הקו.', { tone: 'unsure', pace: 'beat' }],
    [1, 'ושנה אחר כך החליטו. כוכב לכת צריך שלושה דברים: להקיף את השמש, להיות עגול בגלל כוח הכבידה שלו, ולהיות הגוף ששולט במסלול שלו. פלוטו עומד רק בשניים.'],
    [0, 'שאלה אליכם, המאזינים: באיזה תנאי הוא נופל?'],
    [1, 'בשלישי. הוא עגול והוא מקיף את השמש, אבל האזור שלו מלא בגופים אחרים, והוא לא שולט בהם.', { pace: 'think', guess: {
      options: ['להקיף את השמש', 'להיות עגול', 'לשלוט במסלול שלו'], answer: 2,
      replies: ['הוא דווקא מקיף אותה, רק לאט: סיבוב אחד לוקח לו כמעט מאתיים וחמישים שנה.', 'ראיתם תמונות שלו? הוא עגול כמו כדור.', 'אוף. קיוויתי שלא תגידו את זה.'],
    } }],
    [0, 'פה אני לא מוותרת. יש אסטרונומים שלא אוהבים את ההגדרה הזאת. אם היו מזיזים את כדור הארץ לשם, גם הוא היה מתקשה להשתלט על מסלול כל כך ענק.', { tone: 'excited', chapter: 'סיבוב אחרון' }],
    [1, 'זה הטיעון הכי חזק שלך, ואין לי תשובה מושלמת. לפי ההגדרה הזאת חשוב גם איפה הגוף נמצא, לא רק מה הוא.', { tone: 'sigh' }],
    [0, 'רשמתי. איתן הודה.', { tone: 'laugh', pace: 'quick' }],
    [1, 'הודיתי שיש ויכוח. לא ששמונה זה תשע.', { tone: 'tease' }],
    [0, 'אז בלי לריב: פלוטו עצמו לא השתנה בכלל. מה שהשתנה זו המילה.'],
    [1, 'ובמבחן כותבים: שמונה כוכבי לכת, ופלוטו הוא כוכב לכת ננסי.'],
    [0, 'ננסי, אבל עם אופי.', { tone: 'laugh', pace: 'beat' }],
  ], [
    ['אילו שלושה תנאים צריך כוכב לכת לקיים?', 'להקיף את השמש, להיות עגול בגלל כוח הכבידה שלו, ולשלוט במסלול שלו.'],
    ['למה פלוטו לא נחשב כוכב לכת?', 'הוא לא שולט במסלול שלו: יש באזור שלו גופים רבים אחרים.'],
    ['כמה כוכבי לכת יש במערכת השמש, ומהו פלוטו?', 'שמונה. פלוטו הוא כוכב לכת ננסי.'],
  ]),

  // Ibn al-Haytham, Book of Optics: the lamps experiment and the argument from the pain of strong light.
  ar: episode('الرجل الذي سأل كيف نرى', [['ليان', 'تحكي القصة'], ['سامر', 'لا يصدّق بسهولة']], [
    'نرى لأن الضوء يدخل إلى العين، لا لأن شيئًا يخرج منها.',
    'يسير الضوء في خطوط مستقيمة، ولهذا تنقلب الصورة بعد مرورها من ثقب صغير.',
    'ابن الهيثم جرّب بنفسه بدل أن يصدّق ما قيل قبله.',
  ], [
    [0, 'تخيّل غرفة مظلمة تمامًا، وفي جدارها ثقب صغير. وعلى الجدار المقابل تظهر الشجرة التي في الخارج، لكنها مقلوبة.', { chapter: 'الغرفة المظلمة' }],
    [1, 'مقلوبة؟ ومن رسمها هناك؟', { tone: 'surprise', pace: 'quick' }],
    [0, 'لا أحد. لا رسّام ولا شاشة. ضوء وثقب فقط.'],
    [1, 'هذه خدعة ساحر.', { tone: 'doubt' }],
    [0, 'قبل نحو ألف سنة، كان رجل من البصرة اسمه الحسن بن الهيثم يفكر في غرفة كهذه. وكان يشغله سؤال أكبر: كيف نرى أصلًا؟'],
    [1, 'سهلة. أنظر إلى الشيء فأراه.'],
    [0, 'وهل يخرج شيء من عينك ويذهب إليه؟'],
    [1, 'لا أظن… أو ربما؟', { tone: 'unsure', pace: 'beat' }],
    [0, 'لا تخجل، كثير من القدماء قالوا إن العين ترسل شعاعًا يلمس الأشياء. لكن قل لي: ماذا يحدث حين تنظر إلى ضوء قوي جدًا؟'],
    [1, 'تؤلمني عيناي. آه! إذن الضوء هو الذي يدخل.', { tone: 'surprise' }],
    [0, 'هكذا فكّر هو أيضًا. ولم يكتفِ بالكلام. وضع عدة مصابيح في صف أمام الثقب، فظهرت في الغرفة المظلمة بقع من الضوء، بقعة لكل مصباح. ثم غطّى مصباحًا واحدًا.', { chapter: 'المصابيح' }],
    [1, 'وماذا حدث؟', { pace: 'quick' }],
    [0, 'فكّروا أنتم أيضًا: ماذا تغيّر على الجدار؟'],
    [1, 'أقول إن بقعة واحدة اختفت، والباقي كما هو.', { pace: 'think', guess: {
      options: ['اختفت بقعة واحدة', 'اختفت كل البقع', 'لم يتغيّر شيء'], answer: 0,
      replies: ['واحدة؟ لنسمع إن كان سامر يوافقكم.', 'هذا ما كان سيحدث لو اختلطت الأضواء داخل الثقب. فهل تختلط؟', 'لكن مصباحًا كاملًا صار مغطّى. أين ذهب ضوؤه؟'],
    } }],
    [0, 'واحدة فقط، بقعة ذلك المصباح. وحين كشفه عادت إلى مكانها.'],
    [1, 'غريب. كل الأضواء تمر من الثقب نفسه، ولا تختلط!', { tone: 'surprise' }],
    [0, 'لأن كل ضوء يسير في خط مستقيم. والآن ارجع إلى الشجرة: الضوء القادم من أعلاها يمر من الثقب نازلًا، فيصل إلى أسفل الجدار.'],
    [1, 'والضوء من أسفلها يصعد إلى أعلاه… فتنقلب الصورة! لا ساحر ولا شيء.', { tone: 'excited', pace: 'quick' }],
    [0, 'وصلت إليها وحدك.', { tone: 'tease', pace: 'beat' }],
    [1, 'وعيني؟ هل فيها غرفة مظلمة أيضًا؟', { chapter: 'غرفة في عينك' }],
    [0, 'شيء يشبهها. يدخل الضوء من فتحة صغيرة هي البؤبؤ، وترتسم في الخلف صورة مقلوبة، ثم يفهمها الدماغ معتدلة. لكن هذا الجزء لم يعرفه ابن الهيثم، بل عرفه العلماء بعده بقرون.'],
    [1, 'يعني أنه لم يكن محقًا في كل شيء.', { tone: 'doubt' }],
    [0, 'لا أحد كذلك. لكنه جرّب بدل أن يصدّق، ولهذا ما زلنا نحكي عنه.'],
    [1, 'الليلة سأثقب ستارة غرفتي.', { tone: 'excited', pace: 'beat' }],
    [0, 'اسأل أمك أولًا.', { tone: 'laugh', pace: 'quick' }],
  ], [
    ['كيف نرى الأشياء؟', 'يدخل الضوء القادم منها إلى العين. لا يخرج شيء من العين.'],
    ['لماذا تظهر الصورة مقلوبة في الغرفة المظلمة ذات الثقب الصغير؟', 'لأن الضوء يسير في خطوط مستقيمة: ضوء الأعلى يصل إلى الأسفل، وضوء الأسفل يصل إلى الأعلى.'],
    ['كيف أثبت ابن الهيثم أن الأضواء لا تختلط في الثقب؟', 'غطّى مصباحًا واحدًا من عدة مصابيح، فاختفت بقعته وحدها.'],
  ]),

  ru: episode('Куда делись сорок рублей', [['Соня', 'придумывает ловушки'], ['Артём', 'в них попадается']], [
    'Всегда спрашивайте: процент от какого числа?',
    'Минус 25% — это умножить на 0,75. Плюс 20% — умножить на 1,2.',
    'Два раза по 10% — это плюс 21%, а не 20%.',
  ], [
    [0, 'Куртка стоила тысячу рублей. Цену подняли на двадцать процентов, потом снизили на двадцать. Сколько она стоит теперь?', { chapter: 'Первая ловушка' }],
    [1, 'Тысячу. Следующий вопрос.', { tone: 'tease', pace: 'quick' }],
    [0, 'Девятьсот шестьдесят.'],
    [1, 'Подожди. Плюс двадцать, минус двадцать. Куда делись сорок рублей?', { tone: 'surprise', pace: 'beat', check: '1000 - 960 = 40' }],
    [0, 'Считай вслух, по шагам.'],
    [1, 'Двадцать процентов от тысячи — двести. Стало тысяча двести. Теперь минус двадцать процентов… от тысячи двухсот! Это уже двести сорок.', { check: '1200 * 20/100 = 240' }],
    [0, 'Вот и твои сорок рублей. Процент тот же, а число, от которого его берут, другое.'],
    [1, 'То есть каждый раз спрашиваем: процент от чего?'],
    [0, 'Напиши это на руке. Шучу, на контрольной за такое выгоняют.', { tone: 'laugh' }],
    [0, 'Теперь вы. Наушники стоили две тысячи, скидка двадцать пять процентов. Сколько платить?', { chapter: 'Вторая ловушка' }],
    [1, 'Четверть от двух тысяч — пятьсот. Платим полторы тысячи.', { pace: 'think', check: '2000 - 2000 * 25/100 = 1500', guess: {
      options: ['500 ₽', '1500 ₽', '1975 ₽'], answer: 1,
      replies: ['Пятьсот — это сама скидка. А сколько отдать на кассе?', 'Артём, тебя обгоняют!', 'Вы вычли двадцать пять рублей. А скидка у нас в процентах.'],
    } }],
    [0, 'А теперь подлость. Скидка закончилась. На сколько процентов цена вырастет обратно?'],
    [1, 'На двадцать пять. Хотя нет, на этом я уже попался.', { tone: 'unsure' }],
    [0, 'Умнеешь на глазах.', { tone: 'tease', pace: 'quick' }],
    [1, 'Вырасти надо на пятьсот, но уже от полутора тысяч. Это одна треть, примерно тридцать три процента.', { check: '500/1500 = 1/3' }],
    [1, 'Слушай, а побыстрее можно? На контрольной времени мало.', { tone: 'sigh', chapter: 'Быстрый способ' }],
    [0, 'Можно. Минус двадцать пять процентов — это умножить на ноль целых семьдесят пять сотых. Плюс двадцать — умножить на одну целую две десятых.'],
    [1, 'Тогда куртка — это тысяча, умножить на одну и две десятых, умножить на ноль целых восемь десятых. Девятьсот шестьдесят, в одну строчку!', { tone: 'excited', check: '1000 * 1.2 * 0.8 = 960' }],
    [0, 'И последний вопрос, для всех. Цену подняли на десять процентов, а потом ещё на десять. Это плюс двадцать?'],
    [1, 'Нет! Одна целая одна десятая в квадрате — это одна целая двадцать одна сотая. Плюс двадцать один процент.', { pace: 'think', check: '1.1^2 = 1.21', guess: {
      options: ['Да, ровно двадцать', 'Нет, чуть больше', 'Нет, чуть меньше'], answer: 1,
      replies: ['Ловушка захлопнулась. Артём, выручай!', 'А на сколько больше? Успеете посчитать раньше Артёма?', 'Меньше вышло с курткой. Но там цену сначала подняли, а потом снизили.'],
    } }],
    [0, 'Всё. Теперь тебя не проведёт ни один магазин.', { pace: 'beat' }],
    [1, 'Меня и раньше… ладно. Теперь не проведёт.', { tone: 'sigh' }],
  ], [
    ['Цену 1000 ₽ подняли на 20%, потом снизили на 20%. Сколько стало и почему?', '960 ₽: второй раз процент берут от 1200, а не от 1000.', '1000*1.2*0.8 = 960'],
    ['На какое число умножить, чтобы снизить цену на 25%?', 'На 0,75, потому что остаётся 75%.', '1 - 0.25 = 0.75'],
    ['Цену дважды подняли на 10%. На сколько процентов она выросла всего?', 'На 21%: 1,1 · 1,1 = 1,21.', '1.1*1.1 = 1.21'],
    ['Скидка 25% закончилась. На сколько процентов вырастет цена?', 'Примерно на 33%: ту же сумму теперь берут от меньшей цены.'],
  ]),
};

/** What a machine writes when nobody stops it: greeting, praise, reflex agreement, a lecture. */
export const BAD_TALK: Record<Locale, [string, string, string, string]> = {
  en: ['Welcome back to the show! Today we’re taking a deep dive into the fascinating world of memory.', 'Great question, Maya!', 'Exactly! That’s mind-blowing.', 'Absolutely. In a nutshell, the key takeaway is that memory is really important.'],
  he: ['שלום לכולם וברוכים הבאים! בפרק של היום נצלול לעולם המרתק של הזיכרון.', 'שאלה מצוינת, נועה!', 'בדיוק! זה פשוט מרתק.', 'לגמרי. אז לסיכום, הזיכרון הוא דבר מאוד חשוב.'],
  ar: ['مرحبًا بكم جميعًا! في حلقة اليوم سنغوص، نعم نغوص، في عالم الذاكرة المذهل.', 'سؤال رائع يا ليان!', 'بالضبط! هذا مذهل.', 'تمامًا. والخلاصة أن الذاكرة مهمة جدًا.'],
  ru: ['Всем привет и добро пожаловать! В сегодняшнем выпуске мы погрузимся в увлекательный мир памяти.', 'Отличный вопрос, Соня!', 'Именно! Это просто потрясающе.', 'Абсолютно. Итак, главный вывод: память — это очень важно.'],
};
