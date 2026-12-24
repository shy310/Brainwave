// A fifth lesson that comes with the app, for programming: what "total = total +
// price" does inside a loop. The program on screen really runs (python.ts), and
// it gives the AI a model for its own. Why this topic: docs/nonstop/RESEARCH.md, "Cycle 28".
import type { Locale } from '../locales.js';
import type { LessonDraft } from './lessons.js';

interface Words {
  title: string;
  hook: [chapter: string, heading: string, say: string];
  first: [chapter: string, heading: string, say: string];
  second: [heading: string, say: string];
  ask: [heading: string, prompt: string, say: string, five: string, eight: string, ten: string];
  end: [heading: string, say: string];
  signs: [chapter: string, heading: string, maths: string, python: string, a: [string, string], b: [string, string], c: [string, string], say: string];
  trap: [chapter: string, heading: string, say: string];
  recap: [chapter: string, heading: string, a: string, b: string, c: string, say: string];
  cards: { front: string; back: string }[];
}

const CODE = 'prices = [3, 5, 2]\ntotal = 0\nfor price in prices:\n    total = total + price\nprint(total)';
const TRAP = 'prices = [3, 5, 2]\nfor price in prices:\n    total = 0\n    total = total + price\nprint(total)';

const lesson = (w: Words): LessonDraft => ({
  title: w.title,
  scenes: [
    { kind: 'hook', chapter: w.hook[0], heading: w.hook[1], items: [{ id: 'line', text: '`total = total + 3`' }], say: w.hook[2] },
    { kind: 'code', chapter: w.first[0], heading: w.first[1], code: CODE, say: w.first[2] },
    { kind: 'code', heading: w.second[0], keep: true, say: w.second[1] },
    { kind: 'question', heading: w.ask[0], keep: true, say: w.ask[2], question: { prompt: w.ask[1], options: ['5', '8', '10'], replies: [w.ask[3], w.ask[4], w.ask[5]], correctIndex: 1, check: 'run l4 total' } },
    { kind: 'code', heading: w.end[0], keep: true, say: w.end[1] },
    { kind: 'compare', chapter: w.signs[0], heading: w.signs[1], columns: [w.signs[2], w.signs[3]], items: [{ id: 'x1', text: w.signs[4][0], note: w.signs[4][1] }, { id: 'x2', text: w.signs[5][0], note: w.signs[5][1] }, { id: 'x3', text: w.signs[6][0], note: w.signs[6][1] }], say: w.signs[7] },
    { kind: 'code', chapter: w.trap[0], heading: w.trap[1], code: TRAP, say: w.trap[2] },
    { kind: 'recap', chapter: w.recap[0], heading: w.recap[1], items: [{ id: 'r1', text: w.recap[2] }, { id: 'r2', text: w.recap[3] }, { id: 'r3', text: w.recap[4] }], say: w.recap[5] },
  ],
  cards: w.cards,
});

