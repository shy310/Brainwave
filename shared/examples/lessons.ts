// Four lessons written by hand, one in each language, each for a different
// age and subject. They show the AI what a good script looks like, students
// can watch them before making their own, and the tests play them.
// Facts checked: van Helmont's willow (about 2.3 kg → 77 kg in five years,
// about 57 g of soil lost); dates of July–August 1914 (new-style calendar).
import type { Locale } from '../locales.js';
import type { Grade } from '../grades.js';
import type { KeepCard } from '../keep.js';
import type { LessonItem, LessonQuestion, LessonScene, Shape, VideoLesson } from '../videoLesson.js';

type Draft = Omit<Partial<LessonScene>, 'items' | 'shapes' | 'question'> & Pick<LessonScene, 'kind' | 'say'> & {
  items?: Partial<LessonItem>[]; shapes?: (Partial<Shape> & Pick<Shape, 'id' | 'shape'>)[]; question?: Partial<LessonQuestion>;
};
/** What the AI is shown: only the fields a scene uses. */
export interface LessonDraft { title: string; scenes: Draft[]; cards?: (Omit<KeepCard, 'check'> & { check?: string })[] }

const ITEM: LessonItem = { id: '', text: '', note: '', value: 0, icon: '', check: '' };
const SHAPE: Shape = { id: '', shape: 'icon', label: '', x: 0, y: 0, x2: 0, y2: 0, size: 0, from: '', to: '', icon: '', color: 'white', fn: '', points: '', given: '', n: 0, of: 0 };

/** Fill in every unused field. */
export const fullLesson = (d: LessonDraft): VideoLesson => ({
  v: 2, title: d.title,
  cards: d.cards?.map((c) => ({ check: '', ...c })),
  scenes: d.scenes.map((s) => ({
    chapter: '', heading: '', keep: false, xMin: 0, xMax: 0, columns: [], code: '', from: '', ...s,
    items: (s.items ?? []).map((x) => ({ ...ITEM, ...x })),
    shapes: (s.shapes ?? []).map((x) => ({ ...SHAPE, ...x })),
    question: s.question ? { prompt: '', options: [], replies: [], correctIndex: 0, x: 0, check: '', ...s.question } : null,
  })),
});

