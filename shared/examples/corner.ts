// A second lesson that comes with the app: the same one in all four languages.
// It shows what geometry looks like here (every length is computed and checked,
// see ../figure.ts), and gives the AI a model for its own figures.
// The method is real: builders measure 3, 4 and 5 to get a square corner.
import type { Locale } from '../locales.js';
import type { LessonDraft } from './lessons.js';

interface Words {
  title: string; m: string; about: string;
  hook: [chapter: string, heading: string, text: string, say: string];
  corner: [chapter: string, heading: string, say: string];
  squares: [chapter: string, heading: string, say: string];
  count: [heading: string, prompt: string, say: string, right: string, sides: string, rim: string];
  rule: [heading: string, tiles: string, sides: string, any: string, say: string];
  other: [chapter: string, heading: string, say: string];
  yours: [chapter: string, heading: string, prompt: string, say: string, right: string, walk: string, once: string];
  recap: [chapter: string, heading: string, a: string, b: string, c: string, say: string];
  cards: { front: string; back: string; check?: string }[];
}

const T = { shape: 'triangle', points: 'C A B' } as const;
const lesson = (w: Words): LessonDraft => ({
  title: w.title,
  scenes: [
    { kind: 'hook', chapter: w.hook[0], heading: w.hook[1], items: [{ id: 'tape', icon: 'ruler', text: w.hook[2] }], say: w.hook[3] },
    { kind: 'figure', chapter: w.corner[0], heading: w.corner[1], shapes: [
      { id: 'a', shape: 'segment', points: 'C A', label: `4 ${w.m}`, color: 'blue' }, { id: 'b', shape: 'segment', points: 'C B', label: `3 ${w.m}`, color: 'yellow' },
      { id: 'r', shape: 'angle', points: 'A C B', color: 'white' }, { id: 't', ...T, given: 'CA=4, CB=3, C=90' }, { id: 'c', shape: 'segment', points: 'A B', label: `5 ${w.m}`, color: 'green' }],
      say: w.corner[2] },
    { kind: 'figure', keep: true, chapter: w.squares[0], heading: w.squares[1], shapes: [
      { id: 'p', shape: 'square', points: 'C B', label: '9', color: 'yellow' }, { id: 'q', shape: 'square', points: 'C A', label: '16', color: 'blue' }, { id: 's', shape: 'square', points: 'A B', color: 'green' }],
      say: w.squares[2] },
    { kind: 'question', keep: true, heading: w.count[0], question: { prompt: w.count[1], options: ['25', '10', '20'], correctIndex: 0, check: '5*5', replies: [w.count[3], w.count[4], w.count[5]] }, say: w.count[2] },
    { kind: 'math', heading: w.rule[0], items: [
      { id: 'n', text: '$9 + 16 = 25$', note: w.rule[1], check: '9 + 16 = 25' }, { id: 'e', text: '$3^2 + 4^2 = 5^2$', note: w.rule[2], check: '3^2 + 4^2 = 5^2' }, { id: 'g', text: '$a^2 + b^2 = c^2$', note: w.rule[3] }],
      say: w.rule[4] },
    { kind: 'figure', chapter: w.other[0], heading: w.other[1], shapes: [
      { id: 'n', shape: 'triangle', points: 'F D E', given: 'FD=4, FE=3, F=70' }, { id: 'nc', shape: 'segment', points: 'D E', label: `${w.about} 4.1`, color: 'green' }, { id: 'na', shape: 'angle', points: 'D F E', label: '70°', color: 'red' },
      { id: 'w', shape: 'triangle', points: 'K L M', given: 'KL=4, KM=3, K=110' }, { id: 'wc', shape: 'segment', points: 'L M', label: `${w.about} 5.8`, color: 'green' }, { id: 'wa', shape: 'angle', points: 'L K M', label: '110°', color: 'red' }],
      say: w.other[2] },
    { kind: 'question', chapter: w.yours[0], heading: w.yours[1], question: { prompt: w.yours[2], options: [`14 ${w.m}`, `10 ${w.m}`, `100 ${w.m}`], correctIndex: 1, check: 'sqrt(6^2 + 8^2)', replies: [w.yours[5], w.yours[4], w.yours[6]] }, say: w.yours[3] },
    { kind: 'recap', chapter: w.recap[0], heading: w.recap[1], items: [{ id: 'r1', text: w.recap[2] }, { id: 'r2', text: w.recap[3] }, { id: 'r3', text: w.recap[4] }], say: w.recap[5] },
  ],
  cards: w.cards,
});

