// A lesson about a debt that grows by itself: every year twenty percent, also of the interest. The question is about four
// thousand years old (a clay tablet from Babylon, Louvre AO 6770). First a guess, then two years as strips, then the
// curve. Why like this: docs/nonstop/RESEARCH.md, "Cycle 114".
import type { Locale } from '../locales.js';
import type { LessonDraft } from './lessons.js';

type Three = [string, string, string];
type Ask = [heading: string, prompt: string, say: string, replies: Three];
type Part = [chapter: string, heading: string, say: string];
interface Words {
  title: string; debt: string; straight: string; curve: string; years: string;
  hook: [chapter: string, heading: string, text: string, say: string];
  guess: [heading: string, prompt: string, say: string, options: Three, replies: Three];
  first: Part; next: Ask; second: Part;
  times: [chapter: string, heading: string, three: string, four: string, say: string];
  draw: Part; find: Ask; long: Part; pay: Ask; same: Part; more: Part;
  recap: [chapter: string, heading: string, a: string, b: string, c: string, say: string];
  cards: { front: string; back: string; check?: string }[];
}
const GROWS = '100*1.2^x', FLAT = '100 + 20*x';
/** When 1.2^x is 2, and then twice as big again and again. */
const TWICE = 3.80178;

const lesson = (w: Words): LessonDraft => ({
  title: w.title,
  scenes: [
    { kind: 'hook', chapter: w.hook[0], heading: w.hook[1], items: [{ id: 'clay', icon: 'scroll', text: w.hook[2] }], say: w.hook[3] },
    { kind: 'question', heading: w.guess[0], say: w.guess[2], question: { prompt: w.guess[1], options: w.guess[3], replies: w.guess[4], correctIndex: 1 } },
    { kind: 'strips', chapter: w.first[0], heading: w.first[1], items: [{ id: 'start', text: `"${w.debt}" 100` }, { id: 'one', text: `"${w.debt}" 100 + 20 = 120` }], say: w.first[2] },
    { kind: 'question', heading: w.next[0], keep: true, say: w.next[2], question: { prompt: w.next[1], options: ['140', '144', '124'], replies: w.next[3], correctIndex: 1, check: `next strips "${w.debt}"` } },
    { kind: 'strips', chapter: w.second[0], heading: w.second[1], items: [{ id: 'now', text: `"${w.debt}" 120` }, { id: 'two', text: `"${w.debt}" 120 + 24 = 144` }], say: w.second[2] },
    { kind: 'math', chapter: w.times[0], heading: w.times[1], items: [
      { id: 'three', text: '$100 \\cdot 1.2 \\cdot 1.2 \\cdot 1.2 = 172.8$', note: w.times[2], check: '100*1.2*1.2*1.2 = 172.8' }, { id: 'four', text: '$100 \\cdot 1.2^4 = 207.36$', note: w.times[3], check: '100*1.2^4 = 207.36' }], say: w.times[4] },
    { kind: 'graph', chapter: w.draw[0], heading: w.draw[1], columns: [w.years, w.debt], xMin: 0, xMax: 5, shapes: [
      { id: 'grow', shape: 'curve', fn: GROWS, label: w.curve, color: 'yellow' }, { id: 'flat', shape: 'curve', fn: FLAT, label: w.straight, color: 'blue' }], say: w.draw[2] },
    { kind: 'place', heading: w.find[0], say: w.find[2], question: { prompt: w.find[1], x: TWICE, check: 'f(x) = 200', replies: w.find[3] } },
    { kind: 'graph', chapter: w.long[0], heading: w.long[1], columns: [w.years, w.debt], xMin: 0, xMax: 12, shapes: [
      { id: 'grow', shape: 'curve', fn: GROWS, label: w.curve, color: 'yellow' }, { id: 'flat', shape: 'curve', fn: FLAT, label: w.straight, color: 'blue' }, ...['p1', 'p2', 'p3'].map((id, i) => ({ id, shape: 'point' as const, fn: GROWS, x: (i + 1) * TWICE, color: 'white' as const }))], say: w.long[2] },
    { kind: 'question', heading: w.pay[0], say: w.pay[2], question: { prompt: w.pay[1], options: ['0', '100', '80'], replies: w.pay[3], correctIndex: 1, check: `next strips "${w.debt}"` } },
    { kind: 'strips', chapter: w.same[0], heading: w.same[1], items: [{ id: 'year', text: `"${w.debt}" 100 + 20 = 120` }, { id: 'paid', text: `"${w.debt}" 100 + 20 gone = 100` }], say: w.same[2] },
    { kind: 'strips', chapter: w.more[0], heading: w.more[1], items: [{ id: 'thirty', text: `"${w.debt}" 90 + 30 gone = 90` }, { id: 'less', text: `"${w.debt}" 90 + 18 = 108` }], say: w.more[2] },
    { kind: 'recap', chapter: w.recap[0], heading: w.recap[1], items: [{ id: 'r1', text: w.recap[2] }, { id: 'r2', text: w.recap[3] }, { id: 'r3', text: w.recap[4] }], say: w.recap[5] },
  ],
  cards: w.cards,
});
const SUMS = ['100*1.2*1.2 = 144', undefined, '100 + 100*0.2 - 20 = 100'];
const cards = (...all: [front: string, back: string][]) => all.map(([front, back], i) => ({ front, back, ...(SUMS[i] ? { check: SUMS[i] } : {}) }));

