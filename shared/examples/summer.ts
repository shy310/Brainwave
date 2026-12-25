// A third lesson that comes with the app, for history and geography: how the
// eruption of Tambora (April 1815) made the summer of 1816 cold on the other
// side of the world. It shows what maps look like here, and gives the AI a
// model for its own. Facts: docs/nonstop/RESEARCH.md, "Cycle 19".
import type { Locale } from '../locales.js';
import type { LessonDraft } from './lessons.js';

interface Words {
  title: string; tambora: string;
  hook: [chapter: string, heading: string, text: string, say: string];
  near: [chapter: string, heading: string, heard: string, java: string, borneo: string, say: string];
  far: [heading: string, england: string, geneva: string, say: string];
  ask: [heading: string, prompt: string, lava: string, ash: string, gas: string, say: string, lavaReply: string, ashReply: string, gasReply: string];
  veil: [chapter: string, heading: string, rise: string, drops: string, back: string, cold: string, say: string];
  years: [heading: string, a: [when: string, what: string], b: [string, string], c: [string, string], d: [string, string], say: string];
  half: [chapter: string, heading: string, whole: string, place: string, a: [string, string], b: [string, string], say: string];
  recap: [chapter: string, heading: string, a: string, b: string, c: string, say: string];
  cards: { front: string; back: string }[];
}

const lesson = (w: Words): LessonDraft => ({
  title: w.title,
  scenes: [
    { kind: 'hook', chapter: w.hook[0], heading: w.hook[1], items: [{ id: 'snow', icon: 'snow', text: w.hook[2] }], say: w.hook[3] },
    { kind: 'map', chapter: w.near[0], heading: w.near[1], shapes: [
      { id: 't', shape: 'pin', label: w.tambora, x: 118, y: -8.25, given: 'Indonesia', color: 'red' }, { id: 'c', shape: 'circle', label: w.near[2], x: 118, y: -8.25, size: 2000, color: 'yellow' },
      { id: 'j', shape: 'text', label: w.near[3], x: 110, y: -7.3 }, { id: 'b', shape: 'text', label: w.near[4], x: 114, y: 1 }],
      say: w.near[5] },
    { kind: 'map', keep: true, heading: w.far[0], shapes: [
      { id: 'n', shape: 'pin', label: w.far[1], x: -72.7, y: 44, given: 'United States', color: 'blue' }, { id: 'g', shape: 'pin', label: w.far[2], x: 6.15, y: 46.2, given: 'Switzerland', color: 'blue' }],
      say: w.far[3] },
    { kind: 'question', keep: true, heading: w.ask[0], question: { prompt: w.ask[1], options: [w.ask[2], w.ask[3], w.ask[4]], correctIndex: 2, replies: [w.ask[6], w.ask[7], w.ask[8]] }, say: w.ask[5] },
    { kind: 'flow', chapter: w.veil[0], heading: w.veil[1], items: [{ id: 'rise', icon: 'mountain', text: w.veil[2] }, { id: 'drops', icon: 'water', text: w.veil[3] }, { id: 'back', icon: 'sun', text: w.veil[4] }, { id: 'cold', icon: 'thermometer', text: w.veil[5] }], say: w.veil[6] },
    { kind: 'timeline', heading: w.years[0], items: [w.years[1], w.years[2], w.years[3], w.years[4]].map(([note, text], i) => ({ id: 'abcd'[i], note, text })), say: w.years[5] },
    { kind: 'compare', chapter: w.half[0], heading: w.half[1], columns: [w.half[2], w.half[3]], items: [w.half[4], w.half[5]].map(([text, note], i) => ({ id: 'ab'[i], text, note })), say: w.half[6] },
    { kind: 'recap', chapter: w.recap[0], heading: w.recap[1], items: [{ id: 'r1', text: w.recap[2] }, { id: 'r2', text: w.recap[3] }, { id: 'r3', text: w.recap[4] }], say: w.recap[5] },
  ],
  cards: w.cards,
});

