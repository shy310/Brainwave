// An eighth lesson that comes with the app, for biology: how a look can skip a generation, and
// what "one in four" really means. It shows what a cross looks like here, and gives the AI a
// model for its own.
// Facts: docs/nonstop/RESEARCH.md, "Cycle 41". Every square and every share is worked out by genes.ts.
import type { Locale } from '../locales.js';
import type { LessonDraft } from './lessons.js';

type Ask = [heading: string, prompt: string, options: [string, string, string], say: string, replies: [string, string, string]];
interface Words {
  title: string;
  /** The two looks, short. */
  round: string; wrinkled: string;
  hook: [chapter: string, heading: string, text: string, say: string];
  pure: [chapter: string, heading: string, say: string];
  ask: Ask;
  cross: [heading: string, say: string];
  families: [chapter: string, heading: string, say: string];
  turn: Ask;
  mendel: [heading: string, unit: string, say: string];
  trap: [chapter: string, heading: string, sounds: string, is: string, a: [string, string], b: [string, string], c: [string, string], say: string];
  recap: [chapter: string, heading: string, a: string, b: string, c: string, say: string];
  cards: { front: string; back: string }[];
}

const lesson = (w: Words): LessonDraft => {
  const looks = `R "${w.round}", r "${w.wrinkled}"`;
  return {
    title: w.title,
    scenes: [
      { kind: 'hook', chapter: w.hook[0], heading: w.hook[1], items: [{ id: 'pea', icon: 'seed', text: w.hook[2] }], say: w.hook[3] },
      { kind: 'genes', chapter: w.pure[0], heading: w.pure[1], items: [{ id: 'pure', text: `RR x rr: ${looks}` }], say: w.pure[2] },
      { kind: 'question', heading: w.ask[0], keep: true, say: w.ask[3], question: { prompt: w.ask[1], options: w.ask[2], replies: w.ask[4], correctIndex: 0, check: 'next genes r' } },
      { kind: 'genes', heading: w.cross[0], items: [{ id: 'cross', text: `Rr x Rr: ${looks}` }], say: w.cross[1] },
      { kind: 'genes', chapter: w.families[0], heading: w.families[1], items: [['f1', '4 R, 0 r'], ['f2', '2 R, 2 r'], ['f3', '3 R, 1 r']].map(([id, n]) => ({ id, text: `Rr x Rr: ${looks}; children ${n}` })), say: w.families[2] },
      { kind: 'question', heading: w.turn[0], keep: true, say: w.turn[3], question: { prompt: w.turn[1], options: w.turn[2], replies: w.turn[4], correctIndex: 0, check: 'genes r' } },
      { kind: 'bars', heading: w.mendel[0], items: [{ id: 'b1', text: w.round, value: 5474, note: w.mendel[1] }, { id: 'b2', text: w.wrinkled, value: 1850, note: w.mendel[1] }], say: w.mendel[2] },
      { kind: 'compare', chapter: w.trap[0], heading: w.trap[1], columns: [w.trap[2], w.trap[3]], items: [{ id: 'x1', text: w.trap[4][0], note: w.trap[4][1] }, { id: 'x2', text: w.trap[5][0], note: w.trap[5][1] }, { id: 'x3', text: w.trap[6][0], note: w.trap[6][1] }], say: w.trap[7] },
      { kind: 'recap', chapter: w.recap[0], heading: w.recap[1], items: [{ id: 'r1', text: w.recap[2] }, { id: 'r2', text: w.recap[3] }, { id: 'r3', text: w.recap[4] }], say: w.recap[5] },
    ],
    cards: w.cards,
  };
};

