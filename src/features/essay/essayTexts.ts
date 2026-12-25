// The essay planner's words, kept out of the first download. Wave says nothing here that could be copied into an essay.
import type { Locale } from '@shared/locales';
import type { Essay, Task } from '@shared/essay';

type Sample = Pick<Essay, 'question' | 'answer' | 'other' | 'reply'> & { points: { text: string; evidence: string; why: string }[] };
export interface EssayTexts {
  title: string; subtitle: string; make: string; example: string; back: string; untitled: string; empty: string;
  /** On the tutor's page and the grader's. */
  openHint: string; planFirst: string;
  points: (n: number) => string; words: (n: number) => string; exampleTag: string; onDevice: string; notSaved: string;
  question: string; questionHint: string; asks: (words: string) => string; task: Record<Task, string>;
  answer: string; answerHint: string; tipReason: string; tipQuestion: string;
  pointsTitle: string; point: (n: number) => string; text: string; evidence: string; evidenceHint: string; why: string; whyHint: string;
  add: string; up: (n: number) => string; down: (n: number) => string; remove: (n: number) => string; removed: string; undo: string; alike: (a: number, b: number) => string;
  otherTitle: string; other: string; otherHint: string; reply: string; replyHint: string; ifFits: string;
  read: string; readHint: string; next: string; later: (n: number) => string;
  gap: { question: string; answer: string; more: string; other: string; reply: string; text: (n: number) => string; evidence: (n: number) => string; why: (n: number) => string };
  ready: string; write: string; writeAnyway: string; toPlan: string;
  writeTitle: string; writeHint: string; opening: string; openingHint: string; ending: string; endingHint: string; otherPart: string; nothingPlanned: string; partText: (part: string) => string;
  copy: string; copied: string; feedback: string; tooLong: (most: string) => string; replaceDraft: string;
  tutor: string; chatTitle: string; chatEmpty: string; starters: [string, string, string]; close: string;
  confirmDelete: string; notFound: string; sample: Sample;
}