const en: Words = {
  title: 'How fast does a debt double?', debt: 'Debt', straight: '20 more a year', curve: '20% more a year', years: 'years',
  hook: ['The clay', 'A question 4,000 years old', 'When is the debt twice as big?',
    '{clay} About four thousand years ago, somebody in Babylon pressed a question into wet clay. A loan grows by twenty percent a year, and nobody pays anything back. When will the debt be twice as big?'],
  guess: ['Guess first', '20% more every year. When has the debt doubled?', 'Before we work it out, guess! Twenty percent more every year. When has the debt doubled?',
    ['After 5 years', 'Before 4 years are over', 'After 10 years'],
    ['Five times twenty is a hundred, so that’s what nearly everybody says. Something is missing there. Let’s look for it.', 'Right, and that’s earlier than most people think. Let’s see where the hurry comes from.', 'It goes faster than that. Even twenty flat a year would need only five. Let’s look.']],
  first: ['Year by year', 'The first year', '{start} Say somebody borrows a hundred. {one} After a year, twenty percent is added. That’s the interest, the price for borrowing. Now the debt is a hundred and twenty.'],
  next: ['The second year', 'Another 20% is added. How big is the debt now?', 'The second year, and again twenty percent is added. How big is the debt now?',
    ['That would be twenty percent of the old hundred. But what is owed by now?', 'Yes! Twenty percent of a hundred and twenty is twenty-four.', 'Twenty-four is what’s added. And what’s the debt altogether?']],
  second: ['Year by year', 'Interest on the interest', '{now} The second year starts with a hundred and twenty. {two} So this time, it isn’t twenty that’s added, it’s twenty-four. The four extra are interest on last year’s interest. That’s called compound interest.'],
  times: ['The short way', 'Times 1.2, every year', 'after 3 years: not quite', 'after 4 years: more than double',
    'You don’t have to add it up year by year. Twenty percent more means times one point two. {three} Three times in a row, and it’s almost a hundred and seventy-three. {four} Four times, and it’s two hundred and seven. So it doubled during the fourth year!'],
  draw: ['On the graph', 'A line and a curve', 'Now let’s draw it. {flat} If exactly twenty were added every year, you’d get a straight line, and it takes five years to reach two hundred. {grow} But with interest on the interest, the line bends upwards. Every year is a bit steeper than the last.'],
  find: ['Your turn', 'Slide the point to where the debt has reached 200.', 'Now you’re the one in Babylon. Slide the point along the curve, to the moment when the debt has reached two hundred.',
    ['Three point eight years: three years and nearly ten months.', 'The debt is still below two hundred here. Go on a little.', 'Here it’s more than two hundred already. Go back a little.']],
  long: ['On the graph', 'And if nobody pays for 12 years?', 'And what if this goes on for twelve years? {flat} The straight line only gets to three hundred and forty. {grow} The curve gets to almost nine hundred! And look at this. {p1} Here it’s two hundred. {p2} The same time again, and it’s four hundred. {p3} The same time once more, and it’s eight hundred. It always takes equally long to double.'],
  pay: ['Paying back', 'You owe 100 at 20% a year, and you pay 20 every year. What do you owe after 10 years?', 'Now somebody does pay. You owe a hundred, at twenty percent a year, and every year you pay twenty. What do you owe after ten years?',
    ['You’ve paid two hundred by then, so it sounds fair. But try the first year: what’s added, and what do you pay?', 'Exactly. What you pay is what was added, every single year.', 'Try the first year. Twenty is added, and twenty is paid.']],
  same: ['Paying back', 'Twenty comes, twenty goes', '{year} The year adds twenty. {paid} You pay twenty. And you’re back at a hundred! Next year is the same, and the one after. In ten years you’ve paid two hundred, and you still owe the whole hundred.'],
  more: ['Paying back', 'Ten more makes the difference', '{thirty} But pay thirty, and the debt shrinks to ninety. {less} Then the next year adds only eighteen, so even more of your next thirty goes into the debt itself. Every bit you pay above the interest makes next year cheaper.'],
  recap: ['To remember', 'What the curve does', 'There is interest on the interest too', '20% more = times 1.2, every year', 'Pay more than the interest, or the debt stays',
    'So, back to the clay. {r1} The debt doubles before four years are over, because there’s interest on the interest too. {r2} Twenty percent more is times one point two, again and again. {r3} And whoever pays only the interest pays forever. On savings, the same curve works for you: there, it’s time that pays you. The answer on the clay? Also between three and four years. Without a calculator!'],
  cards: cards(
    ['100 grows by 20% a year. Why is it 144 after two years, and not 140?', 'In the second year, the 20% is taken from 120, not from 100. The 4 extra are interest on the interest.'],
    ['How do you quickly work out “20% more every year”?', 'Times 1.2 for every year: after 4 years, times 1.2⁴, which is already a bit more than 2.'],
    ['You owe 100 at 20% a year and pay 20 every year. When are you free of the debt?', 'Never. The 20 only cover the interest. The debt shrinks only if you pay more than that.']),
};