const en: Words = {
  title: 'How did a volcano cancel a summer?', tambora: 'Tambora',
  hook: ['The puzzle', 'Snow in June?', 'New England, 1816',
    'It is June, eighteen sixteen. Farmers in New England wake up {snow} to snow on their fields. In Europe it rains for weeks, and the harvest rots. Nobody knows why. The reason lies on the other side of the world, and it is already a year old.'],
  near: ['A year earlier', 'April 1815', 'heard 2,000 km away', 'Java', 'Borneo',
    'Go back to April, eighteen fifteen. On an island in what is now Indonesia stands a mountain {t} called Tambora. It explodes, in the largest eruption that anyone has ever written down. It is so loud {c} that people two thousand kilometres away hear it, and take it for cannons.'],
  far: ['Now step back', 'New England', 'Geneva',
    'Now step back and look at the whole distance. Here is Geneva {g} with its weeks of rain, more than twelve thousand kilometres from the volcano. And here is New England {n} with its snow, even further. {t} How can one mountain reach that far?'],
  ask: ['Your guess', 'What from the volcano could cool places this far away?', 'The heat of the lava', 'The ash that fell', 'A gas, high up in the air',
    'Take a guess before we go on. What could travel from here to there, and make a summer cold?',
    'Lava is hot, but it only warms the ground around it. And something hot would not bring snow. Look for something that travels.',
    'Many people think so. But ash is made of tiny pieces of rock. Most of it falls down again within days or weeks, and nearby. Look for something lighter.',
    'Yes. So high up there is no rain to wash it out, so it can stay for a year or more and spread around the whole Earth.'],
  veil: ['The veil', 'From gas to cold', 'Sulfur gas rises far above the clouds', 'It turns into tiny droplets', 'They send some sunlight back', 'Less warmth reaches us',
    'Along with the ash comes {rise} a gas with sulfur in it, and it rises far above the clouds. Up there it turns {drops} into tiny droplets, much finer than fog. Together they are a thin veil around the Earth. {back} Part of the sunlight bounces off it, back into space. {cold} And so less warmth reaches the ground.'],
  years: ['One year, step by step', ['April 1815', 'Tambora explodes'], ['The months after', 'The veil spreads around the Earth'], ['June 1816', 'Snow in New England'], ['Summer 1816', 'Mary Shelley begins “Frankenstein”'],
    'So this is why it took a year. {a} The mountain explodes in April. {b} Then high winds need months to spread the veil around the Earth. {c} The next summer pays the price. {d} And near Geneva a young writer is stuck indoors because of the weather, and starts a story about a monster. Her name is Mary Shelley.'],
  half: ['The surprise', 'Only half a degree', 'The whole Earth', 'One place',
    ['About half a degree colder', 'Snow in June'], ['Sounds like nothing', 'A lost harvest, and hunger'],
    'How much colder did the Earth get? {a} About half a degree, on average. That sounds like nothing, and this is the trap. An average mixes places that hardly changed with places that froze. {b} For a farmer, one night of frost in June is enough to lose the whole harvest.'],
  recap: ['In short', 'The year without a summer', 'Tambora sent sulfur gas high into the air', 'The droplets dimmed the sunlight everywhere', 'A small change on average can be huge in one place',
    'So what put snow on those fields in June? {r1} A mountain on the other side of the world threw a gas high into the air. {r2} It became a veil that dimmed the sun for everyone. {r3} Half a degree on average, and a lost harvest where it hit. The sky has no borders.'],
  cards: [
    { front: 'Why was the summer of 1816 so cold in Europe and North America?', back: 'The volcano Tambora erupted in April 1815. Sulfur from it formed a veil high up in the air that sent sunlight back.' },
    { front: 'Why does sulfur gas cool the Earth more than ash does?', back: 'Ash falls down within days or weeks. The droplets made from the gas stay high up for a year or more.' },
    { front: 'Where is the volcano Tambora?', back: 'On the island of Sumbawa in Indonesia.' },
    { front: 'The Earth got only about half a degree colder. Why did people go hungry?', back: 'It is an average. In some places there was frost in summer, and one frost can destroy a harvest.' },
  ],
};