const en: LessonDraft = {
  title: 'What does a speedometer measure?',
  scenes: [
    { kind: 'hook', chapter: 'The puzzle', heading: 'How fast, right now?', items: [{ id: 'car', icon: 'car', text: 'Speed = distance ÷ time' }],
      say: 'You glance at the dashboard and it says sixty. {car} But speed is distance divided by time, and at this exact instant no time is passing. So what is the needle measuring?' },
    { kind: 'graph', heading: 'A car pulling away', columns: ['time (s)', 'distance (m)'], xMin: 0, xMax: 4, shapes: [
      { id: 'c', shape: 'curve', fn: 'x^2', color: 'yellow' }, { id: 'p', shape: 'point', x: 1, color: 'blue' }, { id: 'q', shape: 'point', x: 3, color: 'blue' }],
      say: 'Take a car that is just pulling away. {c} This curve is how far it has gone. After one second, {p} one metre. After three seconds, {q} nine. The curve bends up because every second covers more road than the last.' },
    { kind: 'math', chapter: 'Squeeze the gap', heading: 'Average speed', items: [
      { id: 'a', text: '$\\frac{9-1}{3-1} = 4$', note: 'from 1 s to 3 s', check: '(9-1)/(3-1) = 4' },
      { id: 'b', text: '$\\frac{2.1^2-2^2}{2.1-2} = 4.1$', note: 'from 2 s to 2.1 s', check: '(2.1^2-2^2)/(2.1-2) = 4.1' },
      { id: 'd', text: '$\\frac{2.01^2-2^2}{2.01-2} = 4.01$', note: 'from 2 s to 2.01 s', check: '(2.01^2-2^2)/(2.01-2) = 4.01' }],
      say: 'Eight metres in two seconds {a} is four metres per second. That is only an average, though, and an average hides the moment. So zoom in on two seconds and shrink the gap. Over a tenth of a second, {b} we get four point one. Over a hundredth, {d} four point zero one.' },
    { kind: 'question', heading: 'Where is it heading?', question: {
      prompt: 'The gap keeps shrinking. Which speed are we closing in on?', options: ['4', '4.1', '0'], correctIndex: 0, check: '2*2',
      replies: ['Yes. The answers settle on four, and that is the speed at exactly two seconds.',
        'Four point one was for a gap of a tenth. With a smaller gap it already fell to four point zero one, so it is still on its way to four.',
        'It is tempting, because the gap goes to zero. But the distance shrinks along with the time, and dividing one by the other stays close to four.'] },
      say: 'Look at the pattern: four point one, then four point zero one. If the gap keeps shrinking, which number are we closing in on?' },
    { kind: 'graph', chapter: 'See it', heading: 'Speed is steepness', columns: ['time (s)', 'distance (m)'], xMin: 0, xMax: 4, shapes: [
      { id: 'c', shape: 'curve', fn: 'x^2', color: 'yellow' }, { id: 'p', shape: 'point', x: 1, color: 'blue' }, { id: 't', shape: 'tangent', x: 1, color: 'green' }],
      say: '{c} Back to the curve. Pick one moment {p} and lay a ruler along the curve, {t} so it just touches. How steep the ruler is: that is the speed at that moment. Now slide forward. {p>2} {t>2} The ruler tips up. {p>3} {t>3} Further on it is steeper still, because the car is speeding up.' },
    { kind: 'place', heading: 'You drive', question: {
      prompt: 'Slide the point to the moment the car does exactly 4 m/s.', x: 2, check: 'slope(x) = 4',
      replies: ['At two seconds. That is the number the shrinking gap was closing in on.',
        'Too early. The ruler is still too flat there, so the car is slower than four. Go on until it is steeper.',
        'Too late. The ruler is already steeper than it should be, so the car is faster than four. Go back a little.'] },
      say: 'Your turn to drive. Slide the point along the curve, watch the ruler, and stop when the car does exactly four metres per second.' },
    { kind: 'math', heading: 'The pattern', items: [
      { id: 'one', text: '$x = 1:\\; 2 \\quad x = 2:\\; 4 \\quad x = 3:\\; 6$', note: 'steepness of $x^2$' },
      { id: 'rule', text: "$f(x) = x^2 \\;\\Rightarrow\\; f'(x) = 2x$", note: 'the derivative' }],
      say: 'Measure the ruler each time and you get {one} two, then four, then six. Always double the moment you picked. Mathematicians write that as {rule} f prime of x equals two x, and they call it the derivative.' },
    { kind: 'compare', chapter: 'The usual mix-up', heading: 'Height or steepness?', columns: ['Height of the curve', 'Steepness of the curve'], items: [
      { id: 'far', text: 'How far the car has gone', note: 'How fast it is going' }, { id: 'three', text: 'At 3 s: 9 m', note: 'At 3 s: 6 m/s', check: '2*3 = 6' }],
      say: 'Here is the mistake that costs people marks: they read the height and call it the speed. {far} The height tells you how far. The steepness tells you how fast. {three} At three seconds the car is nine metres away, but it is moving at six metres per second.' },
    { kind: 'recap', chapter: 'In short', heading: 'What the needle measures', items: [
      { id: 'r1', text: 'Shrink the gap, and the average speed settles on one number' }, { id: 'r2', text: 'That number is the steepness of the curve at that point' }, { id: 'r3', text: 'For $x^2$ it is $2x$' }],
      say: 'So what is the needle measuring? {r1} Shrink the time and the average settles on one number. {r2} You can see that number as steepness. {r3} And for x squared, it is simply two x. Your dashboard has been doing calculus all along.' },
  ],
  cards: [
    { front: 'What is a derivative, in terms of a graph?', back: 'The steepness of the curve at one point: how fast the value is changing there.' },
    { front: 'How do you get the speed at one instant from average speeds?', back: 'Shrink the time gap. The averages settle on one number, and that is the speed at that instant.' },
    { front: 'What is the derivative of $x^2$, and what is it at $x = 5$?', back: '$2x$, so $10$ at $x = 5$.', check: '2*5 = 10' },
    { front: 'On a distance–time graph, what is the difference between height and steepness?', back: 'Height is how far something has gone. Steepness is how fast it is going.' },
  ],
};

