// A lesson that comes with the app, for about grade 6 to 9: what makes a sound high or loud. The tones in it are really heard.
// Students mix up "high" and "loud", and think the air itself flies to the ear: docs/nonstop/RESEARCH.md, "Cycle 85".
// A hovering honeybee beats its wings about 230 times a second (Altshuler et al., PNAS 2005); Aedes aegypti, a mosquito, about 500 times.
import type { Locale } from '../locales.js';
import type { LessonDraft } from './lessons.js';

type Ask = [heading: string, prompt: string, options: [string, string, string], say: string, replies: [string, string, string]];
interface Words {
  title: string; bee: string; mosquito: string; one: string; two: string; quiet: string; loud: string;
  hook: [chapter: string, heading: string, text: string, say: string];
  air: [chapter: string, heading: string, say: string];
  guess: Ask;
  both: [chapter: string, heading: string, say: string];
  same: [chapter: string, heading: string, say: string];
  test: [chapter: string, heading: string, say: string];
  higher: Ask;
  count: Ask;
  read: [chapter: string, heading: string, line: string, ear: string, a: [string, string], b: [string, string], say: string];
  recap: [chapter: string, heading: string, a: string, b: string, c: string, say: string];
  cards: { front: string; back: string }[];
}

const lesson = (w: Words): LessonDraft => {
  const bee = { id: 'bee', text: '230 medium', note: w.bee };
  return {
    title: w.title,
    scenes: [
      { kind: 'hook', chapter: w.hook[0], heading: w.hook[1], items: [{ id: 'ear', icon: 'ear', text: w.hook[2] }], say: w.hook[3] },
      { kind: 'sound', chapter: w.air[0], heading: w.air[1], items: [bee], say: w.air[2] },
      { kind: 'question', heading: w.guess[0], keep: true, say: w.guess[3], question: { prompt: w.guess[1], options: w.guess[2], replies: w.guess[4], correctIndex: 0 } },
      { kind: 'sound', chapter: w.both[0], heading: w.both[1], items: [bee, { id: 'mosquito', text: '500 medium', note: w.mosquito }], say: w.both[2] },
      { kind: 'sound', chapter: w.same[0], heading: w.same[1], items: [{ id: 'q', text: '400 quiet', note: w.quiet }, { id: 'l', text: '400 loud', note: w.loud }], say: w.same[2] },
      { kind: 'sound', chapter: w.test[0], heading: w.test[1], items: [{ id: 'a', text: '300 loud', note: w.one }, { id: 'b', text: '600 quiet', note: w.two }], say: w.test[2] },
      { kind: 'question', heading: w.higher[0], keep: true, say: w.higher[3], question: { prompt: w.higher[1], options: w.higher[2], replies: w.higher[4], correctIndex: 1, check: 'sound higher' } },
      { kind: 'sound', heading: w.count[0], items: [{ id: 'c', text: '700 medium', note: '' }], say: w.count[3] },
      { kind: 'question', heading: w.count[0], keep: true, say: w.count[1], question: { prompt: w.count[1], options: w.count[2], replies: w.count[4], correctIndex: 2, check: 'sound hz c' } },
      { kind: 'compare', chapter: w.read[0], heading: w.read[1], columns: [w.read[2], w.read[3]], items: [{ id: 'x1', text: w.read[4][0], note: w.read[4][1] }, { id: 'x2', text: w.read[5][0], note: w.read[5][1] }], say: w.read[6] },
      { kind: 'recap', chapter: w.recap[0], heading: w.recap[1], items: [{ id: 'r1', text: w.recap[2] }, { id: 'r2', text: w.recap[3] }, { id: 'r3', text: w.recap[4] }], say: w.recap[5] },
    ],
    cards: w.cards,
  };
};