const en: Words = {
  title: 'What does a loop really do?',
  hook: ['The puzzle', 'A line that can’t be true',
    '{line} The total equals the total plus three. In maths that is impossible, because no number is three more than itself. And yet this line stands in countless programs, and it works. So what does it really say?'],
  first: ['Round by round', 'The first round',
    'Here is a shopping list. {run l1} Three prices, {run l2 total=0} and a total that starts at zero. {run l3 price=3} The loop picks up the first price, three. Now comes our strange line. {l4} Read it from the right: take the total, zero, add the price, three. {run l4 total=3} Only then put the answer back under the name total.'],
  second: ['And again',
    'The loop jumps back up. {run l3 price=5} The price is now five, and the three is gone, because a name holds one thing at a time. {l4} But look at the total. It still remembers the first round.'],
  ask: ['Your turn', 'The line runs a second time. What is the total then?', 'So the same line is about to run again. What will the total be?',
    'That would be true if the line said: the total is the price. But it first takes what is already in the total, and only then adds the five.',
    'The three was still there, and the five came on top. That is how a total grows.',
    'That is the whole list added up. The loop hasn’t picked up the last price yet.'],
  end: ['To the end of the list',
    '{run l4 total=8} Three and five make eight. {run l3 price=2} The last price is two, {run l4 total=10} and that makes ten. {run l3} Now the loop looks for another price. There is none, so it is over. {run l5 print=10} And only now, once, the result is printed.'],
  signs: ['The equals sign', 'One sign, two meanings', 'In maths', 'In Python',
    ['Both sides are equal', 'Put the right side into the left name'], ['It is true or false', 'It is something to do'], ['The sides can swap', 'The name must be on the left'],
    'So why does it work? {x1} In maths, the sign says that two sides are equal. In Python it is an order: work out the right side, then store it on the left. {x2} An order isn’t true or false. It gets done. {x3} And you can’t turn it around, because only a name can store something.'],
  trap: ['The trap', 'One line in the wrong place',
    'The same program, but the zero has moved into the loop. {run l3 total=0} It starts well, {run l4 total=3} three, as before. {run l2 price=5} Round two. {run l3 total=0} And the zero comes again and wipes out the three. {run l4 total=5} Every round starts from nothing. {run end print=2} So in the end, only the last price is left.'],
  recap: ['To remember', 'What the loop does', 'First the right side, then store it on the left', 'A name holds one thing, the newest', 'What must survive the rounds starts before the loop',
    'The total equals the total plus three: now it isn’t a riddle any more. {r1} First the right side is worked out, then it is stored. {r2} A name only knows its newest value. {r3} So what should survive all the rounds has to start before the loop. When a loop surprises you, don’t stare at it. Play it, round by round.'],
  cards: [
    { front: 'What does `total = total + 3` do in Python?', back: 'It works out the right side, the old total plus 3, and stores the answer under the name total.' },
    { front: 'Why does `total = 0` stand before the loop and not inside it?', back: 'Inside, it would set the total back to zero in every round, and only the last value would be left.' },
    { front: 'In `for price in prices:`, what happens to the old price in each round?', back: 'It is replaced. A name holds only its newest value.' },
    { front: 'What is the difference between = in maths and = in Python?', back: 'In maths it says that two sides are equal. In Python it stores the right side under the name on the left.' },
  ],
};