const he: LessonDraft = {
  title: 'מאיפה מגיע המשקל של עץ?',
  scenes: [
    { kind: 'hook', chapter: 'החידה', heading: 'מאיפה הגיע כל העץ הזה?', items: [{ id: 'tree', icon: 'tree', text: 'עץ גדול שוקל כמה טונות' }],
      say: 'זרע קטן נכנס לאדמה, וכעבור שנים עומד שם {tree} עץ ששוקל כמה טונות. כל החומר הזה הגיע מאיפשהו. מאיפה?' },
    { kind: 'question', heading: 'קודם מנחשים', question: {
      prompt: 'ממה עשוי רוב החומר היבש של העץ?', options: ['מהאדמה', 'מהאוויר', 'מאור השמש'], correctIndex: 1,
      replies: ['כך חשבו כמעט כולם במשך אלפי שנים. עוד רגע נראה ניסוי שהפריך את זה.', 'נכון, וזה באמת מפתיע. עוד רגע נראה איך יודעים את זה.', 'האור נותן אנרגיה, אבל לאור אין חומר שאפשר לבנות ממנו גזע.'] },
      say: 'לפני שממשיכים, נחשו. ממה עשוי רוב החומר היבש של העץ?' },
    { kind: 'board', chapter: 'הניסוי', heading: 'חמש שנים בעציץ', shapes: [
      { id: 'pot', shape: 'box', label: 'אדמה יבשה, שקולה', x: 50, y: 41, size: 44, color: 'yellow' }, { id: 'tree', shape: 'icon', icon: 'plant', label: 'ערבה', x: 50, y: 22, size: 17, color: 'green' },
      { id: 'rain', shape: 'icon', icon: 'water', label: 'רק מים', x: 84, y: 10, color: 'blue' }, { id: 'w', shape: 'arrow', from: 'rain', to: 'tree', color: 'blue' }],
      say: 'לפני כמעט ארבע מאות שנה לקח {pot} יאן ון הלמונט עציץ גדול ושקל את האדמה שבו. הוא שתל בו {tree} ערבה קטנה, וחמש שנים נתן לה {rain} רק מים. {w} ואז הוא שקל הכול שוב.' },
    { kind: 'bars', heading: 'מה השתנה?', items: [
      { id: 'grew', text: 'העץ הוסיף', value: 75, note: 'ק״ג' }, { id: 'soil', text: 'האדמה איבדה', value: 0.06, note: 'ק״ג' }],
      say: 'העץ הוסיף {grew} בערך שבעים וחמישה קילו. והאדמה? {soil} היא איבדה כשישים גרם. אז העץ לא אכל את האדמה.' },
    { kind: 'board', chapter: 'מה נכנס לעלה', heading: 'המפעל שבעלה', shapes: [
      { id: 'leaf', shape: 'icon', icon: 'leaf', label: 'עלה', x: 50, y: 25, size: 18, color: 'green' }, { id: 'sun', shape: 'icon', icon: 'sun', label: 'אור', x: 14, y: 9, color: 'yellow' },
      { id: 'air', shape: 'circle', label: '$CO_2$', x: 86, y: 10, size: 13, color: 'white' }, { id: 'water', shape: 'icon', icon: 'water', label: 'מים', x: 14, y: 40, color: 'blue' },
      { id: 'a1', shape: 'arrow', from: 'sun', to: 'leaf', color: 'yellow' }, { id: 'a2', shape: 'arrow', from: 'air', to: 'leaf' }, { id: 'a3', shape: 'arrow', from: 'water', to: 'leaf', color: 'blue' }],
      say: 'הנה {leaf} עלה אחד. מהשורש עולים אליו {water} מים. {a3} מהאוויר נכנס אליו דרך פתחים זעירים {air} פחמן דו חמצני, {a2} אותו גז שאנחנו נושפים החוצה. ו{sun} השמש {a1} נותנת את האנרגיה לעבודה.' },
    { kind: 'board', keep: true, heading: 'מה יוצא', shapes: [
      { id: 'sugar', shape: 'box', label: 'סוכר', x: 86, y: 40, color: 'yellow' }, { id: 'a4', shape: 'arrow', from: 'leaf', to: 'sugar', color: 'yellow' }],
      say: 'בתוך העלה החלקיקים מתפרקים ומתחברים מחדש. מה שיוצא הוא {sugar} סוכר, {a4} ומהסוכר הזה העץ בונה את עצמו: גזע, ענפים ושורשים. {air} הפחמן שבתוך העץ הגיע כולו מהאוויר.' },
    { kind: 'math', heading: 'סופרים אטומים', items: [
      { id: 'eq', text: '$6CO_2 + 6H_2O \\rightarrow C_6H_{12}O_6 + 6O_2$', note: 'פוטוסינתזה' }, { id: 'c', text: 'פחמן: $6 = 6$', note: 'כולו מהאוויר', check: '6*1 = 6' }, { id: 'h', text: 'מימן: $12 = 12$', note: 'כולו מהמים', check: '6*2 = 12' }],
      say: 'כך כותבים את זה בכימיה. {eq} שום אטום לא נעלם ושום אטום לא נוצר מכלום, אז אפשר לספור. {c} שישה אטומי פחמן נכנסים, כולם מהאוויר, ושישה יוצאים בסוכר. {h} שנים עשר אטומי מימן מגיעים מהמים.' },
    { kind: 'compare', chapter: 'איפה מתבלבלים', heading: 'אז בשביל מה האדמה?', columns: ['מה שחושבים', 'מה שקורה'], items: [
      { id: 'eat', text: 'העץ אוכל אדמה', note: 'האדמה נותנת מים ומעט מלחים' }, { id: 'light', text: 'האור הופך לעץ', note: 'האור נותן רק אנרגיה' }],
      say: 'כאן כמעט כולם מתבלבלים. {eat} האדמה חשובה, אבל היא נותנת בעיקר מים וקצת מלחים, לא את החומר של הגזע. {light} וגם האור לא הופך לעץ. הוא הדלק של המפעל, לא חומר הגלם.' },
    { kind: 'recap', chapter: 'לסיכום', heading: 'עץ עשוי בעיקר מאוויר', items: [
      { id: 'r1', text: 'האדמה כמעט לא איבדה משקל' }, { id: 'r2', text: 'העלה מחבר גז מהאוויר ומים לסוכר' }, { id: 'r3', text: 'מהסוכר העץ בונה את עצמו' }],
      say: 'אז מה למדנו? {r1} האדמה כמעט לא השתנתה. {r2} העלה לוקח גז מהאוויר ומים, ומחבר אותם לסוכר בעזרת אור. {r3} ומהסוכר נבנה הגזע. בפעם הבאה שתישענו על עץ, תזכרו: אתם נשענים על אוויר שהפך לעץ.' },
  ],
  cards: [
    { front: 'מאיפה מגיע רוב החומר היבש של עץ?', back: 'מפחמן דו־חמצני מהאוויר, שמתחבר למים והופך לסוכר.' },
    { front: 'מה נותנת האדמה לעץ?', back: 'בעיקר מים ומעט מלחים. לא את החומר של הגזע.' },
    { front: 'מה תפקיד האור בפוטוסינתזה?', back: 'הוא נותן אנרגיה לבניית הסוכר. הוא לא הופך לחומר של העץ.' },
    { front: 'מה גילה ון הלמונט כששקל את האדמה אחרי חמש שנים?', back: 'העץ הוסיף בערך 75 ק״ג, והאדמה איבדה רק כ־60 גרם.' },
  ],
};

