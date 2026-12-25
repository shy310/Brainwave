// Texts of "Code, step by step". Kept here, so the first download stays small.
import type { Locale } from '@shared/locales';
import type { SampleId } from '@shared/codeBoard';
import type { Missing } from '@shared/python';

export interface CodeTexts {
  title: string; subtitle: string; label: string; placeholder: string; run: string; keys: string; more: string; less: string; tabHint: string;
  give: string; samples: Record<SampleId, { title: string; dare: string }>;
  back: string; next: string; toStart: string; toEnd: string; position: string; step: (i: number, n: number) => string; change: string; program: string;
  guessFirst: string;
  /** What a step did. Code stands in `…`. */
  ready: string; call: (name: string) => string; gives: (name: string, v: string) => string; round: (v: string) => string; over: string; yes: string; no: string;
  set: (name: string, v: string) => string; from: (name: string, old: string, v: string) => string; same: (name: string, other: string) => string; keeps: (name: string, v: string) => string; prints: string; nothing: string;
  ask: { value: (name: string, n: number) => string; print: (n: number) => string; back: string; test: (what: string) => string; round: (name: string) => string };
  answer: string; noMore: string; check: string; show: string; right: string; nearly: (v: string) => string; wrong: (v: string) => string; wrongOver: string;
  asks: (what: string) => string; typed: string; send: string;
  stopped: (n: number) => string; unreadable: (n: number) => string; missing: Record<Missing, string>; other: string; unknown: (n: number) => string; long: string; empty: string; goTo: (n: number) => string;
  errors: Record<string, string>;
  end: string; score: (right: number, all: number) => string; dare: string; again: string;
  tutor: string; chatTitle: string; chatEmpty: string; starters: string[]; close: string;
}