const en: Words = {
  title: 'How can a tape measure check an angle?', m: 'm', about: '≈',
  hook: ['The puzzle', 'A perfect corner, with only a tape measure?', 'It measures lengths. It knows nothing about angles.',
    'A builder has to make a perfectly square corner, and all she has is {tape} a tape measure. She measures three times, smiles, and says the corner is right. How can a length tell her anything about an angle?'],
  corner: ['Three lengths', 'The corner from above',
    'Look at the corner from above. She marks four metres {a} along one wall, and three metres {b} along the other. This {r} is the angle she cares about. Then she measures {t} straight across, from mark to mark. {c} Exactly five metres, and that is her proof.'],
  squares: ['Look at squares', 'A square on every side',
    'To see why, put a square on each side. The short side is three long, {p} so its square holds nine tiles. The next one is four long, {q} and holds sixteen. The long side gets a square too, {s} a tilted one.'],
  count: ['Count the tiles', 'How many tiles are in the green square?', 'Now the tilted one. Its side is five. How many tiles does it hold?',
    'Five rows of five make twenty-five. Remember the other two: nine and sixteen.',
    'Ten is five plus five, so that is two sides added up. Tiles fill the whole square: count five rows, with five in each.',
    'Twenty is the way around the square, four sides of five. The tiles are inside: five rows of five.'],
  rule: ['Two squares fill the third', 'tiles', 'the same, with the sides', 'in every triangle with a right angle',
    'Nine and sixteen {n} are twenty-five. The two small squares together are exactly as big as the large one. Written with the sides, {e} it is three squared plus four squared equals five squared. And that holds {g} for every triangle with a square corner. It is called the Pythagorean theorem.'],
  other: ['The trap', 'What if the corner is not square?',
    'Here is what many people miss: it only works with a square corner. Keep three and four, and close the corner a little, {n} {na} to seventy degrees. The way across shrinks {nc} to about four point one. Open it to a hundred and ten, {w} {wa} and it grows {wc} to about five point eight. Only a square corner gives five. That is why the tape can tell.'],
  yours: ['Your corner', 'A bigger room', 'The marks are now at 6 m and 8 m. What must the tape show for a square corner?',
    'Now you are the builder. In a bigger room, you mark six metres on one wall and eight on the other. What must the tape show across, if the corner is square?',
    'Thirty-six and sixty-four make a hundred, and ten times ten is a hundred. So the tape must show ten.',
    'Fourteen is the way along both walls. Straight across is always shorter. Add the squares instead: thirty-six and sixty-four.',
    'You are nearly there: thirty-six and sixty-four do make a hundred. But that is the square. Which number times itself makes a hundred?'],
  recap: ['In short', 'Three lengths know the angle', 'With a square corner, the two small squares fill the large one', '$a^2 + b^2 = c^2$, and $c$ is the side across from the corner', 'Any other corner gives a different length',
    'So how does the tape know? {r1} In a square corner, the two small squares fill the large one. {r2} That gives you the side across. {r3} And if the length is off, so is the corner. Three lengths are enough to catch a crooked wall.'],
  cards: [
    { front: 'What does the Pythagorean theorem say?', back: 'In a triangle with a right angle, $a^2 + b^2 = c^2$, where $c$ is the side across from the right angle.' },
    { front: 'The two short sides of a right triangle are 6 and 8. How long is the third?', back: '10, because $36 + 64 = 100$ and $10^2 = 100$.', check: '6^2 + 8^2 = 10^2' },
    { front: 'How can you check a corner is square with only a tape measure?', back: 'Mark 3 on one side and 4 on the other. If it is 5 straight across, the corner is square.' },
    { front: 'Why can’t you just add the two short sides to get the long one?', back: 'That is the way around the corner. Straight across is always shorter.' },
  ],
};

