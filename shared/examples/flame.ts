// A fourth lesson that comes with the app, for chemistry: why a kilogram of gas
// becomes almost three kilograms of carbon dioxide. It shows what molecules look
// like here, and gives the AI a model for its own. Facts: docs/nonstop/RESEARCH.md, "Cycle 24".
import type { Locale } from '../locales.js';
import type { LessonDraft } from './lessons.js';

interface Words {
  title: string;
  hook: [chapter: string, heading: string, text: string, say: string];
  meet: [chapter: string, heading: string, names: string, say: string];
  attempt: [heading: string, names: string, say: string];
  ask: [heading: string, prompt: string, small: string, front: string, lost: string, say: string, smallReply: string, frontReply: string, lostReply: string];
  fits: [chapter: string, heading: string, names: string, say: string];
  weigh: [heading: string, gas: string, air: string, out: string, times: string, say: string];
  trap: [chapter: string, heading: string, seems: string, is: string, a: [string, string], b: [string, string], c: [string, string], say: string];
  recap: [chapter: string, heading: string, a: string, b: string, c: string, say: string];
  cards: { front: string; back: string }[];
}

const lesson = (w: Words): LessonDraft => ({
  title: w.title,
  scenes: [
    { kind: 'hook', chapter: w.hook[0], heading: w.hook[1], items: [{ id: 'fire', icon: 'fire', text: w.hook[2] }], say: w.hook[3] },
    { kind: 'atoms', chapter: w.meet[0], heading: w.meet[1], items: [{ id: 'meet', text: 'CH4 + O2', note: w.meet[2] }], say: w.meet[3] },
    { kind: 'atoms', heading: w.attempt[0], items: [{ id: 'try', text: 'CH4 + O2 -> CO2 + H2O', note: w.attempt[1] }], say: w.attempt[2] },
    { kind: 'question', heading: w.ask[0], keep: true, say: w.ask[5], question: { prompt: w.ask[1], options: [w.ask[2], w.ask[3], w.ask[4]], replies: [w.ask[6], w.ask[7], w.ask[8]], correctIndex: 1 } },
    { kind: 'atoms', chapter: w.fits[0], heading: w.fits[1], items: [{ id: 'fit', text: 'CH4 + 2 O2 -> CO2 + 2 H2O', note: w.fits[2] }], say: w.fits[3] },
    { kind: 'math', heading: w.weigh[0], items: [
      { id: 'g', text: '$\\mathrm{CH_4}: \\; 12 + 4 \\cdot 1 = 16$', note: w.weigh[1], check: '12 + 4*1 = 16' },
      { id: 'a', text: '$2\\,\\mathrm{O_2}: \\; 4 \\cdot 16 = 64$', note: w.weigh[2], check: '4*16 = 64' },
      { id: 'c', text: '$\\mathrm{CO_2}: \\; 12 + 2 \\cdot 16 = 44$', note: w.weigh[3], check: '12 + 2*16 = 44' },
      { id: 'r', text: '$44 : 16 = 2.75$', note: w.weigh[4], check: '44/16 = 2.75' }],
      say: w.weigh[5] },
    { kind: 'compare', chapter: w.trap[0], heading: w.trap[1], columns: [w.trap[2], w.trap[3]], items: [{ id: 'x1', text: w.trap[4][0], note: w.trap[4][1] }, { id: 'x2', text: w.trap[5][0], note: w.trap[5][1] }, { id: 'x3', text: w.trap[6][0], note: w.trap[6][1] }], say: w.trap[7] },
    { kind: 'recap', chapter: w.recap[0], heading: w.recap[1], items: [{ id: 'r1', text: w.recap[2] }, { id: 'r2', text: w.recap[3] }, { id: 'r3', text: w.recap[4] }], say: w.recap[5] },
  ],
  cards: w.cards,
});

