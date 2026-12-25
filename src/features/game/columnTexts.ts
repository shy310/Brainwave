import type { Bug, ColumnPart, Slip } from '@shared/columns';
import type { Locale } from '@shared/locales';

/** A sum or a number inside a sentence, which reads from left to right in every language. */
const l = (s: string | number) => `\u2066${s}\u2069`;
export const SIGN: Record<Locale, Record<ColumnPart, string>> = {
  en: { add: '+', take: '−', times: '×', divide: '÷' }, he: { add: '+', take: '−', times: '×', divide: ':' },
  ar: { add: '+', take: '−', times: '×', divide: '÷' }, ru: { add: '+', take: '−', times: '·', divide: ':' },
};
/** What the sentences need about the place that is being filled. `v`: what the column comes to; `n`: the number that is shared out. */
export interface Here { x: number; y: number; over: number; v: number; n: number; b: number; fits: number; given: number; right: number; sum: string }

export interface ColumnTexts {
  part: string; parts: Record<ColumnPart, string>; cols: [string, string, string, string];
  step: (n: number, all: number) => string; board: string; keys: string; open: string;
  /** What to think about now. */
  ask: { column: (h: Here) => string; over: (h: Here) => string; take: (h: Here) => string; fits: (h: Here) => string; left: (h: Here) => string };
  slips: Record<Slip, (h: Here) => string>; notNeeded: (h: Here) => string; told: (n: number) => string; opened: string;
  look: string; lookHow: string; colLabel: (col: string, written: number) => string; colFine: string; earlier: string;
  bugs: Record<Bug, string>; caught: string; shown: string; really: (sum: string) => string;
  yes: string; rough: (sum: string) => string; back: (sum: string) => string;
  next: string; say: string; stop: string; done: string; doneBody: Record<ColumnPart, string>; again: string; then: Record<ColumnPart, string>;
}