const en: CodeTexts = {
  title: 'Code, step by step', subtitle: 'Paste your Python and run it one line at a time. You see what every variable holds, and guess what comes next.',
  label: 'Your program', placeholder: 'Type or paste Python here', run: 'Run it slowly', keys: 'Code keys', more: 'Move the line in', less: 'Move the line out', tabHint: 'Tab moves the line in. To leave this box with the keyboard, press Escape and then Tab.',
  give: 'Or take one of these',
  samples: {
    swap: { title: 'Swap two numbers. Or not?', dare: 'Make it really swap them. You need one more variable.' },
    adding: { title: 'Add up only the big ones', dare: 'Move the last line into the loop. What changes?' },
    twoNames: { title: 'One list, two names', dare: 'Write b = a.copy() in line 2. What does it print now?' },
    giveBack: { title: 'Print or return?', dare: 'Swap print for return in line 2. What is y now?' },
    typed: { title: 'Twice as old', dare: 'Put int( ) around input( ) in line 1.' },
    downToOne: { title: 'How long until 1?', dare: 'Start with 7. Guess first: more rounds or fewer?' },
    itself: { title: 'A function that calls itself', dare: 'Take out lines 2 and 3. What stops it now?' },
    broken: { title: 'Find the mistake', dare: 'You can repair it by taking out one character.' },
  },
  back: 'Back', next: 'Next step', toStart: 'To the start', toEnd: 'To the end', position: 'Where the program is', step: (i, n) => `Step ${i} of ${n}`, change: 'Change the program', program: 'The program',
  guessFirst: 'Let me guess first',
  ready: 'Nothing has run yet. The arrow shows the line that comes next.',
  call: (name) => `\`${name}\` starts. It gets its own variables.`, gives: (name, v) => `\`${name}\` is done and gives back \`${v}\`.`,
  round: (v) => `Next round: ${v}.`, over: 'Nothing left to go through. The loop is over.', yes: 'True. Python goes in.', no: 'False. Python skips this part.',
  set: (name, v) => `\`${name}\` is now \`${v}\`.`, from: (name, old, v) => `\`${name}\` goes from \`${old}\` to \`${v}\`.`, same: (name, other) => `\`${name}\` is the very same list as \`${other}\`. Change one, and both change.`,
  keeps: (name, v) => `\`${name}\` gets \`${v}\`, the value it already had.`,
  prints: 'It prints:', nothing: 'No variable changes here.',
  ask: { value: (name, n) => `What is \`${name}\` after line ${n}?`, print: (n) => `What does line ${n} print?`, back: 'What does the function give back?', test: (what) => `Is \`${what}\` true now?`, round: (name) => `What is \`${name}\` in the next round?` },
  answer: 'Your guess', noMore: 'No more rounds', check: 'Check', show: 'Show me', right: 'Yes, exactly.', nearly: (v) => `The number is right. Python writes it as \`${v}\`.`, wrong: (v) => `Not quite. It’s \`${v}\`.`, wrongOver: 'Not quite. The loop is over here.',
  asks: (what) => (what ? `The program asks: “${what}”` : 'The program waits for you to type something.'), typed: 'Your answer to the program', send: 'Enter',
  stopped: (n) => `The program stops in line ${n}.`, unreadable: (n) => `Python can’t read line ${n}.`,
  missing: { colon: 'A line that opens a block (`if`, `for`, `while`, `def`) ends with a colon `:`', indent: 'Look at the spaces at the start of the line. What belongs together starts at the same place.', bracket: 'Count the brackets. Each one that opens has to close.', quote: 'A text needs a quote mark at both ends.', equals: 'To compare, write `==`. A single `=` gives a variable a value.' },
  other: 'Something here isn’t written the way Python expects. Compare it with a line that works.',
  unknown: (n) => `Line ${n} uses something I don’t know yet. Your program may be fine: I only know the basics, such as loops, functions, lists and dictionaries.`,
  long: 'It has been running for a long time, so I stopped here. Does the loop ever end? Look at what should change in every round.', empty: 'There is nothing to run here yet.', goTo: (n) => `Go to line ${n}`,
  errors: {
    NameError: 'Python doesn’t know this name here. Is it spelled the same everywhere, and did it get a value before this line?', UnboundLocalError: 'This name is given a value later in the function, so Python treats it as the function’s own. Here it has no value yet.',
    TypeError: 'Two things don’t fit together here, for example a text and a number.', IndexError: 'There is nothing at this position. Counting starts at 0, so the last one is at the length minus 1.', KeyError: 'The dictionary has no such key.',
    ValueError: 'The kind of value fits, but not this one. `int("abc")`, for example, isn’t a number.', ZeroDivisionError: 'Nothing can be divided by 0. How did this number become 0?', AttributeError: 'This kind of value can’t do that. Is it the kind you think it is?', other: 'Here is where it broke. Look at the values: which one surprises you?',
  },
  end: 'The program is done.', score: (r, n) => `You guessed ${r} of ${n} right.`, dare: 'Now you', again: 'Once more',
  tutor: 'Ask the tutor', chatTitle: 'Ask about this step', chatEmpty: 'What surprises you here?', starters: ['Why did this happen?', 'I expected something else'], close: 'Close',
};

