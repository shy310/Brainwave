// A thirteenth lesson that comes with the app, for about grade 6 to 10: how to read a distance–time graph.
// It shows what a walk looks like here, and gives the AI a model for its own.
// Many students read such a graph as a picture of a hill, or take "high" for "fast": docs/nonstop/RESEARCH.md, "Cycle 65".
import type { Locale } from '../locales.js';
import type { LessonDraft } from './lessons.js';

type Ask = [heading: string, prompt: string, options: [string, string, string], say: string, replies: [string, string, string]];
interface Words {
  title: string; mia: string;
  hook: [chapter: string, heading: string, text: string, say: string];
  out: [chapter: string, heading: string, say: string];
  turn: Ask;
  back: [chapter: string, heading: string, say: string];
  race: [chapter: string, heading: string, say: string];
  fast: Ask;
  meet: [chapter: string, heading: string, say: string];
  much: Ask;
  read: [chapter: string, heading: string, line: string, walk: string, a: [string, string], b: [string, string], c: [string, string], say: string];
  recap: [chapter: string, heading: string, a: string, b: string, c: string, say: string];
  cards: { front: string; back: string }[];
}

const lesson = (w: Words): LessonDraft => {
  const one = [{ id: 'w', text: '0 1 2 3 3 3 0', note: 'Wave' }], two = [{ id: 'w', text: '0 2 4 6 8', note: 'Wave' }, { id: 'm', text: '2 3 4 5 6', note: w.mia }];
  return {
    title: w.title,
    scenes: [
      { kind: 'hook', chapter: w.hook[0], heading: w.hook[1], items: [{ id: 'hill', icon: 'mountains', text: w.hook[2] }], say: w.hook[3] },
      { kind: 'walk', chapter: w.out[0], heading: w.out[1], items: one, say: w.out[2] },
      { kind: 'question', heading: w.turn[0], keep: true, say: w.turn[3], question: { prompt: w.turn[1], options: w.turn[2], replies: w.turn[4], correctIndex: 0 } },
      { kind: 'walk', chapter: w.back[0], heading: w.back[1], items: one, say: w.back[2] },
      { kind: 'walk', chapter: w.race[0], heading: w.race[1], items: two, say: w.race[2] },
      { kind: 'question', heading: w.fast[0], keep: true, say: w.fast[3], question: { prompt: w.fast[1], options: w.fast[2], replies: w.fast[4], correctIndex: 0, check: 'walk faster 0-1' } },
      { kind: 'walk', chapter: w.meet[0], heading: w.meet[1], items: two, say: w.meet[2] },
      { kind: 'question', heading: w.much[0], keep: true, say: w.much[3], question: { prompt: w.much[1], options: w.much[2], replies: w.much[4], correctIndex: 0, check: 'walk speed 0-4 m' } },
      { kind: 'compare', chapter: w.read[0], heading: w.read[1], columns: [w.read[2], w.read[3]], items: [{ id: 'x1', text: w.read[4][0], note: w.read[4][1] }, { id: 'x2', text: w.read[5][0], note: w.read[5][1] }, { id: 'x3', text: w.read[6][0], note: w.read[6][1] }], say: w.read[7] },
      { kind: 'recap', chapter: w.recap[0], heading: w.recap[1], items: [{ id: 'r1', text: w.recap[2] }, { id: 'r2', text: w.recap[3] }, { id: 'r3', text: w.recap[4] }], say: w.recap[5] },
    ],
    cards: w.cards,
  };
};