const he: Words = {
  title: 'מה לולאה באמת עושה?',
  hook: ['החידה', 'שורה שלא יכולה להיות נכונה',
    '{line} הסכום שווה לסכום ועוד שלוש. במתמטיקה זה בלתי אפשרי, כי אין מספר שגדול מעצמו בשלוש. ובכל זאת השורה הזאת מופיעה באינספור תוכניות, והיא עובדת. אז מה היא בעצם אומרת?'],
  first: ['סיבוב אחרי סיבוב', 'הסיבוב הראשון',
    'הנה רשימת קניות. {run l1} שלושה מחירים, {run l2 total=0} וסכום שמתחיל באפס. {run l3 price=3} הלולאה לוקחת את המחיר הראשון, שלוש. עכשיו באה השורה המוזרה שלנו. {l4} קוראים אותה מצד ימין: לוקחים את הסכום, אפס, ומוסיפים את המחיר, שלוש. {run l4 total=3} ורק אז שומרים את התשובה בחזרה בסכום.'],
  second: ['ושוב',
    'הלולאה קופצת חזרה למעלה. {run l3 price=5} המחיר הוא עכשיו חמש, והשלוש נעלם, כי שם מחזיק רק דבר אחד בכל רגע. {l4} אבל תראו את הסכום. הוא עדיין זוכר את הסיבוב הראשון.'],
  ask: ['תורכם', 'השורה רצה בפעם השנייה. מה יהיה הסכום?', 'אותה שורה עומדת לרוץ שוב. מה יהיה הסכום אחריה?',
    'זה היה נכון אם השורה הייתה אומרת: הסכום הוא המחיר. אבל היא קודם לוקחת את מה שכבר יש בסכום, ורק אז מוסיפה את החמש.',
    'השלוש עוד היה שם, והחמש נוסף עליו. ככה סכום גדל.',
    'זה הסכום של כל הרשימה. הלולאה עוד לא לקחה את המחיר האחרון.'],
  end: ['עד סוף הרשימה',
    '{run l4 total=8} שלוש ועוד חמש הם שמונה. {run l3 price=2} המחיר האחרון הוא שתיים, {run l4 total=10} וביחד עשר. {run l3} עכשיו הלולאה מחפשת עוד מחיר. אין, ולכן היא נגמרת. {run l5 print=10} ורק עכשיו, פעם אחת, התוצאה מודפסת.'],
  signs: ['סימן השוויון', 'סימן אחד, שתי משמעויות', 'במתמטיקה', 'בפייתון',
    ['שני הצדדים שווים', 'לשמור את צד ימין בשם שמשמאל'], ['זה נכון או לא נכון', 'זו פעולה שמבצעים'], ['אפשר להחליף בין הצדדים', 'השם חייב להיות משמאל'],
    'אז למה זה עובד? {x1} במתמטיקה הסימן אומר ששני הצדדים שווים. בפייתון הוא הוראה: לחשב את צד ימין, ואז לשמור אותו בצד שמאל. {x2} הוראה אינה נכונה או שגויה. פשוט מבצעים אותה. {x3} ואי אפשר להפוך אותה, כי רק שם יכול לשמור משהו.'],
  trap: ['המלכודת', 'שורה אחת במקום הלא נכון',
    'אותה תוכנית, אבל האפס עבר לתוך הלולאה. {run l3 total=0} זה מתחיל טוב, {run l4 total=3} שלוש, כמו קודם. {run l2 price=5} סיבוב שני. {run l3 total=0} והאפס בא שוב ומוחק את השלוש. {run l4 total=5} כל סיבוב מתחיל מכלום. {run end print=2} ולכן בסוף נשאר רק המחיר האחרון.'],
  recap: ['לזכור', 'מה הלולאה עושה', 'קודם צד ימין, ואז שומרים בצד שמאל', 'שם מחזיק דבר אחד, החדש ביותר', 'מה שצריך לשרוד את הסיבובים מתחיל לפני הלולאה',
    'הסכום שווה לסכום ועוד שלוש: עכשיו זו כבר לא חידה. {r1} קודם מחשבים את צד ימין, ואז שומרים. {r2} שם מכיר רק את הערך החדש ביותר שלו. {r3} לכן מה שצריך לשרוד את כל הסיבובים חייב להתחיל לפני הלולאה. וכשלולאה מפתיעה אתכם, אל תבהו בה. שחקו אותה, סיבוב אחרי סיבוב.'],
  cards: [
    { front: 'מה עושה `total = total + 3` בפייתון?', back: 'מחשב את צד ימין, הסכום הישן ועוד 3, ושומר את התשובה בשם total.' },
    { front: 'למה `total = 0` נמצא לפני הלולאה ולא בתוכה?', back: 'בתוך הלולאה הוא היה מאפס את הסכום בכל סיבוב, ורק הערך האחרון היה נשאר.' },
    { front: 'בשורה `for price in prices:`, מה קורה למחיר הישן בכל סיבוב?', back: 'הוא מוחלף. שם מחזיק רק את הערך החדש ביותר.' },
    { front: 'מה ההבדל בין = במתמטיקה ל־= בפייתון?', back: 'במתמטיקה הוא אומר ששני הצדדים שווים. בפייתון הוא שומר את צד ימין בשם שמשמאל.' },
  ],
};