const en: Words = {
  title: 'Why does gas get heavier when it burns?',
  hook: ['The puzzle', 'One kilogram in, almost three out', 'Burn 1 kg of gas and you get 2.75 kg of carbon dioxide',
    '{fire} Burn one kilogram of natural gas, and almost three kilograms of carbon dioxide rise from the flame. Nobody seems to have added anything. So where does all that extra weight come from?'],
  meet: ['Look closer', 'What meets in the flame', 'methane and oxygen',
    'Natural gas is mostly methane. {ch4} One piece of it is a carbon atom holding on to four hydrogens. {o2} To burn, it needs oxygen, and that comes from the air, always two atoms together. {meet} These two meet in the flame.'],
  attempt: ['Does this fit?', 'methane + oxygen → carbon dioxide + water',
    '{try} Out come carbon dioxide and water. Written like this, it looks finished. {count} But count the atoms. Four hydrogens go in, and only two come out. Two oxygens go in, and three come out. Where would the third one come from?'],
  ask: ['Your turn', 'What can you change to make both sides fit?', 'The small number: H₄O instead of H₂O', 'The number in front: 2 O₂ and 2 H₂O', 'Nothing. Some atoms get lost in the fire', 'Something has to change. But what are you allowed to change?',
    'Now the hydrogens would fit, but H₄O isn’t water. The small number says what a thing is. Change it, and you are writing about something else.',
    'More pieces of the same kind, and every piece stays what it is. Water stays water.',
    'It looks that way, because a flame leaves nothing you can hold. But every atom can still be found afterwards, in the gases that rise.'],
  fits: ['The same atoms', 'New partners', 'methane + oxygen → carbon dioxide + water',
    '{fit} Two pieces of oxygen go in, and two pieces of water come out. {count} Now every count agrees. {go} And this is all a flame does: the atoms let go of each other and take new partners. None is made, and none is lost.'],
  weigh: ['Put them on the scales', 'the gas', 'the oxygen, from the air', 'the carbon dioxide', 'times as heavy as the gas',
    'Hydrogen is the lightest atom, so call it one. Carbon then weighs twelve, and oxygen sixteen. {g} One piece of gas weighs sixteen. {a} The oxygen it takes from the air weighs sixty-four. {c} The carbon dioxide that leaves weighs forty-four. {r} That is almost three times the gas.'],
  trap: ['The trap', 'Why it feels wrong', 'It seems', 'It is',
    ['The gas is used up', 'Its atoms sit in new molecules'], ['Air only helps the fire', 'Air brings most of the weight'], ['What you can’t see weighs nothing', 'Every gas weighs something'],
    'The trap is that you can see none of this. {x1} Gas goes in, nothing seems to come out, so it must be used up. {x2} We think of air as a helper, but it brings most of the weight. {x3} Because even a thing you can’t see weighs something.'],
  recap: ['To remember', 'Where the extra weight comes from', 'The extra weight is oxygen from the air', 'Both sides have exactly the same atoms', 'Change the numbers in front, never the small ones',
    'So where did almost two extra kilograms come from? {r1} Out of the air: each carbon atom left with two oxygens. {r2} That’s why both sides always have the same atoms, {r3} and why you only change the numbers in front. A flame doesn’t make things disappear. It only makes them hard to see.'],
  cards: [
    { front: 'One kilogram of natural gas burns to almost three kilograms of carbon dioxide. Where does the extra weight come from?', back: 'From oxygen in the air. Each carbon atom of the gas leaves with two oxygen atoms.' },
    { front: 'Why may you change the numbers in front when you balance an equation, but not the small ones?', back: 'The small number says what the substance is. H₂O is water, H₂O₂ is hydrogen peroxide.' },
    { front: 'Balance: CH₄ + O₂ → CO₂ + H₂O', back: 'CH₄ + 2 O₂ → CO₂ + 2 H₂O' },
    { front: 'What happens to the atoms when something burns?', back: 'They let go of each other and take new partners. None is made and none is lost.' },
  ],
};