const en: Words = {
  title: 'The hill that isn’t a hill', mia: 'Mia',
  hook: ['The puzzle', 'A line goes up, then level. Did somebody climb a hill?', 'It looks like one.',
    '{hill} Here’s a line that goes up, runs level for a while, and then drops. Ask around, and many people will tell you: somebody climbed a hill! But there was no hill. The path was completely flat. So what does the line show?'],
  out: ['One walk', 'The path is flat, and the line goes up',
    '{w} This is Wave, at home. The line below will tell us how far from home Wave is, second by second. {s3} Off we go! One metre, two metres, three. Every second a little further from home, so the line climbs. {s5} And now Wave stops to look at a bird. Nothing moves, but time goes on. So the line runs on, level.'],
  turn: ['Your turn', 'Now Wave runs straight back home. What does the line do?', ['It drops down to zero', 'It goes back to the left', 'It stays level'],
    'And now Wave runs straight back home. What will the line do?',
    ['At home the distance is zero again, so the line has to come down to the bottom.', 'That would mean time runs backwards. Wave can turn around, but the clock can’t!', 'Level means the distance doesn’t change. Does it change when you run home?']],
  back: ['Back home', 'Down means: closer to home',
    '{w} {s5} Once more from the start: out, and a stop. {go} And back! See how steep that is? Three metres in a single second. On the way out, the same three metres took three seconds. So the steeper the line, the faster the walk.'],
  race: ['Two walkers', 'Now there are two of them',
    '{w} Wave starts at home again. {m} And this is Mia. She gets a head start and begins two metres further on. {s1} They both walk for one second. Stop! Look at the two lines. Mia’s is higher.'],
  fast: ['Look closely', 'Who is walking faster right now?', ['Wave', 'Mia', 'Both the same'],
    'So who is faster at this moment? Don’t answer too quickly!',
    ['Wave’s line is steeper: two metres in that second, and Mia only one.', 'Mia’s line is higher, so she’s further from home. But who covered more in that one second?', 'Compare the two steps: how many metres did each of them walk?']],
  meet: ['They meet', 'Where the lines cross',
    '{w} {m} {s2} One second later the lines cross. Are they equally fast now? No! They’re only at the same place. {go} And because Wave is faster, Wave walks right past her. Wave gets two metres further every second.'],
  much: ['Work it out', 'And Mia? How fast is she?', ['1 metre every second', '6 metres every second', '4 metres every second'],
    'And how fast is Mia? You can read it from her line.',
    ['She goes from two metres to six. That’s four metres in four seconds.', 'Six metres is where she ends up. But she didn’t start at zero, and she needed four seconds.', 'Four metres is right for the whole walk. How many seconds did she need for them?']],
  read: ['How to read it', 'So what does the line tell you?', 'The line', 'The walk',
    ['It runs level', 'Standing still'], ['It’s steep', 'Fast'], ['It goes down', 'Back towards home'],
    'So you can read any line like this one. {x1} It runs level: somebody is standing still. {x2} It’s steep: somebody is fast. {x3} And when it goes down, somebody is on the way back.'],
  recap: ['To remember', 'So was there a hill?', 'The line isn’t a picture of the path', 'High means far away', 'Steep means fast',
    'So was there a hill? No! {r1} The line isn’t a picture of the path. It tells you how far away somebody is, second by second. {r2} High means far away. {r3} And steep means fast. Next time you see a line like that, ask: how far, and how quickly?'],
  cards: [
    { front: 'What does a level line mean in a distance–time graph?', back: 'Standing still: time goes on, but the distance doesn’t change.' },
    { front: 'How do you see who is faster in a distance–time graph?', back: 'By the steeper line, not by the higher one.' },
    { front: 'What does it mean when two lines cross in a distance–time graph?', back: 'Both are at the same place at that moment. It doesn’t mean they’re equally fast.' },
  ],
};