const en: Words = {
  title: 'Why does a mosquito whine and a bee hum?', bee: 'Bee', mosquito: 'Mosquito', one: 'First', two: 'Second', quiet: 'Quiet', loud: 'Loud',
  hook: ['The puzzle', 'You know at once: that’s a mosquito', 'How can your ear tell?',
    '{ear} It’s dark, you’re nearly asleep, and then you hear it: a thin, high whine. You know at once that’s a mosquito, and not a bee. But how? Both only beat their wings. So what does your ear notice?'],
  air: ['The bee', 'What the wings do to the air',
    '{bee} Listen, this is about how a bee sounds. Its wings push the air about two hundred and thirty times in a single second. {dot} Now watch the yellow bit of air. Does it fly over to the ear? No! It only swings back and forth around its place. What travels is the push, from one bit of air to the next. And the line below shows how the air at your ear swings, in just one hundredth of a second.'],
  guess: ['Your turn', 'A mosquito beats its wings much faster. What will its line look like?', ['The waves are closer together', 'The waves are taller', 'The line gets straighter'],
    'A mosquito beats its wings more than twice as fast. What will its line look like?',
    ['More beats in the same time, so more waves have to fit on the line.', 'Taller would mean the air swings further. But we only said the wings beat faster. What does that change?', 'A straight line is air that doesn’t move: silence. A mosquito is anything but silent!']],
  both: ['The mosquito', 'More waves, a higher sound',
    '{bee} Here’s the bee once more. {mosquito} And now the mosquito: listen! Its wings beat about five hundred times a second. So you see five waves where the bee has a little over two. That’s what your ear notices: the more swings in a second, the higher the sound. People count them in hertz: five hundred swings a second are five hundred hertz.'],
  same: ['Quiet and loud', 'The same tone, only louder',
    'And what does loud look like? {q} First a quiet tone. {l} And now the same tone, loud. Count the waves: there are four on both lines, so both are equally high. Only the waves are taller, because the air swings further.'],
  test: ['Your ear decides', 'Two tones to compare',
    'Now you be the judge. {a} This is the first tone. {b} And this is the second.'],
  higher: ['Listen closely', 'Which tone is higher?', ['First', 'Second', 'Both are equally high'],
    'Which of the two is higher? Listen again as often as you like.',
    ['The first one is louder: its waves are taller. But high is about how close together they are.', 'Its waves are closer together, twice as many in the same time. It’s quieter, and still higher.', 'Count the waves on both lines. Are there equally many?']],
  count: ['Count', 'The line shows one hundredth of a second. How often does the air swing in a whole second?', ['7 times', '70 times', '700 times'],
    '{c} One last tone, and this time you’re the measuring instrument. Count its waves.',
    ['Seven is right for the piece you see. But that’s only one hundredth of a second!', 'Almost. How many hundredths are there in a second?', 'Seven waves in one hundredth of a second, and a hundred times as many in a whole one. Seven hundred hertz.']],
  read: ['What you can see', 'From the line to your ear', 'The line', 'What you hear',
    ['Waves close together', 'A high sound'], ['Tall waves', 'A loud sound'],
    'So now you can read a sound. {x1} Waves close together: the sound is high. {x2} Tall waves: the sound is loud. The one says nothing about the other.'],
  recap: ['To remember', 'So why does the mosquito whine?', 'Many swings a second: a high sound', 'Wide swings: a loud sound', 'The push travels, the air stays',
    'So why does a mosquito whine and a bee hum? {r1} Because its wings beat faster, and many swings a second make a high sound. {r2} Loud is something else: there the air swings further. {r3} And the air itself stays where it is. Only the push reaches your ear. Next time you hear something hum, ask yourself: what is swinging there, and how fast?'],
  cards: [
    { front: 'What makes a sound high?', back: 'Many swings of the air in a second.' },
    { front: 'What is different when the same tone gets louder?', back: 'The air swings further; it doesn’t swing more often.' },
    { front: 'A tone has 300 hertz. What does that mean?', back: 'The air swings 300 times in a second.' },
  ],
};