const en: Words = {
  title: 'Two round peas, one wrinkled child',
  round: 'round', wrinkled: 'wrinkled',
  hook: ['The puzzle', 'Both parents are round. The child is wrinkled.', 'Where does the wrinkle come from?',
    '{pea} You grow two pea plants from smooth, round seeds. You cross them and open a pod. And there, between the round ones, lies a wrinkled pea! Its parents weren’t wrinkled. So who did it get that from?'],
  pure: ['Two letters', 'One round, one wrinkled',
    '{pure} Go back one generation. Around 1860 a monk called Mendel crossed a round pea with a wrinkled one. Every pea has two letters for its shape, one from each parent. {split} It passes on only one of the two. {square} So every child gets a big R here and a small r there. {ratio R=4, r=0} And all of them are round! The big R wins. The small one is still inside, but nobody sees it.'],
  ask: ['Your turn', 'Now two of these round children have children. How often is one wrinkled?', ['1 in 4', '0 in 4: the big R wins', '2 in 4'],
    'Every one of these round peas carries a small r in secret. Now two of them have children. How often will one be wrinkled?',
    ['A child is only wrinkled with two small letters, and that happens in one field of four.', 'The big R only wins where there is one. Can a child get a small letter from both sides?', 'Half of all the letters are small, that’s true. But a wrinkled child needs two of them.']],
  cross: ['Two secrets meet',
    '{cross} Here they are, both round, each with a hidden small r. {split} Each passes on one letter, and which one is pure chance. {square} Three fields have a big R somewhere: round. {ratio R=3, r=1} But one field gets the small letter twice. There’s your wrinkle! {ratio Rr=2} And look at the two in the middle. They are round, and they carry the secret on.'],
  families: ['Chance', 'Does every family of four have one?',
    'So four children, one of them wrinkled? Let’s look into three pods. {f1} In the first there isn’t a single one. {children R=4, r=0} Four times the big R was there. {f2} In the second {children R=2, r=2} there are two. {f3} And only the third looks like the square. {children R=3, r=1} All of them have the same parents. The square doesn’t count children. It tells you the chance, for each child anew.'],
  turn: ['Your turn', 'Three peas in a pod are round. How likely is it that the fourth is wrinkled?', ['1 in 4', '4 in 4: it’s its turn now', '0 in 4: this family is round'],
    'Three peas in a pod are round already. Now comes the fourth. How likely is it that this one is wrinkled?',
    ['The fourth pea knows nothing about the other three. For each one it starts again.', 'That feels right, but the letters have no memory. Nobody counts what came before.', 'Three round ones happen often, even with a hidden small letter on both sides.']],
  mendel: ['Mendel counted 7,324 peas', 'peas',
    'With four peas, chance can play tricks on you. So Mendel counted thousands. {b1} Five thousand four hundred and seventy-four were round. {b2} One thousand eight hundred and fifty were wrinkled. That’s almost exactly three to one. The more you count, the closer you get to the square.'],
  trap: ['The trap', 'What “dominant” doesn’t mean', 'It sounds like', 'What it means',
    ['More common', 'It shows with one letter'], ['Stronger or better', 'It only covers the other'], ['The other one is lost', 'The other one is hidden'],
    'The letter that wins is called dominant. That word is a trap. {x1} It doesn’t mean common. An extra finger is often dominant, and still very rare. {x2} It doesn’t mean better either. It only means that one letter is enough to be seen. {x3} And the other one isn’t gone. It’s hidden, and can come back after generations.'],
  recap: ['To remember', 'So who brought the wrinkle?', 'Every child gets one letter from each parent', 'What is hidden can come back', 'The square shows chances, not children',
    'So who did the wrinkled pea get it from? {r1} From both. Each parent gave it one small letter. {r2} They carried it without showing it, and so it could come back. {r3} And one in four is a chance, not a promise. Looking at a pea doesn’t tell you everything it can pass on.'],
  cards: [
    { front: 'Two round peas have a wrinkled child. Which letters do the parents have?', back: 'Both Rr. The child got a small r from each of them.' },
    { front: 'Both parents are Rr. Their first three children are round. How likely is a wrinkled fourth one?', back: 'One in four, as for every child. Chance has no memory.' },
    { front: 'Does “dominant” mean that something is more common?', back: 'No. It only means that one such letter is enough to be seen. Dominant traits can be very rare.' },
  ],
};