const he: CodeTexts = {
  title: 'קוד, צעד אחר צעד', subtitle: 'מדביקים קוד Python ומריצים שורה אחרי שורה. רואים מה יש בכל משתנה, ומנחשים מה יקרה עכשיו.',
  label: 'התוכנית שלכם', placeholder: 'כאן כותבים או מדביקים Python', run: 'להריץ לאט', keys: 'מקשי קוד', more: 'להזיז את השורה פנימה', less: 'להזיז את השורה החוצה', tabHint: 'Tab מזיז את השורה פנימה. כדי לצאת מהתיבה עם המקלדת, לוחצים Escape ואז Tab.',
  give: 'או לקחת תוכנית מוכנה',
  samples: {
    swap: { title: 'להחליף בין שני מספרים. או שלא?', dare: 'גרמו לה להחליף באמת. צריך עוד משתנה אחד.' },
    adding: { title: 'לחבר רק את הגדולים', dare: 'הכניסו את השורה האחרונה לתוך הלולאה. מה השתנה?' },
    twoNames: { title: 'רשימה אחת, שני שמות', dare: 'כתבו בשורה 2 ⁦b = a.copy()⁩. מה מודפס עכשיו?' },
    giveBack: { title: 'print או return?', dare: 'החליפו בשורה 2 את print ב־return. מה יש עכשיו ב־y?' },
    typed: { title: 'גיל כפול', dare: 'עטפו בשורה 1 את input( ) ב־int( ).' },
    downToOne: { title: 'כמה זמן עד 1?', dare: 'התחילו מ־7. קודם נחשו: יותר סיבובים או פחות?' },
    itself: { title: 'פונקציה שקוראת לעצמה', dare: 'מחקו את שורות 2 ו־3. מה עוצר אותה עכשיו?' },
    broken: { title: 'איפה הטעות?', dare: 'אפשר לתקן במחיקה של תו אחד.' },
  },
  back: 'אחורה', next: 'הצעד הבא', toStart: 'להתחלה', toEnd: 'לסוף', position: 'איפה התוכנית נמצאת', step: (i, n) => `צעד ${i} מתוך ${n}`, change: 'לשנות את התוכנית', program: 'התוכנית',
  guessFirst: 'קודם לנחש',
  ready: 'עוד לא רץ כלום. החץ מראה את השורה הבאה.',
  call: (name) => `\`${name}\` מתחילה, עם משתנים משלה.`, gives: (name, v) => `\`${name}\` סיימה ומחזירה \`${v}\`.`,
  round: (v) => `הסיבוב הבא: ${v}.`, over: 'לא נשאר על מה לעבור. הלולאה נגמרה.', yes: 'נכון (True). ⁦Python⁩ נכנסת פנימה.', no: 'לא נכון (False). ⁦Python⁩ מדלגת על החלק הזה.',
  set: (name, v) => `עכשיו \`${name}\` הוא \`${v}\`.`, from: (name, old, v) => `\`${name}\` משתנה מ־\`${old}\` ל־\`${v}\`.`, same: (name, other) => `\`${name}\` הוא בדיוק אותה רשימה כמו \`${other}\`. משנים אחד, ושניהם משתנים.`,
  keeps: (name, v) => `\`${name}\` מקבל \`${v}\`, הערך שכבר היה בו.`,
  prints: 'מודפס:', nothing: 'אף משתנה לא משתנה כאן.',
  ask: { value: (name, n) => `מה יהיה ב־\`${name}\` אחרי שורה ${n}?`, print: (n) => `מה תדפיס שורה ${n}?`, back: 'מה הפונקציה תחזיר?', test: (what) => `האם \`${what}\` נכון עכשיו?`, round: (name) => `מה יהיה \`${name}\` בסיבוב הבא?` },
  answer: 'הניחוש שלכם', noMore: 'אין עוד סיבובים', check: 'לבדוק', show: 'הראו לי', right: 'בדיוק כך.', nearly: (v) => `המספר נכון. ⁦Python⁩ כותבת אותו \`${v}\`.`, wrong: (v) => `לא בדיוק. התשובה היא \`${v}\`.`, wrongOver: 'לא בדיוק. כאן הלולאה נגמרת.',
  asks: (what) => (what ? `התוכנית שואלת: ”⁨${what}⁩“` : 'התוכנית מחכה שתכתבו משהו.'), typed: 'התשובה שלכם לתוכנית', send: 'אישור',
  stopped: (n) => `התוכנית נעצרת בשורה ${n}.`, unreadable: (n) => `⁦Python⁩ לא מצליחה לקרוא את שורה ${n}.`,
  missing: { colon: 'שורה שפותחת בלוק (`if`, `for`, `while`, `def`) נגמרת בנקודתיים `:`', indent: 'בדקו את הרווחים בתחילת השורה. מה ששייך יחד מתחיל באותו מקום.', bracket: 'ספרו את הסוגריים. כל סוגר שנפתח צריך להיסגר.', quote: 'טקסט צריך מירכאות בשני הצדדים.', equals: 'כדי להשוות כותבים `==`. סימן `=` אחד נותן למשתנה ערך.' },
  other: 'משהו כאן לא כתוב כמו ש־⁦Python⁩ מצפה. השוו לשורה שעובדת.',
  unknown: (n) => `בשורה ${n} יש משהו שאני עוד לא מכיר. ייתכן שהתוכנית בסדר גמור: אני מכיר רק את הבסיס, כמו לולאות, פונקציות, רשימות ומילונים.`,
  long: 'התוכנית רצה כבר הרבה זמן, אז עצרתי כאן. האם הלולאה נגמרת מתישהו? בדקו מה אמור להשתנות בכל סיבוב.', empty: 'עוד אין כאן מה להריץ.', goTo: (n) => `לשורה ${n}`,
  errors: {
    NameError: '⁦Python⁩ לא מכירה את השם הזה כאן. האם הוא כתוב אותו דבר בכל מקום, וקיבל ערך לפני השורה הזאת?', UnboundLocalError: 'השם הזה מקבל ערך בהמשך הפונקציה, ולכן הוא שייך לפונקציה עצמה. כאן עוד אין לו ערך.',
    TypeError: 'שני דברים לא מתאימים כאן זה לזה, למשל טקסט ומספר.', IndexError: 'אין כלום במקום הזה. סופרים מ־0, ולכן האחרון נמצא במקום של האורך פחות 1.', KeyError: 'אין במילון מפתח כזה.',
    ValueError: 'הסוג של הערך מתאים, אבל לא הערך הזה. למשל `int("abc")` הוא לא מספר.', ZeroDivisionError: 'אי אפשר לחלק ב־0. איך המספר הזה הפך ל־0?', AttributeError: 'ערך מהסוג הזה לא יודע לעשות את זה. האם הוא מהסוג שחשבתם?', other: 'כאן זה נשבר. הסתכלו על הערכים: איזה מהם מפתיע?',
  },
  end: 'התוכנית הסתיימה.', score: (r, n) => `ניחשתם נכון ${r} מתוך ${n}.`, dare: 'עכשיו תורכם', again: 'עוד פעם',
  tutor: 'לשאול את המורה', chatTitle: 'שאלה על הצעד הזה', chatEmpty: 'מה מפתיע כאן?', starters: ['למה זה קרה?', 'ציפיתי למשהו אחר'], close: 'סגירה',
};