const ar: LessonDraft = {
  title: 'أيهما أكبر: الثلث أم الربع؟',
  scenes: [
    { kind: 'hook', chapter: 'اللغز', heading: 'أي قطعة تختار؟', items: [{ id: 'cake', icon: 'cake', text: 'ثلث أم ربع؟' }],
      say: 'أمامك {cake} كعكة لذيذة، ويمكنك أن تأخذ ثلثها أو ربعها. الأربعة أكبر من الثلاثة. فهل الربع أكبر؟' },
    { kind: 'board', chapter: 'نقسم ونرى', heading: 'كعكتان متساويتان', shapes: [
      { id: 'third', shape: 'fraction', n: 0, of: 3, label: 'ثلاث قطع', x: 50, y: 11, size: 60, color: 'yellow' }, { id: 'fourth', shape: 'fraction', n: 0, of: 4, label: 'أربع قطع', x: 50, y: 34, size: 60, color: 'blue' }],
      say: 'لنجرب بكعكتين لهما الحجم نفسه. الأولى {third} نقسمها إلى ثلاث قطع متساوية. والثانية {fourth} نقسمها إلى أربع قطع متساوية. انظر جيدا إلى حجم القطعة الواحدة.' },
    { kind: 'question', keep: true, heading: 'ماذا ترى؟', question: {
      prompt: 'أي قطعة أكبر؟', options: ['قطعة من ثلاث', 'قطعة من أربع', 'متساويتان'], correctIndex: 0,
      replies: ['أحسنت! قسمنا على عدد أقل، فكانت كل قطعة أكبر.', 'العدد أربعة أكبر، لكن الكعكة نفسها توزعت على قطع أكثر، فصارت كل قطعة أصغر.', 'الكعكتان متساويتان، لكننا قطعنا الثانية قطعا أكثر، فكل قطعة منها أصغر.'] },
      say: 'انظر مرة أخرى وفكر. أي قطعة أكبر؟' },
    { kind: 'board', chapter: 'الثلث والربع', heading: 'نلون قطعة واحدة', shapes: [
      { id: 'a', shape: 'fraction', n: 1, of: 3, label: '$\\frac{1}{3}$', x: 50, y: 11, size: 60, color: 'yellow' }, { id: 'b', shape: 'fraction', n: 1, of: 4, label: '$\\frac{1}{4}$', x: 50, y: 34, size: 60, color: 'blue' }],
      say: 'الآن نلون قطعة واحدة من كل كعكة. {a} واحدة من ثلاث اسمها الثلث. {b} وواحدة من أربع اسمها الربع. الجزء الأصفر أطول من الأزرق، إذن الثلث أكبر من الربع.' },
    { kind: 'line', heading: 'على خط الأعداد', xMin: 0, xMax: 1, shapes: [
      { id: 'q', shape: 'point', x: 0.25, label: '$\\frac{1}{4}$', color: 'blue' }, { id: 't', shape: 'point', x: 0.3333, label: '$\\frac{1}{3}$', color: 'yellow' }],
      say: 'وهذا خط من الصفر إلى الواحد. الربع {q} يقف هنا، والثلث {t} يقف بعده. وكلما ابتعدنا عن الصفر كبر العدد.' },
    { kind: 'place', heading: 'جرب بنفسك', question: {
      prompt: 'حرك النقطة إلى مكان النصف $\\frac{1}{2}$.', x: 0.5, check: 'x = 1/2',
      replies: ['النصف في منتصف الطريق تماما، وهو أكبر من الثلث ومن الربع.',
        'اقتربت من الصفر أكثر من اللازم. النصف أكبر من الثلث، فيجب أن يقف بعده.',
        'ابتعدت كثيرا. قسم الطريق من الصفر إلى الواحد إلى جزأين متساويين، وقف بينهما.'] },
      say: 'والآن دورك. إذا قسمنا الكعكة على اثنين فقط، فأين يقف النصف؟' },
    { kind: 'compare', chapter: 'انتبه', heading: 'الخطأ الشائع', columns: ['ما يخدعنا', 'ما يحدث'], items: [
      { id: 'big', text: '4 أكبر من 3', note: 'قطع أكثر، وكل قطعة أصغر' }, { id: 'share', text: 'نشارك أصدقاء أكثر', note: 'يأخذ كل واحد أقل' }],
      say: 'كثيرون يخطئون هنا. {big} يرون الأربعة فيقولون إن الربع أكبر. لكن الرقم في الأسفل يخبرنا إلى كم قطعة قسمنا. {share} إذا شاركك الكعكة أصدقاء أكثر، أخذ كل واحد منكم أقل.' },
    { kind: 'recap', chapter: 'الخلاصة', heading: 'ماذا نتذكر؟', items: [
      { id: 'r1', text: 'الرقم في الأسفل: إلى كم قطعة قسمنا' }, { id: 'r2', text: 'قطع أكثر تعني قطعا أصغر' }, { id: 'r3', text: 'الثلث أكبر من الربع' }],
      say: 'لنتذكر معا. {r1} الرقم في الأسفل يقول إلى كم قطعة قسمنا. {r2} وكلما زادت القطع صغرت كل قطعة. {r3} إذن الثلث أكبر من الربع. فإذا كنت جائعا، اختر الثلث!' },
  ],
  cards: [
    { front: 'أيهما أكبر: الثلث أم الربع؟', back: 'الثلث، لأن الكعكة قُسمت إلى قطع أقل، فكل قطعة أكبر.' },
    { front: 'ماذا يخبرنا الرقم في أسفل الكسر؟', back: 'إلى كم قطعة متساوية قسمنا الشيء.' },
    { front: 'ماذا يحدث لحجم القطعة إذا قسمنا الكعكة على عدد أكبر؟', back: 'تصغر كل قطعة.' },
  ],
};

