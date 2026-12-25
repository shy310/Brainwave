// A lesson about percentages, for everyone who adds them up: half off, and half off again. Every number is drawn as long
// as it is, so the student sees what the second half is a half of. Why like this: docs/nonstop/RESEARCH.md, "Cycle 108".
import type { Locale } from '../locales.js';
import type { LessonDraft } from './lessons.js';

type Three = [string, string, string];
type Ask = [heading: string, prompt: string, say: string, replies: Three];
type Part = [chapter: string, heading: string, say: string];
interface Words {
  title: string; price: string; percent: string; before: string; now: string;
  hook: [chapter: string, heading: string, text: string, say: string];
  first: Part; guess: Ask; second: Part; whole: Part;
  sum: [chapter: string, heading: string, one: string, two: string, say: string];
  up: Part; back: Ask; down: Part; cap: Part; old: Ask; shown: Part;
  recap: [chapter: string, heading: string, a: string, b: string, c: string, say: string];
  cards: { front: string; back: string }[];
}

const lesson = (w: Words): LessonDraft => ({
  title: w.title,
  scenes: [
    { kind: 'hook', chapter: w.hook[0], heading: w.hook[1], items: [{ id: 'cart', icon: 'cart', text: w.hook[2] }], say: w.hook[3] },
    { kind: 'strips', chapter: w.first[0], heading: w.first[1], items: [{ id: 'all', text: `"${w.price}" 80` }, { id: 'half', text: `"${w.price}" 40 + 40 gone = 40` }], say: w.first[2] },
    { kind: 'question', heading: w.guess[0], keep: true, say: w.guess[2], question: { prompt: w.guess[1], options: ['20', '0', '60'], replies: w.guess[3], correctIndex: 0, check: `next strips "${w.price}"` } },
    { kind: 'strips', chapter: w.second[0], heading: w.second[1], items: [{ id: 'left', text: `"${w.price}" 40 + 40 gone = 40` }, { id: 'again', text: `"${w.price}" 20 + 20 gone + 40 gone = 20` }], say: w.second[2] },
    { kind: 'strips', chapter: w.whole[0], heading: w.whole[1], items: [{ id: 'both', text: `"${w.price}" 20 + 60 gone = 20` }, { id: 'rule', text: `"${w.price}" 20 + 60 gone = 20; "${w.percent}" 25% + 75% gone of 80` }], say: w.whole[2] },
    { kind: 'math', chapter: w.sum[0], heading: w.sum[1], items: [
      { id: 'one', text: '$80 \\cdot 0.5 \\cdot 0.5 = 20$', note: w.sum[2], check: '80*0.5*0.5 = 20' }, { id: 'two', text: '$0.5 \\cdot 0.5 = 0.25$', note: w.sum[3], check: '0.5*0.5 = 0.25' }], say: w.sum[4] },
    { kind: 'strips', chapter: w.up[0], heading: w.up[1], items: [{ id: 'start', text: `"${w.before}" 80` }, { id: 'more', text: `"${w.before}" 80; "${w.now}" 80 + 40 = 120` }], say: w.up[2] },
    { kind: 'question', heading: w.back[0], keep: true, say: w.back[2], question: { prompt: w.back[1], options: ['60', '80', '40'], replies: w.back[3], correctIndex: 0, check: `next strips "${w.now}"` } },
    { kind: 'strips', chapter: w.down[0], heading: w.down[1], items: [{ id: 'high', text: `"${w.before}" 80; "${w.now}" 80 + 40 = 120` }, { id: 'low', text: `"${w.before}" 80; "${w.now}" 60 + 60 gone = 60` }], say: w.down[2] },
    { kind: 'strips', chapter: w.cap[0], heading: w.cap[1], items: [{ id: 'pay', text: `"${w.before}" 50?; "${w.now}" 40 + 10? gone` }, { id: 'part', text: `"${w.before}" 50?; "${w.now}" 40 + 10? gone; "${w.percent}" 80% + 20% gone of 50` }], say: w.cap[2] },
    { kind: 'question', heading: w.old[0], keep: true, say: w.old[2], question: { prompt: w.old[1], options: ['50', '48', '60'], replies: w.old[3], correctIndex: 0, check: `strips "${w.before}"` } },
    { kind: 'strips', chapter: w.shown[0], heading: w.shown[1], items: [{ id: 'tens', text: `"${w.before}" 5x10 = 50; "${w.now}" 4x10 + 10 gone = 40` }], say: w.shown[2] },
    { kind: 'recap', chapter: w.recap[0], heading: w.recap[1], items: [{ id: 'r1', text: w.recap[2] }, { id: 'r2', text: w.recap[3] }, { id: 'r3', text: w.recap[4] }], say: w.recap[5] },
  ],
  cards: w.cards,
});