const he: Words = {
  title: 'שני אפונים עגולים, צאצא אחד מקומט',
  round: 'עגול', wrinkled: 'מקומט',
  hook: ['החידה', 'שני ההורים עגולים. הצאצא מקומט.', 'מאיפה הגיע הקמט?',
    '{pea} מגדלים שני צמחי אפונה מזרעים חלקים ועגולים. מכליאים ביניהם ופותחים תרמיל. ושם, בין העגולים, שוכב אפון מקומט! ההורים שלו לא היו מקומטים. אז ממי הוא קיבל את זה?'],
  pure: ['שתי אותיות', 'אחד עגול, אחד מקומט',
    '{pure} נחזור דור אחד אחורה. בסביבות 1860 נזיר בשם מנדל הכליא אפון עגול עם אפון מקומט. לכל אפון יש שתי אותיות שקובעות את הצורה, אחת מכל הורה. {split} הלאה הוא מעביר רק אחת מהשתיים. {square} לכן כל צאצא מקבל מכאן R גדולה ומכאן r קטנה. {ratio R=4, r=0} וכולם עגולים! האות הגדולה מנצחת. הקטנה עדיין שם בפנים, אבל אף אחד לא רואה אותה.'],
  ask: ['תורכם', 'עכשיו לשניים מהצאצאים העגולים האלה יש צאצאים. באיזו תדירות ייוולד מקומט?', ['1 מתוך 4', '0 מתוך 4: האות הגדולה מנצחת', '2 מתוך 4'],
    'כל אחד מהאפונים העגולים האלה נושא בסוד אות קטנה. עכשיו לשניים מהם יש צאצאים. באיזו תדירות אחד מהם יהיה מקומט?',
    ['צאצא מקומט רק אם יש לו שתי אותיות קטנות, וזה קורה במשבצת אחת מתוך ארבע.', 'האות הגדולה מנצחת רק איפה שהיא נמצאת. האם צאצא יכול לקבל אות קטנה משני הצדדים?', 'נכון שחצי מהאותיות קטנות. אבל צאצא מקומט צריך שתיים כאלה.']],
  cross: ['שני סודות נפגשים',
    '{cross} הנה הם, שניהם עגולים, ולכל אחד אות קטנה נסתרת. {split} כל אחד מעביר אות אחת, ואיזו מהן, זה מקרה לגמרי. {square} בשלוש משבצות יש אות גדולה: עגול. {ratio R=3, r=1} אבל משבצת אחת מקבלת פעמיים את הקטנה. הנה הקמט! {ratio Rr=2} ותראו את השתיים המעורבות. הן עגולות, וממשיכות לשאת את הסוד.'],
  families: ['מקרה', 'האם בכל משפחה של ארבעה יש אחד כזה?',
    'אז ארבעה צאצאים, ואחד מהם מקומט? בואו נציץ לתוך שלושה תרמילים. {f1} בראשון אין אפילו אחד. {children R=4, r=0} ארבע פעמים הייתה שם אות גדולה. {f2} בשני {children R=2, r=2} יש שניים. {f3} ורק השלישי נראה כמו הטבלה. {children R=3, r=1} לכולם אותם הורים. הטבלה לא סופרת צאצאים. היא אומרת מה הסיכוי, לכל צאצא מחדש.'],
  turn: ['תורכם', 'שלושה אפונים בתרמיל עגולים. מה הסיכוי שהרביעי מקומט?', ['1 מתוך 4', '4 מתוך 4: עכשיו תורו', '0 מתוך 4: זו משפחה עגולה'],
    'שלושה אפונים בתרמיל כבר עגולים. עכשיו מגיע הרביעי. מה הסיכוי שהוא יהיה מקומט?',
    ['האפון הרביעי לא יודע כלום על השלושה האחרים. לכל אחד זה מתחיל מחדש.', 'זה מרגיש נכון, אבל לאותיות אין זיכרון. אף אחד לא סופר מה היה קודם.', 'שלושה עגולים קורים הרבה, גם כשבשני הצדדים מסתתרת אות קטנה.']],
  mendel: ['מנדל ספר 7,324 אפונים', 'אפונים',
    'עם ארבעה אפונים המקרה יכול להטעות. לכן מנדל ספר אלפים. {b1} חמשת אלפים ארבע מאות שבעים וארבעה היו עגולים. {b2} אלף שמונה מאות וחמישים היו מקומטים. זה כמעט בדיוק שלושה על כל אחד. ככל שסופרים יותר, מתקרבים יותר לטבלה.'],
  trap: ['המלכודת', 'מה „דומיננטי” לא אומר', 'זה נשמע כמו', 'מה זה באמת',
    ['נפוץ יותר', 'מספיקה אות אחת כדי לראות'], ['חזק או טוב יותר', 'רק מכסה על השני'], ['השני נעלם', 'השני מסתתר'],
    'האות שמנצחת נקראת דומיננטית. המילה הזאת היא מלכודת. {x1} היא לא אומרת נפוץ. אצבע נוספת היא לעיתים קרובות תכונה דומיננטית, ובכל זאת נדירה מאוד. {x2} היא גם לא אומרת טוב יותר. היא רק אומרת שמספיקה אות אחת כדי שיראו. {x3} והאות השנייה לא נעלמה. היא מסתתרת, ויכולה לחזור אחרי דורות.'],
  recap: ['לזכור', 'אז מי הביא את הקמט?', 'כל צאצא מקבל אות אחת מכל הורה', 'מה שנסתר יכול לחזור', 'הטבלה מראה סיכויים, לא צאצאים',
    'אז ממי קיבל האפון את הקמט? {r1} משניהם. כל הורה נתן לו אות קטנה אחת. {r2} הם נשאו אותה בלי להראות, ולכן היא יכלה לחזור. {r3} ואחד מתוך ארבעה זה סיכוי, לא הבטחה. לא כל מה שאפון יכול להעביר הלאה רואים עליו מבחוץ.'],
  cards: [
    { front: 'לשני אפונים עגולים יש צאצא מקומט. אילו אותיות יש להורים?', back: 'לשניהם Rr. הצאצא קיבל r קטנה מכל אחד מהם.' },
    { front: 'שני ההורים Rr. שלושת הצאצאים הראשונים עגולים. מה הסיכוי שהרביעי מקומט?', back: 'אחד מתוך ארבעה, כמו לכל צאצא. למקרה אין זיכרון.' },
    { front: 'האם „דומיננטי” אומר שמשהו נפוץ יותר?', back: 'לא. זה רק אומר שמספיקה אות אחת כזאת כדי שיראו. תכונות דומיננטיות יכולות להיות נדירות מאוד.' },
  ],
};

