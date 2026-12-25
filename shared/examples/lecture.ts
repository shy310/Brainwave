// A short lecture with everything BrainWave makes from one, for a student who has none yet: notes,
// a quiz and flashcards, in every language. It uses no AI. What it says comes from Ebbinghaus (1885),
// Cowan (2001, about four things at once) and Roediger & Karpicke (2006, experiment 2: recall after
// five minutes 83% for rereading and 71% for testing; after a week 40% and 61%).
import type { Locale } from '../locales.js';
import type { Flashcards, Notes, Segment } from '../lectures.js';
import type { Quiz } from '../learn.js';

export interface ExampleLecture { title: string; segments: Segment[]; notes: Notes; quiz: Quiz; flashcards: Flashcards }

type Choice = [prompt: string, options: string[], correct: number, hint: string, explanation: string];
const make = (o: {
  title: string; talk: string[]; summary: string; sections: Notes['sections']; terms: [string, string][];
  /** For each quiz question, the words of the talk that hold the answer. */
  from: string[]; quiz: Choice[]; cards: [string, string][];
}): ExampleLecture => ({
  title: o.title,
  segments: [{ start: 0, text: o.talk.join('\n\n') }],
  notes: { title: o.title, summary: o.summary, sections: o.sections, keyTerms: o.terms.map(([term, definition]) => ({ term, definition })), reminders: [] },
  quiz: { questions: o.quiz.map(([prompt, options, correctIndex, hint, explanation], i) => ({ kind: 'choice', prompt, options, correctIndex, answer: options[correctIndex], accepted: [], check: '', hint, explanation, from: o.from[i] })) },
  flashcards: { cards: o.cards.map(([front, back]) => ({ front, back })) },
});
const flow = (title: string, items: string[]) => ({ kind: 'flow' as const, title, items, rows: [], fn: '', xMin: 0, xMax: 0 });
const table = (title: string, rows: string[][]) => ({ kind: 'table' as const, title, items: [], rows, fn: '', xMin: 0, xMax: 0 });