const he: Words = {
  title: 'תוך כמה זמן חוב מכפיל את עצמו?', debt: 'חוב', straight: 'עוד 20 בשנה', curve: 'עוד 20% בשנה', years: 'שנים',
  hook: ['לוח החימר', 'שאלה בת 4,000 שנה', 'מתי החוב יהיה פי שניים?',
    '{clay} לפני כארבעת אלפים שנה חרת מישהו בבבל שאלה בחימר רטוב. הלוואה גדלה בעשרים אחוז בשנה, ואף אחד לא מחזיר כלום. מתי החוב יהיה גדול פי שניים?'],
  guess: ['קודם מנחשים', 'כל שנה עוד 20%. מתי החוב מכפיל את עצמו?', 'לפני שמחשבים, נחשו! כל שנה נוספים עשרים אחוז. מתי החוב מכפיל את עצמו?',
    ['אחרי 5 שנים', 'לפני שעברו 4 שנים', 'אחרי 10 שנים'],
    ['חמש כפול עשרים זה מאה, ולכן כמעט כולם אומרים את זה. אבל משהו חסר כאן. בואו נחפש אותו.', 'נכון, וזה מוקדם יותר ממה שרוב האנשים חושבים. בואו נראה מאיפה המהירות הזאת.', 'זה הולך מהר יותר. אפילו אם מוסיפים בדיוק עשרים בשנה, מספיקות חמש שנים. בואו נראה.']],
  first: ['שנה אחרי שנה', 'השנה הראשונה', '{start} נניח שמישהו לווה מאה. {one} אחרי שנה נוספים עשרים אחוז. זאת הריבית, המחיר של ההלוואה. עכשיו החוב הוא מאה ועשרים.'],
  next: ['השנה השנייה', 'שוב נוספים 20%. כמה החוב עכשיו?', 'השנה השנייה, ושוב נוספים עשרים אחוז. כמה החוב עכשיו?',
    ['אלה עשרים אחוז מהמאה הישנה. אבל כמה חייבים כבר עכשיו?', 'נכון! עשרים אחוז ממאה ועשרים הם עשרים וארבע.', 'עשרים וארבע זה מה שנוסף. וכמה החוב כולו?']],
  second: ['שנה אחרי שנה', 'ריבית על הריבית', '{now} השנה השנייה מתחילה במאה ועשרים. {two} לכן הפעם לא נוספים עשרים, אלא עשרים וארבע. ארבע הנוספים הם ריבית על הריבית של השנה שעברה. קוראים לזה ריבית דריבית.'],
  times: ['הדרך הקצרה', 'כל שנה כפול 1.2', 'אחרי 3 שנים: עוד לא', 'אחרי 4 שנים: יותר מפי שניים',
    'לא חייבים לחבר שנה אחרי שנה. עוד עשרים אחוז פירושו כפול אחת נקודה שתיים. {three} שלוש פעמים ברצף, וזה כמעט מאה שבעים ושלוש. {four} ארבע פעמים, וזה מאתיים ושבע. אז החוב הכפיל את עצמו במהלך השנה הרביעית!'],
  draw: ['על הגרף', 'קו ישר וקו מתעקל', 'עכשיו נצייר את זה. {flat} אם מוסיפים כל שנה בדיוק עשרים, מקבלים קו ישר, ורק אחרי חמש שנים מגיעים למאתיים. {grow} אבל כשיש ריבית על הריבית, הקו מתעקל למעלה. כל שנה תלולה קצת יותר מהקודמת.'],
  find: ['תורכם', 'הזיזו את הנקודה אל הרגע שבו החוב הגיע ל־200.', 'עכשיו אתם בבבל. הזיזו את הנקודה לאורך הקו המתעקל, אל הרגע שבו החוב הגיע למאתיים.',
    ['שלוש נקודה שמונה שנים: שלוש שנים וכמעט עשרה חודשים.', 'כאן החוב עדיין פחות ממאתיים. המשיכו עוד קצת.', 'כאן זה כבר יותר ממאתיים. חזרו קצת אחורה.']],
  long: ['על הגרף', 'ואם לא משלמים 12 שנה?', 'ומה אם זה נמשך שתים עשרה שנה? {flat} הקו הישר מגיע רק לשלוש מאות וארבעים. {grow} הקו המתעקל מגיע כמעט לתשע מאות! ועכשיו תראו משהו. {p1} כאן החוב הוא מאתיים. {p2} עוד פעם אותו הזמן, והוא ארבע מאות. {p3} ועוד פעם אותו הזמן, והוא שמונה מאות. ההכפלה לוקחת תמיד אותו הזמן.'],
  pay: ['מחזירים', 'חייבים 100 בריבית של 20% בשנה, ומשלמים 20 כל שנה. כמה חייבים אחרי 10 שנים?', 'עכשיו מישהו כן משלם. חייבים מאה, בריבית של עשרים אחוז בשנה, וכל שנה משלמים עשרים. כמה חייבים אחרי עשר שנים?',
    ['עד אז שילמתם מאתיים, אז זה נשמע הוגן. אבל בדקו את השנה הראשונה: כמה נוסף, וכמה משלמים?', 'בדיוק. כל שנה משלמים בדיוק את מה שנוסף.', 'בדקו את השנה הראשונה. נוספים עשרים, ומשלמים עשרים.']],
  same: ['מחזירים', 'עשרים באים, עשרים הולכים', '{year} השנה מוסיפה עשרים. {paid} משלמים עשרים. וחזרנו למאה! בשנה הבאה אותו הדבר, וגם בזו שאחריה. בעשר שנים משלמים מאתיים, ועדיין חייבים את כל המאה.'],
  more: ['מחזירים', 'עוד עשר משנות הכול', '{thirty} אבל אם משלמים שלושים, החוב יורד לתשעים. {less} ואז השנה הבאה מוסיפה רק שמונה עשרה, אז חלק גדול יותר מהשלושים הבאים הולך על החוב עצמו. כל מה שמשלמים מעבר לריבית מוזיל את השנה הבאה.'],
  recap: ['לזכור', 'מה הקו המתעקל עושה', 'יש ריבית גם על הריבית', 'עוד 20% = כפול 1.2, כל שנה', 'משלמים יותר מהריבית, אחרת החוב נשאר',
    'אז בחזרה ללוח החימר. {r1} החוב מכפיל את עצמו לפני שעברו ארבע שנים, כי יש ריבית גם על הריבית. {r2} עוד עשרים אחוז זה כפול אחת נקודה שתיים, שוב ושוב. {r3} ומי שמשלם רק את הריבית משלם לנצח. בחיסכון אותו קו עובד בשבילכם: שם הזמן משלם לכם. והתשובה שעל החימר? גם היא בין שלוש לארבע שנים. בלי מחשבון!'],
  cards: cards(
    ['100 גדל ב־20% בשנה. למה אחרי שנתיים זה 144 ולא 140?', 'בשנה השנייה לוקחים את 20% מ־120, לא מ־100. ה־4 הנוספים הם ריבית על הריבית.'],
    ['איך מחשבים מהר „עוד 20% כל שנה”?', 'כפול 1.2 לכל שנה: אחרי 4 שנים כפול 1.2⁴, וזה כבר קצת יותר מ־2.'],
    ['חייבים 100 בריבית של 20% בשנה ומשלמים 20 כל שנה. מתי נפטרים מהחוב?', 'אף פעם. ה־20 מכסים רק את הריבית. החוב קטן רק אם משלמים יותר ממנה.']),
};