const he: Words = {
  title: 'למה הגז נעשה כבד יותר כשהוא נשרף?',
  hook: ['החידה', 'קילו אחד נכנס, כמעט שלושה יוצאים', 'שורפים 1 ק״ג גז ומקבלים 2.75 ק״ג פחמן דו־חמצני',
    '{fire} שורפים קילוגרם אחד של גז טבעי, ומהלהבה עולים כמעט שלושה קילוגרמים של פחמן דו־חמצני. נראה שאיש לא הוסיף כלום. אז מאיפה מגיע כל המשקל הנוסף?'],
  meet: ['מבט מקרוב', 'מי נפגש בתוך הלהבה', 'מתאן וחמצן',
    'גז טבעי הוא ברובו מתאן. {ch4} יחידה אחת שלו היא אטום פחמן שמחזיק ארבעה מימנים. {o2} כדי לבעור הוא צריך חמצן, והחמצן בא מהאוויר, תמיד שני אטומים יחד. {meet} השניים האלה נפגשים בלהבה.'],
  attempt: ['זה מסתדר?', 'מתאן + חמצן ← פחמן דו־חמצני + מים',
    '{try} יוצאים פחמן דו־חמצני ומים. כשכותבים ככה, זה נראה גמור. {count} אבל בואו נספור אטומים. ארבעה מימנים נכנסים, ורק שניים יוצאים. שני חמצנים נכנסים, ושלושה יוצאים. מאיפה יבוא השלישי?'],
  ask: ['תורכם', 'מה מותר לשנות כדי ששני הצדדים יסתדרו?', 'את המספר הקטן: $\\mathrm{H_4O}$ במקום $\\mathrm{H_2O}$', 'את המספר שלפני: ${2\\,\\mathrm{O_2}}$ ו־${2\\,\\mathrm{H_2O}}$', 'כלום. חלק מהאטומים הולכים לאיבוד באש', 'משהו חייב להשתנות. אבל מה מותר לשנות?',
    'עכשיו המימנים מסתדרים, אבל H₄O זה לא מים. המספר הקטן אומר מה החומר. משנים אותו, וכבר כותבים על משהו אחר.',
    'עוד יחידות מאותו סוג, וכל יחידה נשארת מה שהיא. מים נשארים מים.',
    'ככה זה נראה, כי להבה לא משאירה שום דבר שאפשר להחזיק ביד. אבל אפשר למצוא אחר כך כל אטום ואטום, בגזים שעלו.'],
  fits: ['אותם אטומים', 'בני זוג חדשים', 'מתאן + חמצן ← פחמן דו־חמצני + מים',
    '{fit} שתי יחידות של חמצן נכנסות, ושתי יחידות של מים יוצאות. {count} עכשיו כל הספירות מסכימות. {go} וזה כל מה שלהבה עושה: האטומים עוזבים זה את זה ומוצאים בני זוג חדשים. אף אחד לא נוצר, ואף אחד לא נעלם.'],
  weigh: ['שמים על המאזניים', 'הגז', 'החמצן מהאוויר', 'הפחמן הדו־חמצני', 'פי כמה הוא כבד מהגז',
    'מימן הוא האטום הקל ביותר, אז נקרא למשקל שלו אחד. פחמן שוקל אז שנים עשר, וחמצן שישה עשר. {g} יחידה אחת של גז שוקלת שישה עשר. {a} החמצן שהיא לוקחת מהאוויר שוקל שישים וארבעה. {c} הפחמן הדו־חמצני שיוצא שוקל ארבעים וארבעה. {r} זה כמעט פי שלושה מהגז.'],
  trap: ['המלכודת', 'למה זה מרגיש לא נכון', 'ככה זה נראה', 'ככה זה באמת',
    ['הגז נגמר', 'האטומים שלו נמצאים במולקולות חדשות'], ['האוויר רק עוזר לאש', 'האוויר מביא את רוב המשקל'], ['מה שלא רואים לא שוקל כלום', 'כל גז שוקל משהו'],
    'המלכודת היא שאי אפשר לראות שום דבר מזה. {x1} גז נכנס, נראה ששום דבר לא יוצא, אז הוא בטח נגמר. {x2} אנחנו חושבים על האוויר כעוזר, אבל הוא מביא את רוב המשקל. {x3} כי גם מה שלא רואים שוקל משהו.'],
  recap: ['לזכור', 'מאיפה בא המשקל הנוסף', 'המשקל הנוסף הוא חמצן מהאוויר', 'בשני הצדדים יש בדיוק אותם אטומים', 'משנים את המספרים שלפני, אף פעם לא את הקטנים',
    'אז מאיפה הגיעו כמעט שני קילוגרמים נוספים? {r1} מהאוויר: כל אטום פחמן יצא עם שני חמצנים. {r2} לכן בשני הצדדים יש תמיד אותם אטומים, {r3} ולכן משנים רק את המספרים שלפני. להבה לא מעלימה דברים. היא רק עושה אותם קשים לראייה.'],
  cards: [
    { front: 'קילוגרם אחד של גז טבעי נשרף ונותן כמעט שלושה קילוגרמים של פחמן דו־חמצני. מאיפה בא המשקל הנוסף?', back: 'מהחמצן שבאוויר. כל אטום פחמן של הגז יוצא עם שני אטומי חמצן.' },
    { front: 'למה באיזון של משוואה מותר לשנות את המספרים שלפני, אבל לא את הקטנים?', back: 'המספר הקטן אומר מה החומר. H₂O הוא מים, H₂O₂ הוא מי חמצן.' },
    { front: 'אזנו: CH₄ + O₂ → CO₂ + H₂O', back: 'CH₄ + 2 O₂ → CO₂ + 2 H₂O' },
    { front: 'מה קורה לאטומים כשמשהו נשרף?', back: 'הם עוזבים זה את זה ומוצאים בני זוג חדשים. אף אטום לא נוצר ולא נעלם.' },
  ],
};