const he: Words = {
  title: 'הגבעה שהיא לא גבעה', mia: 'מיה',
  hook: ['החידה', 'קו עולה, ואז מאוזן. מישהו טיפס על גבעה?', 'ככה זה נראה.',
    '{hill} הנה קו שעולה, נשאר מאוזן זמן מה, ואז יורד. אם תשאלו מסביב, הרבה אנשים יגידו: מישהו טיפס על גבעה! אבל לא הייתה שום גבעה. השביל היה ישר לגמרי. אז מה הקו מראה?'],
  out: ['הליכה אחת', 'השביל ישר, והקו עולה',
    '{w} זה Wave, בבית. הקו שלמטה יספר לנו כמה רחוק מהבית הוא נמצא, שנייה אחר שנייה. {s3} יוצאים לדרך! מטר אחד, שני מטרים, שלושה. בכל שנייה קצת יותר רחוק מהבית, ולכן הקו עולה. {s5} ועכשיו Wave עוצר להסתכל על ציפור. שום דבר לא זז, אבל הזמן ממשיך. לכן הקו ממשיך, מאוזן.'],
  turn: ['עכשיו אתם', 'עכשיו Wave רץ ישר בחזרה הביתה. מה הקו עושה?', ['יורד עד אפס', 'חוזר שמאלה', 'נשאר מאוזן'],
    'ועכשיו Wave רץ ישר בחזרה הביתה. מה יעשה הקו?',
    ['בבית המרחק הוא שוב אפס, ולכן הקו חייב לרדת עד למטה.', 'אז הזמן היה הולך אחורה. Wave יכול להסתובב, אבל השעון לא!', 'קו מאוזן אומר שהמרחק לא משתנה. הוא משתנה כשרצים הביתה?']],
  back: ['בחזרה הביתה', 'יורד פירושו: קרוב יותר לבית',
    '{w} {s5} עוד פעם מההתחלה: הלוך, ועצירה. {go} ובחזרה! רואים כמה זה תלול? שלושה מטרים בשנייה אחת. בדרך הלוך אותם שלושה מטרים לקחו שלוש שניות. אז ככל שהקו תלול יותר, ההליכה מהירה יותר.'],
  race: ['שני הולכים', 'ועכשיו הם שניים',
    '{w} שוב Wave מתחיל בבית. {m} וזאת מיה. היא מקבלת יתרון ומתחילה שני מטרים קדימה. {s1} שניהם הולכים שנייה אחת. עצרו! הסתכלו על שני הקווים. הקו של מיה גבוה יותר.'],
  fast: ['מסתכלים טוב', 'מי הולך עכשיו מהר יותר?', ['Wave', 'מיה', 'שניהם אותו דבר'],
    'אז מי מהיר יותר ברגע הזה? לא לענות מהר מדי!',
    ['הקו של Wave תלול יותר: שני מטרים באותה שנייה, ומיה רק מטר אחד.', 'הקו של מיה גבוה יותר, כלומר היא רחוקה יותר מהבית. אבל מי עבר יותר בשנייה הזאת?', 'השוו את שני הצעדים: כמה מטרים הלך כל אחד מהם?']],
  meet: ['הם נפגשים', 'במקום שבו הקווים נחתכים',
    '{w} {m} {s2} כעבור שנייה הקווים נחתכים. האם הם עכשיו מהירים באותה מידה? לא! הם רק באותו מקום. {go} ומכיוון ש Wave מהיר יותר, הוא פשוט עובר אותה. בכל שנייה הוא מתקדם שני מטרים.'],
  much: ['מחשבים', 'ומיה? מה המהירות שלה?', ['מטר 1 בכל שנייה', '6 מטרים בכל שנייה', '4 מטרים בכל שנייה'],
    'ומה המהירות של מיה? אפשר לקרוא את זה מהקו שלה.',
    ['היא עוברת משני מטרים לשישה. אלה ארבעה מטרים בארבע שניות.', 'שישה מטרים זה המקום שאליו היא הגיעה. אבל היא לא התחילה מאפס, והיא הייתה צריכה ארבע שניות.', 'ארבעה מטרים זה נכון לכל הדרך. כמה שניות זה לקח לה?']],
  read: ['איך קוראים', 'אז מה הקו מספר?', 'הקו', 'ההליכה',
    ['מאוזן', 'עומדים במקום'], ['תלול', 'מהר'], ['יורד', 'בחזרה הביתה'],
    'עכשיו אפשר לקרוא כל קו כזה. {x1} הוא מאוזן: מישהו עומד במקום. {x2} הוא תלול: מישהו מהיר. {x3} וכשהוא יורד, מישהו בדרך חזרה.'],
  recap: ['לזכור', 'אז הייתה גבעה?', 'הקו הוא לא ציור של השביל', 'גבוה פירושו רחוק', 'תלול פירושו מהיר',
    'אז הייתה שם גבעה? לא! {r1} הקו הוא לא ציור של השביל. הוא מספר כמה רחוק מישהו נמצא, שנייה אחר שנייה. {r2} גבוה פירושו רחוק. {r3} ותלול פירושו מהיר. בפעם הבאה שתראו קו כזה, שאלו: כמה רחוק, ובאיזו מהירות?'],
  cards: [
    { front: 'מה אומר קו מאוזן בגרף של מרחק וזמן?', back: 'עמידה במקום: הזמן ממשיך, אבל המרחק לא משתנה.' },
    { front: 'איך רואים בגרף של מרחק וזמן מי מהיר יותר?', back: 'לפי הקו התלול יותר, לא לפי הקו הגבוה יותר.' },
    { front: 'מה אומר המקום שבו שני קווים נחתכים בגרף של מרחק וזמן?', back: 'שניהם באותו מקום באותו רגע. זה לא אומר שהם מהירים באותה מידה.' },
  ],
};