const he: Words = {
  title: 'איך הר געש ביטל קיץ שלם?', tambora: 'טמבורה',
  hook: ['החידה', 'שלג ביוני?', 'ניו אינגלנד, 1816',
    'יוני, שנת אלף שמונה מאות ושש עשרה. חקלאים בניו אינגלנד שבאמריקה מתעוררים {snow} ורואים שלג על השדות. באירופה יורד גשם במשך שבועות, והיבול נרקב. אף אחד לא מבין למה. הסיבה נמצאת בצד השני של העולם, והיא כבר בת שנה.'],
  near: ['שנה קודם', 'אפריל 1815', 'שמעו במרחק 2,000 ק״מ', 'ג׳אווה', 'בורנאו',
    'נחזור לאפריל, שנת אלף שמונה מאות וחמש עשרה. על אי במקום שהיום הוא אינדונזיה עומד הר {t} בשם טמבורה. הוא מתפוצץ, וזאת ההתפרצות הגדולה ביותר שאי פעם תועדה בכתב. הרעש חזק כל כך, {c} שאנשים במרחק אלפיים קילומטר שומעים אותו וחושבים שאלה תותחים.'],
  far: ['עכשיו מתרחקים', 'ניו אינגלנד', 'ז׳נבה',
    'עכשיו נתרחק ונראה את כל המרחק. הנה ז׳נבה {g} עם שבועות של גשם, יותר משנים עשר אלף קילומטר מההר. והנה ניו אינגלנד {n} עם השלג, רחוקה עוד יותר. {t} איך הר אחד מגיע כל כך רחוק?'],
  ask: ['הניחוש שלכם', 'מה מהר הגעש יכול לקרר מקומות כל כך רחוקים?', 'החום של הלבה', 'האפר שנפל', 'גז, גבוה באוויר',
    'נחשו לפני שממשיכים. מה יכול לעבור מכאן לשם, ולהפוך קיץ לקר?',
    'הלבה חמה, אבל היא מחממת רק את האדמה שסביבה. ומשהו חם לא היה מביא שלג. חפשו משהו שנוסע רחוק.',
    'הרבה אנשים חושבים כך. אבל אפר עשוי מחתיכות סלע קטנטנות. רובו נופל בחזרה תוך ימים או שבועות, ולא רחוק. חפשו משהו קל יותר.',
    'נכון. כל כך גבוה אין גשם שישטוף אותו, ולכן הוא יכול להישאר שם שנה ויותר ולהתפזר סביב כל כדור הארץ.'],
  veil: ['הצעיף', 'מגז לקור', 'גז עם גופרית עולה הרבה מעל העננים', 'הוא הופך לטיפות זעירות', 'הן מחזירות חלק מאור השמש', 'פחות חום מגיע אלינו',
    'יחד עם האפר יוצא {rise} גז שיש בו גופרית, והוא עולה הרבה מעל העננים. שם למעלה הוא הופך {drops} לטיפות זעירות, עדינות הרבה יותר מערפל. יחד הן צעיף דק סביב כדור הארץ. {back} חלק מאור השמש פוגע בו וחוזר לחלל. {cold} וכך פחות חום מגיע לקרקע.'],
  years: ['שנה אחת, צעד אחר צעד', ['אפריל 1815', 'טמבורה מתפוצץ'], ['בחודשים שאחרי', 'הצעיף מתפשט סביב כדור הארץ'], ['יוני 1816', 'שלג בניו אינגלנד'], ['קיץ 1816', 'מרי שלי מתחילה את ״פרנקנשטיין״'],
    'עכשיו ברור למה זה לקח שנה. {a} ההר מתפוצץ באפריל. {b} רוחות גבוהות צריכות חודשים כדי לפזר את הצעיף סביב כדור הארץ. {c} והקיץ הבא משלם את המחיר. {d} וליד ז׳נבה סופרת צעירה נתקעת בבית בגלל מזג האוויר, ומתחילה סיפור על מפלצת. קוראים לה מרי שלי.'],
  half: ['ההפתעה', 'רק חצי מעלה', 'כל כדור הארץ', 'מקום אחד',
    ['קר יותר בערך בחצי מעלה', 'שלג ביוני'], ['נשמע כמו כלום', 'יבול אבוד, ורעב'],
    'בכמה התקרר כדור הארץ? {a} בערך בחצי מעלה, בממוצע. זה נשמע כמו כלום, וזאת בדיוק המלכודת. ממוצע מערבב מקומות שכמעט לא השתנו עם מקומות שקפאו. {b} לחקלאי מספיק לילה אחד של כפור ביוני כדי לאבד את כל היבול.'],
  recap: ['לסיכום', 'השנה בלי קיץ', 'טמבורה שלח גז עם גופרית גבוה לאוויר', 'הטיפות החלישו את אור השמש בכל מקום', 'שינוי קטן בממוצע יכול להיות ענק במקום אחד',
    'אז מה הביא שלג לשדות ההם ביוני? {r1} הר בצד השני של העולם זרק גז גבוה לאוויר. {r2} הגז הפך לצעיף שהחליש את השמש לכולם. {r3} חצי מעלה בממוצע, ויבול אבוד במקום שנפגע. לשמיים אין גבולות.'],
  cards: [
    { front: 'למה הקיץ של 1816 היה כל כך קר באירופה ובצפון אמריקה?', back: 'הר הגעש טמבורה התפרץ באפריל 1815. הגופרית שיצאה ממנו יצרה צעיף גבוה באוויר שהחזיר את אור השמש.' },
    { front: 'למה גז עם גופרית מקרר את כדור הארץ יותר מאפר?', back: 'האפר נופל תוך ימים או שבועות. הטיפות שנוצרות מהגז נשארות גבוה שנה ויותר.' },
    { front: 'איפה נמצא הר הגעש טמבורה?', back: 'באי סומבאווה שבאינדונזיה.' },
    { front: 'כדור הארץ התקרר רק בחצי מעלה בערך. אז למה אנשים רעבו?', back: 'זה ממוצע. במקומות מסוימים היה כפור בקיץ, וכפור אחד יכול להרוס יבול.' },
  ],
};