const ar: Words = {
  title: 'ماذا تفعل الحلقة حقًّا؟',
  hook: ['اللغز', 'سطر لا يمكن أن يكون صحيحًا',
    '{line} المجموع يساوي المجموع زائد ثلاثة. في الرياضيات هذا مستحيل، فلا يوجد عدد أكبر من نفسه بثلاثة. ومع ذلك يظهر هذا السطر في برامج لا تُحصى، وهو يعمل. فماذا يقول في الحقيقة؟'],
  first: ['دورة بعد دورة', 'الدورة الأولى',
    'هذه قائمة مشتريات. {run l1} ثلاثة أسعار، {run l2 total=0} ومجموع يبدأ من الصفر. {run l3 price=3} تأخذ الحلقة السعر الأوّل، ثلاثة. والآن يأتي سطرنا الغريب. {l4} نقرؤه من اليمين: نأخذ المجموع، صفر، ونضيف السعر، ثلاثة. {run l4 total=3} وبعدها فقط نحفظ الجواب من جديد في المجموع.'],
  second: ['ومرّة أخرى',
    'تقفز الحلقة إلى الأعلى. {run l3 price=5} صار السعر خمسة، واختفت الثلاثة، لأنّ الاسم يحمل شيئًا واحدًا في كلّ لحظة. {l4} لكن انظر إلى المجموع. ما زال يتذكّر الدورة الأولى.'],
  ask: ['دورك', 'يعمل السطر للمرّة الثانية. كم يصبح المجموع؟', 'السطر نفسه على وشك أن يعمل من جديد. كم سيصبح المجموع بعده؟',
    'كان هذا سيصحّ لو قال السطر: المجموع هو السعر. لكنّه يأخذ أوّلًا ما هو موجود في المجموع، ثمّ يضيف الخمسة.',
    'كانت الثلاثة ما تزال هناك، وجاءت الخمسة فوقها. هكذا يكبر المجموع.',
    'هذا مجموع القائمة كلّها. لم تأخذ الحلقة السعر الأخير بعد.'],
  end: ['إلى آخر القائمة',
    '{run l4 total=8} ثلاثة وخمسة ثمانية. {run l3 price=2} السعر الأخير اثنان، {run l4 total=10} فيصبح المجموع عشرة. {run l3} والآن تبحث الحلقة عن سعر آخر. لا يوجد، فتنتهي. {run l5 print=10} والآن فقط، ومرّة واحدة، تُطبع النتيجة.'],
  signs: ['علامة المساواة', 'علامة واحدة ومعنيان', 'في الرياضيات', 'في بايثون',
    ['الطرفان متساويان', 'احفظ الطرف الأيمن في الاسم على اليسار'], ['تكون صحيحة أو خاطئة', 'هي شيء يُنفَّذ'], ['يمكن تبديل الطرفين', 'يجب أن يكون الاسم على اليسار'],
    'فلماذا يعمل؟ {x1} في الرياضيات تقول العلامة إنّ الطرفين متساويان. أمّا في بايثون فهي أمر: احسب الطرف الأيمن، ثمّ احفظه في اليسار. {x2} الأمر ليس صحيحًا ولا خاطئًا، بل يُنفَّذ. {x3} ولا يمكن قلبه، لأنّ الاسم وحده يستطيع أن يحفظ شيئًا.'],
  trap: ['الفخّ', 'سطر واحد في المكان الخطأ',
    'البرنامج نفسه، لكنّ الصفر انتقل إلى داخل الحلقة. {run l3 total=0} البداية جيّدة، {run l4 total=3} ثلاثة كما من قبل. {run l2 price=5} الدورة الثانية. {run l3 total=0} ويعود الصفر ويمحو الثلاثة. {run l4 total=5} كلّ دورة تبدأ من لا شيء. {run end print=2} ولهذا لا يبقى في النهاية إلّا السعر الأخير.'],
  recap: ['للتذكّر', 'ما الذي تفعله الحلقة', 'أوّلًا الطرف الأيمن، ثمّ الحفظ في اليسار', 'الاسم يحمل شيئًا واحدًا، الأحدث', 'ما يجب أن يبقى بين الدورات يبدأ قبل الحلقة',
    'المجموع يساوي المجموع زائد ثلاثة: لم يعد هذا لغزًا. {r1} يُحسب الطرف الأيمن أوّلًا، ثمّ يُحفظ. {r2} لا يعرف الاسم إلّا أحدث قيمة له. {r3} لذلك ما يجب أن يبقى بين الدورات كلّها يبدأ قبل الحلقة. وحين تفاجئك حلقة، لا تحدّق فيها. العبها، دورة بعد دورة.'],
  cards: [
    { front: 'ماذا يفعل `total = total + 3` في بايثون؟', back: 'يحسب الطرف الأيمن، المجموع القديم زائد 3، ثمّ يحفظ الجواب في الاسم total.' },
    { front: 'لماذا يقف `total = 0` قبل الحلقة وليس داخلها؟', back: 'داخلها كان سيعيد المجموع إلى الصفر في كلّ دورة، فلا تبقى إلّا القيمة الأخيرة.' },
    { front: 'في السطر `for price in prices:`، ماذا يحدث للسعر القديم في كلّ دورة؟', back: 'يُستبدل. لا يحمل الاسم إلّا أحدث قيمة.' },
    { front: 'ما الفرق بين = في الرياضيات و = في بايثون؟', back: 'في الرياضيات تقول إنّ الطرفين متساويان. في بايثون تحفظ الطرف الأيمن في الاسم على اليسار.' },
  ],
};