const ar: Words = {
  title: 'حبّتا بازلاء ملساوان وابنة مجعّدة',
  round: 'أملس', wrinkled: 'مجعّد',
  hook: ['اللغز', 'الوالدان أملسان، والابن مجعّد.', 'من أين جاءت التجاعيد؟',
    '{pea} تزرع نبتتي بازلاء من بذور ملساء مستديرة. تهجّن بينهما وتفتح قرنًا. وهناك، بين الحبات الملساء، حبة مجعّدة! لم يكن والداها مجعّدين. فممّن أخذت ذلك؟'],
  pure: ['حرفان', 'واحد أملس وواحد مجعّد',
    '{pure} ارجع جيلًا إلى الوراء. نحو سنة 1860 هجّن راهب اسمه مندل حبة ملساء مع حبة مجعّدة. لكل حبة حرفان يحددان شكلها، حرف من كل والد. {split} وهي تورّث واحدًا منهما فقط. {square} لذلك يأخذ كل ابن حرفًا كبيرًا من هنا وحرفًا صغيرًا من هناك. {ratio R=4, r=0} وكلهم ملس! الحرف الكبير يغلب. أما الصغير فما زال في الداخل، لكن لا أحد يراه.'],
  ask: ['دورك', 'الآن صار لاثنين من هؤلاء الأبناء الملس أبناء. كم مرة يكون الابن مجعّدًا؟', ['1 من 4', '0 من 4: الحرف الكبير يغلب', '2 من 4'],
    'كل حبة من هذه الحبات الملساء تحمل في السر حرفًا صغيرًا. الآن صار لاثنتين منها أبناء. كم مرة يكون الابن مجعّدًا؟',
    ['لا يكون الابن مجعّدًا إلا بحرفين صغيرين، وهذا يحدث في مربع واحد من أربعة.', 'الحرف الكبير يغلب حيث يوجد فقط. هل يمكن أن يأخذ الابن حرفًا صغيرًا من الجهتين؟', 'صحيح أن نصف الحروف صغيرة، لكن الابن المجعّد يحتاج إلى اثنين منها.']],
  cross: ['سرّان يلتقيان',
    '{cross} ها هما، كلاهما أملس، ومع كل منهما حرف صغير مخفي. {split} يورّث كل واحد حرفًا واحدًا، وأيّهما؟ هذا محض صدفة. {square} في ثلاثة مربعات يوجد حرف كبير: أملس. {ratio R=3, r=1} لكن مربعًا واحدًا يأخذ الحرف الصغير مرتين. هذه هي التجاعيد! {ratio Rr=2} وانظر إلى المربعين المختلطين. هما أملسان، ويحملان السر إلى الأمام.'],
  families: ['الصدفة', 'هل في كل عائلة من أربعة واحد مجعّد؟',
    'إذن أربعة أبناء، واحد منهم مجعّد؟ لننظر في ثلاثة قرون. {f1} في الأول لا يوجد ولا واحد. {children R=4, r=0} أربع مرات كان الحرف الكبير هناك. {f2} في الثاني {children R=2, r=2} يوجد اثنان. {f3} والثالث وحده يشبه المربع. {children R=3, r=1} لكلهم الوالدان نفسهما. المربع لا يعدّ الأبناء. إنه يخبرك بالاحتمال، لكل ابن من جديد.'],
  turn: ['دورك', 'ثلاث حبات في القرن ملساء. ما احتمال أن تكون الرابعة مجعّدة؟', ['1 من 4', '4 من 4: جاء دورها', '0 من 4: هذه عائلة ملساء'],
    'ثلاث حبات في القرن ملساء بالفعل. الآن تأتي الرابعة. ما احتمال أن تكون مجعّدة؟',
    ['الحبة الرابعة لا تعرف شيئًا عن الثلاث الأخرى. يبدأ الأمر من جديد مع كل حبة.', 'يبدو هذا صحيحًا، لكن الحروف بلا ذاكرة. لا أحد يعدّ ما سبق.', 'ثلاث حبات ملساء أمر شائع، حتى مع حرف صغير مخفي في الجهتين.']],
  mendel: ['عدّ مندل 7324 حبة', 'حبة',
    'مع أربع حبات يمكن للصدفة أن تخدعك. لذلك عدّ مندل الآلاف. {b1} خمسة آلاف وأربعمئة وأربع وسبعون كانت ملساء. {b2} وألف وثمانمئة وخمسون كانت مجعّدة. هذا تقريبًا ثلاث مقابل كل واحدة. كلما عددت أكثر، اقتربت من المربع.'],
  trap: ['الفخ', 'ما لا تعنيه كلمة «سائد»', 'تبدو كأنها', 'معناها الحقيقي',
    ['أكثر انتشارًا', 'يظهر بحرف واحد'], ['أقوى أو أفضل', 'يغطي الآخر فقط'], ['الآخر ضاع', 'الآخر مخفي'],
    'الحرف الذي يغلب يسمى سائدًا. هذه الكلمة فخ. {x1} لا تعني أنه منتشر. الإصبع الزائد صفة سائدة في كثير من الأحيان، ومع ذلك نادر جدًا. {x2} ولا تعني أنه أفضل. تعني فقط أن حرفًا واحدًا يكفي ليظهر. {x3} والحرف الآخر لم يضع. إنه مخفي، ويمكن أن يعود بعد أجيال.'],
  recap: ['للتذكّر', 'إذن من جاء بالتجاعيد؟', 'يأخذ كل ابن حرفًا من كل والد', 'ما هو مخفي يمكن أن يعود', 'المربع يبيّن الاحتمال لا الأبناء',
    'إذن ممّن أخذت الحبة تجاعيدها؟ {r1} من الاثنين. أعطاها كل والد حرفًا صغيرًا. {r2} حملاه دون أن يظهر، ولذلك استطاع أن يعود. {r3} وواحد من أربعة احتمال وليس وعدًا. شكل الحبة لا يخبرك بكل ما يمكن أن تورّثه.'],
  cards: [
    { front: 'لحبتي بازلاء ملساوين ابنة مجعّدة. ما حروف الوالدين؟', back: 'كلاهما Rr. أخذت الابنة حرف r صغيرًا من كل منهما.' },
    { front: 'الوالدان Rr. أول ثلاثة أبناء ملس. ما احتمال أن يكون الرابع مجعّدًا؟', back: 'واحد من أربعة، كما لكل ابن. الصدفة بلا ذاكرة.' },
    { front: 'هل تعني كلمة «سائد» أن الصفة أكثر انتشارًا؟', back: 'لا. تعني فقط أن حرفًا واحدًا يكفي لتظهر. قد تكون الصفات السائدة نادرة جدًا.' },
  ],
};