const he: Words = {
  title: 'איך סרט מדידה בודק זווית?', m: 'מ׳', about: '≈',
  hook: ['החידה', 'פינה מושלמת, רק עם סרט מדידה?', 'הוא מודד אורכים. על זוויות הוא לא יודע כלום.',
    'בנאית צריכה לבנות פינה ישרה לגמרי, וכל מה שיש לה הוא {tape} סרט מדידה. היא מודדת שלוש פעמים, מחייכת ואומרת שהפינה מושלמת. איך אורך יכול לספר לה משהו על זווית?'],
  corner: ['שלושה אורכים', 'הפינה במבט מלמעלה',
    'נסתכל על הפינה מלמעלה. על קיר אחד היא מסמנת {a} ארבעה מטרים, ועל הקיר השני {b} שלושה מטרים. זאת {r} הזווית שמעניינת אותה. ואז היא מודדת {t} בקו ישר, מסימן לסימן. {c} בדיוק חמישה מטרים, וזאת ההוכחה שלה.'],
  squares: ['מסתכלים על ריבועים', 'ריבוע על כל צלע',
    'כדי להבין למה, נצמיד ריבוע לכל צלע. האורך של הצלע הקצרה הוא שלוש, {p} ולכן בריבוע שלה יש תשע משבצות. האורך של הבאה הוא ארבע, {q} ובריבוע שלה יש שש עשרה. גם הצלע הארוכה מקבלת ריבוע, {s} והוא עומד באלכסון.'],
  count: ['סופרים משבצות', 'כמה משבצות יש בריבוע הירוק?', 'ועכשיו הריבוע שבאלכסון. אורך הצלע שלו הוא חמש. כמה משבצות יש בו?',
    'חמש שורות של חמש הן עשרים וחמש. זוכרים את שני האחרים? תשע ושש עשרה.',
    'עשר זה חמש ועוד חמש, כלומר שתי צלעות יחד. אבל המשבצות ממלאות את כל הריבוע: חמש שורות, ובכל אחת חמש.',
    'עשרים זה ההיקף של הריבוע, ארבע צלעות של חמש. המשבצות נמצאות בפנים: חמש שורות של חמש.'],
  rule: ['שני ריבועים ממלאים את השלישי', 'משבצות', 'אותו דבר, עם הצלעות', 'בכל משולש ישר זווית',
    'תשע ועוד שש עשרה {n} הן עשרים וחמש. שני הריבועים הקטנים יחד גדולים בדיוק כמו הריבוע הגדול. אם כותבים את זה עם הצלעות, {e} שלוש בריבוע ועוד ארבע בריבוע שווה חמש בריבוע. וזה נכון {g} לכל משולש שיש בו פינה ישרה. קוראים לזה משפט פיתגורס.'],
  other: ['המלכודת', 'ואם הפינה לא ישרה?',
    'הנה מה שרבים מפספסים: זה עובד רק כשהפינה ישרה. נשאיר את השלוש ואת הארבע, ונסגור קצת את הפינה, {n} {na} לשבעים מעלות. המרחק מתקצר {nc} לבערך ארבע נקודה אחת. נפתח אותה למאה ועשר, {w} {wa} והמרחק גדל {wc} לבערך חמש נקודה שמונה. רק פינה ישרה נותנת חמש, ולכן סרט המדידה יודע.'],
  yours: ['הפינה שלכם', 'חדר גדול יותר', 'הסימונים עכשיו במרחק 6 מ׳ ו־8 מ׳. מה סרט המדידה צריך להראות אם הפינה ישרה?',
    'עכשיו אתם הבנאים. בחדר גדול יותר סימנתם שישה מטרים על קיר אחד ושמונה על השני. מה סרט המדידה צריך להראות בקו ישר, אם הפינה ישרה?',
    'שלושים ושש ועוד שישים וארבע הן מאה, ועשר כפול עשר זה מאה. לכן סרט המדידה צריך להראות עשר.',
    'ארבע עשרה זאת הדרך לאורך שני הקירות. בקו ישר תמיד קצר יותר. חברו את הריבועים: שלושים ושש ועוד שישים וארבע.',
    'כמעט: שלושים ושש ועוד שישים וארבע הן באמת מאה. אבל זה הריבוע. איזה מספר כפול עצמו נותן מאה?'],
  recap: ['לסיכום', 'שלושה אורכים יודעים את הזווית', 'כשהפינה ישרה, שני הריבועים הקטנים ממלאים את הגדול', '$a^2 + b^2 = c^2$, ו־$c$ היא הצלע שמול הפינה', 'כל פינה אחרת נותנת אורך אחר',
    'אז איך סרט המדידה יודע? {r1} כשהפינה ישרה, שני הריבועים הקטנים ממלאים את הגדול. {r2} כך מוצאים את הצלע שמול הפינה. {r3} ואם האורך לא יוצא נכון, גם הפינה לא. שלושה אורכים מספיקים כדי לתפוס קיר עקום.'],
  cards: [
    { front: 'מה אומר משפט פיתגורס?', back: 'במשולש ישר זווית $a^2 + b^2 = c^2$, כאשר $c$ היא הצלע שמול הזווית הישרה.' },
    { front: 'שתי הצלעות הקצרות במשולש ישר זווית הן 6 ו־8. מה אורך השלישית?', back: '10, כי $36 + 64 = 100$ וגם $10^2 = 100$.', check: '6^2 + 8^2 = 10^2' },
    { front: 'איך בודקים שפינה ישרה רק עם סרט מדידה?', back: 'מסמנים 3 על צד אחד ו־4 על השני. אם המרחק ביניהם בקו ישר הוא 5, הפינה ישרה.' },
    { front: 'למה אי אפשר פשוט לחבר את שתי הצלעות הקצרות?', back: 'זאת הדרך מסביב לפינה. בקו ישר תמיד קצר יותר.' },
  ],
};