const ru: Words = {
  title: 'Что на самом деле делает цикл?',
  hook: ['Загадка', 'Строка, которая не может быть верной',
    '{line} Сумма равна сумме плюс три. В математике такое невозможно: ни одно число не больше самого себя на три. И всё же эта строка стоит в бесчисленных программах, и она работает. Так что же она говорит на самом деле?'],
  first: ['Круг за кругом', 'Первый круг',
    'Вот список покупок. {run l1} Три цены {run l2 total=0} и сумма, которая начинается с нуля. {run l3 price=3} Цикл берёт первую цену, три. А вот и наша странная строка. {l4} Её читают справа: берём сумму, ноль, прибавляем цену, три. {run l4 total=3} И только потом кладём ответ обратно в сумму.'],
  second: ['И ещё раз',
    'Цикл прыгает обратно наверх. {run l3 price=5} Цена теперь пять, а тройка исчезла, потому что имя хранит только одну вещь. {l4} Но посмотрите на сумму. Она всё ещё помнит первый круг.'],
  ask: ['Ваш ход', 'Строка выполняется второй раз. Чему равна сумма?', 'Та же строка сейчас выполнится снова. Какой станет сумма?',
    'Так было бы, если бы строка говорила: сумма — это цена. Но она сначала берёт то, что уже есть в сумме, и только потом прибавляет пять.',
    'Тройка всё ещё была там, и к ней добавилась пятёрка. Так сумма и растёт.',
    'Это сумма всего списка. Последнюю цену цикл ещё не взял.'],
  end: ['До конца списка',
    '{run l4 total=8} Три и пять — восемь. {run l3 price=2} Последняя цена — два, {run l4 total=10} и получается десять. {run l3} Теперь цикл ищет ещё одну цену. Её нет, и он закончен. {run l5 print=10} И только сейчас, один раз, печатается результат.'],
  signs: ['Знак равенства', 'Один знак, два смысла', 'В математике', 'В Python',
    ['Обе стороны равны', 'Положить правую сторону в имя слева'], ['Это верно или неверно', 'Это действие'], ['Стороны можно поменять', 'Имя должно стоять слева'],
    'Почему же это работает? {x1} В математике знак говорит, что две стороны равны. В Питоне это приказ: вычислить правую сторону и сохранить её слева. {x2} Приказ не бывает верным или неверным. Его выполняют. {x3} И перевернуть его нельзя, потому что хранить что-то может только имя.'],
  trap: ['Ловушка', 'Одна строка не на своём месте',
    'Та же программа, но ноль переехал внутрь цикла. {run l3 total=0} Начинается хорошо: {run l4 total=3} три, как и раньше. {run l2 price=5} Второй круг. {run l3 total=0} Ноль приходит снова и стирает тройку. {run l4 total=5} Каждый круг начинается с пустого места. {run end print=2} Поэтому в конце остаётся только последняя цена.'],
  recap: ['Запомнить', 'Что делает цикл', 'Сначала правая сторона, потом сохранить слева', 'Имя хранит одно значение, самое новое', 'Что должно пережить круги, начинается до цикла',
    'Сумма равна сумме плюс три: теперь это уже не загадка. {r1} Сначала вычисляется правая сторона, потом она сохраняется. {r2} Имя знает только своё последнее значение. {r3} Поэтому то, что должно пережить все круги, начинается до цикла. А если цикл вас удивил, не смотрите на него в упор. Сыграйте его, круг за кругом.'],
  cards: [
    { front: 'Что делает `total = total + 3` в Python?', back: 'Вычисляет правую сторону, старую сумму плюс 3, и сохраняет ответ под именем total.' },
    { front: 'Почему `total = 0` стоит до цикла, а не внутри?', back: 'Внутри он обнулял бы сумму на каждом круге, и осталось бы только последнее значение.' },
    { front: 'В строке `for price in prices:` что происходит со старой ценой на каждом круге?', back: 'Она заменяется. Имя хранит только самое новое значение.' },
    { front: 'Чем = в математике отличается от = в Python?', back: 'В математике он говорит, что две стороны равны. В Python он сохраняет правую сторону под именем слева.' },
  ],
};

export const LOOP_LESSON: Record<Locale, LessonDraft> = { en: lesson(en), he: lesson(he), ar: lesson(ar), ru: lesson(ru) };
/** A program that runs, the question about it, and the end of it, as the AI should write them. */
export const CODE_EXAMPLE = LOOP_LESSON.en.scenes.slice(1, 5);