const ru: Words = {
  title: 'Две гладкие горошины и морщинистый потомок',
  round: 'гладкая', wrinkled: 'морщинистая',
  hook: ['Загадка', 'Оба родителя гладкие. Потомок морщинистый.', 'Откуда взялись морщины?',
    '{pea} Вы вырастили два растения гороха из гладких, круглых семян. Скрестили их и открыли стручок. И там, среди гладких, лежит морщинистая горошина! Её родители не были морщинистыми. Так от кого же ей это досталось?'],
  pure: ['Две буквы', 'Одна гладкая, одна морщинистая',
    '{pure} Вернёмся на поколение назад. Около 1860 года монах по имени Мендель скрестил гладкий горох с морщинистым. У каждой горошины две буквы для формы, по одной от каждого родителя. {split} Дальше она передаёт только одну из двух. {square} Поэтому каждый потомок получает отсюда большую букву, а отсюда маленькую. {ratio R=4, r=0} И все они гладкие! Большая буква побеждает. Маленькая всё ещё внутри, но её никто не видит.'],
  ask: ['Ваша очередь', 'Теперь у двух таких гладких горошин есть потомки. Как часто потомок будет морщинистым?', ['1 из 4', '0 из 4: большая буква побеждает', '2 из 4'],
    'Каждая из этих гладких горошин тайно несёт маленькую букву. Теперь у двух из них есть потомки. Как часто потомок будет морщинистым?',
    ['Морщинистому потомку нужны две маленькие буквы, а это одна клетка из четырёх.', 'Большая буква побеждает только там, где она есть. Может ли потомок получить маленькую с обеих сторон?', 'Верно, половина всех букв маленькие. Но морщинистому потомку нужны сразу две.']],
  cross: ['Две тайны встречаются',
    '{cross} Вот они, обе гладкие, и у каждой спрятана маленькая буква. {split} Каждая передаёт одну букву, а какую именно, решает случай. {square} В трёх клетках есть большая буква: гладкие. {ratio R=3, r=1} Но одна клетка получает маленькую букву дважды. Вот и морщины! {ratio Rr=2} И посмотрите на две смешанные. Они гладкие и несут тайну дальше.'],
  families: ['Случай', 'В каждой четвёрке есть одна такая?',
    'Значит, четыре потомка, и один из них морщинистый? Заглянем в три стручка. {f1} В первом нет ни одного. {children R=4, r=0} Четыре раза попалась большая буква. {f2} Во втором {children R=2, r=2} их два. {f3} И только третий похож на решётку. {children R=3, r=1} А родители у всех одни и те же. Решётка не считает потомков. Она говорит о вероятности, для каждого заново.'],
  turn: ['Ваша очередь', 'Три горошины в стручке гладкие. Какова вероятность, что четвёртая морщинистая?', ['1 из 4', '4 из 4: теперь её черёд', '0 из 4: это гладкая семья'],
    'Три горошины в стручке уже гладкие. Теперь четвёртая. Какова вероятность, что она морщинистая?',
    ['Четвёртая горошина ничего не знает о трёх других. Для каждой всё начинается заново.', 'Так кажется, но у букв нет памяти. Никто не считает, что было раньше.', 'Три гладкие подряд бывают часто, даже когда с обеих сторон спрятана маленькая буква.']],
  mendel: ['Мендель сосчитал 7324 горошины', 'шт.',
    'С четырьмя горошинами случай может вас обмануть. Поэтому Мендель считал тысячами. {b1} Пять тысяч четыреста семьдесят четыре были гладкими. {b2} Тысяча восемьсот пятьдесят были морщинистыми. Это почти точно три к одному. Чем больше считаешь, тем ближе к решётке.'],
  trap: ['Ловушка', 'Чего не значит «доминантный»', 'Звучит как', 'Что это значит',
    ['Встречается чаще', 'Видно уже с одной буквой'], ['Сильнее или лучше', 'Только закрывает другой'], ['Другой пропал', 'Другой спрятан'],
    'Букву, которая побеждает, называют доминантной. Это слово — ловушка. {x1} Оно не значит «частый». Лишний палец часто бывает доминантным признаком, но встречается очень редко. {x2} И не значит «лучший». Оно значит только, что хватает одной буквы, чтобы признак был виден. {x3} А другая буква не пропала. Она спрятана и может вернуться через поколения.'],
  recap: ['Запомнить', 'Так кто же принёс морщины?', 'Каждый получает по букве от каждого родителя', 'Скрытое может вернуться', 'Решётка показывает шансы, а не детей',
    'Так от кого горошине достались морщины? {r1} От обоих. Каждый родитель дал ей по маленькой букве. {r2} Они несли её незаметно, и поэтому она смогла вернуться. {r3} И один из четырёх — это вероятность, а не обещание. По виду горошины не узнать всего, что она может передать.'],
  cards: [
    { front: 'У двух гладких горошин морщинистый потомок. Какие буквы у родителей?', back: 'У обоих Rr. Потомок получил по маленькой r от каждого.' },
    { front: 'Оба родителя Rr. Первые три потомка гладкие. Какова вероятность, что четвёртый морщинистый?', back: 'Один из четырёх, как для каждого. У случая нет памяти.' },
    { front: 'Значит ли «доминантный», что признак встречается чаще?', back: 'Нет. Это значит только, что одной такой буквы хватает, чтобы признак был виден. Доминантные признаки бывают очень редкими.' },
  ],
};

export const PEAS_LESSON: Record<Locale, LessonDraft> = { en: lesson(en), he: lesson(he), ar: lesson(ar), ru: lesson(ru) };
/** The model for the AI: a cross, a question about the next one, and what chance does. */
export const GENES_EXAMPLE = PEAS_LESSON.en.scenes.slice(2, 5);