const en: EssayTexts = {
  title: 'Plan an essay', subtitle: 'The thinking first, the sentences after. Every word is yours.', make: 'New essay', example: 'Look at a finished plan', back: 'Essays', untitled: 'No question yet', empty: 'Start with the question you were given.',
  openHint: 'From the question to a text you wrote yourself.', planFirst: 'Not written yet? Plan it first',
  points: (n) => `${n} ${n === 1 ? 'point' : 'points'}`, words: (n) => `${n} ${n === 1 ? 'word' : 'words'} written`, exampleTag: 'Example', onDevice: 'Essays stay on this device.', notSaved: 'This device has no room left, so your last changes are not saved. Copy your text somewhere safe.',
  question: 'The question', questionHint: 'Copy it word for word. Small words decide what is asked.', asks: (w) => `“${w}”`,
  task: {
    extent: 'asks how much. Your answer lies somewhere between “not at all” and “completely”.', discuss: 'asks for more than one side, and then for your own view.', compare: 'asks for the same thing about both: where they are alike, and where they differ.',
    evaluate: 'asks you to judge: what speaks for it, what against, and which weighs more.', analyse: 'asks you to take it apart and show how the parts work together.', agree: 'asks for your opinion, and for reasons someone else could check.',
    explain: 'asks for causes and reasons: how one thing leads to the next.', describe: 'asks what it is like. No opinion needed.',
  },
  answer: 'Your answer in one sentence', answerHint: 'You can change it as often as you like.', tipReason: 'Can you say why in the same sentence? Then you already know what your points are.', tipQuestion: 'That is still a question. What do you think the answer is?',
  pointsTitle: 'Your points', point: (n) => `Point ${n}`, text: 'What do you want to say?', evidence: 'What shows that?', evidenceHint: 'A fact, a quote, a number or an example, and where it comes from.', why: 'And why does that support your answer?', whyHint: 'You see the connection. Your reader only sees it if you write it.',
  add: 'Add a point', up: (n) => `Move point ${n} up`, down: (n) => `Move point ${n} down`, remove: (n) => `Remove point ${n}`, removed: 'The point is removed.', undo: 'Put it back', alike: (a, b) => `Points ${a} and ${b} say almost the same. Are they one point?`,
  otherTitle: 'Someone who disagrees', other: 'What is the best thing they could say?', otherHint: 'Take their strongest argument, not an easy one.', reply: 'And what do you answer?', replyHint: 'You can admit that they are partly right.', ifFits: 'Your question asks for no opinion, so you can leave this out.',
  read: 'The plan in one go', readHint: 'Read only these lines. Does each one follow from the one before? If not, move a point.', next: 'Next', later: (n) => `and ${n} more after that`,
  gap: { question: 'Write down the question', answer: 'Answer it in one sentence', more: 'Find a second point', other: 'Think of someone who disagrees', reply: 'Answer the one who disagrees', text: (n) => `Point ${n}: say what it is`, evidence: (n) => `Point ${n}: what shows that?`, why: (n) => `Point ${n}: why does it support your answer?` },
  ready: 'Everything has its place. Now it only needs sentences.', write: 'Write it', writeAnyway: 'Start writing already', toPlan: 'Back to the plan',
  writeTitle: 'Write it', writeHint: 'One part at a time, in any order. Your plan stands above each part.', opening: 'Opening', openingHint: 'What is it about, and what is your answer?', ending: 'Ending', endingHint: 'Your answer once more, now that the reader knows your reasons. Nothing new here.', otherPart: 'The other side', nothingPlanned: 'Nothing planned for this part yet.', partText: (p) => `Text: ${p}`,
  copy: 'Copy the text', copied: 'Copied', feedback: 'Get feedback on it', tooLong: (m) => `Feedback works for texts up to ${m} characters. Copy one part and have it checked on its own.`, replaceDraft: 'There is another text in “Grade my answer” that you haven’t sent. Replace it with this one?',
  tutor: 'Think it over with Wave', chatTitle: 'Wave has read your plan', chatEmpty: 'I ask questions and look for holes. The writing stays yours.', starters: ['I don’t know what my answer is', 'What would someone say against me?', 'Does my evidence really fit?'], close: 'Close',
  confirmDelete: 'Delete this essay, with its plan and its text?', notFound: 'This essay isn’t here any more.',
  sample: {
    question: 'To what extent did the Black Death improve life for peasants in England?',
    answer: 'It improved life for most of those who survived, because workers became rare, but slowly, since the law worked against them.',
    points: [
      { text: 'Suddenly there were too few workers, and that gave them power.', evidence: 'Between a third and a half of the people in England died in 1348 and 1349 (textbook, chapter 4).', why: 'The fields were as big as before. A lord who paid badly could lose his workers to the next village.' },
      { text: 'Wages really did go up.', evidence: 'The Statute of Labourers of 1351 ordered that nobody may be paid more than before the plague.', why: 'Nobody forbids something that isn’t happening. The law itself shows that workers were asking for more and getting it.' },
      { text: 'In the long run, serfdom faded away.', evidence: 'Over the next hundred years or so, more and more peasants paid rent in money instead of working on the lord’s land.', why: 'It shows that the change was more than a few good years: it changed what a peasant was.' },
    ],
    other: 'If life was so much better, why did the peasants revolt in 1381?',
    reply: 'Because they now had something to lose. They rose up against a new tax and against the laws that held them back, not because they were poorer than before the plague.',
  },
};