const ar: CodeTexts = {
  title: 'الكود خطوة خطوة', subtitle: 'الصق برنامج Python وشغّله سطرًا بعد سطر. ترى قيمة كل متغير، وتخمّن ما سيحدث بعد ذلك.',
  label: 'برنامجك', placeholder: 'اكتب كود Python هنا أو الصقه', run: 'شغّله ببطء', keys: 'مفاتيح الكود', more: 'أدخل السطر إلى الداخل', less: 'أخرج السطر إلى الخارج', tabHint: 'مفتاح Tab يُدخل السطر إلى الداخل. للخروج من المربع بلوحة المفاتيح اضغط Escape ثم Tab.',
  give: 'أو خذ برنامجًا جاهزًا',
  samples: {
    swap: { title: 'تبديل عددين. أم لا؟', dare: 'اجعله يبدّلهما فعلًا. تحتاج إلى متغير إضافي.' },
    adding: { title: 'اجمع الأعداد الكبيرة فقط', dare: 'انقل السطر الأخير إلى داخل الحلقة. ماذا يتغيّر؟' },
    twoNames: { title: 'قائمة واحدة باسمين', dare: 'اكتب في السطر 2 ⁦b = a.copy()⁩. ماذا يُطبع الآن؟' },
    giveBack: { title: 'print أم return؟', dare: 'ضع return مكان print في السطر 2. ما قيمة y الآن؟' },
    typed: { title: 'ضعف العمر', dare: 'ضع ⁦input( )⁩ داخل ⁦int( )⁩ في السطر 1.' },
    downToOne: { title: 'كم خطوة حتى 1؟', dare: 'ابدأ من 7. خمّن أولًا: جولات أكثر أم أقل؟' },
    itself: { title: 'دالة تستدعي نفسها', dare: 'احذف السطرين 2 و3. ما الذي يوقفها الآن؟' },
    broken: { title: 'أين الخطأ؟', dare: 'يمكنك إصلاحه بحذف رمز واحد.' },
  },
  back: 'رجوع', next: 'الخطوة التالية', toStart: 'إلى البداية', toEnd: 'إلى النهاية', position: 'أين وصل البرنامج', step: (i, n) => `الخطوة ${i} من ${n}`, change: 'عدّل البرنامج', program: 'البرنامج',
  guessFirst: 'دعني أخمّن أولًا',
  ready: 'لم يعمل شيء بعد. السهم يشير إلى السطر التالي.',
  call: (name) => `تبدأ \`${name}\`، ولها متغيراتها الخاصة.`, gives: (name, v) => `انتهت \`${name}\` وأعادت \`${v}\`.`,
  round: (v) => `الجولة التالية: ${v}.`, over: 'لم يبقَ شيء للمرور عليه. انتهت الحلقة.', yes: 'صحيح (True). تدخل ⁦Python⁩ إلى هذا الجزء.', no: 'غير صحيح (False). تتخطى ⁦Python⁩ هذا الجزء.',
  set: (name, v) => `قيمة \`${name}\` الآن \`${v}\`.`, from: (name, old, v) => `تتغيّر قيمة \`${name}\` من \`${old}\` إلى \`${v}\`.`, same: (name, other) => `\`${name}\` هي القائمة \`${other}\` نفسها. إن غيّرت واحدة تغيّرت الأخرى.`,
  keeps: (name, v) => `يأخذ \`${name}\` القيمة \`${v}\`، وهي قيمته من قبل.`,
  prints: 'يُطبع:', nothing: 'لا يتغيّر أي متغير هنا.',
  ask: { value: (name, n) => `ما قيمة \`${name}\` بعد السطر ${n}؟`, print: (n) => `ماذا يطبع السطر ${n}؟`, back: 'ماذا ستعيد الدالة؟', test: (what) => `هل \`${what}\` صحيح الآن؟`, round: (name) => `ما قيمة \`${name}\` في الجولة التالية؟` },
  answer: 'تخمينك', noMore: 'لا جولات أخرى', check: 'تحقّق', show: 'أرني', right: 'نعم، تمامًا.', nearly: (v) => `العدد صحيح. تكتبه ⁦Python⁩ هكذا: \`${v}\`.`, wrong: (v) => `ليس تمامًا. الجواب \`${v}\`.`, wrongOver: 'ليس تمامًا. هنا تنتهي الحلقة.',
  asks: (what) => (what ? `يسأل البرنامج: «⁨${what}⁩»` : 'ينتظر البرنامج أن تكتب شيئًا.'), typed: 'جوابك للبرنامج', send: 'إدخال',
  stopped: (n) => `توقف البرنامج في السطر ${n}.`, unreadable: (n) => `لا تستطيع ⁦Python⁩ قراءة السطر ${n}.`,
  missing: { colon: 'السطر الذي يفتح كتلة (`if` أو `for` أو `while` أو `def`) ينتهي بنقطتين `:`', indent: 'انظر إلى الفراغات في أول السطر. ما ينتمي معًا يبدأ من الموضع نفسه.', bracket: 'عُدّ الأقواس. كل قوس يُفتح يجب أن يُغلق.', quote: 'يحتاج النص إلى علامة اقتباس في طرفيه.', equals: 'للمقارنة اكتب `==`. علامة `=` واحدة تعطي المتغير قيمة.' },
  other: 'شيء هنا ليس مكتوبًا كما تتوقع ⁦Python⁩. قارنه بسطر يعمل.',
  unknown: (n) => `في السطر ${n} شيء لا أعرفه بعد. قد يكون برنامجك سليمًا: أعرف الأساسيات فقط، مثل الحلقات والدوال والقوائم والقواميس.`,
  long: 'يعمل البرنامج منذ وقت طويل، فتوقفت هنا. هل تنتهي الحلقة أصلًا؟ انظر إلى ما يجب أن يتغيّر في كل جولة.', empty: 'لا يوجد هنا ما يمكن تشغيله بعد.', goTo: (n) => `إلى السطر ${n}`,
  errors: {
    NameError: 'لا تعرف ⁦Python⁩ هذا الاسم هنا. هل كُتب بالشكل نفسه في كل مكان، وهل أخذ قيمة قبل هذا السطر؟', UnboundLocalError: 'يأخذ هذا الاسم قيمة لاحقًا داخل الدالة، فتعدّه ⁦Python⁩ خاصًا بها. وهنا ليست له قيمة بعد.',
    TypeError: 'شيئان لا يتوافقان هنا، مثل نص وعدد.', IndexError: 'لا يوجد شيء في هذا الموضع. يبدأ العد من 0، فالأخير موضعه الطول ناقص 1.', KeyError: 'لا يوجد مفتاح كهذا في القاموس.',
    ValueError: 'نوع القيمة مناسب، لكن هذه القيمة لا تصلح. مثلًا `int("abc")` ليس عددًا.', ZeroDivisionError: 'لا يمكن القسمة على 0. كيف أصبح هذا العدد 0؟', AttributeError: 'هذا النوع من القيم لا يستطيع ذلك. هل هو النوع الذي تظنه؟', other: 'هنا وقع الخلل. انظر إلى القيم: أيها يفاجئك؟',
  },
  end: 'انتهى البرنامج.', score: (r, n) => `خمّنت ${r} من ${n} بشكل صحيح.`, dare: 'والآن دورك', again: 'مرة أخرى',
  tutor: 'اسأل المعلّم', chatTitle: 'سؤال عن هذه الخطوة', chatEmpty: 'ما الذي يفاجئك هنا؟', starters: ['لماذا حدث هذا؟', 'توقعت شيئًا آخر'], close: 'إغلاق',
};

