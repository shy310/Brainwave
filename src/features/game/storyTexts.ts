import type { Locale } from '@shared/locales';
import type { Slip, StoryKind, StoryPart, Trap } from '@shared/story';

type Two = [string, string];
/** Two stories of every kind. */
type Told = Record<StoryKind, Two>;
export interface StoryTexts {
  part: string; parts: Record<StoryPart, string>;
  step: (n: number, of: number) => string; again1: string;
  askPic: string; hidden: string; askSum: string; seeSum: string;
  /** {t} is a sign from the picture, {name} a person. */
  slips: Record<Slip, string>;
  more: (n: number) => string; less: (n: number) => string;
  traps: Record<Trap, string>; right: string;
  tag: { a: string; b: string; '?': string }; several: string; groups: string; pictures: string;
  /** What a picture shows, for somebody who can't see it. */
  see: {
    parts: (whole: string, x: string, y: string) => string; compare: (long: string, short: string, gap: string) => string;
    groups: (total: string, count: string, each: string) => string; times: (many: string, one: string, times: string) => string;
  };
  next: string; result: string; say: string; stop: string;
  done: (n: number, of: number) => string; doneBody: Record<StoryPart, string>; then: Record<StoryPart, string>; again: string;
  names: { maya: string; adam: string };
  stories: Told;
}
/** Whose number is {a}, in the first and in the second story of a kind. The other bar belongs to the other one. */
export const FIRST: Partial<Record<StoryKind, ['maya' | 'adam', 'maya' | 'adam']>> = {
  moreThan: ['maya', 'adam'], fewerThan: ['adam', 'maya'], gap: ['maya', 'adam'], moreTrap: ['maya', 'adam'], fewerTrap: ['adam', 'maya'], catchUp: ['adam', 'maya'],
  timesMore: ['maya', 'adam'], timesHow: ['maya', 'adam'], timesTrap: ['maya', 'adam'],
};