const ar: Words = {
  title: 'التلة التي ليست تلة', mia: 'ليلى',
  hook: ['اللغز', 'خط يصعد ثم يستوي. هل صعد أحدهم تلة؟', 'هكذا يبدو.',
    '{hill} هذا خط يصعد، ثم يبقى مستويًا قليلًا، ثم ينزل. اسأل من حولك، وسيقول لك كثيرون: أحدهم صعد تلة! لكن لم تكن هناك أي تلة. كان الطريق مستويًا تمامًا. فماذا يُظهر الخط إذن؟'],
  out: ['مشية واحدة', 'الطريق مستوٍ، والخط يصعد',
    '{w} هذا Wave، في البيت. الخط في الأسفل سيخبرنا كم يبعد عن البيت، ثانية بعد ثانية. {s3} هيا بنا! متر واحد، متران، ثلاثة. في كل ثانية يبتعد قليلًا عن البيت، ولذلك يصعد الخط. {s5} والآن يتوقف Wave لينظر إلى عصفور. لا شيء يتحرك، لكن الوقت يمضي. لذلك يتابع الخط طريقه أفقيًا.'],
  turn: ['دورك', 'الآن يركض Wave عائدًا إلى البيت. ماذا يفعل الخط؟', ['ينزل حتى الصفر', 'يعود إلى اليسار', 'يبقى أفقيًا'],
    'والآن يركض Wave عائدًا إلى البيت مباشرة. ماذا سيفعل الخط؟',
    ['في البيت تعود المسافة إلى الصفر، فلا بد أن ينزل الخط حتى الأسفل.', 'هذا يعني أن الوقت يرجع إلى الوراء. يستطيع Wave أن يستدير، أما الساعة فلا!', 'الخط الأفقي يعني أن المسافة لا تتغير. هل تتغير عندما تركض إلى البيت؟']],
  back: ['العودة', 'النزول يعني: أقرب إلى البيت',
    '{w} {s5} مرة أخرى من البداية: ذهاب، ثم وقوف. {go} ثم عودة! هل ترى كم هو شديد الميل؟ ثلاثة أمتار في ثانية واحدة. وفي الذهاب احتاجت الأمتار الثلاثة نفسها إلى ثلاث ثوانٍ. إذن كلما اشتد ميل الخط كانت الحركة أسرع.'],
  race: ['اثنان يمشيان', 'والآن صارا اثنين',
    '{w} يبدأ Wave من البيت مرة أخرى. {m} وهذه ليلى. نعطيها أفضلية، فتبدأ من بُعد مترين. {s1} يمشي الاثنان ثانية واحدة. توقف! انظر إلى الخطين. خط ليلى أعلى.'],
  fast: ['انظر جيدًا', 'من يمشي أسرع الآن؟', ['Wave', 'ليلى', 'السرعة نفسها'],
    'فمن الأسرع في هذه اللحظة؟ لا تتعجل في الجواب!',
    ['خط Wave أشد ميلًا: متران في تلك الثانية، وليلى متر واحد فقط.', 'خط ليلى أعلى، أي إنها أبعد عن البيت. لكن من قطع مسافة أكبر في تلك الثانية؟', 'قارن بين الخطوتين: كم مترًا مشى كل منهما؟']],
  meet: ['يلتقيان', 'حيث يتقاطع الخطان',
    '{w} {m} {s2} بعد ثانية يتقاطع الخطان. هل صارت سرعتهما واحدة؟ لا! هما في المكان نفسه فقط. {go} ولأن Wave أسرع، فهو يتجاوزها. في كل ثانية يتقدم مترين.'],
  much: ['احسب', 'وليلى؟ كم سرعتها؟', ['1 متر كل ثانية', '6 أمتار كل ثانية', '4 أمتار كل ثانية'],
    'وكم سرعة ليلى؟ يمكنك أن تقرأها من خطها.',
    ['انتقلت من مترين إلى ستة. هذه أربعة أمتار في أربع ثوانٍ.', 'ستة أمتار هي المكان الذي وصلت إليه. لكنها لم تبدأ من الصفر، واحتاجت إلى أربع ثوانٍ.', 'أربعة أمتار صحيحة للطريق كله. كم ثانية احتاجت لتقطعها؟']],
  read: ['كيف تقرؤه', 'فماذا يخبرك الخط؟', 'الخط', 'المشية',
    ['أفقي', 'وقوف في المكان'], ['شديد الميل', 'سريع'], ['ينزل', 'عودة نحو البيت'],
    'الآن تستطيع أن تقرأ أي خط كهذا. {x1} الخط أفقي: أحدهم واقف في مكانه. {x2} الخط شديد الميل: أحدهم سريع. {x3} وعندما ينزل، فأحدهم في طريق العودة.'],
  recap: ['للتذكّر', 'فهل كانت هناك تلة؟', 'الخط ليس صورة للطريق', 'عالٍ يعني بعيدًا', 'شديد الميل يعني سريعًا',
    'فهل كانت هناك تلة؟ لا! {r1} الخط ليس صورة للطريق. إنه يخبرك كم يبعد أحدهم، ثانية بعد ثانية. {r2} عالٍ يعني بعيدًا. {r3} وشديد الميل يعني سريعًا. عندما ترى خطًا كهذا في المرة القادمة، اسأل: كم يبعد، وما سرعته؟'],
  cards: [
    { front: 'ماذا يعني الخط الأفقي في منحنى المسافة والزمن؟', back: 'وقوف في المكان: الوقت يمضي والمسافة لا تتغير.' },
    { front: 'كيف تعرف من الأسرع في منحنى المسافة والزمن؟', back: 'من الخط الأشد ميلًا، لا من الخط الأعلى.' },
    { front: 'ماذا يعني تقاطع خطين في منحنى المسافة والزمن؟', back: 'الاثنان في المكان نفسه في تلك اللحظة. ولا يعني أن سرعتهما واحدة.' },
  ],
};