const he: EssayTexts = {
  title: 'תכנון חיבור', subtitle: 'קודם חושבים, אחר כך מנסחים. כל מילה שלכם.', make: 'חיבור חדש', example: 'לראות תכנון גמור', back: 'חיבורים', untitled: 'עוד אין שאלה', empty: 'מתחילים מהשאלה שקיבלתם.',
  openHint: 'מהשאלה ועד לטקסט שכתבתם בעצמכם.', planFirst: 'עוד לא כתבתם? אפשר לתכנן קודם',
  points: (n) => (n === 1 ? 'נקודה אחת' : `${n} נקודות`), words: (n) => (n === 1 ? 'נכתבה מילה אחת' : `נכתבו ${n} מילים`), exampleTag: 'דוגמה', onDevice: 'החיבורים נשמרים במכשיר הזה בלבד.', notSaved: 'אין עוד מקום במכשיר, ולכן השינויים האחרונים לא נשמרו. כדאי להעתיק את הטקסט למקום בטוח.',
  question: 'השאלה', questionHint: 'מעתיקים אותה מילה במילה. מילים קטנות קובעות מה בעצם שואלים.', asks: (w) => `„${w}”:`,
  task: {
    extent: 'שואלים כמה. התשובה נמצאת אי שם בין „בכלל לא” ל„לגמרי”.', discuss: 'מבקשים יותר מצד אחד, ובסוף גם את הדעה שלכם.', compare: 'מבקשים לבדוק את אותו הדבר בשניהם: במה הם דומים ובמה הם שונים.',
    evaluate: 'מבקשים לשפוט: מה בעד, מה נגד, ומה שוקל יותר.', analyse: 'מבקשים לפרק לחלקים ולהראות איך הם פועלים יחד.', agree: 'מבקשים את דעתכם, עם נימוקים שגם אחרים יכולים לבדוק.',
    explain: 'מבקשים סיבות: איך דבר אחד מוביל לדבר הבא.', describe: 'מבקשים לספר איך זה נראה. אין צורך בדעה.',
  },
  answer: 'התשובה שלכם במשפט אחד', answerHint: 'אפשר לשנות אותה כמה פעמים שרוצים.', tipReason: 'אפשר להגיד גם למה, באותו משפט? אז כבר יודעים מה יהיו הנקודות.', tipQuestion: 'זו עדיין שאלה. מה לדעתכם התשובה?',
  pointsTitle: 'הנקודות שלכם', point: (n) => `נקודה ${n}`, text: 'מה רוצים לומר?', evidence: 'מה מראה את זה?', evidenceHint: 'עובדה, ציטוט, מספר או דוגמה, ומאיפה הם לקוחים.', why: 'ולמה זה תומך בתשובה שלכם?', whyHint: 'אתם רואים את הקשר. הקוראים רואים אותו רק אם הוא כתוב.',
  add: 'עוד נקודה', up: (n) => `להעלות את נקודה ${n}`, down: (n) => `להוריד את נקודה ${n}`, remove: (n) => `להסיר את נקודה ${n}`, removed: 'הנקודה הוסרה.', undo: 'להחזיר אותה', alike: (a, b) => `נקודות ${a} ו־${b} אומרות כמעט אותו דבר. אולי זו נקודה אחת?`,
  otherTitle: 'מי שלא מסכימים', other: 'מה הדבר הכי טוב שהם יכולים לומר?', otherHint: 'בוחרים את הטענה החזקה שלהם, לא אחת קלה.', reply: 'ומה אתם עונים?', replyHint: 'מותר להודות שהם צודקים בחלק.', ifFits: 'השאלה לא מבקשת דעה, ולכן אפשר לדלג על זה.',
  read: 'כל התכנון ברצף', readHint: 'קוראים רק את השורות האלה. כל אחת נובעת מהקודמת? אם לא, מזיזים נקודה.', next: 'השלב הבא', later: (n) => (n === 1 ? 'ואחריו עוד אחד' : `ואחריו עוד ${n}`),
  gap: { question: 'לכתוב את השאלה', answer: 'לענות עליה במשפט אחד', more: 'למצוא נקודה שנייה', other: 'לחשוב על מי שלא מסכימים', reply: 'לענות למי שלא מסכימים', text: (n) => `נקודה ${n}: מה היא אומרת`, evidence: (n) => `נקודה ${n}: מה מראה את זה?`, why: (n) => `נקודה ${n}: למה היא תומכת בתשובה?` },
  ready: 'הכול במקום. עכשיו חסרים רק המשפטים.', write: 'לכתוב', writeAnyway: 'להתחיל לכתוב כבר עכשיו', toPlan: 'חזרה לתכנון',
  writeTitle: 'כותבים', writeHint: 'חלק אחרי חלק, בכל סדר שרוצים. התכנון מופיע מעל כל חלק.', opening: 'פתיחה', openingHint: 'במה מדובר, ומה התשובה שלכם?', ending: 'סיום', endingHint: 'שוב התשובה שלכם, אחרי שהקוראים כבר מכירים את הנימוקים. בלי דברים חדשים.', otherPart: 'הצד השני', nothingPlanned: 'עוד לא תוכנן כלום לחלק הזה.', partText: (p) => `טקסט: ${p}`,
  copy: 'להעתיק את הטקסט', copied: 'הועתק', feedback: 'לקבל משוב', tooLong: (m) => `אפשר לקבל משוב על טקסט של עד ${m} תווים. אפשר להעתיק חלק אחד ולבדוק אותו לבד.`, replaceDraft: 'ב„בדיקת תשובה” יש טקסט אחר שעוד לא נשלח. להחליף אותו בזה?',
  tutor: 'לחשוב על זה עם Wave', chatTitle: 'Wave כבר קרא את התכנון', chatEmpty: 'אני שואל שאלות ומחפש חורים. הכתיבה נשארת שלכם.', starters: ['עוד אין לי תשובה', 'מה אפשר לטעון נגדי?', 'הראיות שלי באמת מתאימות?'], close: 'סגירה',
  confirmDelete: 'למחוק את החיבור הזה, עם התכנון והטקסט?', notFound: 'החיבור הזה כבר לא כאן.',
  sample: {
    question: 'באיזו מידה שיפרה המגפה השחורה את חיי האיכרים באנגליה?',
    answer: 'היא שיפרה את חייהם של רוב מי ששרדו, כי ידיים עובדות נעשו נדירות, אבל לאט, מפני שהחוק פעל נגדם.',
    points: [
      { text: 'פתאום היו מעט מדי עובדים, וזה נתן להם כוח.', evidence: 'בין שליש למחצית מתושבי אנגליה מתו בשנים 1348 ו־1349 (ספר הלימוד, פרק 4).', why: 'השדות נשארו גדולים כמו קודם. אדון ששילם מעט היה עלול לאבד את העובדים שלו לטובת הכפר השכן.' },
      { text: 'השכר באמת עלה.', evidence: 'חוק הפועלים משנת 1351 קבע שאסור לשלם לאיש יותר מאשר לפני המגפה.', why: 'לא אוסרים על דבר שלא קורה. החוק עצמו מראה שהעובדים ביקשו יותר, וגם קיבלו.' },
      { text: 'בטווח הארוך הצמיתות נעלמה.', evidence: 'במאה השנים הבאות, פחות או יותר, יותר ויותר איכרים שילמו דמי חכירה בכסף במקום לעבוד באדמת האדון.', why: 'זה מראה שלא היו רק כמה שנים טובות: השתנתה המשמעות של להיות איכר.' },
    ],
    other: 'אם החיים השתפרו כל כך, למה מרדו האיכרים ב־1381?',
    reply: 'כי עכשיו היה להם מה להפסיד. הם התקוממו נגד מס חדש ונגד החוקים שעצרו אותם, ולא מפני שהיו עניים יותר מאשר לפני המגפה.',
  },
};