const en: StoryTexts = {
  part: 'What the stories are about', parts: { join: 'More and less', compare: 'Compare', groups: 'Equal groups' },
  step: (n, of) => `Story ${n} of ${of}`, again1: 'Once more',
  askPic: 'Which picture tells this story?', hidden: 'The numbers are hidden for now. First comes the story.',
  askSum: 'Which sum finds the question mark?', seeSum: 'That’s the story. Now the numbers.',
  slips: {
    whole: 'In this picture, {t} is everything together. Does that fit the story?',
    longer: 'In this picture, {name} has more. Read again who has more.',
    onlyGap: 'In this picture, {t} is all that {name} has. In the story it’s only the difference.',
    together: 'Here both are put together. The story asks about the difference.',
    once: 'Here each one stands there a single time. In the story the same amount comes again and again.',
    notTimes: 'This picture shows how many more. The story talks about how many times as many.',
  },
  more: (n) => `That makes ${n}. Look at the picture: the question mark has to be more.`,
  less: (n) => `That makes ${n}. Look at the picture: the question mark has to be less.`,
  traps: {
    moreButMinus: 'The story says “more”, and still you take away. Trust the picture, not one word.',
    fewerButPlus: 'It sounds like less, and still you add. Trust the picture, not one word.',
    timesButDivide: 'The story says “times”, and still you divide. Trust the picture, not one word.',
  },
  right: 'Yes!',
  tag: { a: 'the yellow number', b: 'the blue number', '?': 'the question mark' }, several: 'several', groups: 'groups', pictures: 'Pictures',
  see: {
    parts: (w, x, y) => `All together: ${w}. It has two parts: ${x} and ${y}.`,
    compare: (l, s, g) => `The longer bar: ${l}. The shorter bar: ${s}. The difference: ${g}.`,
    groups: (t, c, e) => `All together: ${t}. How many groups: ${c}. In each group: ${e}.`,
    times: (m, o, x) => `The longer bar: ${m}. The shorter bar: ${o}. It fits into the longer one this many times: ${x}.`,
  },
  next: 'Next story', result: 'See how it went', say: 'Read it to me', stop: 'Stop reading',
  done: (n, of) => `${n} of ${of} pictures right the first time`,
  doneBody: {
    join: 'Three questions help with every story: What is everything together? What is a part of it? What don’t I know?',
    compare: 'First find out who has more. Then you know which bar is the long one, whatever the story sounds like.',
    groups: 'Look for the same amount that comes again and again. Then it’s times or divided by.',
  },
  then: { join: 'Now compare', compare: 'Now equal groups', groups: 'Back to more and less' }, again: 'Six new numbers',
  names: { maya: 'Maya', adam: 'Adam' },
  stories: {
    both: ['There are {a} red apples and {b} green apples in the basket. How many apples are there in all?', 'On the shelf there are {a} books about animals and {b} books about space. How many books is that?'],
    left: ['Maya had {a} stickers. She gave away {b} of them. How many does she have now?', '{a} birds were sitting in a tree. {b} of them flew away. How many are still there?'],
    part: ['There are {a} balloons. {b} of them are red, and the others are blue. How many are blue?', 'Adam’s book has {a} pages. He has read {b} of them. How many pages are left?'],
    came: ['There were {a} people on the bus. More people got on, and now there are {b}. How many got on?', 'Maya had {a} shells. She found some more, and now she has {b}. How many did she find?'],
    gaveStart: ['Adam gave away {a} cards. Now he has {b} left. How many did he have at first?', '{a} cookies have been eaten, and {b} are still on the plate. How many were there at first?'],
    gotStart: ['Maya got {a} more pencils, and now she has {b}. How many did she have before?', '{a} more fish were put into the pond, and now there are {b}. How many were there before?'],
    moreThan: ['Maya has {a} shells. Adam has {b} more than Maya. How many does Adam have?', 'Adam picked {a} flowers. Maya picked {b} more than Adam. How many did Maya pick?'],
    fewerThan: ['Adam has {a} cards. Maya has {b} fewer than Adam. How many does Maya have?', 'Maya read {a} pages. Adam read {b} fewer than Maya. How many did Adam read?'],
    gap: ['Maya has {a} stickers, and Adam has {b}. How many more does Maya have?', 'Adam found {a} chestnuts, and Maya found {b}. How many more did Adam find?'],
    moreTrap: ['Maya has {a} shells. That is {b} more than Adam has. How many does Adam have?', 'Adam used {a} blocks for his tower. That is {b} more than Maya used. How many did Maya use?'],
    fewerTrap: ['Adam has {a} cards. That is {b} fewer than Maya has. How many does Maya have?', 'Maya read {a} pages. That is {b} fewer than Adam read. How many did Adam read?'],
    catchUp: ['Adam has {a} stickers, and Maya has {b}. How many more does Adam need to have as many as Maya?', 'Maya has {a} points, and Adam has {b}. How many more does Maya need to have as many as Adam?'],
    boxes: ['There are {a} boxes with {b} pencils in each. How many pencils is that?', 'Maya fills {a} bags and puts {b} nuts into each one. How many nuts is that?'],
    share: ['{a} cookies are shared equally among {b} children. How many does each child get?', 'Adam puts {a} books on {b} shelves, the same number on each. How many are on each shelf?'],
    pack: ['{a} eggs are packed into boxes, {b} in each box. How many boxes does that take?', '{a} children make teams of {b} children each. How many teams is that?'],
    timesMore: ['Maya has {a} shells. Adam has {b} times as many as Maya. How many does Adam have?', 'Adam has {a} cards. Maya has {b} times as many as Adam. How many does Maya have?'],
    timesHow: ['Maya has {a} stickers, and Adam has {b}. How many times as many does Maya have?', 'Adam read {a} pages, and Maya read {b}. How many times as many did Adam read?'],
    timesTrap: ['Maya has {a} shells. That is {b} times as many as Adam has. How many does Adam have?', 'Adam has {a} cards. That is {b} times as many as Maya has. How many does Maya have?'],
  },
};