const ru: LessonDraft = {
  title: 'Как один выстрел привёл к мировой войне',
  scenes: [
    { kind: 'hook', chapter: 'Загадка', heading: 'Два выстрела, вся Европа', items: [{ id: 'city', icon: 'city', text: 'Сараево, 28 июня 1914 года' }],
      say: 'Летом 1914 года в Сараеве {city} девятнадцатилетний студент стреляет в наследника чужого престола. Через пять недель воюет почти вся Европа. Как такое возможно?' },
    { kind: 'timeline', chapter: 'Пять недель', heading: 'Лето 1914 года', items: [
      { id: 'd1', note: '28 июня', text: 'Убит эрцгерцог Франц Фердинанд' }, { id: 'd2', note: '28 июля', text: 'Австро-Венгрия объявляет войну Сербии' }, { id: 'd3', note: '1 августа', text: 'Германия объявляет войну России' },
      { id: 'd4', note: '3 августа', text: 'Германия объявляет войну Франции' }, { id: 'd5', note: '4 августа', text: 'В войну вступает Великобритания' }],
      say: 'Посмотрим на даты. {d1} Двадцать восьмого июня убит эрцгерцог. Целый месяц идут переговоры, и только потом {d2} Австро-Венгрия объявляет войну Сербии. А дальше счёт идёт на дни: {d3} Россия, {d4} Франция, {d5} Великобритания.' },
    { kind: 'board', chapter: 'Почему все сразу', heading: 'Кто кому обещал помощь', shapes: [
      { id: 'au', shape: 'box', label: 'Австро-Венгрия', x: 24, y: 12, color: 'red' }, { id: 'ge', shape: 'box', label: 'Германия', x: 24, y: 38, color: 'red' },
      { id: 'se', shape: 'box', label: 'Сербия', x: 74, y: 8, color: 'blue' }, { id: 'rus', shape: 'box', label: 'Россия', x: 74, y: 25, color: 'blue' }, { id: 'fr', shape: 'box', label: 'Франция', x: 74, y: 42, color: 'blue' },
      { id: 'l1', shape: 'arrow', from: 'ge', to: 'au', color: 'red' }, { id: 'l2', shape: 'arrow', from: 'rus', to: 'se', color: 'blue' }, { id: 'l3', shape: 'arrow', from: 'fr', to: 'rus', color: 'blue' }],
      say: 'Вот что превратило ссору в лавину: обещания. {au} Австро-Венгрию поддерживает {ge} Германия. {l1} За {se} Сербию вступается {rus} Россия. {l2} А с Россией в союзе {fr} Франция. {l3} Потяните за одну нить, и двинется вся сеть.' },
    { kind: 'question', heading: 'Подумайте', question: {
      prompt: 'Чем было убийство в Сараеве?', options: ['Поводом к войне', 'Главной причиной войны', 'Случайностью, которая ни на что не повлияла'], correctIndex: 0,
      replies: ['Верно. Выстрел стал поводом: он поджёг то, что копилось годами.', 'Так кажется, потому что с него всё началось. Но одно убийство не заставит воевать полконтинента. Причины копились годами.', 'Повлияла, и сильно: без неё кризис мог начаться позже и пойти иначе. Но сама по себе она войну не объясняет.'] },
      say: 'Теперь подумайте. Чем было убийство в Сараеве: поводом, главной причиной или случайностью?' },
    { kind: 'compare', chapter: 'Повод и причина', heading: 'Искра и порох', columns: ['Повод', 'Причины'], items: [
      { id: 'when', text: 'Один день', note: 'Копились десятилетиями' }, { id: 'what', text: 'Выстрел в Сараеве', note: 'Союзы, гонка вооружений, борьба за колонии' }],
      say: 'Историки различают повод и причину. Повод похож на искру, а причины на порох. {when} Искра длится мгновение, порох копят годами. {what} Искрой был выстрел. А порохом были союзы, гонка вооружений и борьба за колонии. На экзамене чаще всего путают именно это.' },
    { kind: 'flow', heading: 'Как это сработало', items: [
      { id: 'f1', text: 'Соперничество' }, { id: 'f2', text: 'Союзы' }, { id: 'f3', text: 'Выстрел' }, { id: 'f4', text: 'Цепочка объявлений войны' }],
      say: 'Соберём всё вместе. {f1} Державы соперничают. {f2} Чтобы не остаться одни, они заключают союзы. {f3} Выстрел запускает кризис. {f4} И союзы втягивают в войну одну страну за другой.' },
    { kind: 'recap', chapter: 'Главное', heading: 'Что запомнить', items: [
      { id: 'r1', text: 'Убийство в Сараеве было поводом' }, { id: 'r2', text: 'Причины: союзы, вооружения, колонии' }, { id: 'r3', text: 'Союзы сделали войну мировой' }],
      say: 'Вернёмся к загадке. {r1} Выстрел был поводом. {r2} Настоящие причины копились много лет. {r3} А союзы превратили спор двух стран в мировую войну. Не будь пороха, искра бы просто погасла.' },
  ],
  cards: [
    { front: 'Чем повод к войне отличается от причины?', back: 'Повод — искра, событие-толчок. Причины копятся годами и делают войну возможной.' },
    { front: 'Что стало поводом к Первой мировой войне?', back: 'Убийство эрцгерцога Франца Фердинанда в Сараеве 28 июня 1914 года.' },
    { front: 'Почему ссора двух стран в 1914 году стала мировой войной?', back: 'Союзы: каждая страна обещала помочь другой, и они вступали в войну одна за другой.' },
    { front: 'Назови три причины Первой мировой войны.', back: 'Союзы держав, гонка вооружений и борьба за колонии.' },
  ],
};

export const LESSON_EXAMPLES: Record<Locale, LessonDraft> = { en, he, ar, ru };
/** Who each example was written for, so the AI doesn't copy its level. */
export const EXAMPLE_LEVEL: Record<Locale, Grade> = { en: '12', he: '7', ar: '3', ru: '9' };