const ru: CodeTexts = {
  title: 'Код шаг за шагом', subtitle: 'Вставьте программу на Python и выполняйте её по одной строке. Видно, что лежит в каждой переменной, и можно угадывать, что будет дальше.',
  label: 'Ваша программа', placeholder: 'Напишите или вставьте код на Python', run: 'Запустить медленно', keys: 'Клавиши для кода', more: 'Сдвинуть строку внутрь', less: 'Сдвинуть строку наружу', tabHint: 'Tab сдвигает строку внутрь. Чтобы выйти из поля с клавиатуры, нажмите Escape, а затем Tab.',
  give: 'Или возьмите готовую',
  samples: {
    swap: { title: 'Поменять два числа. Или нет?', dare: 'Сделайте так, чтобы они правда поменялись. Нужна ещё одна переменная.' },
    adding: { title: 'Сложить только большие', dare: 'Перенесите последнюю строку внутрь цикла. Что изменится?' },
    twoNames: { title: 'Один список, два имени', dare: 'Напишите в строке 2 b = a.copy(). Что напечатается теперь?' },
    giveBack: { title: 'print или return?', dare: 'Замените print на return в строке 2. Чему теперь равен y?' },
    typed: { title: 'Вдвое старше', dare: 'Оберните input( ) в строке 1 в int( ).' },
    downToOne: { title: 'Долго ли до 1?', dare: 'Начните с 7. Сначала угадайте: кругов будет больше или меньше?' },
    itself: { title: 'Функция вызывает саму себя', dare: 'Уберите строки 2 и 3. Что её теперь остановит?' },
    broken: { title: 'Найдите ошибку', dare: 'Чтобы исправить, хватит убрать один знак.' },
  },
  back: 'Назад', next: 'Следующий шаг', toStart: 'В начало', toEnd: 'В конец', position: 'Где сейчас программа', step: (i, n) => `Шаг ${i} из ${n}`, change: 'Изменить программу', program: 'Программа',
  guessFirst: 'Сначала угадать',
  ready: 'Пока ничего не выполнено. Стрелка показывает следующую строку.',
  call: (name) => `Начинается \`${name}\`. У неё свои переменные.`, gives: (name, v) => `\`${name}\` закончила и возвращает \`${v}\`.`,
  round: (v) => `Следующий круг: ${v}.`, over: 'Перебирать больше нечего. Цикл закончился.', yes: 'Верно (True). Python заходит внутрь.', no: 'Неверно (False). Python пропускает эту часть.',
  set: (name, v) => `Теперь \`${name}\` — это \`${v}\`.`, from: (name, old, v) => `\`${name}\` меняется с \`${old}\` на \`${v}\`.`, same: (name, other) => `\`${name}\` — это тот же самый список, что и \`${other}\`. Меняется один, меняются оба.`,
  keeps: (name, v) => `\`${name}\` получает \`${v}\`: это значение там уже было.`,
  prints: 'Печатается:', nothing: 'Ни одна переменная здесь не меняется.',
  ask: { value: (name, n) => `Чему равно \`${name}\` после строки ${n}?`, print: (n) => `Что напечатает строка ${n}?`, back: 'Что вернёт функция?', test: (what) => `Верно ли сейчас \`${what}\`?`, round: (name) => `Чему равно \`${name}\` на следующем круге?` },
  answer: 'Ваш ответ', noMore: 'Кругов больше нет', check: 'Проверить', show: 'Показать', right: 'Да, именно так.', nearly: (v) => `Число верное. Python пишет его так: \`${v}\`.`, wrong: (v) => `Не совсем. Правильно \`${v}\`.`, wrongOver: 'Не совсем. Здесь цикл заканчивается.',
  asks: (what) => (what ? `Программа спрашивает: «${what}»` : 'Программа ждёт, что вы что-нибудь введёте.'), typed: 'Ваш ответ программе', send: 'Ввод',
  stopped: (n) => `Программа останавливается в строке ${n}.`, unreadable: (n) => `Python не может прочитать строку ${n}.`,
  missing: { colon: 'Строка, которая открывает блок (`if`, `for`, `while`, `def`), заканчивается двоеточием `:`', indent: 'Посмотрите на пробелы в начале строки. То, что относится друг к другу, начинается в одном месте.', bracket: 'Посчитайте скобки. Каждая открытая должна закрыться.', quote: 'Тексту нужны кавычки с обеих сторон.', equals: 'Для сравнения пишут `==`. Один знак `=` даёт переменной значение.' },
  other: 'Здесь что-то написано не так, как ждёт Python. Сравните со строкой, которая работает.',
  unknown: (n) => `В строке ${n} есть то, чего я пока не знаю. Возможно, с программой всё в порядке: я знаю только основы, то есть циклы, функции, списки и словари.`,
  long: 'Программа работает уже долго, поэтому я остановился здесь. Закончится ли цикл? Посмотрите, что должно меняться на каждом круге.', empty: 'Здесь пока нечего запускать.', goTo: (n) => `К строке ${n}`,
  errors: {
    NameError: 'Python не знает здесь этого имени. Везде ли оно написано одинаково и получило ли значение до этой строки?', UnboundLocalError: 'Это имя получает значение позже в функции, поэтому Python считает его собственным именем функции. Здесь у него ещё нет значения.',
    TypeError: 'Здесь две вещи не подходят друг к другу, например текст и число.', IndexError: 'На этом месте ничего нет. Счёт начинается с 0, поэтому место последнего — длина минус 1.', KeyError: 'В словаре нет такого ключа.',
    ValueError: 'Вид значения подходит, а само значение нет. Например, `int("abc")` — не число.', ZeroDivisionError: 'На 0 делить нельзя. Как это число стало нулём?', AttributeError: 'Значение такого вида этого не умеет. Того ли оно вида, что вы думаете?', other: 'Вот здесь всё сломалось. Посмотрите на значения: какое из них удивляет?',
  },
  end: 'Программа закончилась.', score: (r, n) => `Вы угадали ${r} из ${n}.`, dare: 'Теперь вы', again: 'Ещё раз',
  tutor: 'Спросить репетитора', chatTitle: 'Вопрос об этом шаге', chatEmpty: 'Что здесь удивляет?', starters: ['Почему так вышло?', 'По-моему, должно быть иначе'], close: 'Закрыть',
};

export const CODE_TEXTS: Record<Locale, CodeTexts> = { en, he, ar, ru };