const he: Words = {
  title: 'למה יתוש מצפצף ודבורה מזמזמת?', bee: 'דבורה', mosquito: 'יתוש', one: 'הראשון', two: 'השני', quiet: 'חלש', loud: 'חזק',
  hook: ['החידה', 'יודעים מיד: זה יתוש', 'איך האוזן יודעת?',
    '{ear} חושך, כמעט נרדמתם, ואז זה מגיע: צפצוף דק וגבוה. יודעים מיד שזה יתוש ולא דבורה. אבל איך? שניהם רק מנפנפים בכנפיים. אז במה האוזן מבחינה?'],
  air: ['הדבורה', 'מה הכנפיים עושות לאוויר',
    '{bee} הקשיבו, ככה בערך נשמעת דבורה. הכנפיים שלה דוחפות את האוויר בערך מאתיים ושלושים פעם בשנייה אחת. {dot} עכשיו הסתכלו על נקודת האוויר הצהובה. היא עפה אל האוזן? לא! היא רק מתנדנדת הלוך וחזור סביב המקום שלה. מה שמתקדם זו הדחיפה, מנקודת אוויר אחת לבאה אחריה. והקו שלמטה מראה איך האוויר ליד האוזן מתנדנד, במאית שנייה בלבד.'],
  guess: ['עכשיו אתם', 'יתוש מנפנף בכנפיים הרבה יותר מהר. איך ייראה הקו שלו?', ['הגלים צפופים יותר', 'הגלים גבוהים יותר', 'הקו נעשה ישר יותר'],
    'יתוש מנפנף בכנפיים יותר מפי שניים מהר. איך ייראה הקו שלו?',
    ['יותר תנועות באותו זמן, ולכן יותר גלים צריכים להיכנס לאותו קו.', 'גלים גבוהים יותר אומרים שהאוויר מתנדנד רחוק יותר. אבל אמרנו רק שהכנפיים מהירות יותר. מה זה משנה?', 'קו ישר הוא אוויר שלא זז, כלומר שקט. ויתוש הוא ממש לא שקט!']],
  both: ['היתוש', 'יותר גלים, צליל גבוה יותר',
    '{bee} הנה שוב הדבורה. {mosquito} ועכשיו היתוש, הקשיבו! הכנפיים שלו נעות בערך חמש מאות פעם בשנייה. לכן רואים חמישה גלים במקום שבו לדבורה יש קצת יותר משניים. בזה האוזן מבחינה: ככל שיש יותר תנודות בשנייה, הצליל גבוה יותר. סופרים אותן בהרץ: חמש מאות תנודות בשנייה הן חמש מאות הרץ.'],
  same: ['חלש וחזק', 'אותו צליל, רק חזק יותר',
    'ואיך נראה צליל חזק? {q} קודם צליל חלש. {l} ועכשיו אותו צליל, חזק. ספרו את הגלים: יש ארבעה בשני הקווים, ולכן שני הצלילים גבוהים באותה מידה. רק הגלים עצמם גדולים יותר, כי האוויר מתנדנד רחוק יותר.'],
  test: ['האוזן מחליטה', 'שני צלילים להשוואה',
    'עכשיו אתם השופטים. {a} זה הצליל הראשון. {b} וזה הצליל השני.'],
  higher: ['מקשיבים טוב', 'איזה צליל גבוה יותר?', ['הראשון', 'השני', 'שניהם גבוהים באותה מידה'],
    'איזה משני הצלילים גבוה יותר? אפשר להקשיב שוב כמה פעמים שרוצים.',
    ['הראשון חזק יותר: הגלים שלו גדולים. אבל צליל גבוה תלוי בצפיפות של הגלים.', 'הגלים שלו צפופים יותר, פי שניים באותו זמן. הוא חלש יותר, ובכל זאת גבוה יותר.', 'ספרו את הגלים בשני הקווים. יש אותו מספר?']],
  count: ['סופרים', 'הקו מראה מאית שנייה. כמה פעמים האוויר מתנדנד בשנייה שלמה?', ['7 פעמים', '70 פעמים', '700 פעמים'],
    '{c} צליל אחרון, והפעם אתם מכשיר המדידה. ספרו את הגלים שלו.',
    ['שבע נכון לקטע שרואים. אבל זו רק מאית שנייה!', 'כמעט. כמה מאיות יש בשנייה?', 'שבעה גלים במאית שנייה, ופי מאה בשנייה שלמה. שבע מאות הרץ.']],
  read: ['מה רואים', 'מהקו אל האוזן', 'הקו', 'מה שומעים',
    ['גלים צפופים', 'צליל גבוה'], ['גלים גדולים', 'צליל חזק'],
    'עכשיו אפשר לקרוא צלילים. {x1} גלים צפופים: הצליל גבוה. {x2} גלים גדולים: הצליל חזק. האחד לא אומר כלום על השני.'],
  recap: ['לזכור', 'אז למה היתוש מצפצף?', 'הרבה תנודות בשנייה: צליל גבוה', 'תנודות רחבות: צליל חזק', 'הדחיפה מתקדמת, האוויר נשאר',
    'אז למה יתוש מצפצף ודבורה מזמזמת? {r1} כי הכנפיים שלו מהירות יותר, והרבה תנודות בשנייה יוצרות צליל גבוה. {r2} צליל חזק זה משהו אחר: שם האוויר מתנדנד רחוק יותר. {r3} והאוויר עצמו נשאר במקום. רק הדחיפה מגיעה לאוזן. בפעם הבאה שתשמעו זמזום, שאלו: מה מתנדנד שם, ובאיזה קצב?'],
  cards: [
    { front: 'מה הופך צליל לגבוה?', back: 'הרבה תנודות של האוויר בשנייה.' },
    { front: 'מה משתנה כשאותו צליל נעשה חזק יותר?', back: 'האוויר מתנדנד רחוק יותר, אבל לא לעיתים קרובות יותר.' },
    { front: 'לצליל יש תדירות של 300 הרץ. מה זה אומר?', back: 'האוויר מתנדנד 300 פעמים בשנייה.' },
  ],
};