const he: StoryTexts = {
  part: 'על מה הסיפורים', parts: { join: 'יותר ופחות', compare: 'משווים', groups: 'קבוצות שוות' },
  step: (n, of) => `סיפור \u2066${n}\u2069 מתוך \u2066${of}\u2069`, again1: 'עוד פעם אחת',
  askPic: 'איזה ציור מספר את הסיפור?', hidden: 'המספרים עדיין מוסתרים. קודם כול הסיפור.',
  askSum: 'איזה תרגיל מוצא את סימן השאלה?', seeSum: 'זה הסיפור. עכשיו המספרים.',
  slips: {
    whole: 'בציור הזה {t} הוא הכול ביחד. זה מתאים לסיפור?',
    longer: 'בציור הזה ל{name} יש יותר. כדאי לקרוא שוב למי יש יותר.',
    onlyGap: 'בציור הזה {t} הוא כל מה שיש ל{name}. בסיפור זה רק ההפרש.',
    together: 'כאן מחברים את שניהם ביחד. הסיפור שואל על ההפרש.',
    once: 'כאן כל כמות מופיעה פעם אחת בלבד. בסיפור אותה כמות חוזרת שוב ושוב.',
    notTimes: 'הציור הזה מראה בכמה יותר. הסיפור מדבר על פי כמה.',
  },
  more: (n) => `יוצא \u2066${n}\u2069. לפי הציור, סימן השאלה צריך להיות גדול יותר.`,
  less: (n) => `יוצא \u2066${n}\u2069. לפי הציור, סימן השאלה צריך להיות קטן יותר.`,
  traps: {
    moreButMinus: 'נשמע כמו יותר, ובכל זאת מחסרים. סומכים על הציור, לא על מילה אחת.',
    fewerButPlus: 'נשמע כמו פחות, ובכל זאת מחברים. סומכים על הציור, לא על מילה אחת.',
    timesButDivide: 'בסיפור כתוב „פי”, ובכל זאת מחלקים. סומכים על הציור, לא על מילה אחת.',
  },
  right: 'נכון!',
  tag: { a: 'המספר הצהוב', b: 'המספר הכחול', '?': 'סימן השאלה' }, several: 'כמה', groups: 'קבוצות', pictures: 'ציורים',
  see: {
    parts: (w, x, y) => `הכול ביחד: ${w}. יש לו שני חלקים: ${x} ו${y}.`,
    compare: (l, s, g) => `הפס הארוך: ${l}. הפס הקצר: ${s}. ההפרש: ${g}.`,
    groups: (t, c, e) => `הכול ביחד: ${t}. כמה קבוצות: ${c}. בכל קבוצה: ${e}.`,
    times: (m, o, x) => `הפס הארוך: ${m}. הפס הקצר: ${o}. כמה פעמים הוא נכנס בארוך: ${x}.`,
  },
  next: 'לסיפור הבא', result: 'לסיכום', say: 'להקריא לי', stop: 'לעצור את ההקראה',
  done: (n, of) => `\u2066${n}\u2069 מתוך \u2066${of}\u2069 ציורים נכונים כבר בפעם הראשונה`,
  doneBody: {
    join: 'שלוש שאלות עוזרות בכל סיפור: מה הכול ביחד? מה רק חלק? ומה לא יודעים?',
    compare: 'קודם מבררים למי יש יותר. אז יודעים איזה פס ארוך, לא משנה איך הסיפור נשמע.',
    groups: 'מחפשים כמות שחוזרת שוב ושוב. אז זה כפל או חילוק.',
  },
  then: { join: 'עכשיו משווים', compare: 'עכשיו קבוצות שוות', groups: 'בחזרה ליותר ופחות' }, again: 'שישה מספרים חדשים',
  names: { maya: 'מאיה', adam: 'אדם' },
  stories: {
    both: ['בסל יש {a} תפוחים אדומים ו־{b} תפוחים ירוקים. כמה תפוחים יש בסך הכול?', 'על המדף יש {a} ספרים על חיות ו־{b} ספרים על החלל. כמה ספרים יש ביחד?'],
    left: ['למאיה היו {a} מדבקות. היא נתנה {b} מהן במתנה. כמה מדבקות יש לה עכשיו?', 'על העץ ישבו {a} ציפורים. {b} מהן עפו. כמה ציפורים נשארו?'],
    part: ['יש {a} בלונים. {b} מהם אדומים, והשאר כחולים. כמה בלונים כחולים יש?', 'בספר של אדם יש {a} עמודים. הוא כבר קרא {b} מהם. כמה עמודים נשארו?'],
    came: ['באוטובוס היו {a} אנשים. עלו עוד אנשים, ועכשיו יש {b}. כמה אנשים עלו?', 'למאיה היו {a} צדפים. היא מצאה עוד, ועכשיו יש לה {b}. כמה צדפים היא מצאה?'],
    gaveStart: ['אדם נתן {a} קלפים במתנה, ונשארו לו {b}. כמה קלפים היו לו בהתחלה?', '{a} עוגיות כבר נאכלו, ו־{b} עדיין על הצלחת. כמה עוגיות היו בהתחלה?'],
    gotStart: ['מאיה קיבלה עוד {a} עפרונות, ועכשיו יש לה {b}. כמה עפרונות היו לה קודם?', 'הכניסו לבריכה עוד {a} דגים, ועכשיו יש בה {b}. כמה דגים היו בה קודם?'],
    moreThan: ['למאיה יש {a} צדפים. לאדם יש {b} צדפים יותר מאשר למאיה. כמה צדפים יש לאדם?', 'אדם קטף {a} פרחים. מאיה קטפה {b} פרחים יותר מאדם. כמה פרחים קטפה מאיה?'],
    fewerThan: ['לאדם יש {a} קלפים. למאיה יש {b} קלפים פחות מאשר לאדם. כמה קלפים יש למאיה?', 'מאיה קראה {a} עמודים. אדם קרא {b} עמודים פחות ממאיה. כמה עמודים קרא אדם?'],
    gap: ['למאיה יש {a} מדבקות, ולאדם יש {b}. כמה מדבקות יותר יש למאיה?', 'אדם מצא {a} ערמונים, ומאיה מצאה {b}. כמה ערמונים יותר מצא אדם?'],
    moreTrap: ['למאיה יש {a} צדפים. אלה {b} צדפים יותר מאשר לאדם. כמה צדפים יש לאדם?', 'אדם בנה מגדל מ־{a} קוביות. אלה {b} קוביות יותר מאשר במגדל של מאיה. כמה קוביות יש במגדל של מאיה?'],
    fewerTrap: ['לאדם יש {a} קלפים. אלה {b} קלפים פחות מאשר למאיה. כמה קלפים יש למאיה?', 'מאיה קראה {a} עמודים. אלה {b} עמודים פחות ממה שקרא אדם. כמה עמודים קרא אדם?'],
    catchUp: ['לאדם יש {a} מדבקות, ולמאיה יש {b}. כמה מדבקות עוד צריך אדם כדי שיהיה לו כמו למאיה?', 'למאיה יש {a} נקודות, ולאדם יש {b}. כמה נקודות עוד צריכה מאיה כדי שיהיה לה כמו לאדם?'],
    boxes: ['יש {a} קופסאות, ובכל אחת {b} עפרונות. כמה עפרונות יש?', 'מאיה ממלאת {a} שקיות ושמה {b} אגוזים בכל אחת. כמה אגוזים יש?'],
    share: ['מחלקים {a} עוגיות שווה בשווה בין {b} ילדים. כמה עוגיות מקבל כל ילד?', 'אדם מסדר {a} ספרים על {b} מדפים, מספר שווה בכל מדף. כמה ספרים יש בכל מדף?'],
    pack: ['אורזים {a} ביצים בקופסאות, {b} בכל קופסה. כמה קופסאות צריך?', '{a} ילדים מתחלקים לקבוצות של {b} ילדים. כמה קבוצות יש?'],
    timesMore: ['למאיה יש {a} צדפים. לאדם יש פי {b} צדפים מאשר למאיה. כמה צדפים יש לאדם?', 'לאדם יש {a} קלפים. למאיה יש פי {b} קלפים מאשר לאדם. כמה קלפים יש למאיה?'],
    timesHow: ['למאיה יש {a} מדבקות, ולאדם יש {b}. פי כמה מדבקות יש למאיה?', 'אדם קרא {a} עמודים, ומאיה קראה {b}. פי כמה עמודים קרא אדם?'],
    timesTrap: ['למאיה יש {a} צדפים. זה פי {b} מאשר לאדם. כמה צדפים יש לאדם?', 'לאדם יש {a} קלפים. זה פי {b} מאשר למאיה. כמה קלפים יש למאיה?'],
  },
};