export const EXAMPLE_LECTURES: Record<Locale, ExampleLecture> = {
  en: make({
    title: 'Why we forget, and what helps',
    talk: [
      'Good morning. Think of a page you read last week. How much of it could you tell me now? Probably less than you’d like. Today we’ll see why, and what you can do about it.',
      'In 1885 Hermann Ebbinghaus published experiments on his own memory. He learned lists of made-up syllables and checked how much was left later. Most of the loss came early, in the first hours. After that he forgot more and more slowly. That is the forgetting curve. His syllables meant nothing, and things that make sense to you fade more slowly.',
      'New information first passes through working memory. It is small: about four things at once. So a long list falls apart, but the same list in a few meaningful groups can fit.',
      'Now the surprise. In a study from 2006, Roediger and Karpicke gave students a text. One group read it four times. Another group read it once and then wrote down, three times, what they remembered. After five minutes the readers were ahead: 83 percent against 71. After a week it had turned around: 40 percent for the readers, 61 for those who had tested themselves.',
      'So pulling something out of memory is not only a check. It makes the memory stronger. And it works better spread over several days than squeezed into one evening. Sleep helps too: while you sleep, the brain goes on storing what you learned.',
    ],
    summary: 'We forget fastest right after learning. Remembering something from your head, spread over several days, keeps it far longer than reading it again.',
    sections: [
      { heading: 'The forgetting curve', points: ['Ebbinghaus tested his own memory and published the results in 1885.', 'Most of the loss comes in the first hours; after that, forgetting slows down.', 'Things that make sense to you fade more slowly than made-up syllables.'] },
      { heading: 'Working memory is small', points: ['It holds about four things at once.', 'Grouping things that belong together (“chunking”) makes room for more.'], visual: flow('From hearing to knowing', ['You notice something', 'Working memory: about four things', 'You recall it, again and again', 'Long-term memory']) },
      { heading: 'Rereading or testing yourself?', points: ['Rereading looked better after five minutes, and worse after a week.', 'Recalling something doesn’t only measure memory. It makes it stronger.'], visual: table('How much students remembered', [['', 'After 5 minutes', 'After a week'], ['Read four times', '83%', '40%'], ['Read once, recalled three times', '71%', '61%']]) },
      { heading: 'What to do with this', points: ['Close the book and say what you remember. Then check.', 'Study a little on several days instead of a lot on one.', 'Sleep: the brain goes on storing what you learned.'] },
    ],
    terms: [['Forgetting curve', 'How memory fades with time: quickly at first, then more slowly.'], ['Working memory', 'What you can hold in mind at one moment, about four things.'], ['Retrieval practice', 'Learning by recalling something from memory instead of reading it again.'], ['Spacing', 'Spreading study over several days.']],
    from: [
      'Most of the loss came early, in the first hours.',
      '40 percent for the readers, 61 for those who had tested themselves.',
      'It is small: about four things at once.',
      'it works better spread over several days than squeezed into one evening',
    ],
    quiz: [
      ['When do we forget the most?', ['Soon after learning', 'After about a month', 'The same amount every day', 'Only when we sleep badly'], 0, 'Think of the shape of Ebbinghaus’s curve.', 'The curve drops steeply at first and then flattens, so most of the loss comes early.'],
      ['In the 2006 study, who remembered more after a week?', ['Those who read four times', 'Those who read once and recalled three times', 'Both the same', 'Nobody remembered anything'], 1, 'The result turned around between five minutes and a week.', 'They remembered 61%, and those who only reread 40%.'],
      ['Why does a phone number get easier in three groups?', ['Groups are shorter to say', 'Digits in groups are forgotten more slowly', 'Working memory holds about four things, and a group counts as one', 'Long-term memory only stores groups'], 2, 'How many things fit in working memory?', 'Ten separate digits are too many. Three groups fit.'],
      ['Your test is in five days. What helps most for the same total time?', ['One long evening before the test', 'Reading your notes every day', 'Marking the important lines', 'Recalling a little on each of the days'], 3, 'Two ideas from this lecture fit together here.', 'It joins both ideas: recalling from memory, and spreading it over days.'],
    ],
    cards: [['What did Ebbinghaus find out about forgetting?', 'It is fastest right after learning, then slows down.'], ['How much fits in working memory?', 'About four things at once.'], ['What is chunking?', 'Grouping things that belong together, so they take less room in working memory.'], ['What is retrieval practice?', 'Learning by recalling something from memory instead of reading it again.'], ['Why can rereading fool you?', 'It feels easy and works for a few minutes, but much of it is gone after a week.'], ['What is spacing?', 'Spreading study over several days instead of doing it all at once.'], ['What does sleep do for memory?', 'The brain goes on storing what you learned during the day.']],
  }),
  he: make({
    title: 'למה אנחנו שוכחים, ומה עוזר לזכור',
    talk: [
      'בוקר טוב. חשבו על עמוד שקראתם בשבוע שעבר. כמה ממנו אפשר לספר עכשיו? כנראה פחות ממה שרציתם. היום נראה למה זה קורה, ומה אפשר לעשות.',
      'בשנת 1885 פרסם הרמן אבינגהאוס ניסויים שעשה על הזיכרון של עצמו. הוא למד רשימות של הברות חסרות משמעות ובדק כמה נשאר מהן אחר כך. רוב השכחה הגיעה מוקדם, כבר בשעות הראשונות. אחר כך הוא שכח לאט יותר ויותר. זאת עקומת השכחה. להברות שלו לא הייתה משמעות, ודברים שיש להם משמעות נשכחים לאט יותר.',
      'מידע חדש עובר קודם בזיכרון העבודה. הוא קטן: בערך ארבעה דברים בבת אחת. לכן רשימה ארוכה מתפרקת, אבל אותה רשימה בכמה קבוצות עם משמעות יכולה להיכנס.',
      'ועכשיו ההפתעה. במחקר משנת 2006 נתנו רודיגר וקרפיקי לסטודנטים טקסט. קבוצה אחת קראה אותו ארבע פעמים. קבוצה אחרת קראה פעם אחת, ואז כתבה שלוש פעמים את מה שהיא זוכרת. אחרי חמש דקות הקוראים הובילו: 83 אחוז לעומת 71. אחרי שבוע התמונה התהפכה: 40 אחוז אצל הקוראים, ו־61 אצל מי שבחנו את עצמם.',
      'כלומר, להיזכר במשהו זו לא רק בדיקה. זה מחזק את הזיכרון. וזה עובד טוב יותר כשמחלקים את זה לכמה ימים מאשר בערב אחד. גם שינה עוזרת: בזמן השינה המוח ממשיך לשמור את מה שלמדנו.',
    ],
    summary: 'הכי הרבה שוכחים מיד אחרי הלמידה. כשנזכרים בחומר מהראש, ומחלקים את זה לכמה ימים, הוא נשאר הרבה יותר זמן מאשר בקריאה חוזרת.',
    sections: [
      { heading: 'עקומת השכחה', points: ['אבינגהאוס בחן את הזיכרון של עצמו ופרסם את התוצאות ב־1885.', 'רוב השכחה מגיעה בשעות הראשונות, ואחר כך היא מאטה.', 'דברים שיש להם משמעות נשכחים לאט יותר מהברות חסרות משמעות.'] },
      { heading: 'זיכרון העבודה קטן', points: ['הוא מחזיק בערך ארבעה דברים בבת אחת.', 'קיבוץ של דברים ששייכים יחד מפנה מקום לעוד.'], visual: flow('משמיעה לידיעה', ['שמים לב למשהו', 'זיכרון העבודה: בערך ארבעה דברים', 'נזכרים בו שוב ושוב', 'הזיכרון לטווח ארוך']) },
      { heading: 'לקרוא שוב או לבחון את עצמנו?', points: ['קריאה חוזרת נראתה טובה יותר אחרי חמש דקות, וגרועה יותר אחרי שבוע.', 'להיזכר במשהו לא רק מודד את הזיכרון, אלא גם מחזק אותו.'], visual: table('כמה הסטודנטים זכרו', [['', 'אחרי 5 דקות', 'אחרי שבוע'], ['קראו ארבע פעמים', '83%', '40%'], ['קראו פעם אחת ונזכרו שלוש פעמים', '71%', '61%']]) },
      { heading: 'מה עושים עם זה', points: ['סוגרים את הספר ואומרים מה זוכרים. אחר כך בודקים.', 'לומדים קצת בכמה ימים, ולא הרבה ביום אחד.', 'ישנים: המוח ממשיך לשמור את מה שלמדנו.'] },
    ],
    terms: [['עקומת השכחה', 'איך הזיכרון דועך עם הזמן: מהר בהתחלה, ואחר כך לאט יותר.'], ['זיכרון העבודה', 'מה שאפשר להחזיק בראש ברגע אחד, בערך ארבעה דברים.'], ['תרגול שליפה', 'למידה שבה נזכרים בחומר מהראש במקום לקרוא אותו שוב.'], ['ריווח', 'חלוקת הלמידה לכמה ימים.']],
    from: [
      'רוב השכחה הגיעה מוקדם, כבר בשעות הראשונות.',
      '40 אחוז אצל הקוראים, ו־61 אצל מי שבחנו את עצמם.',
      'הוא קטן: בערך ארבעה דברים בבת אחת.',
      'וזה עובד טוב יותר כשמחלקים את זה לכמה ימים מאשר בערב אחד.',
    ],
    quiz: [
      ['מתי שוכחים הכי הרבה?', ['זמן קצר אחרי הלמידה', 'אחרי חודש בערך', 'אותה כמות בכל יום', 'רק כשישנים רע'], 0, 'חשבו על הצורה של העקומה של אבינגהאוס.', 'העקומה יורדת תלול בהתחלה ואז מתיישרת, ולכן רוב השכחה מגיעה מוקדם.'],
      ['במחקר משנת 2006, מי זכר יותר אחרי שבוע?', ['מי שקראו ארבע פעמים', 'מי שקראו פעם אחת ונזכרו שלוש פעמים', 'שתי הקבוצות זכרו אותו דבר', 'אף אחד לא זכר כלום'], 1, 'התוצאה התהפכה בין חמש דקות לשבוע.', 'הם זכרו 61%, ומי שרק קראו שוב זכרו 40%.'],
      ['למה קל יותר לזכור מספר טלפון בשלוש קבוצות?', ['קבוצות קצרות יותר להגייה', 'ספרות בקבוצות נשכחות לאט יותר', 'בזיכרון העבודה יש מקום לארבעה דברים בערך, וקבוצה נחשבת לדבר אחד', 'הזיכרון לטווח ארוך שומר רק קבוצות'], 2, 'כמה דברים נכנסים לזיכרון העבודה?', 'עשר ספרות נפרדות הן יותר מדי. שלוש קבוצות נכנסות.'],
      ['המבחן בעוד חמישה ימים. מה עוזר הכי הרבה באותו זמן בסך הכול?', ['ערב ארוך אחד לפני המבחן', 'לקרוא את הסיכום בכל יום', 'לסמן את השורות החשובות', 'להיזכר בקצת חומר בכל אחד מהימים'], 3, 'כאן מתחברים שני רעיונות מההרצאה.', 'זה מחבר את שני הרעיונות: להיזכר מהראש, ולחלק לכמה ימים.'],
    ],
    cards: [['מה גילה אבינגהאוס על השכחה?', 'היא הכי מהירה מיד אחרי הלמידה, ואחר כך מאטה.'], ['כמה נכנס לזיכרון העבודה?', 'בערך ארבעה דברים בבת אחת.'], ['איך קיבוץ עוזר לזכור?', 'דברים ששייכים יחד תופסים פחות מקום בזיכרון העבודה.'], ['מהו תרגול שליפה?', 'למידה שבה נזכרים בחומר מהראש במקום לקרוא אותו שוב.'], ['למה קריאה חוזרת יכולה להטעות?', 'היא מרגישה קלה ועובדת לכמה דקות, אבל אחרי שבוע הרבה מהחומר כבר נשכח.'], ['מהו ריווח?', 'חלוקת הלמידה לכמה ימים במקום ללמוד הכול בבת אחת.'], ['מה השינה עושה לזיכרון?', 'המוח ממשיך לשמור את מה שלמדנו במשך היום.']],
  }),
  ar: make({
    title: 'لماذا ننسى، وما الذي يساعد على التذكر',
    talk: [
      'صباح الخير. فكّر في صفحة قرأتها الأسبوع الماضي. كم تستطيع أن تحكي منها الآن؟ ربما أقل مما تريد. اليوم سنرى السبب، وما الذي يمكن فعله.',
      'في عام 1885 نشر هيرمان إبنغهاوس تجارب أجراها على ذاكرته هو. حفظ قوائم من مقاطع بلا معنى، ثم فحص كم بقي منها لاحقًا. جاء معظم النسيان مبكرًا، في الساعات الأولى، ثم صار أبطأ فأبطأ. هذا هو منحنى النسيان. لم يكن لمقاطعه معنى، أما ما له معنى عندنا فننساه أبطأ.',
      'تمر المعلومة الجديدة أولًا بالذاكرة العاملة. وهي صغيرة: نحو أربعة أشياء في وقت واحد. لذلك تتفكك القائمة الطويلة، لكن القائمة نفسها في بضع مجموعات لها معنى قد تتسع لها.',
      'والآن المفاجأة. في دراسة من عام 2006 أعطى روديغر وكاربيك طلابًا نصًا. قرأته مجموعة أربع مرات. وقرأته مجموعة أخرى مرة واحدة، ثم كتبت ثلاث مرات ما تتذكره. بعد خمس دقائق تقدّم القرّاء: 83 بالمئة مقابل 71. وبعد أسبوع انقلبت النتيجة: 40 بالمئة للقرّاء، و61 لمن اختبروا أنفسهم.',
      'إذن، استرجاع المعلومة ليس فحصًا فقط، بل يقوّي الذاكرة. وهو ينفع أكثر حين يتوزع على عدة أيام بدل أمسية واحدة. والنوم يساعد أيضًا: أثناء النوم يواصل الدماغ حفظ ما تعلمناه.',
    ],
    summary: 'ننسى أسرع ما يكون بعد التعلم مباشرة. واسترجاع المعلومة من الذاكرة، موزعًا على عدة أيام، يبقيها وقتًا أطول بكثير من إعادة القراءة.',
    sections: [
      { heading: 'منحنى النسيان', points: ['اختبر إبنغهاوس ذاكرته ونشر النتائج عام 1885.', 'يأتي معظم النسيان في الساعات الأولى، ثم يتباطأ.', 'ما له معنى عندنا ننساه أبطأ من المقاطع التي بلا معنى.'] },
      { heading: 'الذاكرة العاملة صغيرة', points: ['تتسع لنحو أربعة أشياء في وقت واحد.', 'جمع الأشياء المترابطة في مجموعات يفسح مكانًا لغيرها.'], visual: flow('من السماع إلى المعرفة', ['ننتبه إلى شيء', 'الذاكرة العاملة: نحو أربعة أشياء', 'نسترجعه مرة بعد مرة', 'الذاكرة الطويلة المدى']) },
      { heading: 'نعيد القراءة أم نختبر أنفسنا؟', points: ['بدت إعادة القراءة أفضل بعد خمس دقائق، وأسوأ بعد أسبوع.', 'الاسترجاع لا يقيس الذاكرة فقط، بل يقوّيها.'], visual: table('كم تذكّر الطلاب', [['', 'بعد 5 دقائق', 'بعد أسبوع'], ['قرؤوا أربع مرات', '83%', '40%'], ['قرؤوا مرة واسترجعوا ثلاث مرات', '71%', '61%']]) },
      { heading: 'كيف نستفيد من هذا', points: ['أغلق الكتاب وقل ما تتذكره، ثم تحقق.', 'ادرس قليلًا في عدة أيام بدل الكثير في يوم واحد.', 'نم جيدًا: يواصل الدماغ حفظ ما تعلمته.'] },
    ],
    terms: [['منحنى النسيان', 'كيف تتلاشى الذاكرة مع الوقت: بسرعة في البداية ثم ببطء.'], ['الذاكرة العاملة', 'ما يمكن إبقاؤه في الذهن في لحظة واحدة، نحو أربعة أشياء.'], ['تدريب الاسترجاع', 'التعلم باستحضار المعلومة من الذاكرة بدل قراءتها من جديد.'], ['المباعدة', 'توزيع الدراسة على عدة أيام.']],
    from: [
      'جاء معظم النسيان مبكرًا، في الساعات الأولى',
      '40 بالمئة للقرّاء، و61 لمن اختبروا أنفسهم.',
      'وهي صغيرة: نحو أربعة أشياء في وقت واحد.',
      'ينفع أكثر حين يتوزع على عدة أيام بدل أمسية واحدة.',
    ],
    quiz: [
      ['متى ننسى أكثر؟', ['بعد التعلم بقليل', 'بعد شهر تقريبًا', 'القدر نفسه كل يوم', 'فقط حين ننام نومًا سيئًا'], 0, 'فكّر في شكل منحنى إبنغهاوس.', 'ينخفض المنحنى بشدة في البداية ثم يستوي، لذلك يأتي معظم النسيان مبكرًا.'],
      ['في دراسة عام 2006، من تذكّر أكثر بعد أسبوع؟', ['من قرؤوا أربع مرات', 'من قرؤوا مرة واسترجعوا ثلاث مرات', 'المجموعتان بالقدر نفسه', 'لم يتذكر أحد شيئًا'], 1, 'انقلبت النتيجة بين خمس دقائق وأسبوع.', 'تذكروا 61%، أما من أعادوا القراءة فقط فتذكروا 40%.'],
      ['لماذا يسهل تذكر رقم هاتف في ثلاث مجموعات؟', ['لأن نطق المجموعات أقصر', 'لأن الأرقام في مجموعات تُنسى أبطأ', 'لأن الذاكرة العاملة تتسع لنحو أربعة أشياء، والمجموعة تُحسب شيئًا واحدًا', 'لأن الذاكرة الطويلة المدى لا تحفظ إلا المجموعات'], 2, 'كم شيئًا تتسع له الذاكرة العاملة؟', 'عشرة أرقام منفصلة كثيرة جدًا، أما ثلاث مجموعات فتتسع لها.'],
      ['اختبارك بعد خمسة أيام. ما الأنفع في الوقت الإجمالي نفسه؟', ['أمسية طويلة واحدة قبل الاختبار', 'قراءة الملخص كل يوم', 'تعليم الأسطر المهمة', 'استرجاع القليل في كل يوم من الأيام'], 3, 'هنا تلتقي فكرتان من المحاضرة.', 'يجمع هذا الفكرتين: الاسترجاع من الذاكرة، والتوزيع على أيام.'],
    ],
    cards: [['ماذا اكتشف إبنغهاوس عن النسيان؟', 'أنه أسرع ما يكون بعد التعلم مباشرة، ثم يتباطأ.'], ['كم تتسع الذاكرة العاملة؟', 'لنحو أربعة أشياء في وقت واحد.'], ['كيف يساعد التجميع على التذكر؟', 'الأشياء المترابطة تأخذ مكانًا أقل في الذاكرة العاملة.'], ['ما تدريب الاسترجاع؟', 'التعلم باستحضار المعلومة من الذاكرة بدل قراءتها من جديد.'], ['لماذا قد تخدعنا إعادة القراءة؟', 'تبدو سهلة وتنفع لدقائق، لكن كثيرًا منها يُنسى بعد أسبوع.'], ['ما المباعدة؟', 'توزيع الدراسة على عدة أيام بدل دراسة كل شيء دفعة واحدة.'], ['ماذا يفعل النوم للذاكرة؟', 'يواصل الدماغ حفظ ما تعلمناه خلال النهار.']],
  }),
  ru: make({
    title: 'Почему мы забываем и что помогает помнить',
    talk: [
      'Доброе утро. Вспомните страницу, которую вы читали на прошлой неделе. Сколько вы можете пересказать сейчас? Наверное, меньше, чем хотелось бы. Сегодня разберёмся, почему так, и что с этим делать.',
      'В 1885 году Герман Эббингауз опубликовал опыты над собственной памятью. Он учил списки бессмысленных слогов и проверял, сколько осталось потом. Больше всего он забывал в первые часы, а дальше всё медленнее. Это и есть кривая забывания. Его слоги ничего не значили, а то, в чём есть смысл, забывается медленнее.',
      'Новое сначала попадает в рабочую память. Она маленькая: около четырёх вещей сразу. Поэтому длинный список рассыпается, а тот же список, разбитый на несколько понятных групп, может поместиться.',
      'А теперь неожиданное. В исследовании 2006 года Рёдигер и Карпике дали студентам текст. Одна группа прочитала его четыре раза. Другая прочитала один раз, а потом трижды записала всё, что помнит. Через пять минут впереди были читавшие: 83 процента против 71. Через неделю всё перевернулось: 40 процентов у читавших и 61 у тех, кто проверял себя.',
      'Значит, вспоминать — это не только проверка. Это укрепляет память. И лучше распределить это на несколько дней, чем уместить в один вечер. Сон тоже помогает: пока мы спим, мозг продолжает сохранять то, что мы выучили.',
    ],
    summary: 'Быстрее всего мы забываем сразу после учёбы. Если вспоминать материал по памяти и распределить это на несколько дней, он держится намного дольше, чем при перечитывании.',
    sections: [
      { heading: 'Кривая забывания', points: ['Эббингауз проверял собственную память и опубликовал результаты в 1885 году.', 'Больше всего забывается в первые часы, потом забывание замедляется.', 'То, в чём есть смысл, забывается медленнее, чем бессмысленные слоги.'] },
      { heading: 'Рабочая память маленькая', points: ['Она удерживает около четырёх вещей сразу.', 'Если объединить связанное в группы, поместится больше.'], visual: flow('От услышанного к знанию', ['Мы что-то замечаем', 'Рабочая память: около четырёх вещей', 'Вспоминаем снова и снова', 'Долговременная память']) },
      { heading: 'Перечитать или проверить себя?', points: ['Через пять минут перечитывание казалось лучше, через неделю стало хуже.', 'Вспоминание не только измеряет память, но и укрепляет её.'], visual: table('Сколько запомнили студенты', [['', 'Через 5 минут', 'Через неделю'], ['Прочитали четыре раза', '83%', '40%'], ['Прочитали раз и трижды вспоминали', '71%', '61%']]) },
      { heading: 'Что с этим делать', points: ['Закройте книгу и скажите, что помните. Потом проверьте.', 'Занимайтесь понемногу в разные дни, а не много в один.', 'Спите: мозг продолжает сохранять выученное.'] },
    ],
    terms: [['Кривая забывания', 'Как память угасает со временем: сначала быстро, потом медленнее.'], ['Рабочая память', 'То, что можно удержать в уме в один момент, около четырёх вещей.'], ['Практика вспоминания', 'Учёба, при которой материал вспоминают, а не перечитывают.'], ['Распределение', 'Занятия, разнесённые на несколько дней.']],
    from: [
      'Больше всего он забывал в первые часы, а дальше всё медленнее.',
      '40 процентов у читавших и 61 у тех, кто проверял себя.',
      'Она маленькая: около четырёх вещей сразу.',
      'лучше распределить это на несколько дней, чем уместить в один вечер.',
    ],
    quiz: [
      ['Когда мы забываем больше всего?', ['Вскоре после учёбы', 'Примерно через месяц', 'Каждый день одинаково', 'Только если плохо спим'], 0, 'Вспомните форму кривой Эббингауза.', 'Кривая сначала круто падает, а потом выравнивается, поэтому больше всего теряется в начале.'],
      ['Кто в исследовании 2006 года помнил больше через неделю?', ['Те, кто прочитал четыре раза', 'Те, кто прочитал раз и трижды вспоминал', 'Обе группы одинаково', 'Никто ничего не помнил'], 1, 'Между пятью минутами и неделей результат перевернулся.', 'Они помнили 61%, а те, кто только перечитывал, 40%.'],
      ['Почему номер телефона легче запомнить тремя группами?', ['Группы короче произносить', 'Цифры в группах забываются медленнее', 'Рабочая память держит около четырёх вещей, а группа считается за одну', 'Долговременная память хранит только группы'], 2, 'Сколько вещей помещается в рабочей памяти?', 'Десять отдельных цифр — слишком много, а три группы помещаются.'],
      ['Контрольная через пять дней. Что поможет больше при том же общем времени?', ['Один длинный вечер перед ней', 'Каждый день читать конспект', 'Выделить важные строки', 'Понемногу вспоминать материал в каждый из дней'], 3, 'Здесь соединяются две идеи лекции.', 'Так соединяются обе идеи: вспоминать по памяти и распределять по дням.'],
    ],
    cards: [['Что Эббингауз узнал о забывании?', 'Оно быстрее всего сразу после учёбы, а потом замедляется.'], ['Сколько помещается в рабочей памяти?', 'Около четырёх вещей сразу.'], ['Как группы помогают запоминать?', 'Связанные вещи занимают меньше места в рабочей памяти.'], ['Что такое практика вспоминания?', 'Учёба, при которой материал вспоминают, а не перечитывают.'], ['Чем обманчиво перечитывание?', 'Оно кажется лёгким и помогает на несколько минут, но через неделю многое забыто.'], ['Что такое распределение?', 'Занятия, разнесённые на несколько дней, вместо всего сразу.'], ['Что сон делает для памяти?', 'Мозг продолжает сохранять то, что мы выучили за день.']],
  }),
};