const ru: Words = {
  title: 'Горка, которой нет', mia: 'Мия',
  hook: ['Загадка', 'Линия идёт вверх, потом ровно. Кто-то забрался на горку?', 'Очень похоже.',
    '{hill} Вот линия: она идёт вверх, потом какое-то время ровно, а потом падает вниз. Спросите вокруг, и многие скажут: кто-то забрался на горку! Но никакой горки не было. Дорожка была совершенно ровная. Так что же показывает эта линия?'],
  out: ['Одна прогулка', 'Дорожка ровная, а линия идёт вверх',
    '{w} Это Wave, он дома. Линия внизу расскажет, как далеко он от дома, секунда за секундой. {s3} Пошли! Один метр, два метра, три. С каждой секундой чуть дальше от дома, поэтому линия поднимается. {s5} А теперь Wave остановился посмотреть на птицу. Ничего не движется, но время идёт. Поэтому линия тянется дальше, ровно.'],
  turn: ['Ваша очередь', 'Теперь Wave бежит прямо домой. Что сделает линия?', ['Опустится до нуля', 'Пойдёт назад, влево', 'Останется ровной'],
    'А теперь Wave бежит прямо домой. Что сделает линия?',
    ['Дома расстояние снова ноль, поэтому линия должна спуститься до самого низа.', 'Тогда время пошло бы назад. Wave может повернуть обратно, а часы нет!', 'Ровная линия значит, что расстояние не меняется. А оно меняется, когда бежишь домой?']],
  back: ['Обратно', 'Вниз значит ближе к дому',
    '{w} {s5} Ещё раз с начала: туда и остановка. {go} И обратно! Видите, как круто? Три метра за одну секунду. А по пути туда те же три метра заняли три секунды. Значит, чем круче линия, тем быстрее идут.'],
  race: ['Двое', 'Теперь их двое',
    '{w} Wave снова начинает от дома. {m} А это Мия. Ей дали фору, и она начинает на два метра дальше. {s1} Оба идут одну секунду. Стоп! Посмотрите на две линии. Линия Мии выше.'],
  fast: ['Посмотрите внимательно', 'Кто сейчас идёт быстрее?', ['Wave', 'Мия', 'Одинаково'],
    'Так кто сейчас быстрее? Не спешите с ответом!',
    ['Линия Wave круче: два метра за эту секунду, а у Мии только один.', 'Линия Мии выше, значит, она дальше от дома. Но кто прошёл больше за эту секунду?', 'Сравните два шага: сколько метров прошёл каждый?']],
  meet: ['Встреча', 'Там, где линии пересекаются',
    '{w} {m} {s2} Ещё через секунду линии пересекаются. Теперь у них одинаковая скорость? Нет! Они просто в одном месте. {go} И раз Wave быстрее, он проходит мимо неё. За каждую секунду он проходит два метра.'],
  much: ['Посчитаем', 'А Мия? Какая у неё скорость?', ['1 метр в секунду', '6 метров в секунду', '4 метра в секунду'],
    'А какая скорость у Мии? Это видно по её линии.',
    ['Она прошла от двух метров до шести. Это четыре метра за четыре секунды.', 'Шесть метров — это место, куда она пришла. Но начала она не с нуля, и ей понадобилось четыре секунды.', 'Четыре метра — верно для всего пути. А сколько секунд он занял?']],
  read: ['Как читать', 'Так о чём говорит линия?', 'Линия', 'Прогулка',
    ['Идёт ровно', 'Стоит на месте'], ['Крутая', 'Быстро'], ['Идёт вниз', 'Обратно к дому'],
    'Теперь вы прочтёте любую такую линию. {x1} Она ровная: кто-то стоит на месте. {x2} Она крутая: кто-то идёт быстро. {x3} А если она идёт вниз, кто-то возвращается.'],
  recap: ['Запомним', 'Так была ли горка?', 'Линия — не рисунок дороги', 'Высоко значит далеко', 'Круто значит быстро',
    'Так была ли горка? Нет! {r1} Линия — это не рисунок дороги. Она говорит, как далеко кто-то находится, секунда за секундой. {r2} Высоко значит далеко. {r3} А круто значит быстро. Увидите такую линию снова, спросите: как далеко и как быстро?'],
  cards: [
    { front: 'Что значит ровная линия на графике расстояния от времени?', back: 'Кто-то стоит на месте: время идёт, а расстояние не меняется.' },
    { front: 'Как увидеть на графике расстояния от времени, кто быстрее?', back: 'По более крутой линии, а не по более высокой.' },
    { front: 'Что значит точка, где на графике расстояния от времени пересекаются две линии?', back: 'В этот момент оба в одном месте. Это не значит, что у них одинаковая скорость.' },
  ],
};

export const WALK_LESSON: Record<Locale, LessonDraft> = { en: lesson(en), he: lesson(he), ar: lesson(ar), ru: lesson(ru) };
/** What the AI sees: two walkers, and a question that a program can check. */
export const WALK_EXAMPLE = WALK_LESSON.en.scenes.slice(4, 6);