const ar: EssayTexts = {
  title: 'خطّط لمقالك', subtitle: 'الفكرة أولًا، ثم الجمل. كل كلمة منك أنت.', make: 'مقال جديد', example: 'شاهد خطة جاهزة', back: 'المقالات', untitled: 'لا يوجد سؤال بعد', empty: 'ابدأ بالسؤال الذي أُعطي لك.',
  openHint: 'من السؤال إلى نص كتبته بنفسك.', planFirst: 'لم تكتب بعد؟ خطّط أولًا',
  points: (n) => (n === 1 ? 'نقطة واحدة' : n === 2 ? 'نقطتان' : `${n} نقاط`), words: (n) => (n === 1 ? 'كُتبت كلمة واحدة' : n === 2 ? 'كُتبت كلمتان' : n % 100 >= 3 && n % 100 <= 10 ? `كُتبت ${n} كلمات` : `كُتبت ${n} كلمة`), exampleTag: 'مثال', onDevice: 'تبقى المقالات على هذا الجهاز فقط.', notSaved: 'لم يعد في الجهاز مكان، لذلك لم تُحفظ آخر تغييراتك. انسخ نصك إلى مكان آمن.',
  question: 'السؤال', questionHint: 'انسخه كلمة بكلمة. الكلمات الصغيرة تحدّد المطلوب.', asks: (w) => `«${w}»:`,
  task: {
    extent: 'السؤال هنا عن المقدار. إجابتك تقع في مكان ما بين «أبدًا» و«تمامًا».', discuss: 'المطلوب أكثر من رأي واحد، ثم رأيك أنت.', compare: 'المطلوب أن تنظر إلى الأمر نفسه عند الاثنين: أين يتشابهان وأين يختلفان.',
    evaluate: 'المطلوب أن تحكم: ما الذي يؤيده، وما الذي يعارضه، وأيهما أقوى.', analyse: 'المطلوب أن تفكّكه إلى أجزاء وتبيّن كيف تعمل معًا.', agree: 'المطلوب رأيك، مع أسباب يستطيع غيرك أن يتحقق منها.',
    explain: 'المطلوب أسباب: كيف يقود شيء إلى الشيء التالي.', describe: 'المطلوب أن تصف كيف يبدو. لا حاجة إلى رأي.',
  },
  answer: 'إجابتك في جملة واحدة', answerHint: 'يمكنك أن تغيّرها كلما أردت.', tipReason: 'هل يمكنك أن تقول السبب في الجملة نفسها؟ عندها ستعرف ما هي نقاطك.', tipQuestion: 'ما زال هذا سؤالًا. ما الإجابة في رأيك؟',
  pointsTitle: 'نقاطك', point: (n) => `النقطة ${n}`, text: 'ماذا تريد أن تقول؟', evidence: 'ما الذي يبيّن ذلك؟', evidenceHint: 'حقيقة أو اقتباس أو رقم أو مثال، ومن أين أخذته.', why: 'ولماذا يدعم ذلك إجابتك؟', whyHint: 'أنت ترى العلاقة. القارئ لا يراها إلا إذا كتبتها.',
  add: 'أضف نقطة', up: (n) => `انقل النقطة ${n} إلى أعلى`, down: (n) => `انقل النقطة ${n} إلى أسفل`, remove: (n) => `احذف النقطة ${n}`, removed: 'حُذفت النقطة.', undo: 'أعدها', alike: (a, b) => `النقطتان ${a} و${b} تقولان الشيء نفسه تقريبًا. هل هما نقطة واحدة؟`,
  otherTitle: 'من لا يوافقك', other: 'ما أفضل شيء يمكن أن يقوله؟', otherHint: 'خذ أقوى حجة عنده، لا حجة سهلة.', reply: 'وبماذا تجيبه؟', replyHint: 'يمكنك أن تعترف بأنه محقّ في جزء منها.', ifFits: 'سؤالك لا يطلب رأيًا، لذلك يمكنك أن تترك هذا الجزء.',
  read: 'الخطة دفعة واحدة', readHint: 'اقرأ هذه السطور فقط. هل ينتج كل سطر عمّا قبله؟ إن لم يكن كذلك، فانقل نقطة.', next: 'الخطوة التالية', later: (n) => (n === 1 ? 'وبعدها خطوة واحدة' : n === 2 ? 'وبعدها خطوتان' : n <= 10 ? `وبعدها ${n} خطوات` : `وبعدها ${n} خطوة`),
  gap: { question: 'اكتب السؤال', answer: 'أجب عنه في جملة واحدة', more: 'ابحث عن نقطة ثانية', other: 'فكّر في شخص لا يوافقك', reply: 'أجب من لا يوافقك', text: (n) => `النقطة ${n}: ماذا تقول؟`, evidence: (n) => `النقطة ${n}: ما الذي يبيّن ذلك؟`, why: (n) => `النقطة ${n}: لماذا تدعم إجابتك؟` },
  ready: 'كل شيء في مكانه. لم يبقَ سوى الجمل.', write: 'اكتبه', writeAnyway: 'ابدأ الكتابة من الآن', toPlan: 'العودة إلى الخطة',
  writeTitle: 'اكتبه', writeHint: 'جزء بعد جزء، وبأي ترتيب تريده. خطتك فوق كل جزء.', opening: 'المقدمة', openingHint: 'عن أي شيء يتحدث المقال، وما إجابتك؟', ending: 'الخاتمة', endingHint: 'إجابتك مرة أخرى، بعد أن عرف القارئ أسبابك. لا شيء جديد هنا.', otherPart: 'الرأي الآخر', nothingPlanned: 'لا توجد خطة لهذا الجزء بعد.', partText: (p) => `النص: ${p}`,
  copy: 'انسخ النص', copied: 'نُسخ', feedback: 'احصل على ملاحظات', tooLong: (m) => `يمكن الحصول على ملاحظات على نص لا يزيد على ${m} حرف. انسخ جزءًا واحدًا وافحصه وحده.`, replaceDraft: 'في «قيّم إجابتي» نص آخر لم ترسله بعد. هل تريد استبداله بهذا؟',
  tutor: 'فكّر فيه مع Wave', chatTitle: 'قرأ Wave خطتك', chatEmpty: 'أنا أسأل وأبحث عن الثغرات. أما الكتابة فتبقى لك.', starters: ['لا أعرف ما هي إجابتي', 'ماذا يمكن أن يقول من يعارضني؟', 'هل أدلتي مناسبة فعلًا؟'], close: 'إغلاق',
  confirmDelete: 'هل تريد حذف هذا المقال بخطته ونصه؟', notFound: 'لم يعد هذا المقال موجودًا.',
  sample: {
    question: 'إلى أي مدى حسّن الموت الأسود حياة الفلاحين في إنجلترا؟',
    answer: 'حسّن حياة معظم من نجوا، لأن الأيدي العاملة صارت نادرة، لكن ببطء، بسبب القوانين التي وقفت ضدهم.',
    points: [
      { text: 'صار العمال فجأة قليلين جدًا، وهذا أعطاهم قوة.', evidence: 'مات ما بين ثلث سكان إنجلترا ونصفهم في عامي 1348 و1349 (الكتاب المدرسي، الفصل 4).', why: 'بقيت الحقول بالمساحة نفسها. والسيد الذي يدفع قليلًا كان قد يخسر عماله لصالح القرية المجاورة.' },
      { text: 'ارتفعت الأجور فعلًا.', evidence: 'أمر قانون العمال عام 1351 بألّا يُدفع لأحد أكثر مما كان يُدفع قبل الطاعون.', why: 'لا أحد يمنع شيئًا لا يحدث. القانون نفسه يبيّن أن العمال طلبوا أكثر وحصلوا عليه.' },
      { text: 'على المدى الطويل تلاشت القنانة.', evidence: 'خلال المئة سنة التالية تقريبًا، صار عدد متزايد من الفلاحين يدفعون إيجارًا نقديًا بدل العمل في أرض السيد.', why: 'هذا يبيّن أن الأمر كان أكثر من بضع سنوات جيدة: لقد تغيّر معنى أن يكون المرء فلاحًا.' },
    ],
    other: 'إذا كانت الحياة قد تحسنت إلى هذا الحد، فلماذا ثار الفلاحون عام 1381؟',
    reply: 'لأنه صار عندهم ما يخسرونه. ثاروا على ضريبة جديدة وعلى القوانين التي قيّدتهم، لا لأنهم كانوا أفقر مما كانوا قبل الطاعون.',
  },
};

