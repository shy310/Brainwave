import { EXAMPLE_LECTURES } from '@shared/examples/lecture';
import type { FreeGame, Shelf } from '@/features/game/shelf';

/** The three designs come in English and Hebrew; the real app keeps all four languages. */
export type Lang = 'en' | 'he';
export const lecture = (lang: Lang) => EXAMPLE_LECTURES[lang];

/** Every free game, by subject, in the app's own order. */
export const SHELVES: { shelf: Shelf; games: FreeGame[] }[] = [
  { shelf: 'numbers', games: ['numbers', 'clock', 'line', 'luck', 'story', 'columns', 'coins', 'ten'] },
  { shelf: 'nature', games: ['lights', 'voice', 'moon', 'push', 'moths', 'trip', 'peas', 'parts', 'lines', 'sides'] },
  { shelf: 'world', games: ['where', 'when', 'price', 'fingers'] },
];
/** These have something new every day. */
export const DAILY: FreeGame[] = ['where', 'numbers', 'sides'];

/** How much Ebbinghaus still knew after so many minutes, by his own formula (1885), in percent. */
const left = (minutes: number) => (minutes <= 1 ? 100 : (100 * 1.84) / (Math.log10(minutes) ** 1.25 + 1.84));
/** The forgetting curve over a month as a line through a `w` by `h` box; time is squeezed so that the first hours can be seen. */
export const forgetting = (w: number, h: number): string => {
  const most = 31 * 24 * 60;
  return Array.from({ length: 61 }, (_, i) => {
    const x = i / 60, y = h - (h * left(most * x ** 4)) / 100;
    return `${i ? 'L' : 'M'}${(w * x).toFixed(1)} ${y.toFixed(1)}`;
  }).join('');
};

/** The numbers in a notes table, when every cell but the names is a percentage. */
export const percents = (rows: string[][]) => {
  const body = rows.slice(1).map(([name, ...cells]) => ({ name, values: cells.map((c) => Number(/^(\d+)%$/.exec(c)?.[1] ?? NaN)) }));
  return body.length && body.every((r) => r.values.every(Number.isFinite)) ? { heads: rows[0].slice(1), body } : null;
};

const EN = {
  name: 'Maya',
  others: ['Photosynthesis: how plants make food', 'World War I: how it started'],
  folders: ['Psychology', 'Biology', 'History'],
  /** From the photosynthesis lecture, so that the pile holds more than one subject. */
  bio: [['Where do the light reactions happen?', 'In the thylakoid membranes'], ['Where does the oxygen come from?', 'From water'], ['What does the Calvin cycle make?', 'Sugar']],
  exam: 'Biology midterm', days: 'days', inDays: 'In five days', day: 'Wednesday',
  games: 'Games', more: 'More', record: 'Record a lecture', add: 'New lecture', sections: 'Sections', every: 'New every day', play: 'Play',
  transcript: 'Transcript', cards: 'Cards', listen: 'Listen', ask: 'Ask', back: 'Back',
  // Design 1
  hi: 'Hi, Maya.', s1: 'Seven cards', s2: ' are ready to come back. Your ', s3: 'biology midterm', s4: ' is in five days.',
  start: 'Go over the cards', about: 'About three minutes', left: 'Where you left off', at: 'You stopped at', today: 'New today', cities: 'Five new cities', puzzles: 'Three new puzzles', molecules: 'Three new equations', done: 'That’s everything for today.',
  talk: 'A five-minute talk', closeBook: 'Close the notes. What do you remember?', four: 'Answer four questions', gamesLead: 'Twenty-two short games. Three of them have something new every day.',
  // Design 2
  bring: 'cards to bring back', go: 'Go', goOn: 'Read on', of: '2 of 4', until: 'days until the biology midterm', rec: 'Record a class', noPeek: 'Notes closed. Four questions.', ready: 'I’m ready',
  // Design 3
  date: 'Friday, 25 December', todayT: 'Today', turn: 'Turn the card', again: 'Not yet', got: 'I knew it', oneOf: (n: number) => `${n} of 7`, allDone: 'That’s all seven.', allDoneB: 'They come back when it’s time.', once: 'Start again',
  keep: 'Keep reading', soon: 'Coming up', seeAll: 'See all', test: 'Test yourself', remembered: 'remembered', due: 'Seven cards to go over', minutes: '3 min left',
};
const HE: typeof EN = {
  name: 'נועה',
  others: ['פוטוסינתזה: איך צמחים מכינים אוכל', 'מלחמת העולם הראשונה: איך היא התחילה'],
  folders: ['פסיכולוגיה', 'ביולוגיה', 'היסטוריה'],
  bio: [['איפה מתרחשות תגובות האור?', 'בקרומי התילקואיד'], ['מאיפה מגיע החמצן?', 'מהמים'], ['מה מייצר מעגל קלווין?', 'סוכר']],
  exam: 'מבחן אמצע בביולוגיה', days: 'ימים', inDays: 'בעוד חמישה ימים', day: 'יום רביעי',
  games: 'משחקים', more: 'עוד', record: 'להקליט הרצאה', add: 'הרצאה חדשה', sections: 'פרקים', every: 'חדש בכל יום', play: 'לשחק',
  transcript: 'תמלול', cards: 'כרטיסיות', listen: 'להאזין', ask: 'לשאול', back: 'חזרה',
  hi: 'היי, נועה.', s1: 'שבע כרטיסיות', s2: ' מחכות לחזרה. ', s3: 'מבחן האמצע בביולוגיה', s4: ' בעוד חמישה ימים.',
  start: 'לעבור על הכרטיסיות', about: 'בערך שלוש דקות', left: 'להמשיך מאיפה שהפסקת', at: 'עצרת בפרק', today: 'חדש היום', cities: 'חמש ערים חדשות', puzzles: 'שלוש חידות חדשות', molecules: 'שלוש משוואות חדשות', done: 'זה הכול להיום.',
  talk: 'הרצאה של חמש דקות', closeBook: 'סוגרים את הסיכום. מה זוכרים?', four: 'לענות על ארבע שאלות', gamesLead: 'עשרים ושניים משחקים קצרים. בשלושה מהם יש משהו חדש בכל יום.',
  bring: 'כרטיסיות לחזרה', go: 'קדימה', goOn: 'להמשיך לקרוא', of: '2 מתוך 4', until: 'ימים למבחן האמצע בביולוגיה', rec: 'להקליט שיעור', noPeek: 'הסיכום סגור. ארבע שאלות.', ready: 'יאללה',
  date: 'יום שישי, 25 בדצמבר', todayT: 'היום', turn: 'להפוך את הכרטיסייה', again: 'עוד לא', got: 'ידעתי', oneOf: (n: number) => `${n} מתוך 7`, allDone: 'זהו, כל השבע.', allDoneB: 'הן יחזרו כשיגיע הזמן.', once: 'להתחיל שוב',
  keep: 'להמשיך לקרוא', soon: 'בקרוב', seeAll: 'הכול', test: 'לבחון את עצמי', remembered: 'זכרו', due: 'שבע כרטיסיות לחזרה', minutes: 'נשארו 3 דק׳',
};
export const WORDS = { en: EN, he: HE };
export type Words = typeof EN;