const ar: Words = {
  title: 'كيف ألغى بركان فصل الصيف؟', tambora: 'تامبورا',
  hook: ['اللغز', 'ثلج في يونيو؟', 'نيو إنغلاند، 1816',
    'نحن في يونيو، سنة ألف وثمانمئة وست عشرة. يستيقظ المزارعون في نيو إنغلاند في أمريكا {snow} فيجدون الثلج على حقولهم. وفي أوروبا يهطل المطر أسابيع ويفسد المحصول. لا أحد يعرف السبب. السبب في الجهة الأخرى من العالم، وقد مضى عليه عام كامل.'],
  near: ['قبل عام', 'أبريل 1815', 'سُمع على بعد 2000 كم', 'جاوة', 'بورنيو',
    'لنعد إلى أبريل، سنة ألف وثمانمئة وخمس عشرة. على جزيرة في ما نسميه اليوم إندونيسيا يقف جبل {t} اسمه تامبورا. ينفجر الجبل في أكبر ثوران سجله الناس في التاريخ. كان الصوت قويا جدا، {c} حتى سمعه الناس على بعد ألفي كيلومتر وظنوه مدافع.'],
  far: ['والآن نبتعد', 'نيو إنغلاند', 'جنيف',
    'لنبتعد الآن وننظر إلى المسافة كلها. هذه جنيف {g} بأسابيعها الممطرة، على بعد أكثر من اثني عشر ألف كيلومتر من البركان. وهذه نيو إنغلاند {n} بثلوجها، وهي أبعد. {t} كيف يصل جبل واحد إلى هذا البعد؟'],
  ask: ['خمّن', 'ما الذي خرج من البركان ويمكنه أن يبرد أماكن بعيدة هكذا؟', 'حرارة الحمم', 'الرماد الذي سقط', 'غاز عاليا في الهواء',
    'خمن قبل أن نكمل. ما الذي يمكنه أن يسافر من هنا إلى هناك، ويجعل الصيف باردا؟',
    'الحمم حارة، لكنها تسخن الأرض من حولها فقط. والشيء الحار لا يجلب الثلج. ابحث عن شيء يسافر بعيدا.',
    'كثيرون يظنون ذلك. لكن الرماد قطع صغيرة جدا من الصخر، ومعظمه يسقط خلال أيام أو أسابيع، وعلى مسافة قريبة. ابحث عن شيء أخف.',
    'نعم. على ذلك الارتفاع لا مطر يغسله، فيبقى سنة أو أكثر وينتشر حول الأرض كلها.'],
  veil: ['الحجاب', 'من الغاز إلى البرد', 'غاز فيه كبريت يصعد فوق الغيوم', 'يتحول إلى قطرات صغيرة جدا', 'ترد جزءا من ضوء الشمس', 'تصلنا حرارة أقل',
    'مع الرماد يخرج {rise} غاز فيه كبريت، ويصعد عاليا فوق الغيوم. هناك يتحول {drops} إلى قطرات صغيرة جدا، أدق بكثير من الضباب. وكلها معا حجاب رقيق حول الأرض. {back} يصطدم به جزء من ضوء الشمس ويعود إلى الفضاء. {cold} وهكذا تصل إلى الأرض حرارة أقل.'],
  years: ['عام واحد، خطوة خطوة', ['أبريل 1815', 'ينفجر تامبورا'], ['الشهور التالية', 'ينتشر الحجاب حول الأرض'], ['يونيو 1816', 'ثلج في نيو إنغلاند'], ['صيف 1816', 'ماري شيلي تبدأ «فرانكنشتاين»'],
    'والآن نفهم لماذا مر عام كامل. {a} ينفجر الجبل في أبريل. {b} وتحتاج الرياح العالية إلى شهور لتنشر الحجاب حول الأرض. {c} ثم يدفع الصيف التالي الثمن. {d} وقرب جنيف تبقى كاتبة شابة في البيت بسبب الطقس، فتبدأ قصة عن وحش. اسمها ماري شيلي.'],
  half: ['المفاجأة', 'نصف درجة فقط', 'الأرض كلها', 'مكان واحد',
    ['أبرد بنحو نصف درجة', 'ثلج في يونيو'], ['تبدو كأنها لا شيء', 'محصول ضائع وجوع'],
    'كم بردت الأرض؟ {a} نحو نصف درجة في المتوسط. يبدو هذا كأنه لا شيء، وهنا الفخ. فالمتوسط يخلط أماكن لم تتغير تقريبا بأماكن تجمدت. {b} وتكفي المزارع ليلة صقيع واحدة في يونيو ليخسر المحصول كله.'],
  recap: ['الخلاصة', 'عام بلا صيف', 'أرسل تامبورا غازا فيه كبريت عاليا في الهواء', 'أضعفت القطرات ضوء الشمس في كل مكان', 'تغير صغير في المتوسط قد يكون هائلا في مكان واحد',
    'فما الذي جلب الثلج إلى تلك الحقول في يونيو؟ {r1} جبل في الجهة الأخرى من العالم قذف غازا عاليا في الهواء. {r2} فصار حجابا أضعف الشمس على الجميع. {r3} نصف درجة في المتوسط، ومحصول ضائع حيث وقع الضرر. فالسماء بلا حدود.'],
  cards: [
    { front: 'لماذا كان صيف 1816 باردا جدا في أوروبا وأمريكا الشمالية؟', back: 'ثار بركان تامبورا في أبريل 1815. وكوّن الكبريت الذي خرج منه حجابا عاليا في الهواء رد ضوء الشمس.' },
    { front: 'لماذا يبرد غاز الكبريت الأرض أكثر من الرماد؟', back: 'يسقط الرماد خلال أيام أو أسابيع. أما القطرات التي تتكون من الغاز فتبقى عاليا سنة أو أكثر.' },
    { front: 'أين يقع بركان تامبورا؟', back: 'في جزيرة سومباوا في إندونيسيا.' },
    { front: 'بردت الأرض نحو نصف درجة فقط. فلماذا جاع الناس؟', back: 'هذا متوسط. في بعض الأماكن كان هناك صقيع في الصيف، وليلة صقيع واحدة قد تتلف المحصول.' },
  ],
};