const one = (n: number, a: string, b: string, c: string) => (n % 10 === 1 && n % 100 !== 11 ? a : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? b : c);
const ru: EssayTexts = {
  title: 'План сочинения', subtitle: 'Сначала мысли, потом предложения. Каждое слово — ваше.', make: 'Новое сочинение', example: 'Посмотреть готовый план', back: 'Сочинения', untitled: 'Вопроса пока нет', empty: 'Начните с вопроса, который вам задали.',
  openHint: 'От вопроса до текста, который вы написали сами.', planFirst: 'Ещё не написали? Сначала составьте план',
  points: (n) => `${n} ${one(n, 'мысль', 'мысли', 'мыслей')}`, words: (n) => `${one(n, 'Написано', 'Написаны', 'Написано')} ${n} ${one(n, 'слово', 'слова', 'слов')}`, exampleTag: 'Пример', onDevice: 'Сочинения хранятся только на этом устройстве.', notSaved: 'На устройстве не осталось места, и последние изменения не сохранились. Скопируйте текст в надёжное место.',
  question: 'Вопрос', questionHint: 'Перепишите его слово в слово. Маленькие слова решают, о чём спрашивают.', asks: (w) => `«${w}»`,
  task: {
    extent: '— вопрос о том, насколько сильно. Ваш ответ лежит где-то между «совсем нет» и «полностью».', discuss: '— нужна не одна точка зрения, а в конце и ваша собственная.', compare: '— нужно посмотреть на одно и то же у обоих: в чём они похожи и чем отличаются.',
    evaluate: '— нужна оценка: что говорит за, что против и что весит больше.', analyse: '— нужно разобрать на части и показать, как они работают вместе.', agree: '— нужно ваше мнение и доводы, которые другой человек может проверить.',
    explain: '— нужны причины: как одно приводит к другому.', describe: '— нужно рассказать, как это выглядит. Мнение не требуется.',
  },
  answer: 'Ваш ответ одним предложением', answerHint: 'Его можно менять сколько угодно.', tipReason: 'Получится сказать, почему, в том же предложении? Тогда вы уже знаете, какими будут ваши мысли.', tipQuestion: 'Это пока ещё вопрос. Каков, по-вашему, ответ?',
  pointsTitle: 'Ваши мысли', point: (n) => `Мысль ${n}`, text: 'Что вы хотите сказать?', evidence: 'Что это показывает?', evidenceHint: 'Факт, цитата, число или пример — и откуда они.', why: 'И почему это подтверждает ваш ответ?', whyHint: 'Вы видите связь. Читатель увидит её, только если вы её напишете.',
  add: 'Добавить мысль', up: (n) => `Поднять мысль ${n}`, down: (n) => `Опустить мысль ${n}`, remove: (n) => `Убрать мысль ${n}`, removed: 'Мысль убрана.', undo: 'Вернуть', alike: (a, b) => `Мысли ${a} и ${b} говорят почти одно и то же. Может быть, это одна мысль?`,
  otherTitle: 'Тот, кто не согласен', other: 'Какой самый сильный довод он мог бы привести?', otherHint: 'Возьмите сильный довод, а не лёгкий.', reply: 'И что вы ответите?', replyHint: 'Можно признать, что отчасти он прав.', ifFits: 'Ваш вопрос не требует мнения, поэтому эту часть можно пропустить.',
  read: 'Весь план подряд', readHint: 'Прочитайте только эти строки. Каждая следует из предыдущей? Если нет, передвиньте мысль.', next: 'Дальше', later: (n) => `и потом ещё ${n}`,
  gap: { question: 'Запишите вопрос', answer: 'Ответьте на него одним предложением', more: 'Найдите вторую мысль', other: 'Представьте того, кто не согласен', reply: 'Ответьте тому, кто не согласен', text: (n) => `Мысль ${n}: в чём она?`, evidence: (n) => `Мысль ${n}: что это показывает?`, why: (n) => `Мысль ${n}: почему она подтверждает ответ?` },
  ready: 'Всё на своих местах. Осталось написать предложения.', write: 'Писать', writeAnyway: 'Начать писать уже сейчас', toPlan: 'Назад к плану',
  writeTitle: 'Пишем', writeHint: 'По частям и в любом порядке. План стоит над каждой частью.', opening: 'Вступление', openingHint: 'О чём речь и каков ваш ответ?', ending: 'Заключение', endingHint: 'Ещё раз ваш ответ — теперь, когда читатель знает доводы. Ничего нового здесь нет.', otherPart: 'Другая сторона', nothingPlanned: 'Для этой части пока нет плана.', partText: (p) => `Текст: ${p}`,
  copy: 'Скопировать текст', copied: 'Скопировано', feedback: 'Получить отзыв', tooLong: (m) => `Отзыв можно получить на текст до ${m} знаков. Скопируйте одну часть и проверьте её отдельно.`, replaceDraft: 'В «Оцени мой ответ» есть другой текст, который вы ещё не отправили. Заменить его этим?',
  tutor: 'Обдумать вместе с Wave', chatTitle: 'Wave прочитал ваш план', chatEmpty: 'Я задаю вопросы и ищу слабые места. Писать будете вы.', starters: ['Я не знаю, каков мой ответ', 'Что можно сказать против меня?', 'Мои доказательства правда подходят?'], close: 'Закрыть',
  confirmDelete: 'Удалить это сочинение вместе с планом и текстом?', notFound: 'Этого сочинения здесь больше нет.',
  sample: {
    question: 'В какой степени Чёрная смерть улучшила жизнь крестьян в Англии?',
    answer: 'Она улучшила жизнь большинства выживших, потому что рабочих рук стало мало, но медленно, так как закон был против них.',
    points: [
      { text: 'Работников вдруг стало слишком мало, и это дало им силу.', evidence: 'В 1348 и 1349 годах умерло от трети до половины жителей Англии (учебник, глава 4).', why: 'Поля остались такими же большими. Господин, который мало платил, мог потерять работников: они уходили в соседнюю деревню.' },
      { text: 'Плата за труд действительно выросла.', evidence: 'Статут о рабочих 1351 года велел никому не платить больше, чем до чумы.', why: 'Никто не запрещает того, чего не происходит. Сам закон показывает, что работники просили больше и получали это.' },
      { text: 'Со временем крепостная зависимость исчезла.', evidence: 'Примерно за следующие сто лет всё больше крестьян стали платить за землю деньгами, а не работать на земле господина.', why: 'Это показывает, что дело не в нескольких удачных годах: изменилось само положение крестьянина.' },
    ],
    other: 'Если жизнь стала настолько лучше, почему в 1381 году крестьяне восстали?',
    reply: 'Потому что теперь им было что терять. Они поднялись против нового налога и против законов, которые их сдерживали, а не потому, что стали беднее, чем до чумы.',
  },
};

export const ESSAY_TEXTS: Record<Locale, EssayTexts> = { en, he, ar, ru };