export const COLUMN_TEXTS: Record<Locale, ColumnTexts> = {
  en: {
    part: 'What to practise', parts: { add: 'Add', take: 'Take away', times: 'Multiply', divide: 'Divide' }, cols: ['Ones', 'Tens', 'Hundreds', 'Thousands'],
    step: (n, all) => `${n} of ${all}`, board: 'The sum', keys: 'Write a number', open: 'Open a ten',
    ask: {
      column: (h) => `How much is ${h.sum}? Write only the ones of it here.`, over: (h) => `${h.sum} = ${h.v}. What goes over to the next column?`,
      take: (h) => `How much is ${h.sum}?`, fits: (h) => `How many times does ${h.b} fit into ${h.n}?`, left: (h) => `${h.sum} = ${h.fits * h.b}. How much of ${h.n} is left?`,
    },
    slips: {
      swapTens: (h) => `It makes ${h.v}. That’s ${h.given} tens and some ones. The ones stay here, the tens go over.`,
      forgotOver: (h) => `There’s a small ${h.over} above this column. It counts too.`,
      overFirst: (h) => `Multiply first: ${h.x} × ${h.y}. Then add the ${h.over} from above.`,
      overOnes: (h) => `The ${h.given} is already written below. From ${h.v}, the tens go over.`,
      upside: (h) => `That would be ${h.y} − ${h.x}. But you have ${h.x} and want to take away ${h.y}. That’s too little. Open a ten!`,
      zero: (h) => `${h.x} is too little to take away ${h.y}. But there’s more in the next column. Open a ten!`,
      closed: (h) => `${h.x} is too little to take away ${h.y}. Open a ten first.`,
      stillOld: (h) => `This column gave one away. It has only ${h.x} left.`,
      tooMany: (h) => `${h.given} × ${h.b} = ${h.given * h.b}. That’s more than ${h.n}. Try a smaller number.`,
      fitsMore: (h) => `${h.given} × ${h.b} = ${h.given * h.b}. Then ${h.n - h.given * h.b} are left, and ${h.b} fits in there once more.`,
      noZero: (h) => `${h.b} doesn’t fit into ${h.n} at all. Zero times! Write that down, or the other digits move to the wrong place.`,
      leftBig: (h) => `If ${h.given} were left, ${h.b} would fit once more. Take ${h.fits * h.b} away from ${h.n}.`,
      count: () => 'Not quite. Count once more.',
    },
    notNeeded: (h) => `No need: you can take ${h.y} away from ${h.x}.`, told: (n) => `A ${n} goes here.`, opened: 'One ten opened: that’s ten ones more here, and one less there.',
    look: 'Wave did this one. Something’s wrong!', lookHow: 'Start at the ones. Tap the first column that’s wrong.', colLabel: (c, n) => `${c}: ${n} is written there`, colFine: 'This column is right.', earlier: 'It goes wrong earlier. Look further to the right.',
    bugs: { forgotOver: 'Wave forgot what goes over to the next column.', upside: 'Wave always took the smaller digit from the bigger one. But the upper number has to give, not the lower one.', stillOld: 'Wave opened a ten, and then forgot that this column has one less now.' },
    caught: 'You found it!', shown: 'It goes wrong here.', really: (s) => `Really it’s ${s}.`,
    yes: 'Yes!', rough: (s) => `Can that be? About ${s}. It fits.`, back: (s) => `Check it backwards: ${s}. It fits.`,
    next: 'Next', say: 'Read it to me', stop: 'Stop reading', done: 'All worked out!',
    doneBody: { add: 'Ten ones make one ten. That’s why something goes over to the next column.', take: 'When a column has too little, it gets a ten from the next one. Then that one has one less.', times: 'Multiply first, then add what came over.', divide: 'Fits, take away, bring down. And when it doesn’t fit: write a zero.' },
    again: 'Once more', then: { add: 'On to taking away', take: 'On to multiplying', times: 'On to dividing', divide: 'On to adding' },
  },
  he: {
    part: 'מה לתרגל', parts: { add: 'חיבור', take: 'חיסור', times: 'כפל', divide: 'חילוק' }, cols: ['אחדות', 'עשרות', 'מאות', 'אלפים'],
    step: (n, all) => `${n} מתוך ${all}`, board: 'התרגיל', keys: 'לכתוב מספר', open: 'לפרוט עשרת',
    ask: {
      column: (h) => `כמה זה ${l(h.sum)}? כאן כותבים רק את האחדות של התוצאה.`, over: (h) => `${l(`${h.sum} = ${h.v}`)}. מה עובר לטור הבא?`,
      take: (h) => `כמה זה ${l(h.sum)}?`, fits: (h) => `כמה פעמים ${h.b} נכנס ב־${h.n}?`, left: (h) => `${l(`${h.sum} = ${h.fits * h.b}`)}. כמה נשאר מ־${h.n}?`,
    },
    slips: {
      swapTens: (h) => `יוצא ${h.v}. ${h.given} זה מספר העשרות. האחדות נשארות כאן, והעשרות עוברות הלאה.`,
      forgotOver: (h) => `מעל הטור הזה יש ${h.over} קטן. גם הוא נחשב.`,
      overFirst: (h) => `קודם כופלים: ${l(`${h.x} × ${h.y}`)}. אחר כך מוסיפים את ה־${h.over} שלמעלה.`,
      overOnes: (h) => `ה־${h.given} כבר כתוב למטה. מתוך ${h.v} עוברות העשרות.`,
      upside: (h) => `זה ${l(`${h.y} − ${h.x}`)}. אבל יש ${h.x} וצריך להוריד ${h.y}. זה לא מספיק. צריך לפרוט עשרת!`,
      zero: (h) => `${h.x} לא מספיק כדי להוריד ${h.y}. אבל בטור הבא יש עוד. צריך לפרוט עשרת!`,
      closed: (h) => `${h.x} לא מספיק כדי להוריד ${h.y}. קודם פורטים עשרת.`,
      stillOld: (h) => `הטור הזה כבר נתן אחד. נשאר בו רק ${h.x}.`,
      tooMany: (h) => `${l(`${h.given} × ${h.b} = ${h.given * h.b}`)}. זה יותר מ־${h.n}. נסו מספר קטן יותר.`,
      fitsMore: (h) => `${l(`${h.given} × ${h.b} = ${h.given * h.b}`)}. נשאר ${h.n - h.given * h.b}, ו־${h.b} נכנס שם עוד פעם.`,
      noZero: (h) => `${h.b} לא נכנס ב־${h.n} בכלל. אפס פעמים! צריך לכתוב את האפס, אחרת שאר הספרות זזות למקום לא נכון.`,
      leftBig: (h) => `אם היה נשאר ${h.given}, אז ${h.b} היה נכנס עוד פעם. הורידו ${h.fits * h.b} מ־${h.n}.`,
      count: () => 'לא בדיוק. חשבו עוד פעם.',
    },
    notNeeded: (h) => `אין צורך: אפשר להוריד ${h.y} מ־${h.x}.`, told: (n) => `כאן כותבים ${n}.`, opened: 'פרטנו עשרת: כאן יש עוד עשר אחדות, ושם יש אחד פחות.',
    look: 'את זה Wave פתר. משהו לא נכון!', lookHow: 'מתחילים מהאחדות. לחצו על הטור הראשון שיש בו טעות.', colLabel: (c, n) => `${c}: כתוב שם ${n}`, colFine: 'הטור הזה נכון.', earlier: 'הטעות מתחילה קודם. הסתכלו יותר ימינה.',
    bugs: { forgotOver: 'Wave שכח מה שעובר לטור הבא.', upside: 'Wave תמיד הוריד את הספרה הקטנה מהגדולה. אבל המספר העליון הוא זה שנותן, לא התחתון.', stillOld: 'Wave פרט עשרת, ואז שכח שבטור הזה יש עכשיו אחד פחות.' },
    caught: 'מצאתם!', shown: 'כאן זה משתבש.', really: (s) => `באמת יוצא ${l(s)}.`,
    yes: 'נכון!', rough: (s) => `זה הגיוני? בערך ${l(s)}. מתאים.`, back: (s) => `בודקים הפוך: ${l(s)}. מתאים.`,
    next: 'הבא', say: 'להקריא לי', stop: 'להפסיק להקריא', done: 'הכול פתור!',
    doneBody: { add: 'עשר אחדות הן עשרת אחת. בגלל זה משהו עובר לטור הבא.', take: 'כשבטור יש פחות מדי, הוא מקבל עשרת מהטור הבא. ואז שם יש אחד פחות.', times: 'קודם כופלים, ואז מוסיפים את מה שעבר.', divide: 'כמה נכנס, מה נשאר, מורידים ספרה. וכשלא נכנס: כותבים אפס.' },
    again: 'עוד פעם', then: { add: 'ממשיכים לחיסור', take: 'ממשיכים לכפל', times: 'ממשיכים לחילוק', divide: 'ממשיכים לחיבור' },
  },
  ar: {
    part: 'على ماذا تتدرّب', parts: { add: 'الجمع', take: 'الطرح', times: 'الضرب', divide: 'القسمة' }, cols: ['الآحاد', 'العشرات', 'المئات', 'الآلاف'],
    step: (n, all) => `${n} من ${all}`, board: 'المسألة', keys: 'اكتب رقمًا', open: 'افتح عشرة',
    ask: {
      column: (h) => `كم يساوي ${l(h.sum)}؟ اكتب هنا آحاد الناتج فقط.`, over: (h) => `${l(`${h.sum} = ${h.v}`)}. ما الذي ينتقل إلى العمود التالي؟`,
      take: (h) => `كم يساوي ${l(h.sum)}؟`, fits: (h) => `كم مرة يدخل ${h.b} في ${h.n}؟`, left: (h) => `${l(`${h.sum} = ${h.fits * h.b}`)}. كم يبقى من ${h.n}؟`,
    },
    slips: {
      swapTens: (h) => `الناتج ${h.v}. الرقم ${h.given} هو عدد العشرات. الآحاد تبقى هنا، والعشرات تنتقل.`,
      forgotOver: (h) => `فوق هذا العمود ${h.over} صغير. احسبه أيضًا.`,
      overFirst: (h) => `اضرب أولًا: ${l(`${h.x} × ${h.y}`)}. ثم أضف ${h.over} من الأعلى.`,
      overOnes: (h) => `الرقم ${h.given} مكتوب في الأسفل. من ${h.v} تنتقل العشرات.`,
      upside: (h) => `هذا ${l(`${h.y} − ${h.x}`)}. لكن معك ${h.x} وتريد أن تطرح ${h.y}. هذا لا يكفي. افتح عشرة!`,
      zero: (h) => `${h.x} لا يكفي لطرح ${h.y}. لكن في العمود التالي المزيد. افتح عشرة!`,
      closed: (h) => `${h.x} لا يكفي لطرح ${h.y}. افتح عشرة أولًا.`,
      stillOld: (h) => `هذا العمود أعطى واحدًا. بقي فيه ${h.x} فقط.`,
      tooMany: (h) => `${l(`${h.given} × ${h.b} = ${h.given * h.b}`)}. هذا أكثر من ${h.n}. جرّب عددًا أصغر.`,
      fitsMore: (h) => `${l(`${h.given} × ${h.b} = ${h.given * h.b}`)}. يبقى ${h.n - h.given * h.b}، و${h.b} يدخل فيه مرة أخرى.`,
      noZero: (h) => `${h.b} لا يدخل في ${h.n} أبدًا. صفر مرة! اكتب الصفر، وإلا انتقلت بقية الأرقام إلى مكان خاطئ.`,
      leftBig: (h) => `لو بقي ${h.given} لدخل ${h.b} مرة أخرى. اطرح ${h.fits * h.b} من ${h.n}.`,
      count: () => 'ليس تمامًا. احسب مرة أخرى.',
    },
    notNeeded: (h) => `لا حاجة: يمكنك أن تطرح ${h.y} من ${h.x}.`, told: (n) => `هنا يُكتب ${n}.`, opened: 'فتحنا عشرة: هنا زادت عشرة آحاد، وهناك نقص واحد.',
    look: 'هذه حلّها Wave. فيها خطأ!', lookHow: 'ابدأ من الآحاد. اضغط على أول عمود فيه خطأ.', colLabel: (c, n) => `${c}: مكتوب فيه ${n}`, colFine: 'هذا العمود صحيح.', earlier: 'يبدأ الخطأ قبل ذلك. انظر أكثر إلى اليمين.',
    bugs: { forgotOver: 'نسي Wave ما ينتقل إلى العمود التالي.', upside: 'طرح Wave دائمًا الرقم الأصغر من الأكبر. لكن العدد العلوي هو الذي يعطي، لا السفلي.', stillOld: 'فتح Wave عشرة، ثم نسي أن هذا العمود نقص واحدًا.' },
    caught: 'وجدته!', shown: 'هنا يبدأ الخطأ.', really: (s) => `الصحيح: ${l(s)}.`,
    yes: 'صحيح!', rough: (s) => `هل هذا معقول؟ تقريبًا ${l(s)}. مناسب.`, back: (s) => `نتحقق بالعكس: ${l(s)}. مناسب.`,
    next: 'التالي', say: 'اقرأ لي', stop: 'أوقف القراءة', done: 'حللتها كلها!',
    doneBody: { add: 'عشرة آحاد تساوي عشرة واحدة. لذلك ينتقل شيء إلى العمود التالي.', take: 'إذا كان في العمود أقل مما يلزم، يأخذ عشرة من العمود التالي. فينقص ذاك واحدًا.', times: 'اضرب أولًا، ثم أضف ما انتقل.', divide: 'كم مرة يدخل، كم يبقى، أنزل الرقم التالي. وإذا لم يدخل فاكتب صفرًا.' },
    again: 'مرة أخرى', then: { add: 'إلى الطرح', take: 'إلى الضرب', times: 'إلى القسمة', divide: 'إلى الجمع' },
  },
  ru: {
    part: 'Что тренировать', parts: { add: 'Плюс', take: 'Минус', times: 'Умножить', divide: 'Делить' }, cols: ['Единицы', 'Десятки', 'Сотни', 'Тысячи'],
    step: (n, all) => `${n} из ${all}`, board: 'Пример', keys: 'Написать цифру', open: 'Занять десяток',
    ask: {
      column: (h) => `Сколько будет ${h.sum}? Здесь пишут только единицы.`, over: (h) => `${h.sum} = ${h.v}. Что переходит в следующий столбик?`,
      take: (h) => `Сколько будет ${h.sum}?`, fits: (h) => `Сколько раз ${h.b} помещается в ${h.n}?`, left: (h) => `${h.sum} = ${h.fits * h.b}. Сколько осталось от ${h.n}?`,
    },
    slips: {
      swapTens: (h) => `Получается ${h.v}. ${h.given} — это десятки. Единицы остаются здесь, а десятки переходят дальше.`,
      forgotOver: (h) => `Над этим столбиком стоит маленькая цифра ${h.over}. Её тоже считают.`,
      overFirst: (h) => `Сначала умножьте: ${h.x} · ${h.y}. Потом прибавьте ${h.over} сверху.`,
      overOnes: (h) => `Цифра ${h.given} уже записана внизу. Из ${h.v} переходят десятки.`,
      upside: (h) => `Это ${h.y} − ${h.x}. Но у вас есть ${h.x}, а отнять надо ${h.y}. Не хватает. Займите десяток!`,
      zero: (h) => `${h.x} мало, чтобы отнять ${h.y}. Но в следующем столбике есть ещё. Займите десяток!`,
      closed: (h) => `${h.x} мало, чтобы отнять ${h.y}. Сначала займите десяток.`,
      stillOld: (h) => `Этот столбик уже отдал один. В нём осталось только ${h.x}.`,
      tooMany: (h) => `${h.given} · ${h.b} = ${h.given * h.b}. Это больше, чем ${h.n}. Попробуйте число поменьше.`,
      fitsMore: (h) => `${h.given} · ${h.b} = ${h.given * h.b}. Остаётся ${h.n - h.given * h.b}, и ${h.b} поместится ещё раз.`,
      noZero: (h) => `${h.b} совсем не помещается в ${h.n}. Ноль раз! Запишите ноль, иначе остальные цифры сдвинутся не на своё место.`,
      leftBig: (h) => `Если бы осталось ${h.given}, то ${h.b} поместилось бы ещё раз. Отнимите ${h.fits * h.b} от ${h.n}.`,
      count: () => 'Не совсем. Посчитайте ещё раз.',
    },
    notNeeded: (h) => `Не нужно: от ${h.x} можно отнять ${h.y}.`, told: (n) => `Здесь пишут ${n}.`, opened: 'Заняли десяток: здесь стало на десять больше, а там на один меньше.',
    look: 'Это решал Wave. Что-то не так!', lookHow: 'Начните с единиц. Нажмите на первый столбик с ошибкой.', colLabel: (c, n) => `${c}: там написано ${n}`, colFine: 'В этом столбике всё верно.', earlier: 'Ошибка раньше. Посмотрите правее.',
    bugs: { forgotOver: 'Wave забыл, что переходит в следующий столбик.', upside: 'Wave всегда отнимал меньшую цифру от большей. Но отдаёт верхнее число, а не нижнее.', stillOld: 'Wave занял десяток, а потом забыл, что в этом столбике теперь на один меньше.' },
    caught: 'Вы нашли ошибку!', shown: 'Ошибка вот здесь.', really: (s) => `На самом деле ${s}.`,
    yes: 'Верно!', rough: (s) => `Похоже на правду? Примерно ${s}. Подходит.`, back: (s) => `Проверим обратно: ${s}. Сходится.`,
    next: 'Дальше', say: 'Прочитать вслух', stop: 'Не читать', done: 'Всё решено!',
    doneBody: { add: 'Десять единиц — это один десяток. Поэтому что-то переходит в следующий столбик.', take: 'Если в столбике не хватает, он занимает десяток у следующего. И там становится на один меньше.', times: 'Сначала умножьте, потом прибавьте то, что перешло.', divide: 'Сколько раз помещается, сколько осталось, снести цифру. А если не помещается, напишите ноль.' },
    again: 'Ещё раз', then: { add: 'К вычитанию', take: 'К умножению', times: 'К делению', divide: 'К сложению' },
  },
};