const ru: Words = {
  title: 'Как вулкан отменил лето?', tambora: 'Тамбора',
  hook: ['Загадка', 'Снег в июне?', 'Новая Англия, 1816 год',
    'Июнь тысяча восемьсот шестнадцатого года. Фермеры в Новой Англии, на востоке США, просыпаются {snow} и видят на полях снег. В Европе неделями льёт дождь, и урожай гниёт. Никто не понимает почему. Причина на другом конце света, и ей уже целый год.'],
  near: ['Годом раньше', 'Апрель 1815 года', 'слышно за 2000 км', 'Ява', 'Борнео',
    'Вернёмся в апрель тысяча восемьсот пятнадцатого. На острове в нынешней Индонезии стоит гора {t} Тамбора. Она взрывается, и это самое большое извержение из всех, что люди успели описать. Грохот такой, {c} что его слышат за две тысячи километров и принимают за пушки.'],
  far: ['А теперь отойдём подальше', 'Новая Англия', 'Женева',
    'Теперь отойдём и посмотрим на всё расстояние. Вот Женева {g} с её неделями дождя, до вулкана больше двенадцати тысяч километров. А вот Новая Англия {n} со снегом, она ещё дальше. {t} Как одна гора достаёт так далеко?'],
  ask: ['Твоя догадка', 'Что из вулкана могло охладить такие далёкие места?', 'Жар лавы', 'Выпавший пепел', 'Газ высоко в воздухе',
    'Попробуй угадать, прежде чем идти дальше. Что могло добраться отсюда туда и сделать лето холодным?',
    'Лава горячая, но греет она только землю вокруг себя. И от горячего снег бы не пошёл. Ищи то, что умеет путешествовать.',
    'Так думают многие. Но пепел состоит из крошечных кусочков камня. Почти весь он падает за дни или недели, и недалеко. Ищи что-то полегче.',
    'Да. Так высоко нет дождя, который бы его смыл. Поэтому он держится год и дольше и расходится вокруг всей Земли.'],
  veil: ['Пелена', 'От газа к холоду', 'Газ с серой поднимается выше облаков', 'Он превращается в крошечные капли', 'Они отражают часть света', 'До нас доходит меньше тепла',
    'Вместе с пеплом выходит {rise} газ, в котором есть сера, и поднимается намного выше облаков. Там он превращается {drops} в крошечные капли, гораздо мельче тумана. Все вместе они как тонкая пелена вокруг Земли. {back} Часть солнечного света отражается от неё обратно в космос. {cold} И до земли доходит меньше тепла.'],
  years: ['Один год, шаг за шагом', ['Апрель 1815', 'Тамбора взрывается'], ['Следующие месяцы', 'Пелена расходится вокруг Земли'], ['Июнь 1816', 'Снег в Новой Англии'], ['Лето 1816', 'Мэри Шелли начинает «Франкенштейна»'],
    'Теперь понятно, почему прошёл целый год. {a} Гора взрывается в апреле. {b} Высоким ветрам нужны месяцы, чтобы разнести пелену вокруг Земли. {c} И расплачивается за это следующее лето. {d} А под Женевой молодая писательница сидит дома из-за погоды и начинает историю о чудовище. Её зовут Мэри Шелли.'],
  half: ['Сюрприз', 'Всего полградуса', 'Вся Земля', 'Одно место',
    ['Холоднее примерно на полградуса', 'Снег в июне'], ['Кажется, что это пустяк', 'Погибший урожай и голод'],
    'Насколько похолодало на Земле? {a} Примерно на полградуса, в среднем. Кажется, что это пустяк, и в этом ловушка. Среднее смешивает места, где почти ничего не изменилось, и места, где всё замёрзло. {b} Фермеру хватит одной морозной ночи в июне, чтобы потерять весь урожай.'],
  recap: ['Главное', 'Год без лета', 'Тамбора выбросила газ с серой высоко в воздух', 'Капли ослабили солнечный свет везде', 'Малое изменение в среднем может быть огромным в одном месте',
    'Так откуда взялся снег на тех полях в июне? {r1} Гора на другом конце света выбросила газ высоко в воздух. {r2} Он стал пеленой, которая ослабила солнце для всех. {r3} Полградуса в среднем и погибший урожай там, куда пришёл холод. У неба нет границ.'],
  cards: [
    { front: 'Почему лето 1816 года было таким холодным в Европе и Северной Америке?', back: 'В апреле 1815 года извергся вулкан Тамбора. Сера из него создала высоко в воздухе пелену, которая отражала солнечный свет.' },
    { front: 'Почему газ с серой охлаждает Землю сильнее, чем пепел?', back: 'Пепел падает за дни или недели. Капли, которые образуются из газа, держатся наверху год и дольше.' },
    { front: 'Где находится вулкан Тамбора?', back: 'На острове Сумбава в Индонезии.' },
    { front: 'На Земле похолодало всего примерно на полградуса. Почему же люди голодали?', back: 'Это среднее. Кое-где летом были заморозки, а одна морозная ночь может погубить урожай.' },
  ],
};

export const SUMMER_LESSON: Record<Locale, LessonDraft> = { en: lesson(en), he: lesson(he), ar: lesson(ar), ru: lesson(ru) };
/** Two of its maps, as the AI should write them. */
export const MAP_EXAMPLE = SUMMER_LESSON.en.scenes.slice(1, 3);
