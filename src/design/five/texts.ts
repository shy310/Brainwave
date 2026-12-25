import type { Lang } from '../content';
export type Kind = 'recording' | 'video' | 'document' | 'folder';
export interface Thing { kind: Kind; title: string; about: string; part: number; state: string }
export interface Group { name: string; tone: 'violet' | 'sky' | 'rose'; things: Thing[] }

const EN = {
  nav: ['Home', 'Material', 'Practice', 'Exams', 'Games'], subjects: 'Subjects', wave: 'Wave', modes: { lively: 'Lively', calm: 'Calm', off: 'Off' }, modesB: 'How much Wave does',
  title: 'Add a lecture. Get notes, cards and a quiz.', lead: 'A recording, a file, a link, or just a question.', record: 'Record', upload: 'Upload a file', field: 'Paste a link or ask a question', go: 'Go', drop: 'Let go. Wave catches it.',
  sample: 'Cell division.pdf', sampleTitle: 'Cell division', link: 'Video from a link', making: 'Making notes from', steps: ['Read', 'Notes', 'Cards', 'Quiz'], ready: 'Your notes are ready', readyB: '9 cards and 6 questions came with them.', open: 'Open the notes', another: 'Add something else', isNew: 'New', readyIn: 'Ready to read',
  recNow: 'Recording', recSaid: ['Good morning.', 'Think of a page you read last week.', 'How much of it could you tell me now?', '…', 'Probably less than you’d like.', 'Today we’ll see why.'], pause: 'Pause', resume: 'Go on', stop: 'Finish', recName: 'Lecture, 25 December', recWait: 'It’s quiet. Still recording.',
  today: 'Today', due: ['card to review', 'cards to review'], turn: 'Show the answer', again: 'Not yet', knew: 'I knew it', minutes: 'About 3 minutes', cardsDone: 'All seven reviewed', cardsDoneB: 'They come back when it’s time.', once: 'Go over them again',
  exam: 'Biology midterm', examWhen: 'Wednesday, in 5 days', examReady: '5 of 8 topics are solid', examNext: 'Next: the Calvin cycle', practise: 'Practise', topics: ['Cells', 'Membranes', 'Enzymes', 'Light reactions', 'Respiration', 'Calvin cycle', 'Cell division', 'Genes'],
  goOn: 'Go on where you stopped', stopped: 'You stopped at “Working memory is small”', left: '3 min left', read: 'Read on',
  mine: 'My material', all: 'See all', kinds: { recording: 'Recording', video: 'Video', document: 'Document', folder: 'Folder' },
  groups: [
    { name: 'Psychology', tone: 'violet', things: [{ kind: 'recording', title: 'Why we forget, and what helps', about: '5 min', part: 0.5, state: '2 of 4 parts read' }, { kind: 'document', title: 'Chapter 4: Attention', about: '18 pages', part: 0, state: 'Not started' }] },
    { name: 'Biology', tone: 'sky', things: [{ kind: 'video', title: 'Photosynthesis: how plants make food', about: '12 min', part: 0.8, state: 'Quiz: 4 of 5' }, { kind: 'folder', title: 'For the midterm', about: '6 things', part: 0.62, state: '5 of 8 topics' }] },
    { name: 'History', tone: 'rose', things: [{ kind: 'recording', title: 'World War I: how it started', about: '48 min', part: 1, state: 'Finished' }] },
  ] as Group[],
  pause5: 'Need a break?', pause5B: 'Short games that still teach something.',
  // Lecture
  contents: 'In this lecture', from: 'Psychology', meta: 'Recording, 5 min, 23 December', listen: 'Listen to the recording', tools: 'Study with it', ask: 'Ask Wave', askField: 'Ask about this lecture', send: 'Ask', asks: ['Why do we forget so fast?', 'Is reading twice useless?', 'How do I use this for my exam?'],
  answers: [
    'Because nothing has used the memory yet. Right after a lecture it is weak, and most of the loss comes in the first hours. Each time you pull it back out of your head, the curve starts higher and falls more slowly.',
    'Not useless, but it fools you. After five minutes the readers were ahead, 83% to 71%. After a week it had turned around: 40% to 61% for those who had tested themselves.',
    'Your biology midterm is in five days. Take a little each day: close the notes, say what you remember, then check. That is better than one long evening.',
  ], noAnswer: 'In this design I can only answer the three questions below. In the real app you can ask anything.', where: 'From', thinking: 'Wave is thinking',
  toolList: [['Quiz', '4 questions'], ['Flashcards', '6 cards'], ['Podcast', '4 min, two voices'], ['Video', '2 min, drawn']] as [string, string][], close: 'Close', play: 'Play', playing: 'Playing', terms: 'Key terms', done: 'Read', test: 'Test yourself', testB: 'Four questions, about two minutes.', endOf: 'That was all of it.',
  // Quiz
  letters: 'ABCD', leave: 'Back to the notes', of: (a: number, b: number) => `Question ${a} of ${b}`, right: 'Right', wrong: 'Not quite', itIs: 'The answer is', next: 'Next question', finish: 'See how it went', later: 'This one comes back at the end.', row: (n: number) => `${n} in a row`, hintAsk: 'Wave has a hint. Want it?', hintYes: 'Show it', hintNo: 'No, thanks', hint: 'Hint',
  result: (a: number, b: number) => (a === b ? 'All of them, at the first try.' : `${a} of ${b} at the first try.`), resultB: 'You have now answered every question right.', first: 'At the first try', second: 'At the second try', cards: 'Go over the cards', repeat: 'Take it again', tomorrow: 'A good next step: the cards tomorrow. Spread out, it stays longer.',
  // Wave's page
  waveT: 'Everything Wave does', waveB: 'Press a button. Press another one while he is still busy: he changes his mind and goes on from where he is. You can also touch him.', moments: 'Moments', feelings: 'Feelings', slow: 'Slow motion', stage: 'Try it here',
  momentList: { hello: 'First hello', back: 'Back after some days', upload: 'Upload', ready: 'Notes are ready', recording: 'Recording: someone speaks', silence: 'Recording: silence', question: 'Thinking with you', right: 'Right', right2: 'Right, 2 in a row', right4: 'Right, 4 in a row', wrong: 'Wrong', stuck: 'Stuck: brings a hint', yes: 'Hint: yes', no: 'Hint: no', asking: 'You ask something', pondering: 'He thinks', explaining: 'He explains', finished: 'Finished (4 ways)', bored: 'Bored, then asleep', sleep: 'Falls asleep', wake: 'Wakes up', poke: 'Touched', trouble: 'No internet', solved: 'Internet is back', reading: 'You read: he goes' },
  feelingList: { happy: 'Happy', curious: 'Curious', thinking: 'Thinking', surprised: 'Surprised', proud: 'Proud', worried: 'Worried', sleepy: 'Sleepy', cheeky: 'Cheeky' }, stageQ: 'When do we forget the most?', stageA: 'Soon after learning', stageWhy: 'The curve drops steeply at first and then flattens, so most of the loss comes early.', stageField: 'Paste a link or ask a question', stageRow: 'Cell division', stageHint: 'Think of the shape of the curve.', stageDone: 'All four. Done.',
};
type T = typeof EN;
const HE: T = {
  nav: ['בית', 'החומר', 'תרגול', 'מבחנים', 'משחקים'], subjects: 'מקצועות', wave: 'Wave', modes: { lively: 'מלא חיים', calm: 'רגוע', off: 'כבוי' }, modesB: 'כמה Wave עושה',
  title: 'מוסיפים הרצאה. מקבלים סיכום, כרטיסיות ובוחן.', lead: 'הקלטה, קובץ, קישור, או סתם שאלה.', record: 'להקליט', upload: 'להעלות קובץ', field: 'להדביק קישור או לשאול שאלה', go: 'קדימה', drop: 'לשחרר כאן. Wave תופס.',
  sample: 'חלוקת התא.pdf', sampleTitle: 'חלוקת התא', link: 'סרטון מקישור', making: 'מכינים סיכום מתוך', steps: ['קריאה', 'סיכום', 'כרטיסיות', 'בוחן'], ready: 'הסיכום מוכן', readyB: 'יחד איתו באו 9 כרטיסיות ו־6 שאלות.', open: 'לפתוח את הסיכום', another: 'להוסיף עוד משהו', isNew: 'חדש', readyIn: 'מוכן לקריאה',
  recNow: 'מקליטים', recSaid: ['בוקר טוב.', 'חשבו על עמוד שקראתם בשבוע שעבר.', 'כמה ממנו אפשר לספר עכשיו?', '…', 'כנראה פחות ממה שרציתם.', 'היום נראה למה זה קורה.'], pause: 'להשהות', resume: 'להמשיך', stop: 'לסיים', recName: 'הרצאה, 25 בדצמבר', recWait: 'שקט. ההקלטה נמשכת.',
  today: 'היום', due: ['כרטיסייה לחזרה', 'כרטיסיות לחזרה'], turn: 'להראות את התשובה', again: 'עוד לא', knew: 'ידעתי', minutes: 'בערך 3 דקות', cardsDone: 'עברתם על כל השבע', cardsDoneB: 'הן יחזרו כשיגיע הזמן.', once: 'לעבור עליהן שוב',
  exam: 'מבחן אמצע בביולוגיה', examWhen: 'יום רביעי, בעוד 5 ימים', examReady: '5 מתוך 8 נושאים יושבים טוב', examNext: 'הבא: מעגל קלווין', practise: 'לתרגל', topics: ['תאים', 'קרומים', 'אנזימים', 'תגובות האור', 'נשימה תאית', 'מעגל קלווין', 'חלוקת התא', 'גנים'],
  goOn: 'להמשיך מאיפה שעצרתם', stopped: 'עצרתם ב„זיכרון העבודה קטן”', left: 'נשארו 3 דק׳', read: 'להמשיך לקרוא',
  mine: 'החומר שלי', all: 'הכול', kinds: { recording: 'הקלטה', video: 'סרטון', document: 'מסמך', folder: 'תיקייה' },
  groups: [
    { name: 'פסיכולוגיה', tone: 'violet', things: [{ kind: 'recording', title: 'למה אנחנו שוכחים, ומה עוזר לזכור', about: '5 דק׳', part: 0.5, state: 'נקראו 2 מתוך 4 חלקים' }, { kind: 'document', title: 'פרק 4: קשב', about: '18 עמודים', part: 0, state: 'עוד לא התחלתם' }] },
    { name: 'ביולוגיה', tone: 'sky', things: [{ kind: 'video', title: 'פוטוסינתזה: איך צמחים מכינים אוכל', about: '12 דק׳', part: 0.8, state: 'בוחן: 4 מתוך 5' }, { kind: 'folder', title: 'למבחן האמצע', about: '6 פריטים', part: 0.62, state: '5 מתוך 8 נושאים' }] },
    { name: 'היסטוריה', tone: 'rose', things: [{ kind: 'recording', title: 'מלחמת העולם הראשונה: איך היא התחילה', about: '48 דק׳', part: 1, state: 'סיימתם' }] },
  ],
  pause5: 'צריכים הפסקה?', pause5B: 'משחקים קצרים שגם מלמדים משהו.',
  contents: 'בהרצאה הזאת', from: 'פסיכולוגיה', meta: 'הקלטה, 5 דק׳, 23 בדצמבר', listen: 'להאזין להקלטה', tools: 'ללמוד עם זה', ask: 'לשאול את Wave', askField: 'לשאול על ההרצאה הזאת', send: 'לשאול', asks: ['למה שוכחים כל כך מהר?', 'אין טעם לקרוא פעמיים?', 'איך משתמשים בזה למבחן?'],
  answers: [
    'כי עוד לא השתמשתם בזיכרון הזה. מיד אחרי הרצאה הוא חלש, ורוב השכחה מגיעה בשעות הראשונות. בכל פעם ששולפים אותו מהראש, העקומה מתחילה גבוה יותר ויורדת לאט יותר.',
    'יש טעם, אבל זה מטעה. אחרי חמש דקות הקוראים הובילו, 83% מול 71%. אחרי שבוע זה התהפך: 40% מול 61% אצל מי שבחנו את עצמם.',
    'מבחן האמצע בביולוגיה בעוד חמישה ימים. קחו קצת בכל יום: סוגרים את הסיכום, אומרים מה זוכרים, ואז בודקים. זה עדיף על ערב אחד ארוך.',
  ], noAnswer: 'בעיצוב הזה אני יכול לענות רק על שלוש השאלות שלמטה. באפליקציה האמיתית אפשר לשאול כל דבר.', where: 'מתוך', thinking: 'Wave חושב',
  toolList: [['בוחן', '4 שאלות'], ['כרטיסיות', '6 כרטיסיות'], ['פודקאסט', '4 דק׳, שני קולות'], ['סרטון', '2 דק׳, מצויר']], close: 'לסגור', play: 'לנגן', playing: 'מתנגן', terms: 'מושגים', done: 'נקרא', test: 'לבחון את עצמנו', testB: 'ארבע שאלות, בערך שתי דקות.', endOf: 'זה היה הכול.',
  letters: 'אבגד', leave: 'חזרה לסיכום', of: (a, b) => `שאלה ${a} מתוך ${b}`, right: 'נכון', wrong: 'לא בדיוק', itIs: 'התשובה היא', next: 'לשאלה הבאה', finish: 'לראות איך היה', later: 'השאלה הזאת תחזור בסוף.', row: (n) => `${n} ברצף`, hintAsk: 'ל־Wave יש רמז. רוצים?', hintYes: 'להראות', hintNo: 'לא, תודה', hint: 'רמז',
  result: (a, b) => (a === b ? 'כולן, כבר בניסיון הראשון.' : `${a} מתוך ${b} בניסיון הראשון.`), resultB: 'עכשיו עניתם נכון על כל השאלות.', first: 'בניסיון הראשון', second: 'בניסיון השני', cards: 'לעבור על הכרטיסיות', repeat: 'לעשות שוב', tomorrow: 'צעד טוב הבא: הכרטיסיות, מחר. כשמפזרים, זה נשאר יותר זמן.',
  waveT: 'כל מה ש־Wave עושה', waveB: 'לוחצים על כפתור. אפשר ללחוץ על אחר כשהוא עוד עסוק: הוא משנה את דעתו וממשיך מאיפה שהוא. אפשר גם לגעת בו.', moments: 'רגעים', feelings: 'רגשות', slow: 'הילוך איטי', stage: 'לנסות כאן',
  momentList: { hello: 'שלום ראשון', back: 'חזרה אחרי כמה ימים', upload: 'העלאה', ready: 'הסיכום מוכן', recording: 'הקלטה: מישהו מדבר', silence: 'הקלטה: שקט', question: 'חושב איתכם', right: 'נכון', right2: 'נכון, 2 ברצף', right4: 'נכון, 4 ברצף', wrong: 'לא נכון', stuck: 'נתקעתם: מביא רמז', yes: 'רמז: כן', no: 'רמז: לא', asking: 'שואלים משהו', pondering: 'הוא חושב', explaining: 'הוא מסביר', finished: 'סיימתם (4 דרכים)', bored: 'משתעמם ונרדם', sleep: 'נרדם', wake: 'מתעורר', poke: 'נגיעה', trouble: 'אין אינטרנט', solved: 'האינטרנט חזר', reading: 'קוראים: הוא הולך' },
  feelingList: { happy: 'שמח', curious: 'סקרן', thinking: 'חושב', surprised: 'מופתע', proud: 'גאה', worried: 'מודאג', sleepy: 'ישנוני', cheeky: 'שובב' }, stageQ: 'מתי שוכחים הכי הרבה?', stageA: 'זמן קצר אחרי הלמידה', stageWhy: 'העקומה יורדת תלול בהתחלה ואז מתיישרת, ולכן רוב השכחה מגיעה מוקדם.', stageField: 'להדביק קישור או לשאול שאלה', stageRow: 'חלוקת התא', stageHint: 'חשבו על הצורה של העקומה.', stageDone: 'כל הארבע. סיימנו.',
};
export const TEXTS: Record<Lang, T> = { en: EN, he: HE };
export type Texts = T;