const ar: Words = {
  title: 'كيف يفحص شريط القياس زاوية؟', m: 'م', about: '≈',
  hook: ['اللغز', 'زاوية قائمة تماما بشريط قياس فقط؟', 'إنه يقيس الأطوال، ولا يعرف شيئا عن الزوايا.',
    'على عاملة بناء أن تبني ركنا قائما تماما، وليس معها إلا {tape} شريط قياس. تقيس ثلاث مرات، ثم تبتسم وتقول إن الركن صحيح. كيف يخبرها طول بشيء عن زاوية؟'],
  corner: ['ثلاثة أطوال', 'الركن من الأعلى',
    'لننظر إلى الركن من الأعلى. تضع علامة على بعد {a} أربعة أمتار على الجدار الأول، و{b} ثلاثة أمتار على الجدار الثاني. وهذه {r} هي الزاوية التي تهمها. ثم تقيس {t} بخط مستقيم من علامة إلى علامة. {c} خمسة أمتار بالضبط، وهذا هو الدليل.'],
  squares: ['ننظر إلى المربعات', 'مربع على كل ضلع',
    'لنفهم السبب، نرسم مربعا على كل ضلع. طول الضلع القصير ثلاثة، {p} ففي مربعه تسع خانات. وطول الضلع التالي أربعة، {q} وفي مربعه ست عشرة خانة. وللضلع الطويل مربع أيضا، {s} لكنه مائل.'],
  count: ['نعد الخانات', 'كم خانة في المربع الأخضر؟', 'والآن المربع المائل. طول ضلعه خمسة. كم خانة فيه؟',
    'خمسة صفوف في كل منها خمس خانات، أي خمس وعشرون. تذكر المربعين الآخرين: تسع وست عشرة.',
    'العشرة هي خمسة زائد خمسة، أي ضلعان معا. لكن الخانات تملأ المربع كله: خمسة صفوف، في كل منها خمس.',
    'العشرون هي محيط المربع، أربعة أضلاع طول كل منها خمسة. أما الخانات ففي الداخل: خمسة صفوف من خمس.'],
  rule: ['مربعان يملآن الثالث', 'عدد الخانات', 'الشيء نفسه بالأضلاع', 'في كل مثلث قائم الزاوية',
    'تسعة زائد ستة عشر {n} تساوي خمسة وعشرين. المربعان الصغيران معا بحجم المربع الكبير تماما. وإذا كتبنا ذلك بالأضلاع، {e} فإن مربع الثلاثة زائد مربع الأربعة يساوي مربع الخمسة. وهذا صحيح {g} في كل مثلث فيه زاوية قائمة. اسمها نظرية فيثاغورس.'],
  other: ['الفخ', 'وإذا لم تكن الزاوية قائمة؟',
    'هنا يخطئ كثيرون: هذا لا يصح إلا مع زاوية قائمة. نبقي الثلاثة والأربعة، ونغلق الركن قليلا {n} {na} إلى سبعين درجة. تقصر المسافة {nc} إلى نحو أربعة فاصلة واحد. ونفتحه إلى مئة وعشر درجات، {w} {wa} فتطول المسافة {wc} إلى نحو خمسة فاصلة ثمانية. الزاوية القائمة وحدها تعطي خمسة، ولذلك يعرف الشريط.'],
  yours: ['ركنك أنت', 'غرفة أكبر', 'العلامتان الآن على بعد 6 م و8 م. ماذا يجب أن يظهر على الشريط إذا كان الركن قائما؟',
    'والآن أنت البنّاء. في غرفة أكبر وضعت علامة على بعد ستة أمتار على جدار، وثمانية على الآخر. كم يجب أن تكون المسافة بخط مستقيم إذا كان الركن قائما؟',
    'ستة وثلاثون زائد أربعة وستين تساوي مئة، وعشرة في عشرة تساوي مئة. إذن يجب أن يظهر على الشريط عشرة.',
    'الأربعة عشر هي الطريق على طول الجدارين. والخط المستقيم أقصر دائما. اجمع المربعين: ستة وثلاثين وأربعة وستين.',
    'اقتربت: ستة وثلاثون زائد أربعة وستين تساوي مئة فعلا. لكن هذا هو المربع. أي عدد إذا ضربناه في نفسه أعطى مئة؟'],
  recap: ['الخلاصة', 'ثلاثة أطوال تعرف الزاوية', 'مع الزاوية القائمة يملأ المربعان الصغيران المربع الكبير', '$a^2 + b^2 = c^2$، و$c$ هو الضلع المقابل للزاوية القائمة', 'أي زاوية أخرى تعطي طولا مختلفا',
    'كيف يعرف الشريط إذن؟ {r1} مع الزاوية القائمة يملأ المربعان الصغيران المربع الكبير. {r2} وهكذا نحسب الضلع المقابل لها. {r3} وإذا لم يكن الطول صحيحا، فالركن ليس قائما. ثلاثة أطوال تكفي لكشف جدار مائل.'],
  cards: [
    { front: 'ماذا تقول نظرية فيثاغورس؟', back: 'في المثلث القائم الزاوية $a^2 + b^2 = c^2$، حيث $c$ هو الضلع المقابل للزاوية القائمة.' },
    { front: 'الضلعان القصيران في مثلث قائم الزاوية هما 6 و8. ما طول الضلع الثالث؟', back: '10، لأن $36 + 64 = 100$ و$10^2 = 100$.', check: '6^2 + 8^2 = 10^2' },
    { front: 'كيف تفحص أن ركنا قائم بشريط قياس فقط؟', back: 'ضع علامة على بعد 3 في جهة و4 في الأخرى. إذا كانت المسافة بينهما بخط مستقيم 5، فالركن قائم.' },
    { front: 'لماذا لا نجمع الضلعين القصيرين لنحصل على الطويل؟', back: 'هذا هو الطريق حول الركن. والخط المستقيم أقصر دائما.' },
  ],
};