const ar: Words = {
  title: 'متى يتضاعف الدَّين؟', debt: 'الدَّين', straight: '20 كل سنة', curve: '20% كل سنة', years: 'سنوات',
  hook: ['لوح الطين', 'سؤال عمره 4000 سنة', 'متى يصبح الدَّين ضعفين؟',
    '{clay} قبل نحو أربعة آلاف سنة نقش أحدهم في بابل سؤالًا على طين رطب. قرض يزيد عشرين بالمئة كل سنة، ولا أحد يسدد شيئًا. متى يصبح الدَّين ضعف ما كان؟'],
  guess: ['خمّن أولًا', 'يزيد 20% كل سنة. متى يتضاعف الدَّين؟', 'قبل أن نحسب، خمّن! تُضاف عشرون بالمئة كل سنة. متى يتضاعف الدَّين؟',
    ['بعد 5 سنوات', 'قبل أن تمر 4 سنوات', 'بعد 10 سنوات'],
    ['خمسة في عشرين تساوي مئة، ولهذا يقول الجميع ذلك تقريبًا. لكن شيئًا ما ناقص هنا. هيا نبحث عنه.', 'صحيح، وهذا أبكر مما يظن معظم الناس. لنرَ من أين تأتي هذه السرعة.', 'الأمر أسرع من ذلك. حتى لو أُضيفت عشرون بالضبط كل سنة لكفت خمس سنوات. هيا نرَ.']],
  first: ['سنة بعد سنة', 'السنة الأولى', '{start} لنفترض أن أحدهم اقترض مئة. {one} بعد سنة تُضاف عشرون بالمئة. هذه هي الفائدة، أي ثمن الاقتراض. صار الدَّين مئة وعشرين.'],
  next: ['السنة الثانية', 'تُضاف 20% مرة أخرى. كم صار الدَّين؟', 'في السنة الثانية تُضاف عشرون بالمئة مرة أخرى. كم صار الدَّين؟',
    ['هذه عشرون بالمئة من المئة القديمة. لكن كم صار الدَّين قبل الإضافة؟', 'نعم! عشرون بالمئة من مئة وعشرين هي أربعة وعشرون.', 'أربعة وعشرون هو ما يُضاف. فكم الدَّين كله؟']],
  second: ['سنة بعد سنة', 'فائدة على الفائدة', '{now} تبدأ السنة الثانية بمئة وعشرين. {two} لذلك لا تُضاف عشرون هذه المرة، بل أربعة وعشرون. الأربعة الزائدة هي فائدة على فائدة السنة الماضية. وهذا يسمى الفائدة المركبة.'],
  times: ['الطريق القصير', 'اضرب في 1.2 كل سنة', 'بعد 3 سنوات: ليس بعد', 'بعد 4 سنوات: أكثر من الضعف',
    'لا حاجة إلى الجمع سنة بعد سنة. زيادة عشرين بالمئة تعني الضرب في واحد فاصل اثنين. {three} ثلاث مرات متتالية، فيصير نحو مئة وثلاثة وسبعين. {four} وأربع مرات، فيصير مئتين وسبعة. إذن تضاعف الدَّين خلال السنة الرابعة!'],
  draw: ['على الرسم البياني', 'خط مستقيم وخط منحنٍ', 'والآن نرسم ذلك. {flat} لو أُضيفت عشرون بالضبط كل سنة لحصلنا على خط مستقيم يصل إلى مئتين بعد خمس سنوات. {grow} لكن مع الفائدة على الفائدة ينحني الخط إلى أعلى. كل سنة أشد انحدارًا قليلًا من التي قبلها.'],
  find: ['دورك', 'حرّك النقطة إلى اللحظة التي وصل فيها الدَّين إلى 200.', 'والآن أنت في بابل. حرّك النقطة على المنحنى إلى اللحظة التي وصل فيها الدَّين إلى مئتين.',
    ['ثلاث فاصل ثماني سنوات: أي ثلاث سنوات ونحو عشرة أشهر.', 'هنا ما زال الدَّين أقل من مئتين. تقدّم قليلًا.', 'هنا صار أكثر من مئتين. ارجع قليلًا.']],
  long: ['على الرسم البياني', 'وماذا لو لم يسدد أحد 12 سنة؟', 'وماذا لو استمر ذلك اثنتي عشرة سنة؟ {flat} يصل الخط المستقيم إلى ثلاثمئة وأربعين فقط. {grow} أما المنحنى فيصل إلى نحو تسعمئة! وانظر إلى هذا. {p1} هنا الدَّين مئتان. {p2} تمر المدة نفسها، فيصير أربعمئة. {p3} وتمر المدة نفسها مرة أخرى، فيصير ثمانمئة. التضاعف يحتاج دائمًا إلى المدة نفسها.'],
  pay: ['السداد', 'عليك 100 بفائدة 20% في السنة، وتدفع 20 كل سنة. كم يبقى عليك بعد 10 سنوات؟', 'والآن هناك من يدفع. عليك مئة بفائدة عشرين بالمئة في السنة، وتدفع عشرين كل سنة. كم يبقى عليك بعد عشر سنوات؟',
    ['تكون قد دفعت مئتين، فيبدو ذلك عادلًا. لكن جرّب السنة الأولى: كم يُضاف، وكم تدفع؟', 'بالضبط. ما تدفعه كل سنة هو ما أُضيف فيها.', 'جرّب السنة الأولى. تُضاف عشرون، وتُدفع عشرون.']],
  same: ['السداد', 'عشرون تأتي وعشرون تذهب', '{year} تضيف السنة عشرين. {paid} وتدفع عشرين. فتعود إلى مئة! والسنة التالية مثلها، والتي بعدها أيضًا. في عشر سنوات تدفع مئتين، وتبقى المئة كلها عليك.'],
  more: ['السداد', 'عشرة زائدة تصنع الفرق', '{thirty} أما إذا دفعت ثلاثين فينخفض الدَّين إلى تسعين. {less} ثم تضيف السنة التالية ثمانية عشر فقط، فيذهب جزء أكبر من الثلاثين التالية إلى الدَّين نفسه. كل ما تدفعه فوق الفائدة يجعل السنة التالية أرخص.'],
  recap: ['للتذكّر', 'ماذا يفعل المنحنى؟', 'هناك فائدة على الفائدة أيضًا', 'زيادة 20% = الضرب في 1.2 كل سنة', 'ادفع أكثر من الفائدة، وإلا بقي الدَّين',
    'لنعد إلى لوح الطين. {r1} يتضاعف الدَّين قبل أن تمر أربع سنوات، لأن هناك فائدة على الفائدة أيضًا. {r2} وزيادة عشرين بالمئة هي الضرب في واحد فاصل اثنين، مرة بعد مرة. {r3} ومن يدفع الفائدة وحدها يدفع إلى الأبد. أما في الادخار فالمنحنى نفسه يعمل لصالحك: هناك يدفع لك الوقت. وما الجواب على الطين؟ هو أيضًا بين ثلاث سنوات وأربع. ومن دون آلة حاسبة!'],
  cards: cards(
    ['مئة تزيد 20% كل سنة. لماذا تصبح بعد سنتين 144 وليس 140؟', 'في السنة الثانية تُحسب 20% من 120 لا من 100. الأربعة الزائدة هي فائدة على الفائدة.'],
    ['كيف تحسب بسرعة زيادة 20% كل سنة؟', 'اضرب في 1.2 عن كل سنة: بعد 4 سنوات في 1.2⁴، وهذا أكثر من 2 بقليل.'],
    ['عليك 100 بفائدة 20% في السنة وتدفع 20 كل سنة. متى تتخلص من الدَّين؟', 'أبدًا. العشرون تغطي الفائدة فقط. لا يصغر الدَّين إلا إذا دفعت أكثر منها.']),
};