const ar: StoryTexts = {
  part: 'موضوع القصص', parts: { join: 'زيادة ونقصان', compare: 'مقارنة', groups: 'مجموعات متساوية' },
  step: (n, of) => `القصة \u2066${n}\u2069 من \u2066${of}\u2069`, again1: 'مرة أخرى',
  askPic: 'أي رسم يحكي هذه القصة؟', hidden: 'الأعداد مخفية الآن. القصة أولًا.',
  askSum: 'أي عملية تجد علامة الاستفهام؟', seeSum: 'هذه هي القصة. والآن الأعداد.',
  slips: {
    whole: 'في هذا الرسم {t} هو الكل معًا. هل يناسب هذا القصة؟',
    longer: 'في هذا الرسم لدى {name} أكثر. اقرأ مرة أخرى: من لديه أكثر؟',
    onlyGap: 'في هذا الرسم {t} هو كل ما لدى {name}. أما في القصة فهو الفرق فقط.',
    together: 'هنا جُمع الاثنان معًا. القصة تسأل عن الفرق.',
    once: 'هنا تظهر كل كمية مرة واحدة فقط. في القصة تتكرر الكمية نفسها مرة بعد مرة.',
    notTimes: 'هذا الرسم يبيّن الفرق بين الاثنين. القصة تتحدث عن عدد الأضعاف.',
  },
  more: (n) => `الناتج \u2066${n}\u2069. انظر إلى الرسم: علامة الاستفهام يجب أن تكون أكبر.`,
  less: (n) => `الناتج \u2066${n}\u2069. انظر إلى الرسم: علامة الاستفهام يجب أن تكون أصغر.`,
  traps: {
    moreButMinus: 'تبدو القصة كأنها زيادة، ومع ذلك نطرح. ثق بالرسم لا بكلمة واحدة.',
    fewerButPlus: 'تبدو القصة كأنها نقصان، ومع ذلك نجمع. ثق بالرسم لا بكلمة واحدة.',
    timesButDivide: 'في القصة كلمة „أضعاف”، ومع ذلك نقسم. ثق بالرسم لا بكلمة واحدة.',
  },
  right: 'صحيح!',
  tag: { a: 'العدد الأصفر', b: 'العدد الأزرق', '?': 'علامة الاستفهام' }, several: 'عدة', groups: 'مجموعات', pictures: 'الرسوم',
  see: {
    parts: (w, x, y) => `الكل معًا: ${w}. وله جزءان: ${x} و${y}.`,
    compare: (l, s, g) => `الشريط الأطول: ${l}. الشريط الأقصر: ${s}. الفرق: ${g}.`,
    groups: (t, c, e) => `الكل معًا: ${t}. عدد المجموعات: ${c}. في كل مجموعة: ${e}.`,
    times: (m, o, x) => `الشريط الأطول: ${m}. الشريط الأقصر: ${o}. عدد مرات تكراره في الأطول: ${x}.`,
  },
  next: 'القصة التالية', result: 'إلى النتيجة', say: 'اقرأها لي', stop: 'أوقف القراءة',
  done: (n, of) => `\u2066${n}\u2069 من \u2066${of}\u2069 رسوم صحيحة من المرة الأولى`,
  doneBody: {
    join: 'ثلاثة أسئلة تساعدك في كل قصة: ما الكل معًا؟ ما الجزء منه؟ وما الذي لا أعرفه؟',
    compare: 'اعرف أولًا من لديه أكثر. عندها تعرف أي شريط هو الأطول، مهما كانت كلمات القصة.',
    groups: 'ابحث عن كمية تتكرر مرة بعد مرة. عندها تكون العملية ضربًا أو قسمة.',
  },
  then: { join: 'الآن المقارنة', compare: 'الآن المجموعات المتساوية', groups: 'العودة إلى الزيادة والنقصان' }, again: 'ستة أعداد جديدة',
  names: { maya: 'مايا', adam: 'آدم' },
  stories: {
    both: ['في السلة {a|تفاحات حمراء|تفاحة حمراء} و{b|تفاحات خضراء|تفاحة خضراء}. كم تفاحة في السلة كلها؟', 'على الرف {a|كتب|كتابًا} عن الحيوانات و{b|كتب|كتابًا} عن الفضاء. كم كتابًا على الرف؟'],
    left: ['كان لدى مايا {a|بطاقات|بطاقة}. أهدت منها {b|بطاقات|بطاقة}. كم بطاقة لديها الآن؟', 'كان على الشجرة {a|عصافير|عصفورًا}. طار منها {b|عصافير|عصفورًا}. كم عصفورًا بقي؟'],
    part: ['هناك {a|بالونات|بالونًا}، منها {b|بالونات حمراء|بالونًا أحمر} والباقي أزرق. كم بالونًا أزرق هناك؟', 'في كتاب آدم {a|صفحات|صفحة}. قرأ منها {b|صفحات|صفحة}. كم صفحة بقيت؟'],
    came: ['كان في الحافلة {a|ركاب|راكبًا}. صعد ركاب آخرون فأصبح فيها {b|ركاب|راكبًا}. كم راكبًا صعد؟', 'كان لدى مايا {a|صدفات|صدفة}. وجدت صدفات أخرى فأصبح لديها {b|صدفات|صدفة}. كم صدفة وجدت؟'],
    gaveStart: ['أهدى آدم {a|بطاقات|بطاقة} وبقيت لديه {b|بطاقات|بطاقة}. كم بطاقة كانت لديه في البداية؟', 'أُكلت {a|كعكات|كعكة} وبقيت في الطبق {b|كعكات|كعكة}. كم كعكة كانت في البداية؟'],
    gotStart: ['حصلت مايا على {a|أقلام أخرى|قلمًا آخر} فأصبح لديها {b|أقلام|قلمًا}. كم قلمًا كان لديها من قبل؟', 'أضيفت إلى البركة {a|سمكات أخرى|سمكة أخرى} فأصبح فيها {b|سمكات|سمكة}. كم سمكة كانت فيها من قبل؟'],
    moreThan: ['لدى مايا {a|صدفات|صدفة}. لدى آدم أكثر منها بـ{b|صدفات|صدفة}. كم صدفة لدى آدم؟', 'قطف آدم {a|زهرات|زهرة}. قطفت مايا أكثر منه بـ{b|زهرات|زهرة}. كم زهرة قطفت مايا؟'],
    fewerThan: ['لدى آدم {a|بطاقات|بطاقة}. لدى مايا أقل منه بـ{b|بطاقات|بطاقة}. كم بطاقة لدى مايا؟', 'قرأت مايا {a|صفحات|صفحة}. قرأ آدم أقل منها بـ{b|صفحات|صفحة}. كم صفحة قرأ آدم؟'],
    gap: ['لدى مايا {a|بطاقات|بطاقة} ولدى آدم {b|بطاقات|بطاقة}. بكم بطاقة يزيد ما لدى مايا على ما لدى آدم؟', 'وجد آدم {a|صدفات|صدفة} ووجدت مايا {b|صدفات|صدفة}. بكم صدفة يزيد ما وجده آدم؟'],
    moreTrap: ['لدى مايا {a|صدفات|صدفة}. هذا أكثر مما لدى آدم بـ{b|صدفات|صدفة}. كم صدفة لدى آدم؟', 'بنى آدم برجًا من {a|مكعبات|مكعبًا}. هذا أكثر مما في برج مايا بـ{b|مكعبات|مكعبًا}. كم مكعبًا في برج مايا؟'],
    fewerTrap: ['لدى آدم {a|بطاقات|بطاقة}. هذا أقل مما لدى مايا بـ{b|بطاقات|بطاقة}. كم بطاقة لدى مايا؟', 'قرأت مايا {a|صفحات|صفحة}. هذا أقل مما قرأه آدم بـ{b|صفحات|صفحة}. كم صفحة قرأ آدم؟'],
    catchUp: ['لدى آدم {a|بطاقات|بطاقة} ولدى مايا {b|بطاقات|بطاقة}. كم بطاقة أخرى يحتاج آدم ليصبح لديه مثل ما لدى مايا؟', 'لدى مايا {a|نقاط|نقطة} ولدى آدم {b|نقاط|نقطة}. كم نقطة أخرى تحتاج مايا ليصبح لديها مثل ما لدى آدم؟'],
    boxes: ['هناك {a|علب|علبة}، وفي كل علبة {b|أقلام|قلمًا}. كم قلمًا في العلب كلها؟', 'تملأ مايا {a|أكياس|كيسًا} وتضع في كل كيس {b|جوزات|جوزة}. كم جوزة وضعت؟'],
    share: ['وُزعت {a|كعكات|كعكة} بالتساوي على {b|أطفال|طفلًا}. كم كعكة يأخذ كل طفل؟', 'يرتب آدم {a|كتب|كتابًا} على {b|رفوف|رفًا}، والعدد نفسه على كل رف. كم كتابًا على كل رف؟'],
    pack: ['توضع {a|بيضات|بيضة} في علب، في كل علبة {b|بيضات|بيضة}. كم علبة نحتاج؟', 'يتوزع {a|أطفال|طفلًا} على فرق، في كل فريق {b|أطفال|طفلًا}. كم فريقًا هناك؟'],
    timesMore: ['لدى مايا {a|صدفات|صدفة}. لدى آدم {b} أضعاف ما لدى مايا. كم صدفة لدى آدم؟', 'لدى آدم {a|بطاقات|بطاقة}. لدى مايا {b} أضعاف ما لدى آدم. كم بطاقة لدى مايا؟'],
    timesHow: ['لدى مايا {a|بطاقات|بطاقة} ولدى آدم {b|بطاقات|بطاقة}. كم ضعفًا لما لدى آدم لدى مايا؟', 'قرأ آدم {a|صفحات|صفحة} وقرأت مايا {b|صفحات|صفحة}. كم ضعفًا لما قرأته مايا قرأ آدم؟'],
    timesTrap: ['لدى مايا {a|صدفات|صدفة}. هذا {b} أضعاف ما لدى آدم. كم صدفة لدى آدم؟', 'لدى آدم {a|بطاقات|بطاقة}. هذا {b} أضعاف ما لدى مايا. كم بطاقة لدى مايا؟'],
  },
};