const en: Words = {
  title: 'Half off, and half off again. Is it free?', price: 'Price', percent: 'Percent', before: 'Before', now: 'Now',
  hook: ['The sign', '50% off. And 50% more off at the till!', 'So it’s free?',
    '{cart} There’s a sign in the shop: fifty percent off. And below it: another fifty percent off at the till! Fifty and fifty make a hundred. So do you simply walk out with the jacket?'],
  first: ['Half off', 'The first half', '{all} The jacket costs eighty. This strip is the whole price. {half} Fifty percent off means that half of it goes. Forty is gone, and forty is left.'],
  guess: ['At the till', 'Now another 50% off. What do you pay?', 'And now the till takes another fifty percent off. What do you pay?',
    ['Yes! The till only sees the forty, and takes half of that.', 'Then the till would have to take the whole forty. But it takes half of it.', 'Sixty is what you save in the end. How much is left to pay?']],
  second: ['At the till', 'Half of what?', '{left} The till doesn’t know the old price any more. For the till, the jacket costs forty. {again} And half of forty is twenty. So the second fifty percent is only half as long as the first one! You pay twenty.'],
  whole: ['Altogether', 'How much is that together?', '{both} Sixty of the eighty are gone. {rule} In percent, that’s seventy-five percent off, and twenty-five percent is what you pay. Not a hundred. The sign was right, only we added up two halves of different things.'],
  sum: ['The short way', 'Multiply what’s left', 'half, and half of that', 'a quarter is left',
    'There’s a short way, and it works for every discount. Don’t add up what goes. Multiply what stays! {one} Eighty, times a half, times a half, is twenty. {two} Half of a half is a quarter. That’s your twenty-five percent.'],
  up: ['Up and down', 'And if the price goes up first?', 'Now the other way round. {start} Again the jacket costs eighty. {more} Winter comes, and the price goes up by fifty percent. Half of eighty is forty, so it costs a hundred and twenty.'],
  back: ['Your turn', 'In spring it goes down by 50%. What does it cost?', 'In spring, the price goes down by fifty percent. Is everything as before?',
    ['Exactly. Now it’s half of the bigger number.', 'That’s what nearly everybody says. But what is it fifty percent of now?', 'Forty was half of the old price. What’s half of the new one?']],
  down: ['Up and down', 'Up by 50%, down by 50%', '{high} The price is a hundred and twenty now, so that’s what gets cut in half. {low} Sixty goes, and sixty stays. Up by fifty percent and down by fifty percent, and you’re twenty below where you started!'],
  cap: ['Backwards', 'What did it cost before?', 'The last one is the hardest. {pay} A cap costs forty now. What it cost before isn’t on the sign. {part} Only this: it’s twenty percent off.'],
  old: ['Your turn', 'What did the cap cost before?', 'What did the cap cost before? Look at the strip with the percentages.',
    ['Yes! Forty is eighty percent, so ten is twenty percent.', 'You took twenty percent of forty. But the shop took them off the old price.', 'Try it: twenty percent of sixty is twelve. That would leave forty-eight.']],
  shown: ['Backwards', 'Five equal parts', '{tens} Twenty percent is one fifth. So cut the old price into five equal parts. One is gone, four are left, and those four are the forty you pay. One part is ten, and five of them are fifty.'],
  recap: ['To remember', 'Percent of what?', 'Percent is always percent of something', 'Multiply what stays, don’t add what goes', 'Backwards: how much is one part?',
    'So, is it free? No. {r1} Percent is always percent of something, and at the till that something is already smaller. {r2} With two discounts, multiply what stays. {r3} And if you only know the new price, find out how much one part is. Next time you see such a sign: percent of what?'],
  cards: [
    { front: 'Why is 50% off and then another 50% off not free?', back: 'The second 50% is only half of what is left. So a quarter of the price stays.' },
    { front: 'A price goes up by 50% and then down by 50%. Is it as before?', back: 'No, it’s lower: from 80 to 120, and then down to 60. The second 50% is taken from the bigger number.' },
    { front: 'Something costs 40 after 20% off. How do you find the old price?', back: '40 is 80%, which is four fifths. One fifth is 10, so it was 50.' },
  ],
};