const ru: Words = {
  title: 'За сколько лет долг удвоится?', debt: 'Долг', straight: '+20 в год', curve: '+20% в год', years: 'годы',
  hook: ['Табличка', 'Вопрос, которому 4000 лет', 'Когда долг станет вдвое больше?',
    '{clay} Около четырёх тысяч лет назад в Вавилоне кто-то выдавил на сырой глине вопрос. Долг растёт на двадцать процентов в год, и никто ничего не возвращает. Когда он станет вдвое больше?'],
  guess: ['Сначала угадайте', 'Каждый год на 20% больше. Когда долг удвоится?', 'Прежде чем считать, угадайте! Каждый год на двадцать процентов больше. Когда долг удвоится?',
    ['Через 5 лет', 'Раньше, чем через 4 года', 'Через 10 лет'],
    ['Пять раз по двадцать, это сто, поэтому так говорят почти все. Но чего-то здесь не хватает. Давайте поищем.', 'Верно, и это раньше, чем думает большинство. Посмотрим, откуда такая спешка.', 'Всё идёт быстрее. Даже если прибавлять ровно по двадцать в год, хватит пяти лет. Посмотрим.']],
  first: ['Год за годом', 'Первый год', '{start} Допустим, кто-то занял сто. {one} Через год прибавляется двадцать процентов. Их так и называют, проценты: это цена за то, что вам дали в долг. Теперь долг сто двадцать.'],
  next: ['Второй год', 'Прибавляется ещё 20%. Какой теперь долг?', 'Второй год, и снова прибавляется двадцать процентов. Какой теперь долг?',
    ['Это двадцать процентов от старой сотни. А сколько долга уже накопилось?', 'Да! Двадцать процентов от ста двадцати, это двадцать четыре.', 'Двадцать четыре, это то, что прибавится. А сколько всего?']],
  second: ['Год за годом', 'Проценты на проценты', '{now} Второй год начинается со ста двадцати. {two} Поэтому теперь прибавляется не двадцать, а двадцать четыре. Лишние четыре, это проценты на прошлогодние проценты. Такие проценты называют сложными.'],
  times: ['Короткий путь', 'Каждый год умножаем на 1,2', 'через 3 года: ещё нет', 'через 4 года: больше чем вдвое',
    'Складывать год за годом не обязательно. На двадцать процентов больше, значит умножить на одну целую две десятых. {three} Три раза подряд, и уже почти сто семьдесят три. {four} Четыре раза, и уже двести семь. Значит, долг удвоился на четвёртом году!'],
  draw: ['На графике', 'Прямая и кривая', 'А теперь нарисуем. {flat} Если каждый год прибавлять ровно двадцать, получится прямая, и до двухсот она дойдёт за пять лет. {grow} Но с процентами на проценты линия загибается вверх. Каждый год чуть круче предыдущего.'],
  find: ['Ваш ход', 'Передвиньте точку туда, где долг дошёл до 200.', 'Теперь вы в Вавилоне. Передвиньте точку по кривой к моменту, когда долг дошёл до двухсот.',
    ['Три целых восемь десятых года: три года и почти десять месяцев.', 'Здесь долг ещё меньше двухсот. Чуть дальше.', 'Здесь уже больше двухсот. Чуть назад.']],
  long: ['На графике', 'А если не платить 12 лет?', 'А если так пойдёт двенадцать лет? {flat} Прямая доберётся только до трёхсот сорока. {grow} А кривая почти до девятисот! И посмотрите. {p1} Здесь двести. {p2} Проходит столько же времени, и уже четыреста. {p3} Ещё раз столько же, и уже восемьсот. Чтобы удвоиться, всегда нужно одно и то же время.'],
  pay: ['Возвращаем', 'Вы должны 100 под 20% в год и каждый год платите 20. Сколько вы должны через 10 лет?', 'Теперь кто-то платит. Вы должны сто под двадцать процентов в год и каждый год платите двадцать. Сколько вы должны через десять лет?',
    ['К этому времени вы заплатили двести, так что звучит честно. Но проверьте первый год: сколько прибавится и сколько вы заплатите?', 'Именно. Каждый год вы платите ровно то, что прибавилось.', 'Проверьте первый год. Двадцать прибавилось, двадцать заплатили.']],
  same: ['Возвращаем', 'Двадцать пришло, двадцать ушло', '{year} За год прибавляется двадцать. {paid} Вы платите двадцать. И снова сто! Через год то же самое, и ещё через год. За десять лет вы заплатили двести и всё ещё должны всю сотню.'],
  more: ['Возвращаем', 'Ещё десять, и всё меняется', '{thirty} А если заплатить тридцать, долг уменьшится до девяноста. {less} Тогда за следующий год прибавится только восемнадцать, и из следующих тридцати на сам долг пойдёт ещё больше. Всё, что вы платите сверх процентов, делает следующий год дешевле.'],
  recap: ['Запомнить', 'Что делает кривая', 'На проценты тоже идут проценты', 'На 20% больше = умножить на 1,2, каждый год', 'Платите больше процентов, иначе долг не уменьшится',
    'Вернёмся к табличке. {r1} Долг удваивается раньше, чем через четыре года, потому что проценты идут и на проценты. {r2} На двадцать процентов больше, это умножить на одну целую две десятых, снова и снова. {r3} А кто платит только проценты, платит вечно. Со сбережениями та же кривая работает на вас: там время платит вам. А что ответили на глине? Тоже между тремя и четырьмя годами. И без калькулятора!'],
  cards: cards(
    ['100 растёт на 20% в год. Почему через два года это 144, а не 140?', 'Во второй год 20% берут от 120, а не от 100. Лишние 4 это проценты на проценты.'],
    ['Как быстро посчитать «каждый год на 20% больше»?', 'Умножать на 1,2 за каждый год: через 4 года на 1,2⁴, а это уже чуть больше 2.'],
    ['Вы должны 100 под 20% в год и каждый год платите 20. Когда долг закончится?', 'Никогда. Эти 20 покрывают только проценты. Долг уменьшается, только если платить больше.']),
};

export const DEBT_LESSON: Record<Locale, LessonDraft> = { en: lesson(en), he: lesson(he), ar: lesson(ar), ru: lesson(ru) };