const ar: Words = {
  title: 'لماذا تطنّ البعوضة بصوت حادّ والنحلة بصوت غليظ؟', bee: 'نحلة', mosquito: 'بعوضة', one: 'الأولى', two: 'الثانية', quiet: 'خافتة', loud: 'مرتفعة',
  hook: ['اللغز', 'تعرف فورًا: هذه بعوضة', 'كيف تعرف أذنك؟',
    '{ear} الظلام حولك، وكدت تنام، ثم تسمعه: طنين رفيع حادّ. تعرف فورًا أنها بعوضة وليست نحلة. لكن كيف؟ كلتاهما ترفرف بجناحيها فقط. فماذا تلاحظ أذنك؟'],
  air: ['النحلة', 'ماذا تفعل الأجنحة بالهواء',
    '{bee} استمع، هكذا تقريبًا يكون صوت النحلة. جناحاها يدفعان الهواء نحو مئتين وثلاثين مرة في ثانية واحدة. {dot} راقب الآن نقطة الهواء الصفراء. هل تطير إلى الأذن؟ لا! إنها تهتز ذهابًا وإيابًا حول مكانها فقط. الذي ينتقل هو الدفعة، من نقطة هواء إلى التي تليها. والخط في الأسفل يُظهر كيف يهتز الهواء عند أذنك، في جزء من مئة من الثانية.'],
  guess: ['دورك', 'البعوضة ترفرف بجناحيها أسرع بكثير. كيف سيبدو خطها؟', ['الموجات أقرب بعضها إلى بعض', 'الموجات أطول إلى أعلى', 'يصبح الخط أكثر استقامة'],
    'البعوضة ترفرف بجناحيها أسرع من النحلة بأكثر من مرتين. كيف سيبدو خطها؟',
    ['رفرفات أكثر في الوقت نفسه، فلا بد أن يتسع الخط لموجات أكثر.', 'الموجات الأطول تعني أن الهواء يهتز إلى مسافة أبعد. لكننا قلنا فقط إن الجناحين أسرع. فماذا يغيّر ذلك؟', 'الخط المستقيم هواء لا يتحرك، أي صمت. والبعوضة ليست صامتة أبدًا!']],
  both: ['البعوضة', 'موجات أكثر، صوت أحدّ',
    '{bee} هذه النحلة مرة أخرى. {mosquito} والآن البعوضة، استمع! جناحاها يرفرفان نحو خمسمئة مرة في الثانية. لذلك ترى خمس موجات حيث للنحلة موجتان وقليل. هذا ما تلاحظه أذنك: كلما زادت الاهتزازات في الثانية، كان الصوت أحدّ. ونعدّها بالهرتز: خمسمئة اهتزاز في الثانية هي خمسمئة هرتز.'],
  same: ['خافت ومرتفع', 'النغمة نفسها، لكن بصوت أعلى',
    'وكيف يبدو الصوت المرتفع؟ {q} أولًا نغمة خافتة. {l} والآن النغمة نفسها، مرتفعة. عُدّ الموجات: أربع على كلا الخطين، فالنغمتان حادّتان بالقدر نفسه. الموجات وحدها صارت أطول، لأن الهواء يهتز إلى مسافة أبعد.'],
  test: ['أذنك تحكم', 'نغمتان للمقارنة',
    'الآن أنت الحكم. {a} هذه هي النغمة الأولى. {b} وهذه هي الثانية.'],
  higher: ['استمع جيدًا', 'أي نغمة أحدّ؟', ['الأولى', 'الثانية', 'كلتاهما حادّة بالقدر نفسه'],
    'أي النغمتين أحدّ؟ استمع إليهما مرة أخرى كما تشاء.',
    ['الأولى أعلى صوتًا: موجاتها أطول. لكن الحدّة تتعلق بتقارب الموجات.', 'موجاتها أكثر تقاربًا، ضعف العدد في الوقت نفسه. صوتها أخفت، ومع ذلك هي أحدّ.', 'عُدّ الموجات على الخطين. هل العدد متساوٍ؟']],
  count: ['عُدّ', 'يُظهر الخط جزءًا من مئة من الثانية. كم مرة يهتز الهواء في ثانية كاملة؟', ['7 مرات', '70 مرة', '700 مرة'],
    '{c} نغمة أخيرة، وهذه المرة أنت جهاز القياس. عُدّ موجاتها.',
    ['سبع صحيحة للقطعة التي تراها. لكنها جزء واحد من مئة من الثانية!', 'اقتربت. كم جزءًا من مئة في الثانية الواحدة؟', 'سبع موجات في جزء من مئة من الثانية، ومئة ضعف ذلك في ثانية كاملة. سبعمئة هرتز.']],
  read: ['ماذا ترى', 'من الخط إلى أذنك', 'الخط', 'ما تسمعه',
    ['موجات متقاربة', 'صوت حادّ'], ['موجات طويلة', 'صوت مرتفع'],
    'الآن تستطيع أن تقرأ الصوت. {x1} الموجات متقاربة: الصوت حادّ. {x2} الموجات طويلة: الصوت مرتفع. ولا يخبرك أحدهما شيئًا عن الآخر.'],
  recap: ['للتذكّر', 'فلماذا تطنّ البعوضة هكذا؟', 'اهتزازات كثيرة في الثانية: صوت حادّ', 'اهتزازات واسعة: صوت مرتفع', 'الدفعة تنتقل، والهواء يبقى',
    'فلماذا تطنّ البعوضة بصوت حادّ والنحلة بصوت غليظ؟ {r1} لأن جناحيها أسرع، والاهتزازات الكثيرة في الثانية تصنع صوتًا حادًّا. {r2} أما الصوت المرتفع فشيء آخر: هناك يهتز الهواء إلى مسافة أبعد. {r3} والهواء نفسه يبقى في مكانه. الدفعة وحدها تصل إلى أذنك. عندما تسمع طنينًا في المرة القادمة، اسأل: ما الذي يهتز هناك، وبأي سرعة؟'],
  cards: [
    { front: 'ما الذي يجعل الصوت حادًّا؟', back: 'اهتزازات كثيرة للهواء في الثانية.' },
    { front: 'ماذا يتغير عندما ترتفع شدة النغمة نفسها؟', back: 'يهتز الهواء إلى مسافة أبعد، لكن ليس عددًا أكبر من المرات.' },
    { front: 'تردد نغمة 300 هرتز. ماذا يعني ذلك؟', back: 'يهتز الهواء 300 مرة في الثانية.' },
  ],
};