const he: Words = {
  title: 'חצי הנחה, ועוד חצי הנחה. אז זה בחינם?', price: 'מחיר', percent: 'אחוזים', before: 'קודם', now: 'עכשיו',
  hook: ['השלט', '50% הנחה, ובקופה עוד 50%!', 'אז זה בחינם?',
    '{cart} בחנות תלוי שלט: חמישים אחוז הנחה. ומתחתיו: בקופה עוד חמישים אחוז! חמישים ועוד חמישים הם מאה. אז פשוט יוצאים עם המעיל?'],
  first: ['חצי הנחה', 'החצי הראשון', '{all} המעיל עולה שמונים. הפס הזה הוא כל המחיר. {half} חמישים אחוז הנחה אומר שחצי ממנו יורד. ארבעים ירדו, וארבעים נשארו.'],
  guess: ['בקופה', 'עכשיו עוד 50% הנחה. כמה משלמים?', 'ועכשיו הקופה מורידה עוד חמישים אחוז. כמה משלמים?',
    ['נכון! הקופה רואה רק את הארבעים, ומורידה חצי מהם.', 'בשביל זה הקופה הייתה צריכה להוריד את כל הארבעים. אבל היא מורידה רק חצי.', 'שישים זה מה שחסכתם בסוף. וכמה נשאר לשלם?']],
  second: ['בקופה', 'חצי ממה?', '{left} הקופה כבר לא יודעת מה היה המחיר הישן. מבחינתה המעיל עולה ארבעים. {again} וחצי מארבעים הם עשרים. אז חמישים האחוזים השניים קצרים פי שניים מהראשונים! משלמים עשרים.'],
  whole: ['ביחד', 'כמה זה בסך הכול?', '{both} שישים מתוך השמונים ירדו. {rule} באחוזים, אלה שבעים וחמישה אחוז הנחה, ועשרים וחמישה אחוז הם מה שמשלמים. לא מאה. השלט צדק, רק אנחנו חיברנו שני חצאים של דברים שונים.'],
  sum: ['הדרך הקצרה', 'כופלים את מה שנשאר', 'חצי, ואז חצי ממנו', 'נשאר רבע',
    'יש דרך קצרה, והיא עובדת בכל הנחה. לא מחברים את מה שיורד. כופלים את מה שנשאר! {one} שמונים, כפול חצי, כפול חצי, הם עשרים. {two} חצי של חצי הוא רבע. אלה עשרים וחמישה האחוזים שלכם.'],
  up: ['למעלה ולמטה', 'ואם המחיר קודם עולה?', 'ועכשיו להפך. {start} שוב המעיל עולה שמונים. {more} החורף מגיע, והמחיר עולה בחמישים אחוז. חצי משמונים הם ארבעים, אז הוא עולה מאה ועשרים.'],
  back: ['תורכם', 'באביב המחיר יורד ב־50%. כמה עולה המעיל?', 'באביב המחיר יורד בחמישים אחוז. הכול חזר להיות כמו קודם?',
    ['בדיוק. עכשיו זה חצי מהמספר הגדול יותר.', 'כמעט כולם אומרים את זה. אבל ממה לוקחים עכשיו חמישים אחוז?', 'ארבעים היו חצי מהמחיר הישן. כמה הם חצי מהחדש?']],
  down: ['למעלה ולמטה', 'עולה ב־50%, יורד ב־50%', '{high} המחיר עכשיו מאה ועשרים, ואותו חותכים לחצי. {low} שישים יורדים, ושישים נשארים. עלה בחמישים אחוז, ירד בחמישים אחוז, והגענו לעשרים פחות ממה שהתחלנו!'],
  cap: ['אחורה', 'כמה זה עלה קודם?', 'האחרונה היא הקשה ביותר. {pay} כובע עולה עכשיו ארבעים. כמה הוא עלה קודם לא כתוב בשלט. {part} כתוב רק: עשרים אחוז הנחה.'],
  old: ['תורכם', 'כמה עלה הכובע קודם?', 'כמה עלה הכובע קודם? הסתכלו על הפס של האחוזים.',
    ['נכון! ארבעים הם שמונים אחוז, אז עשר הם עשרים אחוז.', 'לקחתם עשרים אחוז מארבעים. אבל החנות הורידה אותם מהמחיר הישן.', 'בואו נבדוק: עשרים אחוז משישים הם שתים עשרה. אז היו נשארים ארבעים ושמונה.']],
  shown: ['אחורה', 'חמישה חלקים שווים', '{tens} עשרים אחוז הם חמישית. אז חותכים את המחיר הישן לחמישה חלקים שווים. אחד ירד, ארבעה נשארו, והארבעה האלה הם הארבעים שמשלמים. חלק אחד הוא עשר, וחמישה כאלה הם חמישים.'],
  recap: ['לזכור', 'אחוז ממה?', 'אחוז הוא תמיד אחוז ממשהו', 'כופלים את מה שנשאר, לא מחברים את מה שיורד', 'אחורה: כמה הוא חלק אחד?',
    'אז זה בחינם? לא. {r1} אחוז הוא תמיד אחוז ממשהו, ובקופה המשהו הזה כבר קטן יותר. {r2} כשיש שתי הנחות, כופלים את מה שנשאר. {r3} ואם יודעים רק את המחיר החדש, מגלים כמה הוא חלק אחד. בפעם הבאה שתראו שלט כזה, שאלו: אחוז ממה?'],
  cards: [
    { front: 'למה 50% הנחה ועוד 50% הנחה זה לא בחינם?', back: 'חמישים האחוזים השניים הם רק חצי ממה שנשאר. לכן נשאר רבע מהמחיר.' },
    { front: 'מחיר עולה ב־50% ואז יורד ב־50%. הוא חזר להיות כמו קודם?', back: 'לא, הוא נמוך יותר: מ־80 ל־120, ואז ל־60. את חמישים האחוזים השניים לוקחים מהמספר הגדול יותר.' },
    { front: 'משהו עולה 40 אחרי 20% הנחה. איך מוצאים את המחיר הישן?', back: '40 הם 80%, כלומר ארבע חמישיות. חמישית אחת היא 10, אז המחיר היה 50.' },
  ],
};