const ar: Words = {
  title: 'لماذا يصبح الغاز أثقل عندما يحترق؟',
  hook: ['اللغز', 'كيلوغرام يدخل، وثلاثة تقريبًا تخرج', 'نحرق 1 كغ من الغاز فنحصل على 2.75 كغ من ثاني أكسيد الكربون',
    '{fire} نحرق كيلوغرامًا واحدًا من الغاز الطبيعي، فيصعد من اللهب ما يقارب ثلاثة كيلوغرامات من ثاني أكسيد الكربون. يبدو أن أحدًا لم يضف شيئًا. فمن أين جاء كل هذا الوزن الزائد؟'],
  meet: ['نظرة أقرب', 'من يلتقي داخل اللهب', 'الميثان والأكسجين',
    'الغاز الطبيعي معظمه ميثان. {ch4} الوحدة الواحدة منه ذرة كربون تمسك بأربع ذرات هيدروجين. {o2} ولكي يحترق يحتاج إلى الأكسجين، وهو يأتي من الهواء، ذرتين معًا دائمًا. {meet} هذان الاثنان يلتقيان في اللهب.'],
  attempt: ['هل يستقيم هذا؟', 'ميثان + أكسجين ← ثاني أكسيد الكربون + ماء',
    '{try} يخرج ثاني أكسيد الكربون والماء. حين نكتبها هكذا تبدو مكتملة. {count} لكن لنعدّ الذرات. أربع ذرات هيدروجين تدخل، واثنتان فقط تخرجان. ذرتا أكسجين تدخلان، وثلاث تخرج. فمن أين تأتي الثالثة؟'],
  ask: ['دورك', 'ماذا يمكنك أن تغيّر ليتساوى الطرفان؟', 'الرقم الصغير: $\\mathrm{H_4O}$ بدلًا من $\\mathrm{H_2O}$', 'الرقم في المقدمة: ${2\\,\\mathrm{O_2}}$ و ${2\\,\\mathrm{H_2O}}$', 'لا شيء. بعض الذرات تضيع في النار', 'لا بد أن يتغيّر شيء. لكن ما الذي يُسمح بتغييره؟',
    'الآن يتساوى الهيدروجين، لكن H₄O ليس ماءً. الرقم الصغير يقول ما هي المادة. غيّره، وستكون قد كتبت عن شيء آخر.',
    'وحدات أكثر من النوع نفسه، وكل وحدة تبقى كما هي. الماء يبقى ماءً.',
    'هكذا يبدو الأمر، لأن اللهب لا يترك شيئًا نمسكه باليد. لكن يمكن العثور على كل ذرة بعد ذلك، في الغازات التي صعدت.'],
  fits: ['الذرات نفسها', 'شركاء جدد', 'ميثان + أكسجين ← ثاني أكسيد الكربون + ماء',
    '{fit} وحدتان من الأكسجين تدخلان، ووحدتان من الماء تخرجان. {count} الآن يتساوى كل عدد. {go} وهذا كل ما يفعله اللهب: الذرات يترك بعضها بعضًا وتجد شركاء جددًا. لا تُخلق ذرة، ولا تضيع ذرة.'],
  weigh: ['نضعها على الميزان', 'الغاز', 'الأكسجين من الهواء', 'ثاني أكسيد الكربون', 'كم مرة هو أثقل من الغاز',
    'الهيدروجين أخف ذرة، فلنقل إن وزنها واحد. عندئذ يزن الكربون اثني عشر، والأكسجين ستة عشر. {g} الوحدة الواحدة من الغاز تزن ستة عشر. {a} والأكسجين الذي تأخذه من الهواء يزن أربعة وستين. {c} وثاني أكسيد الكربون الذي يخرج يزن أربعة وأربعين. {r} أي ثلاثة أضعاف الغاز تقريبًا.'],
  trap: ['الفخ', 'لماذا يبدو هذا غريبًا', 'ما يبدو', 'ما يحدث',
    ['الغاز ينتهي', 'ذراته موجودة في جزيئات جديدة'], ['الهواء يساعد النار فقط', 'الهواء يأتي بمعظم الوزن'], ['ما لا نراه لا وزن له', 'لكل غاز وزن'],
    'الفخ أننا لا نرى شيئًا من هذا. {x1} يدخل الغاز، ويبدو أن لا شيء يخرج، فنظن أنه انتهى. {x2} ونظن أن الهواء مجرد مساعد، لكنه يأتي بمعظم الوزن. {x3} فحتى ما لا نراه له وزن.'],
  recap: ['للتذكر', 'من أين جاء الوزن الزائد', 'الوزن الزائد أكسجين من الهواء', 'في الطرفين الذرات نفسها تمامًا', 'غيّر الأرقام في المقدمة، ولا تغيّر الصغيرة أبدًا',
    'فمن أين جاء ما يقارب كيلوغرامين إضافيين؟ {r1} من الهواء: كل ذرة كربون خرجت ومعها ذرتا أكسجين. {r2} لذلك في الطرفين دائمًا الذرات نفسها، {r3} ولذلك لا نغيّر إلا الأرقام في المقدمة. اللهب لا يُخفي الأشياء من الوجود. إنه يجعل رؤيتها صعبة فقط.'],
  cards: [
    { front: 'كيلوغرام واحد من الغاز الطبيعي يحترق فيعطي ما يقارب ثلاثة كيلوغرامات من ثاني أكسيد الكربون. من أين جاء الوزن الزائد؟', back: 'من أكسجين الهواء. كل ذرة كربون من الغاز تخرج ومعها ذرتا أكسجين.' },
    { front: 'لماذا يجوز عند موازنة المعادلة تغيير الأرقام في المقدمة، ولا يجوز تغيير الأرقام الصغيرة؟', back: 'الرقم الصغير يقول ما هي المادة. H₂O ماء، أما H₂O₂ فهو بيروكسيد الهيدروجين.' },
    { front: 'وازن: CH₄ + O₂ → CO₂ + H₂O', back: 'CH₄ + 2 O₂ → CO₂ + 2 H₂O' },
    { front: 'ماذا يحدث للذرات عندما يحترق شيء؟', back: 'يترك بعضها بعضًا وتجد شركاء جددًا. لا تُخلق ذرة ولا تضيع ذرة.' },
  ],
};