const ru: Words = {
  title: 'Почему комар пищит, а пчела гудит?', bee: 'Пчела', mosquito: 'Комар', one: 'Первый', two: 'Второй', quiet: 'Тихо', loud: 'Громко',
  hook: ['Загадка', 'Сразу ясно: это комар', 'Как ухо это узнаёт?',
    '{ear} Темно, вы почти уснули, и тут раздаётся тонкий, высокий писк. Сразу ясно, что это комар, а не пчела. Но как? Оба всего лишь машут крыльями. Так что же замечает ухо?'],
  air: ['Пчела', 'Что крылья делают с воздухом',
    '{bee} Послушайте, примерно так звучит пчела. Её крылья толкают воздух около двухсот тридцати раз за одну секунду. {dot} А теперь следите за жёлтой частичкой воздуха. Она летит к уху? Нет! Она только качается туда и обратно около своего места. Дальше бежит толчок, от одной частички к другой. А линия внизу показывает, как качается воздух у вашего уха, всего за одну сотую секунды.'],
  guess: ['Ваша очередь', 'Комар машет крыльями намного быстрее. Как будет выглядеть его линия?', ['Волны станут чаще', 'Волны станут выше', 'Линия станет прямее'],
    'Комар машет крыльями больше чем вдвое быстрее. Как будет выглядеть его линия?',
    ['За то же время больше взмахов, значит, на линии должно поместиться больше волн.', 'Волны выше, когда воздух качается дальше. Но мы сказали только, что крылья быстрее. Что от этого меняется?', 'Прямая линия — это неподвижный воздух, то есть тишина. А комар совсем не молчит!']],
  both: ['Комар', 'Больше волн — выше звук',
    '{bee} Вот снова пчела. {mosquito} А теперь комар, послушайте! Его крылья делают около пятисот взмахов в секунду. Поэтому у него пять волн там, где у пчелы чуть больше двух. Это и замечает ухо: чем больше колебаний в секунду, тем выше звук. Считают их в герцах: пятьсот колебаний в секунду — это пятьсот герц.'],
  same: ['Тихо и громко', 'Тот же звук, только громче',
    'А как выглядит громкий звук? {q} Сначала тихий звук. {l} А теперь тот же звук, но громкий. Посчитайте волны: на обеих линиях их четыре, значит, высота у звуков одинаковая. Только сами волны больше, потому что воздух качается дальше.'],
  test: ['Решает ухо', 'Два звука для сравнения',
    'Теперь судья — вы. {a} Это первый звук. {b} А это второй.'],
  higher: ['Послушайте внимательно', 'Какой звук выше?', ['Первый', 'Второй', 'Высота одинаковая'],
    'Какой из двух звуков выше? Слушайте снова сколько захотите.',
    ['Первый громче: его волны больше. Но высота звука зависит от того, как часто идут волны.', 'Его волны идут чаще, их вдвое больше за то же время. Он тише и всё равно выше.', 'Посчитайте волны на обеих линиях. Их поровну?']],
  count: ['Посчитайте', 'Линия показывает одну сотую секунды. Сколько раз воздух качнётся за целую секунду?', ['7 раз', '70 раз', '700 раз'],
    '{c} Последний звук, и теперь измерительный прибор — это вы. Посчитайте его волны.',
    ['Семь — верно для кусочка, который вы видите. Но это только одна сотая секунды!', 'Почти. Сколько сотых в одной секунде?', 'Семь волн за одну сотую секунды, а за целую секунду в сто раз больше. Семьсот герц.']],
  read: ['Что видно', 'От линии к уху', 'Линия', 'Что вы слышите',
    ['Волны идут часто', 'Высокий звук'], ['Волны большие', 'Громкий звук'],
    'Теперь вы умеете читать звук. {x1} Волны идут часто: звук высокий. {x2} Волны большие: звук громкий. Одно ничего не говорит о другом.'],
  recap: ['Запомним', 'Так почему же комар пищит?', 'Много колебаний в секунду — высокий звук', 'Широкие колебания — громкий звук', 'Толчок бежит, воздух остаётся',
    'Так почему комар пищит, а пчела гудит? {r1} Потому что его крылья быстрее, а много колебаний в секунду дают высокий звук. {r2} Громкость — это другое: там воздух качается дальше. {r3} А сам воздух остаётся на месте. До уха доходит только толчок. Услышите в следующий раз гудение, спросите себя: что там колеблется и как быстро?'],
  cards: [
    { front: 'От чего звук становится высоким?', back: 'От большого числа колебаний воздуха в секунду.' },
    { front: 'Что меняется, когда тот же звук становится громче?', back: 'Воздух качается дальше, но не чаще.' },
    { front: 'Частота звука — 300 герц. Что это значит?', back: 'Воздух совершает 300 колебаний в секунду.' },
  ],
};

export const HUM_LESSON: Record<Locale, LessonDraft> = { en: lesson(en), he: lesson(he), ar: lesson(ar), ru: lesson(ru) };
/** What the AI sees: two tones that differ in both ways, and a question a program can check. */
export const SOUND_EXAMPLE = HUM_LESSON.en.scenes.slice(5, 7);