const ar: Words = {
  title: 'خصم نصف السعر، ثم نصف آخر. هل هو مجاني؟', price: 'السعر', percent: 'النسبة', before: 'من قبل', now: 'الآن',
  hook: ['اللافتة', 'خصم 50%، وعند الدفع 50% أخرى!', 'إذن هو مجاني؟',
    '{cart} في المتجر لافتة تقول: خصم خمسين بالمئة. وتحتها: خمسون بالمئة أخرى عند الدفع! خمسون وخمسون تساوي مئة. فهل تأخذ السترة وتخرج ببساطة؟'],
  first: ['خصم النصف', 'النصف الأول', '{all} ثمن السترة ثمانون. هذا الشريط هو السعر كله. {half} خصم خمسين بالمئة يعني أن نصفه يذهب. ذهبت أربعون، وبقيت أربعون.'],
  guess: ['عند الدفع', 'والآن خصم 50% أخرى. كم تدفع؟', 'والآن يخصم الصندوق خمسين بالمئة أخرى. كم تدفع؟',
    ['نعم! الصندوق لا يرى إلا الأربعين، ويأخذ نصفها.', 'لكي يحدث ذلك يجب أن يخصم الصندوق الأربعين كلها. لكنه يخصم نصفها فقط.', 'ستون هو ما توفره في النهاية. فكم يبقى لتدفعه؟']],
  second: ['عند الدفع', 'نصف ماذا؟', '{left} الصندوق لا يعرف السعر القديم. بالنسبة إليه ثمن السترة أربعون. {again} ونصف الأربعين عشرون. إذن الخمسون بالمئة الثانية نصف طول الأولى فقط! أنت تدفع عشرين.'],
  whole: ['معًا', 'كم يساوي ذلك معًا؟', '{both} ذهبت ستون من الثمانين. {rule} وبالنسبة المئوية هذا خصم خمسة وسبعين بالمئة، وما تدفعه هو خمسة وعشرون بالمئة. وليس الخصم مئة. اللافتة كانت صادقة، لكننا جمعنا نصفين من شيئين مختلفين.'],
  sum: ['الطريق القصير', 'اضرب ما يبقى', 'النصف، ثم نصفه', 'يبقى الربع',
    'هناك طريق قصير يصلح لكل خصم. لا تجمع ما يذهب، بل اضرب ما يبقى! {one} ثمانون ضرب نصف ضرب نصف تساوي عشرين. {two} ونصف النصف ربع. هذه هي الخمسة والعشرون بالمئة.'],
  up: ['صعودًا ونزولًا', 'وماذا لو ارتفع السعر أولًا؟', 'والآن بالعكس. {start} ثمن السترة ثمانون مرة أخرى. {more} يأتي الشتاء ويرتفع السعر بخمسين بالمئة. نصف الثمانين أربعون، فيصبح ثمنها مئة وعشرين.'],
  back: ['دورك', 'في الربيع ينخفض السعر بنسبة 50%. كم يصبح؟', 'في الربيع ينخفض السعر بخمسين بالمئة. هل عاد كل شيء كما كان؟',
    ['بالضبط. الآن هو نصف العدد الأكبر.', 'هذا ما يقوله الجميع تقريبًا. لكن خمسون بالمئة من ماذا الآن؟', 'أربعون كانت نصف السعر القديم. فما نصف السعر الجديد؟']],
  down: ['صعودًا ونزولًا', 'يرتفع 50% ثم ينخفض 50%', '{high} السعر الآن مئة وعشرون، وهذا هو ما نقسمه إلى نصفين. {low} تذهب ستون وتبقى ستون. ارتفع بخمسين بالمئة وانخفض بخمسين بالمئة، وصار أقل بعشرين مما بدأنا به!'],
  cap: ['إلى الوراء', 'كم كان الثمن من قبل؟', 'السؤال الأخير هو الأصعب. {pay} ثمن القبعة الآن أربعون. أما ثمنها من قبل فليس مكتوبًا. {part} المكتوب فقط: خصم عشرين بالمئة.'],
  old: ['دورك', 'كم كان ثمن القبعة من قبل؟', 'كم كان ثمن القبعة من قبل؟ انظر إلى شريط النسبة.',
    ['نعم! الأربعون هي ثمانون بالمئة، فالعشرة عشرون بالمئة.', 'أخذت عشرين بالمئة من الأربعين. لكن المتجر خصمها من السعر القديم.', 'جرّب: عشرون بالمئة من الستين اثنتا عشرة. عندها يبقى ثمانية وأربعون.']],
  shown: ['إلى الوراء', 'خمسة أجزاء متساوية', '{tens} عشرون بالمئة هي الخُمس. فقسّم السعر القديم إلى خمسة أجزاء متساوية. ذهب واحد وبقيت أربعة، وهذه الأربعة هي الأربعون التي تدفعها. الجزء الواحد عشرة، وخمسة أجزاء خمسون.'],
  recap: ['للتذكّر', 'بالمئة من ماذا؟', 'النسبة دائمًا نسبة من شيء', 'اضرب ما يبقى ولا تجمع ما يذهب', 'إلى الوراء: كم يساوي جزء واحد؟',
    'إذن هل هي مجانية؟ لا. {r1} النسبة دائمًا نسبة من شيء، وعند الدفع يكون هذا الشيء قد صار أصغر. {r2} وعندما يكون هناك خصمان، اضرب ما يبقى. {r3} وإذا كنت تعرف السعر الجديد فقط، فابحث كم يساوي جزء واحد. وحين ترى لافتة كهذه اسأل: بالمئة من ماذا؟'],
  cards: [
    { front: 'لماذا لا يعني خصم 50% ثم 50% أخرى أن الشيء مجاني؟', back: 'لأن الخمسين بالمئة الثانية هي نصف ما بقي فقط، فيبقى ربع السعر.' },
    { front: 'ارتفع سعر بنسبة 50% ثم انخفض بنسبة 50%. هل عاد كما كان؟', back: 'لا، صار أقل: من 80 إلى 120 ثم إلى 60. فالخمسون بالمئة الثانية تؤخذ من العدد الأكبر.' },
    { front: 'ثمن شيء 40 بعد خصم 20%. كيف تجد السعر القديم؟', back: '40 هي 80%، أي أربعة أخماس. الخُمس الواحد 10، فالسعر كان 50.' },
  ],
};

