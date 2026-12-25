// Texts of "Lines in order". The reasons for errors and what a step does come from the page "Code, step by step".
import type { Locale } from '@shared/locales';
import type { LineKind, LinePart, Slip } from '@shared/lines';

export interface LinesTexts {
  part: string; parts: Record<LinePart, string>;
  step: (i: number, n: number) => string; again1: string;
  /** What the program should do. Numbers from the program stand in {…}, code in `…`. */
  tasks: Record<LineKind, string>;
  wanted: string; got: string; nothing: string;
  how: string; extra: string; program: string; pile: string; empty: string; noneLeft: string;
  /** What a placed line says to a screen reader. */
  placed: (text: string, n: number, depth: number) => string; mark: string;
  tools: string; up: string; down: string; into: string; out: string; back: string;
  run: string; right: string; anyOrder: string;
  more: (got: number, want: number) => string; fewer: (got: number, want: number) => string; other: (n: number) => string;
  /** Why Python can't read a line; the sentence before it names the line. */
  slips: Record<Slip, string>; silent: string;
  watch: string; prev: string; next: string; close: string; help: string;
  onward: string; result: string; done: (right: number, all: number) => string; doneBody: Record<LinePart, string>; then: Record<LinePart, string>; again: string;
}

export const LINES_TEXTS: Record<Locale, LinesTexts> = {
  en: {
    part: 'What it’s about', parts: { order: 'Order', repeat: 'Loops', choose: 'If', make: 'Functions' },
    step: (i, n) => `Program ${i} of ${n}`, again1: 'This one again, with other numbers',
    tasks: {
      add: 'Start with {a}, add {b} and print the result.', twice: 'Print {a}. Then double it and print it again.', cost: 'Work out what {a} tickets cost at {b} each, and print it.',
      steps: 'Start with {a}. First take away {b}, then multiply by {c}. Print the result.', swap: '`a` is {a} and `b` is {b}. Swap the two and print them.',
      upTo: 'Print the numbers from 0 to {n}, each on its own line.', sum: 'Add up the numbers from 1 to {n}. Print only the sum at the end.', running: 'Add up the numbers from 1 to {n}, and print the sum after every step.',
      down: 'Count down from {n} to 1.', stairs: 'Print stairs of stars, {n} steps high.',
      child: 'A ticket costs {p}. Under 13 it costs {h}. Print the price for someone aged {a} and for someone aged {b}.', halfOrTriple: 'Is {n} even? Then halve it. If not, multiply it by 3. Print the result.',
      largest: 'Find the biggest number in the list and print it.', evens: 'Count how many numbers in the list are even.', stars: 'Count from 1 to {n}, but print a star instead of every third number.',
      double: 'Write a function that doubles a number, and use it for {a}.', areas: 'Write a function for the area of a rectangle. Use it twice and print both areas together.',
      most: 'Write a function that finds the biggest number in a list. Print what it gives back.', row: 'Write a function that prints a row of stars. Use it for {a}, {b} and {a} again.', upwards: 'This function calls itself. Make it count up from 1 to {n}.',
    },
    wanted: 'It should print', got: 'It prints', nothing: 'nothing',
    how: 'Tap the lines in the order in which Python should run them.', extra: 'One line is too many.', program: 'Your program', pile: 'The lines', empty: 'The first line goes here.', noneLeft: 'All lines are in the program.',
    placed: (text, n, depth) => `Line ${n}: ${text}${depth ? `, ${depth} in` : ''}`, mark: 'Tap a line to move it.',
    tools: 'Move the marked line', up: 'Up', down: 'Down', into: 'Move in', out: 'Move out', back: 'Take it out',
    run: 'Run it', right: 'That’s what it should print!', anyOrder: 'I would have written it in another order. Yours works just as well.',
    more: (g, w) => `It prints ${g} lines, but ${w === 1 ? 'only one was' : `${w} were`} wanted. Does \`print\` stand inside something that repeats?`, fewer: (g, w) => `It prints ${g === 1 ? 'only one line' : `only ${g} lines`}, but ${w} were wanted. Should \`print\` be repeated?`, other: (n) => (n === 1 ? 'The first number it prints is a different one.' : `Line ${n} of what it prints is different.`),
    slips: { empty: 'It opens something, so at least one line has to stand further in under it.', jump: 'It stands further in than the line above allows. Only a line with a colon at its end opens something.', else: '`else` needs an `if` before it that starts at the same place.', return: '`return` only works inside a function, further in under `def`.' },
    silent: 'It ran, but never got to a `print`. What stands inside a function only happens when the function is called.',
    watch: 'Watch it run', prev: 'Back', next: 'Next step', close: 'Back to my lines', help: 'Put one line right for me',
    onward: 'Next program', result: 'See the result', done: (r, n) => (r === n ? `All ${n} on the first try!` : `${r} of ${n} on the first try`),
    doneBody: { order: 'Python runs one line after the other, and a name only knows what it was given last.', repeat: 'What stands further in is repeated. What stands at the edge happens once.', choose: 'What stands further in only happens if the line above it is true.', make: 'A function does nothing until it is called, and `return` ends it.' },
    then: { order: 'On to loops', repeat: 'On to if', choose: 'On to functions', make: 'Back to order' }, again: 'Five new ones',
  },
  he: {
    part: 'הנושא', parts: { order: 'סדר', repeat: 'לולאות', choose: 'תנאים', make: 'פונקציות' },
    step: (i, n) => `תוכנית ${i} מתוך ${n}`, again1: 'שוב זאת, עם מספרים אחרים',
    tasks: {
      add: 'מתחילים ב־{a}, מוסיפים {b} ומדפיסים את התוצאה.', twice: 'מדפיסים {a}. אחר כך מכפילים פי 2 ומדפיסים שוב.', cost: 'מחשבים כמה עולים {a} כרטיסים, {b} לכל אחד, ומדפיסים.',
      steps: 'מתחילים ב־{a}. קודם מחסרים {b}, ואז כופלים ב־{c}. מדפיסים את התוצאה.', swap: '`a` הוא {a} ו־`b` הוא {b}. מחליפים ביניהם ומדפיסים.',
      upTo: 'מדפיסים את המספרים מ־0 עד {n}, כל אחד בשורה משלו.', sum: 'מחברים את המספרים מ־1 עד {n}. מדפיסים רק את הסכום, בסוף.', running: 'מחברים את המספרים מ־1 עד {n}, ומדפיסים את הסכום אחרי כל צעד.',
      down: 'סופרים לאחור מ־{n} עד 1.', stairs: 'מדפיסים מדרגות של כוכביות, בגובה {n}.',
      child: 'כרטיס עולה {p}. מתחת לגיל 13 הוא עולה {h}. מדפיסים את המחיר למי שבגיל {a} ולמי שבגיל {b}.', halfOrTriple: '{n} הוא זוגי? אז מחלקים אותו ב־2. אם לא, כופלים ב־3. מדפיסים את התוצאה.',
      largest: 'מוצאים את המספר הגדול ביותר ברשימה ומדפיסים אותו.', evens: 'סופרים כמה מספרים זוגיים יש ברשימה.', stars: 'סופרים מ־1 עד {n}, אבל במקום כל מספר שלישי מדפיסים כוכבית.',
      double: 'כותבים פונקציה שמכפילה מספר פי 2, ומשתמשים בה עבור {a}.', areas: 'כותבים פונקציה לשטח של מלבן. משתמשים בה פעמיים ומדפיסים את שני השטחים ביחד.',
      most: 'כותבים פונקציה שמוצאת את המספר הגדול ביותר ברשימה. מדפיסים את מה שהיא מחזירה.', row: 'כותבים פונקציה שמדפיסה שורה של כוכביות. משתמשים בה עבור {a}, {b} ושוב {a}.', upwards: 'הפונקציה הזאת קוראת לעצמה. גרמו לה לספור מ־1 עד {n}.',
    },
    wanted: 'צריך להדפיס', got: 'מודפס', nothing: 'כלום',
    how: 'הקישו על השורות לפי הסדר שבו Python צריך להריץ אותן.', extra: 'יש שורה אחת מיותרת.', program: 'התוכנית שלכם', pile: 'השורות', empty: 'כאן תעמוד השורה הראשונה.', noneLeft: 'כל השורות בתוכנית.',
    placed: (text, n, depth) => `שורה ${n}: ${text}${depth ? `, ${depth} פנימה` : ''}`, mark: 'הקישו על שורה כדי להזיז אותה.',
    tools: 'להזיז את השורה המסומנת', up: 'למעלה', down: 'למטה', into: 'פנימה', out: 'החוצה', back: 'להוציא',
    run: 'להריץ', right: 'זה בדיוק מה שצריך להדפיס!', anyOrder: 'אפשר גם בסדר אחר. שלכם עובד לא פחות טוב.',
    more: (g, w) => `מודפסות ${g} שורות, אבל צריך ${w === 1 ? 'רק אחת' : w}. האם \`print\` עומד בתוך משהו שחוזר על עצמו?`, fewer: (g, w) => `${g === 1 ? 'מודפסת רק שורה אחת' : `מודפסות רק ${g} שורות`}, אבל צריך ${w}. אולי \`print\` צריך לחזור על עצמו?`, other: (n) => (n === 1 ? 'כבר השורה הראשונה שמודפסת שונה.' : `שורה ${n} ממה שמודפס שונה.`),
    slips: { empty: 'היא פותחת משהו, ולכן לפחות שורה אחת צריכה לעמוד מתחתיה, פנימה.', jump: 'היא עומדת יותר מדי פנימה. רק שורה שמסתיימת בנקודתיים פותחת משהו.', else: 'לפני `else` צריך `if` שמתחיל באותו מקום.', return: '`return` עובד רק בתוך פונקציה: פנימה, מתחת ל־`def`.' },
    silent: 'התוכנית רצה, אבל לא הגיעה ל־`print`. מה שעומד בתוך פונקציה קורה רק כשקוראים לה.',
    watch: 'לראות איך זה רץ', prev: 'אחורה', next: 'לצעד הבא', close: 'חזרה לשורות שלי', help: 'לשים שורה אחת במקומה בשבילי',
    onward: 'לתוכנית הבאה', result: 'לתוצאה', done: (r, n) => (r === n ? `כל ה־${n} בניסיון הראשון!` : `${r} מתוך ${n} בניסיון הראשון`),
    doneBody: { order: 'Python מריץ שורה אחרי שורה, ושם זוכר רק את מה שקיבל אחרון.', repeat: 'מה שעומד פנימה חוזר על עצמו. מה שעומד בקצה קורה פעם אחת.', choose: 'מה שעומד פנימה קורה רק אם השורה שמעליו נכונה.', make: 'פונקציה לא עושה כלום עד שקוראים לה, ו־`return` מסיים אותה.' },
    then: { order: 'ללולאות', repeat: 'לתנאים', choose: 'לפונקציות', make: 'חזרה לסדר' }, again: 'חמש חדשות',
  },
  ar: {
    part: 'الموضوع', parts: { order: 'الترتيب', repeat: 'الحلقات', choose: 'الشروط', make: 'الدوال' },
    step: (i, n) => `البرنامج ${i} من ${n}`, again1: 'هذا مرة أخرى بأعداد مختلفة',
    tasks: {
      add: 'ابدأ بالعدد {a}، ثم أضف {b} واطبع الناتج.', twice: 'اطبع {a}، ثم ضاعفه واطبعه مرة أخرى.', cost: 'احسب ثمن {a} تذاكر، ثمن الواحدة {b}، ثم اطبعه.',
      steps: 'ابدأ بالعدد {a}. اطرح {b} أولًا، ثم اضرب في {c}. اطبع الناتج.', swap: 'قيمة `a` هي {a} وقيمة `b` هي {b}. بدّل بينهما ثم اطبعهما.',
      upTo: 'اطبع الأعداد من 0 إلى {n}، كل عدد في سطر.', sum: 'اجمع الأعداد من 1 إلى {n}، واطبع المجموع فقط في النهاية.', running: 'اجمع الأعداد من 1 إلى {n}، واطبع المجموع بعد كل خطوة.',
      down: 'عُدّ تنازليًا من {n} إلى 1.', stairs: 'اطبع درجًا من النجوم ارتفاعه {n}.',
      child: 'ثمن التذكرة {p}، ولمن عمره أقل من 13 ثمنها {h}. اطبع الثمن لمن عمره {a} ثم لمن عمره {b}.', halfOrTriple: 'هل {n} زوجي؟ إذن اقسمه على 2، وإلا فاضربه في 3. اطبع الناتج.',
      largest: 'جد أكبر عدد في القائمة واطبعه.', evens: 'عُدّ الأعداد الزوجية في القائمة.', stars: 'عُدّ من 1 إلى {n}، لكن اطبع نجمة بدل كل ثالث عدد.',
      double: 'اكتب دالة تضاعف عددًا، واستعملها مع {a}.', areas: 'اكتب دالة لمساحة المستطيل. استعملها مرتين واطبع مجموع المساحتين.',
      most: 'اكتب دالة تجد أكبر عدد في قائمة. اطبع ما تعيده.', row: 'اكتب دالة تطبع صفًا من النجوم. استعملها مع {a} ثم {b} ثم {a} مرة أخرى.', upwards: 'هذه الدالة تستدعي نفسها. اجعلها تعدّ من 1 إلى {n}.',
    },
    wanted: 'المطلوب طباعته', got: 'يطبع', nothing: 'لا شيء',
    how: 'اضغط على الأسطر بالترتيب الذي ينفذها به Python.', extra: 'هناك سطر زائد.', program: 'برنامجك', pile: 'الأسطر', empty: 'هنا مكان السطر الأول.', noneLeft: 'كل الأسطر في البرنامج.',
    placed: (text, n, depth) => `السطر ${n}: ${text}${depth ? `، إلى الداخل ${depth}` : ''}`, mark: 'اضغط على سطر لتحرّكه.',
    tools: 'حرّك السطر المحدد', up: 'إلى أعلى', down: 'إلى أسفل', into: 'إلى الداخل', out: 'إلى الخارج', back: 'أخرجه',
    run: 'شغّله', right: 'هذا هو المطلوب طباعته!', anyOrder: 'كنت سأكتبه بترتيب آخر، وترتيبك صحيح أيضًا.',
    more: (g, w) => `عدد الأسطر المطبوعة ${g}، والمطلوب ${w}. هل \`print\` داخل شيء يتكرر؟`, fewer: (g, w) => `عدد الأسطر المطبوعة ${g} فقط، والمطلوب ${w}. هل يجب أن يتكرر \`print\`؟`, other: (n) => (n === 1 ? 'السطر الأول المطبوع مختلف عن المطلوب.' : `السطر المطبوع رقم ${n} مختلف عن المطلوب.`),
    slips: { empty: 'هذا السطر يفتح شيئًا، فلا بد من سطر واحد على الأقل تحته إلى الداخل.', jump: 'هذا السطر إلى الداخل أكثر مما يسمح به السطر الذي فوقه. لا يفتح شيئًا إلا سطر ينتهي بنقطتين.', else: 'يحتاج `else` إلى `if` قبله يبدأ من المكان نفسه.', return: 'لا يعمل `return` إلا داخل دالة، إلى الداخل تحت `def`.' },
    silent: 'عمل البرنامج، لكنه لم يصل إلى `print`. ما هو داخل الدالة لا يحدث إلا عند استدعائها.',
    watch: 'شاهده وهو يعمل', prev: 'السابق', next: 'الخطوة التالية', close: 'عد إلى أسطرك', help: 'ضع لي سطرًا في مكانه',
    onward: 'البرنامج التالي', result: 'شاهد النتيجة', done: (r, n) => (r === n ? `كلها من أول محاولة: ${n} من ${n}!` : `${r} من ${n} من أول محاولة`),
    doneBody: { order: 'ينفذ Python سطرًا بعد سطر، والاسم لا يعرف إلا آخر قيمة أخذها.', repeat: 'ما هو إلى الداخل يتكرر، وما هو عند الحافة يحدث مرة واحدة.', choose: 'ما هو إلى الداخل لا يحدث إلا إذا كان السطر الذي فوقه صحيحًا.', make: 'لا تفعل الدالة شيئًا حتى تُستدعى، و`return` ينهيها.' },
    then: { order: 'إلى الحلقات', repeat: 'إلى الشروط', choose: 'إلى الدوال', make: 'عد إلى الترتيب' }, again: 'خمسة برامج جديدة',
  },
  ru: {
    part: 'Тема', parts: { order: 'Порядок', repeat: 'Циклы', choose: 'Условия', make: 'Функции' },
    step: (i, n) => `Программа ${i} из ${n}`, again1: 'Ещё раз эта, с другими числами',
    tasks: {
      add: 'Начните с {a}, прибавьте {b} и напечатайте результат.', twice: 'Напечатайте {a}. Потом удвойте и напечатайте ещё раз.', cost: 'Посчитайте, сколько стоят билеты: {a} шт. по {b}. Напечатайте ответ.',
      steps: 'Начните с {a}. Сначала вычтите {b}, потом умножьте на {c}. Напечатайте результат.', swap: '`a` равно {a}, а `b` равно {b}. Поменяйте их местами и напечатайте.',
      upTo: 'Напечатайте числа от 0 до {n}, каждое на своей строке.', sum: 'Сложите числа от 1 до {n}. Напечатайте только сумму, в конце.', running: 'Складывайте числа от 1 до {n} и печатайте сумму после каждого шага.',
      down: 'Посчитайте назад от {n} до 1.', stairs: 'Напечатайте лестницу из звёздочек, высота {n}.',
      child: 'Билет стоит {p}, а до 13 лет он стоит {h}. Напечатайте цену для возраста {a} и для возраста {b}.', halfOrTriple: 'Число {n} чётное? Тогда разделите его на 2. Если нет, умножьте на 3. Напечатайте результат.',
      largest: 'Найдите в списке самое большое число и напечатайте его.', evens: 'Посчитайте, сколько в списке чётных чисел.', stars: 'Считайте от 1 до {n}, но вместо каждого третьего числа печатайте звёздочку.',
      double: 'Напишите функцию, которая удваивает число, и вызовите её для {a}.', areas: 'Напишите функцию для площади прямоугольника. Вызовите её дважды и напечатайте обе площади вместе.',
      most: 'Напишите функцию, которая находит в списке самое большое число. Напечатайте то, что она вернёт.', row: 'Напишите функцию, которая печатает ряд звёздочек. Вызовите её для {a}, {b} и снова {a}.', upwards: 'Эта функция вызывает сама себя. Пусть она считает от 1 до {n}.',
    },
    wanted: 'Нужно напечатать', got: 'Печатает', nothing: 'ничего',
    how: 'Нажимайте на строки в том порядке, в котором Python должен их выполнить.', extra: 'Одна строка лишняя.', program: 'Ваша программа', pile: 'Строки', empty: 'Здесь будет первая строка.', noneLeft: 'Все строки в программе.',
    placed: (text, n, depth) => `Строка ${n}: ${text}${depth ? `, отступ ${depth}` : ''}`, mark: 'Нажмите на строку, чтобы сдвинуть её.',
    tools: 'Сдвинуть отмеченную строку', up: 'Вверх', down: 'Вниз', into: 'Внутрь', out: 'Наружу', back: 'Убрать',
    run: 'Запустить', right: 'Именно это и нужно было напечатать!', anyOrder: 'У меня был бы другой порядок. Ваш работает ничуть не хуже.',
    more: (g, w) => `Напечатано строк: ${g}, а нужно: ${w}. Не стоит ли \`print\` внутри того, что повторяется?`, fewer: (g, w) => `Напечатано строк: всего ${g}, а нужно: ${w}. Может быть, \`print\` должен повторяться?`, other: (n) => (n === 1 ? 'Уже первая напечатанная строка другая.' : `Напечатанная строка ${n} другая.`),
    slips: { empty: 'Она что-то открывает, поэтому под ней хотя бы одна строка должна быть сдвинута внутрь.', jump: 'Она сдвинута дальше, чем позволяет строка над ней. Открывает только строка с двоеточием на конце.', else: 'Перед `else` нужен `if`, который начинается на том же месте.', return: '`return` работает только внутри функции, со сдвигом под `def`.' },
    silent: 'Программа сработала, но до `print` не дошла. То, что внутри функции, происходит только при её вызове.',
    watch: 'Посмотреть, как она работает', prev: 'Назад', next: 'Следующий шаг', close: 'Назад к моим строкам', help: 'Поставить одну строку за меня',
    onward: 'Следующая программа', result: 'К результату', done: (r, n) => (r === n ? `С первой попытки: все ${n}!` : `С первой попытки: ${r} из ${n}`),
    doneBody: { order: 'Python выполняет строку за строкой, и имя помнит только то, что получило последним.', repeat: 'То, что сдвинуто внутрь, повторяется. То, что стоит у края, происходит один раз.', choose: 'То, что сдвинуто внутрь, происходит, только если строка над ним верна.', make: 'Функция ничего не делает, пока её не вызовут, а `return` её заканчивает.' },
    then: { order: 'К циклам', repeat: 'К условиям', choose: 'К функциям', make: 'Назад к порядку' }, again: 'Пять новых',
  },
};