const ru: Words = {
  title: 'Как рулетка проверяет угол?', m: 'м', about: '≈',
  hook: ['Загадка', 'Прямой угол одной рулеткой?', 'Она измеряет длину и ничего не знает об углах.',
    'Строителю нужен идеально прямой угол, а под рукой только {tape} рулетка. Три измерения, улыбка, и угол признан верным. Как длина может что-то сказать об угле?'],
  corner: ['Три длины', 'Угол комнаты сверху',
    'Посмотрим на угол комнаты сверху. Вдоль одной стены отмечаем {a} четыре метра, вдоль другой {b} три метра. Вот {r} угол, который нас интересует. Теперь измеряем {t} напрямую, от отметки до отметки. {c} Ровно пять метров, и это доказательство.'],
  squares: ['Смотрим на квадраты', 'Квадрат на каждой стороне',
    'Чтобы понять почему, построим на каждой стороне квадрат. Короткая сторона равна трём, {p} и в её квадрате девять клеток. Следующая равна четырём, {q} в её квадрате шестнадцать. У длинной стороны тоже есть квадрат, {s} только наклонный.'],
  count: ['Считаем клетки', 'Сколько клеток в зелёном квадрате?', 'Теперь наклонный квадрат. Его сторона равна пяти. Сколько в нём клеток?',
    'Пять рядов по пять: двадцать пять. Вспомните два других: девять и шестнадцать.',
    'Десять получится, если сложить две стороны. Но клетки заполняют весь квадрат: пять рядов, и в каждом по пять.',
    'Двадцать будет, если обойти квадрат кругом: четыре стороны по пять. А клетки внутри: пять рядов по пять.'],
  rule: ['Два квадрата заполняют третий', 'клеток', 'то же самое через стороны', 'в любом прямоугольном треугольнике',
    'Девять и шестнадцать {n} вместе двадцать пять. Два маленьких квадрата вместе точно такие же, как большой. Через стороны это записывают так: {e} три в квадрате плюс четыре в квадрате равно пять в квадрате. И это верно {g} для любого треугольника с прямым углом. Это теорема Пифагора.'],
  other: ['Ловушка', 'А если угол не прямой?',
    'Вот что часто упускают: это работает только с прямым углом. Оставим три и четыре, но чуть сдвинем стены, {n} {na} до семидесяти градусов. Расстояние сократится {nc} примерно до четырёх целых одной десятой. Раздвинем до ста десяти, {w} {wa} и оно вырастет {wc} примерно до пяти целых восьми десятых. Только прямой угол даёт пять. Поэтому рулетка и знает ответ.'],
  yours: ['Ваш угол', 'Комната побольше', 'Отметки теперь на 6 м и 8 м. Что должна показать рулетка, если угол прямой?',
    'Теперь строитель вы. В большой комнате вы отметили шесть метров на одной стене и восемь на другой. Что должна показать рулетка напрямую, если угол прямой?',
    'Тридцать шесть и шестьдесят четыре вместе сто, а десять на десять тоже сто. Значит, рулетка должна показать десять.',
    'Четырнадцать это путь вдоль обеих стен. Напрямую всегда короче. Сложите квадраты: тридцать шесть и шестьдесят четыре.',
    'Почти: тридцать шесть и шестьдесят четыре и правда дают сто. Но это квадрат. Какое число, умноженное на себя, даёт сто?'],
  recap: ['Главное', 'Три длины знают угол', 'При прямом угле два маленьких квадрата заполняют большой', '$a^2 + b^2 = c^2$, где $c$ лежит напротив прямого угла', 'Любой другой угол даёт другую длину',
    'Так откуда рулетка знает? {r1} При прямом угле два маленьких квадрата заполняют большой. {r2} Так находят сторону напротив угла. {r3} А если длина не сходится, угол не прямой. Трёх длин хватает, чтобы поймать кривую стену.'],
  cards: [
    { front: 'О чём говорит теорема Пифагора?', back: 'В прямоугольном треугольнике $a^2 + b^2 = c^2$, где $c$ лежит напротив прямого угла.' },
    { front: 'Короткие стороны прямоугольного треугольника равны 6 и 8. Чему равна третья?', back: '10, потому что $36 + 64 = 100$ и $10^2 = 100$.', check: '6^2 + 8^2 = 10^2' },
    { front: 'Как одной рулеткой проверить, что угол прямой?', back: 'Отметить 3 на одной стороне и 4 на другой. Если напрямую между отметками 5, угол прямой.' },
    { front: 'Почему нельзя просто сложить две короткие стороны?', back: 'Это путь в обход угла. Напрямую всегда короче.' },
  ],
};

export const CORNER_LESSON: Record<Locale, LessonDraft> = { en: lesson(en), he: lesson(he), ar: lesson(ar), ru: lesson(ru) };
/** Two of its pictures, as the AI should write them. */
export const FIGURE_EXAMPLE = CORNER_LESSON.en.scenes.slice(1, 3);