const ru: StoryTexts = {
  part: 'О чём задачи', parts: { join: 'Плюс и минус', compare: 'Сравнение', groups: 'Поровну' },
  step: (n, of) => `Задача ${n} из ${of}`, again1: 'Ещё раз',
  askPic: 'Какой рисунок рассказывает эту историю?', hidden: 'Числа пока спрятаны. Сначала сама история.',
  askSum: 'Какое действие найдёт знак вопроса?', seeSum: 'Да, это та история. Теперь числа.',
  slips: {
    whole: 'На этом рисунке {t} — это всё вместе. Подходит ли это к истории?',
    longer: '{name}: на этом рисунке здесь больше. Прочитайте ещё раз, у кого больше.',
    onlyGap: '{name}: на этом рисунке {t} — это всё, что есть. А в истории это только разница.',
    together: 'Здесь всё сложено вместе. А в истории спрашивают о разнице.',
    once: 'Здесь каждое количество стоит один раз. А в истории одно и то же количество повторяется снова и снова.',
    notTimes: 'Этот рисунок показывает, на сколько больше. А в истории говорится, во сколько раз.',
  },
  more: (n) => `Получается ${n}. Посмотрите на рисунок: на месте знака вопроса должно быть больше.`,
  less: (n) => `Получается ${n}. Посмотрите на рисунок: на месте знака вопроса должно быть меньше.`,
  traps: {
    moreButMinus: 'Звучит как «больше», а мы вычитаем. Верьте рисунку, а не одному слову.',
    fewerButPlus: 'Звучит как «меньше», а мы складываем. Верьте рисунку, а не одному слову.',
    timesButDivide: 'В истории сказано «в несколько раз больше», а мы делим. Верьте рисунку, а не одному слову.',
  },
  right: 'Верно!',
  tag: { a: 'жёлтое число', b: 'голубое число', '?': 'знак вопроса' }, several: 'несколько', groups: 'групп', pictures: 'Рисунки',
  see: {
    parts: (w, x, y) => `Всё вместе: ${w}. В нём две части: ${x} и ${y}.`,
    compare: (l, s, g) => `Длинная полоска: ${l}. Короткая полоска: ${s}. Разница: ${g}.`,
    groups: (t, c, e) => `Всё вместе: ${t}. Сколько групп: ${c}. В каждой группе: ${e}.`,
    times: (m, o, x) => `Длинная полоска: ${m}. Короткая полоска: ${o}. Сколько раз она помещается в длинной: ${x}.`,
  },
  next: 'Следующая задача', result: 'К итогам', say: 'Прочитать вслух', stop: 'Остановить чтение',
  done: (n, of) => `Верных рисунков с первого раза: ${n} из ${of}`,
  doneBody: {
    join: 'В каждой задаче помогают три вопроса. Что здесь всё вместе? Что только часть? И чего мы не знаем?',
    compare: 'Сначала выясните, у кого больше. Тогда понятно, какая полоска длинная, как бы ни звучала задача.',
    groups: 'Ищите количество, которое повторяется снова и снова. Тогда нужно умножить или разделить.',
  },
  then: { join: 'Теперь сравнение', compare: 'Теперь поровну', groups: 'Снова плюс и минус' }, again: 'Шесть новых чисел',
  names: { maya: 'Майя', adam: 'Адам' },
  stories: {
    both: ['В корзине {a|красных яблока|красных яблок} и {b|зелёных яблока|зелёных яблок}. Сколько всего яблок в корзине?', 'На полке {a|книги|книг} о животных и {b|книги|книг} о космосе. Сколько всего книг на полке?'],
    left: ['У Майи было {a|наклейки|наклеек}. Она подарила {b|наклейки|наклеек}. Сколько наклеек у неё теперь?', 'На дереве сидело {a|птицы|птиц}. Улетело {b|птицы|птиц}. Сколько птиц осталось?'],
    part: ['Есть {a|шарика|шариков}. Из них {b} красных, а остальные синие. Сколько синих шариков?', 'В книге Адама {a|страницы|страниц}. Он прочитал {b|страницы|страниц}. Сколько страниц осталось?'],
    came: ['В автобусе было {a|человека|человек}. Вошли ещё люди, и теперь в нём {b|человека|человек}. Сколько человек вошло?', 'У Майи было {a|ракушки|ракушек}. Она нашла ещё, и теперь у неё {b|ракушки|ракушек}. Сколько ракушек она нашла?'],
    gaveStart: ['Адам подарил {a|карточки|карточек}, и у него осталось {b|карточки|карточек}. Сколько карточек было сначала?', 'Съели {a|печенья|печений}, и на тарелке осталось {b|печенья|печений}. Сколько печений было сначала?'],
    gotStart: ['Майя получила ещё {a|карандаша|карандашей}, и теперь у неё {b|карандаша|карандашей}. Сколько карандашей было раньше?', 'На полку поставили ещё {a|книги|книг}, и теперь на ней {b|книги|книг}. Сколько книг было раньше?'],
    moreThan: ['У Майи {a|ракушки|ракушек}. У Адама на {b|ракушки|ракушек} больше, чем у Майи. Сколько ракушек у Адама?', 'Адам сорвал {a|цветка|цветков}. Майя сорвала на {b|цветка|цветков} больше, чем Адам. Сколько цветков сорвала Майя?'],
    fewerThan: ['У Адама {a|карточки|карточек}. У Майи на {b|карточки|карточек} меньше, чем у Адама. Сколько карточек у Майи?', 'Майя прочитала {a|страницы|страниц}. Адам прочитал на {b|страницы|страниц} меньше, чем Майя. Сколько страниц прочитал Адам?'],
    gap: ['У Майи {a|наклейки|наклеек}, а у Адама {b|наклейки|наклеек}. На сколько наклеек больше у Майи?', 'Адам нашёл {a|каштана|каштанов}, а Майя нашла {b|каштана|каштанов}. На сколько каштанов больше нашёл Адам?'],
    moreTrap: ['У Майи {a|ракушки|ракушек}. Это на {b|ракушки|ракушек} больше, чем у Адама. Сколько ракушек у Адама?', 'В башне Адама {a|кубика|кубиков}. Это на {b|кубика|кубиков} больше, чем в башне Майи. Сколько кубиков в башне Майи?'],
    fewerTrap: ['У Адама {a|карточки|карточек}. Это на {b|карточки|карточек} меньше, чем у Майи. Сколько карточек у Майи?', 'Майя прочитала {a|страницы|страниц}. Это на {b|страницы|страниц} меньше, чем прочитал Адам. Сколько страниц прочитал Адам?'],
    catchUp: ['У Адама {a|наклейки|наклеек}, а у Майи {b|наклейки|наклеек}. Сколько ещё наклеек нужно Адаму, чтобы стало столько же, сколько у Майи?', 'У Майи {a|очка|очков}, а у Адама {b|очка|очков}. Сколько ещё очков нужно Майе, чтобы стало столько же, сколько у Адама?'],
    boxes: ['Есть {a|коробки|коробок}, и в каждой {b|карандаша|карандашей}. Сколько всего карандашей?', 'Майя наполняет {a|пакета|пакетов} и кладёт в каждый {b|ореха|орехов}. Сколько всего орехов?'],
    share: ['{a|печенья|печений} разделили поровну, детей было {b}. Сколько печений получил каждый?', 'Адам расставляет {a|книги|книг} на {b|полки|полок}, на каждую поровну. Сколько книг на каждой полке?'],
    pack: ['{a|яйца|яиц} раскладывают по коробкам, по {b|яйца|яиц} в каждую. Сколько нужно коробок?', '{a|конфеты|конфет} раскладывают по пакетам, по {b|конфеты|конфет} в каждый. Сколько получится пакетов?'],
    timesMore: ['У Майи {a|ракушки|ракушек}. У Адама в {b|раза|раз} больше, чем у Майи. Сколько ракушек у Адама?', 'У Адама {a|карточки|карточек}. У Майи в {b|раза|раз} больше, чем у Адама. Сколько карточек у Майи?'],
    timesHow: ['У Майи {a|наклейки|наклеек}, а у Адама {b|наклейки|наклеек}. Во сколько раз больше наклеек у Майи?', 'Адам прочитал {a|страницы|страниц}, а Майя {b|страницы|страниц}. Во сколько раз больше страниц прочитал Адам?'],
    timesTrap: ['У Майи {a|ракушки|ракушек}. Это в {b|раза|раз} больше, чем у Адама. Сколько ракушек у Адама?', 'У Адама {a|карточки|карточек}. Это в {b|раза|раз} больше, чем у Майи. Сколько карточек у Майи?'],
  },
};

export const STORY_TEXTS: Record<Locale, StoryTexts> = { en, he, ar, ru };