const ru: Words = {
  title: 'Почему газ становится тяжелее, когда горит?',
  hook: ['Загадка', 'Один килограмм вошёл, почти три вышло', 'Сжигаем 1 кг газа и получаем 2,75 кг углекислого газа',
    '{fire} Сожгите один килограмм природного газа, и над пламенем поднимутся почти три килограмма углекислого газа. Кажется, что никто ничего не добавлял. Откуда же взялся весь этот лишний вес?'],
  meet: ['Посмотрим ближе', 'Кто встречается в пламени', 'метан и кислород',
    'Природный газ — это в основном метан. {ch4} Одна его частица — атом углерода, который держит четыре водорода. {o2} Чтобы гореть, ему нужен кислород, а он приходит из воздуха, всегда по два атома вместе. {meet} Эти двое и встречаются в пламени.'],
  attempt: ['Всё ли сходится?', 'метан + кислород → углекислый газ + вода',
    '{try} Выходят углекислый газ и вода. В таком виде запись кажется готовой. {count} Но посчитайте атомы. Четыре водорода входят, а выходят только два. Два кислорода входят, а выходят три. Откуда возьмётся третий?'],
  ask: ['Ваш ход', 'Что можно изменить, чтобы обе стороны сошлись?', 'Маленькое число: H₄O вместо H₂O', 'Число впереди: 2 O₂ и 2 H₂O', 'Ничего. Часть атомов пропадает в огне', 'Что-то должно измениться. Но что менять разрешено?',
    'Водород теперь сойдётся, но H₄O — это не вода. Маленькое число говорит, что это за вещество. Измените его, и речь пойдёт уже о чём-то другом.',
    'Частиц того же вида больше, и каждая остаётся собой. Вода остаётся водой.',
    'Так кажется, потому что пламя не оставляет ничего, что можно взять в руки. Но каждый атом потом можно найти в газах, которые поднялись вверх.'],
  fits: ['Те же атомы', 'Новые соседи', 'метан + кислород → углекислый газ + вода',
    '{fit} Две частицы кислорода входят, две частицы воды выходят. {count} Теперь сходится каждый счёт. {go} И это всё, что делает пламя: атомы отпускают друг друга и находят новых соседей. Ни один не появился, и ни один не пропал.'],
  weigh: ['Положим на весы', 'газ', 'кислород из воздуха', 'углекислый газ', 'во столько раз он тяжелее газа',
    'Водород — самый лёгкий атом, пусть он весит один. Тогда углерод весит двенадцать, а кислород шестнадцать. {g} Одна частица газа весит шестнадцать. {a} Кислород, который она берёт из воздуха, весит шестьдесят четыре. {c} Углекислый газ, который уходит, весит сорок четыре. {r} Это почти в три раза больше, чем сам газ.'],
  trap: ['Ловушка', 'Почему в это трудно поверить', 'Кажется', 'На самом деле',
    ['Газ заканчивается', 'Его атомы уже в новых молекулах'], ['Воздух только помогает огню', 'Воздух приносит большую часть веса'], ['Что не видно, то ничего не весит', 'Любой газ что-то весит'],
    'Ловушка в том, что ничего этого не видно. {x1} Газ входит, наружу как будто ничего не выходит, значит, он закончился. {x2} Мы думаем, что воздух лишь помогает, а он приносит большую часть веса. {x3} Ведь даже то, чего не видно, что-то весит.'],
  recap: ['Главное', 'Откуда лишний вес', 'Лишний вес — это кислород из воздуха', 'На обеих сторонах одни и те же атомы', 'Меняйте числа впереди, а маленькие никогда',
    'Так откуда взялись почти два лишних килограмма? {r1} Из воздуха: каждый атом углерода ушёл с двумя атомами кислорода. {r2} Поэтому на обеих сторонах всегда одни и те же атомы, {r3} и поэтому менять можно только числа впереди. Пламя не уничтожает вещи. Оно лишь прячет их от глаз.'],
  cards: [
    { front: 'Один килограмм природного газа сгорает и даёт почти три килограмма углекислого газа. Откуда лишний вес?', back: 'Из кислорода воздуха. Каждый атом углерода уходит с двумя атомами кислорода.' },
    { front: 'Почему в уравнении можно менять числа впереди, а маленькие нельзя?', back: 'Маленькое число говорит, что это за вещество. H₂O — вода, а H₂O₂ — перекись водорода.' },
    { front: 'Уравняйте: CH₄ + O₂ → CO₂ + H₂O', back: 'CH₄ + 2 O₂ → CO₂ + 2 H₂O' },
    { front: 'Что происходит с атомами, когда что-то горит?', back: 'Они отпускают друг друга и находят новых соседей. Ни один не появляется и не пропадает.' },
  ],
};

export const FLAME_LESSON: Record<Locale, LessonDraft> = { en: lesson(en), he: lesson(he), ar: lesson(ar), ru: lesson(ru) };
/** An equation that doesn't fit, the question about it, and the one that does, as the AI should write them. */
export const ATOMS_EXAMPLE = FLAME_LESSON.en.scenes.slice(2, 5);