const ru: Words = {
  title: 'Скидка половина, и ещё половина. Это бесплатно?', price: 'Цена', percent: 'Проценты', before: 'Было', now: 'Стало',
  hook: ['Вывеска', 'Скидка 50%, а на кассе ещё 50%!', 'Значит, бесплатно?',
    '{cart} В магазине висит вывеска: скидка пятьдесят процентов. А под ней: на кассе ещё пятьдесят процентов! Пятьдесят и пятьдесят, это сто. Значит, куртку можно просто забрать?'],
  first: ['Половина', 'Первая половина', '{all} Куртка стоит восемьдесят. Эта полоска и есть вся цена. {half} Скидка пятьдесят процентов значит, что половина уходит. Сорок ушло, и сорок осталось.'],
  guess: ['На кассе', 'Теперь ещё 50% скидки. Сколько вы заплатите?', 'А теперь касса снимает ещё пятьдесят процентов. Сколько вы заплатите?',
    ['Да! Касса видит только сорок и снимает половину от них.', 'Тогда касса должна была бы снять все сорок. А она снимает только половину.', 'Шестьдесят вы в итоге сэкономите. А сколько останется заплатить?']],
  second: ['На кассе', 'Половина от чего?', '{left} Касса уже не знает старой цены. Для неё куртка стоит сорок. {again} А половина от сорока, это двадцать. Значит, вторые пятьдесят процентов вдвое короче первых! Вы платите двадцать.'],
  whole: ['Всё вместе', 'Сколько это вместе?', '{both} Из восьмидесяти ушло шестьдесят. {rule} В процентах это скидка семьдесят пять процентов, а платите вы двадцать пять. Не сто. Вывеска не обманула, просто мы сложили половины от разных чисел.'],
  sum: ['Короткий путь', 'Умножайте то, что остаётся', 'половина, и ещё половина от неё', 'остаётся четверть',
    'Есть короткий путь, и он подходит для любой скидки. Не складывайте то, что уходит. Умножайте то, что остаётся! {one} Восемьдесят умножить на половину и ещё раз на половину, будет двадцать. {two} Половина от половины, это четверть. Вот они, ваши двадцать пять процентов.'],
  up: ['Вверх и вниз', 'А если цена сначала вырастет?', 'Теперь наоборот. {start} Куртка снова стоит восемьдесят. {more} Приходит зима, и цена растёт на пятьдесят процентов. Половина от восьмидесяти, это сорок, и куртка стоит сто двадцать.'],
  back: ['Ваш ход', 'Весной цена падает на 50%. Сколько теперь стоит куртка?', 'Весной цена падает на пятьдесят процентов. Всё снова как было?',
    ['Именно. Теперь это половина от большего числа.', 'Так говорят почти все. Но пятьдесят процентов от чего теперь?', 'Сорок было половиной старой цены. А сколько половина от новой?']],
  down: ['Вверх и вниз', 'Вверх на 50%, вниз на 50%', '{high} Теперь цена сто двадцать, её и делим пополам. {low} Шестьдесят уходит, и шестьдесят остаётся. Вверх на пятьдесят процентов, вниз на пятьдесят процентов, и мы на двадцать ниже, чем начали!'],
  cap: ['Назад', 'Сколько это стоило раньше?', 'Последняя задача самая трудная. {pay} Кепка сейчас стоит сорок. Сколько она стоила раньше, на вывеске не написано. {part} Написано только: скидка двадцать процентов.'],
  old: ['Ваш ход', 'Сколько кепка стоила раньше?', 'Сколько кепка стоила раньше? Посмотрите на полоску с процентами.',
    ['Да! Сорок, это восемьдесят процентов, значит, десять, это двадцать процентов.', 'Вы взяли двадцать процентов от сорока. Но магазин снял их со старой цены.', 'Проверим: двадцать процентов от шестидесяти, это двенадцать. Тогда осталось бы сорок восемь.']],
  shown: ['Назад', 'Пять равных частей', '{tens} Двадцать процентов, это одна пятая. Разделим старую цену на пять равных частей. Одна ушла, четыре остались, и эти четыре и есть сорок, которые вы платите. Одна часть, это десять, а пять таких, это пятьдесят.'],
  recap: ['Запомнить', 'Процент от чего?', 'Процент всегда берут от чего-то', 'Умножайте то, что остаётся, а не складывайте то, что уходит', 'Назад: сколько в одной части?',
    'Так это бесплатно? Нет. {r1} Процент всегда берут от чего-то, а на кассе это что-то уже меньше. {r2} Если скидок две, умножайте то, что остаётся. {r3} А если известна только новая цена, найдите, сколько в одной части. Увидите такую вывеску, спросите себя: процент от чего?'],
  cards: [
    { front: 'Почему скидка 50% и ещё 50% не значит «бесплатно»?', back: 'Вторые 50% считают только от того, что осталось. Поэтому остаётся четверть цены.' },
    { front: 'Цена выросла на 50%, а потом упала на 50%. Она стала прежней?', back: 'Нет, она ниже: с 80 до 120, а потом до 60. Вторые 50% берут от большего числа.' },
    { front: 'Вещь стоит 40 после скидки 20%. Как найти старую цену?', back: '40 это 80%, то есть четыре пятых. Одна пятая это 10, значит, было 50.' },
  ],
};

export const HALF_LESSON: Record<Locale, LessonDraft> = { en: lesson(en), he: lesson(he), ar: lesson(ar), ru: lesson(ru) };
/** What the AI is shown: a number that is cut, a question before the answer, and percentages next to the price. */
export const STRIPS_EXAMPLE = HALF_LESSON.en.scenes.slice(1, 5);
