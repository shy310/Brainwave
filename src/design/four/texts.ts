const EN = {
  ready: ['card', 'cards'], readyB: 'ready to come back',
  about: 'About three minutes. Tap the card when you have an answer in your head.', turn: 'Turn the card', notYet: 'Not yet', knew: 'I knew it',
  well: 'You still had it. It comes back later.', soft: 'That’s what cards are for. This one comes back sooner.',
  all: 'All seven are back in your head', allB: 'They return when it’s time. You’re free for today, unless you want to play.', toGames: 'Pick a game', again: 'Go again',
  record: 'Record a lecture', recT: 'Wave is listening', recB: 'This is only the design, so nothing is recorded.', stop: 'Finish',
  going: 'Keep going', states: ['Two of four parts read', 'One of five parts read', 'Finished on Tuesday'], subjects: ['Science', 'Science', 'History'],
  today: 'Today’s challenge', five: 'Five new cities, the same for everyone.', play: 'Play',
  week: 'Your week', weekB: (m: number, c: number) => `${m} minutes and ${c} cards. A quiet day is just calm water.`, min: 'minutes',
  soon: 'Coming up', done: 'Finished lately', examIn: 'in five days', plan: ['Seven cards', 'Photosynthesis, part 2', 'A practice quiz', 'Cards again', 'Rest'], dayNames: ['Today', 'Sat', 'Sun', 'Mon', 'Tue'], examDay: 'Wed',
  lately: [['World War I: how it started', 'Read to the end', 'Tuesday'], ['Photosynthesis quiz', '4 of 4', 'Monday'], ['Balance the reaction', 'All three', 'Monday']],
  parts: 'Four parts', next: 'Keep reading', listen: 'Listen', ask: 'Ask', by: 'A five-minute talk', ear: 'What helps you remember', shoots: 'Each hill is one time you remembered it. The hill after it falls more slowly.',
  close: 'Close the notes. What stays?', closeB: 'Four questions. Take all the time you want.', q: (n: number) => `Question ${n} of 4`, near: 'Not that one. Here’s a thought:', right: 'Yes.', nextQ: 'Next question', whole: 'That’s the whole lecture', wholeB: 'You answered all four from memory. That’s the part that lasts.', over: 'Go through it again',
  games: 'Games', gamesB: 'Twenty-two short games. Three have something new every day.', alsoToday: 'Also new today', doneToday: 'Done today', switchHint: 'What was left after',
};
const HE: typeof EN = {
  ready: ['כרטיסייה', 'כרטיסיות'], readyB: 'לחזרה',
  about: 'בערך שלוש דקות. לוחצים על הכרטיסייה כשיש תשובה בראש.', turn: 'להפוך את הכרטיסייה', notYet: 'עוד לא', knew: 'ידעתי',
  well: 'זה עדיין שם. הכרטיסייה תחזור מאוחר יותר.', soft: 'בשביל זה יש כרטיסיות. זאת תחזור מוקדם יותר.',
  all: 'כל השבע חזרו לראש', allB: 'הן יחזרו כשיגיע הזמן. להיום זה הכול, אלא אם בא לשחק.', toGames: 'לבחור משחק', again: 'עוד סיבוב',
  record: 'להקליט הרצאה', recT: 'Wave מקשיב', recB: 'זה רק העיצוב, ולכן שום דבר לא מוקלט.', stop: 'סיום',
  going: 'להמשיך מכאן', states: ['נקראו שני פרקים מתוך ארבעה', 'נקרא פרק אחד מתוך חמישה', 'הסתיימה ביום שלישי'], subjects: ['מדעים', 'מדעים', 'היסטוריה'],
  today: 'האתגר של היום', five: 'חמש ערים חדשות, אותן ערים לכולם.', play: 'לשחק',
  week: 'השבוע שלך', weekB: (m: number, c: number) => `${m} דקות ו־${c} כרטיסיות. יום שקט הוא פשוט ים רגוע.`, min: 'דקות',
  soon: 'בקרוב', done: 'הסתיים לאחרונה', examIn: 'בעוד חמישה ימים', plan: ['שבע כרטיסיות', 'פוטוסינתזה, פרק 2', 'בוחן לתרגול', 'שוב כרטיסיות', 'מנוחה'], dayNames: ['היום', 'שבת', 'ראשון', 'שני', 'שלישי'], examDay: 'רביעי',
  lately: [['מלחמת העולם הראשונה: איך היא התחילה', 'נקראה עד הסוף', 'יום שלישי'], ['בוחן בפוטוסינתזה', '4 מתוך 4', 'יום שני'], ['לאזן את התגובה', 'כל השלוש', 'יום שני']],
  parts: 'ארבעה פרקים', next: 'להמשיך לקרוא', listen: 'להאזין', ask: 'לשאול', by: 'הרצאה של חמש דקות', ear: 'מה עוזר לזכור', shoots: 'כל גבעה היא פעם אחת שבה נזכרת. הגבעה שאחריה יורדת לאט יותר.',
  close: 'סוגרים את הסיכום. מה נשאר?', closeB: 'ארבע שאלות. אפשר לקחת את הזמן.', q: (n: number) => `שאלה ${n} מתוך 4`, near: 'לא זאת. הנה רמז:', right: 'נכון.', nextQ: 'לשאלה הבאה', whole: 'זאת כל ההרצאה', wholeB: 'ענית על כל הארבע מהזיכרון. זה החלק שנשאר.', over: 'לעבור על זה שוב',
  games: 'משחקים', gamesB: 'עשרים ושניים משחקים קצרים. בשלושה מהם יש משהו חדש בכל יום.', alsoToday: 'עוד חדש היום', doneToday: 'הסתיים היום', switchHint: 'מה נשאר',
};
export const TEXTS = { en: EN, he: HE };
export type Texts = typeof EN;
