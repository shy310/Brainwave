import type { Lang } from '../content';

/** The example lecture's notes as a page to read. Facts: Ebbinghaus 1885; Cowan 2001; Roediger and Karpicke 2006, experiment 2. */
export interface Notes { lead: string; curve: [string, string, string, string[], string]; one: [string, string]; formula: [string, string]; two: [string, string]; slots: [string, string, string]; three: string; four: [string, string][]; terms: { [key: string]: string } }
export const NOTES: Record<Lang, Notes> = {
  en: {
    lead: 'We forget fastest right after learning. Remembering something from your head, spread over several days, keeps it far longer than reading it again.',
    one: ['In 1885 Hermann Ebbinghaus learned lists of made-up syllables and checked later how much was left. Most of the loss came in the first hours. After that he forgot more and more slowly. That is the [forgetting curve].', 'His syllables meant nothing. Things that make sense to you fade more slowly.'],
    curve: ['How much Ebbinghaus still had', 'Right after learning', 'A month later', ['1 hour', '1 day', '31 days'], 'Most of it goes here'],
    formula: ['He put it in a formula', 'b is how much is still there, in percent, and t is the time in minutes.'],
    two: ['New information first passes through your [working memory]. It is small: it holds about four things at once. A long list falls apart in there.', 'The same list in a few groups that make sense can fit, because a group counts as one thing. That is called [chunking].'],
    slots: ['Ten digits: too many', 'Three groups: they fit', 'About four places'],
    three: 'In a study from 2006, some students read a text four times. Others read it once and then wrote down three times what they remembered. After five minutes the readers were ahead. After a week it had turned around. Pulling something out of your head is called [retrieval practice], and it makes the memory stronger.',
    four: [['Close the notes and say what you remember.', 'Then check what was missing.'], ['Study a little on several days.', 'Not a lot on one. This is [spacing].'], ['Sleep.', 'While you sleep, the brain goes on storing what you learned.']],
    terms: { 'forgetting curve': 'How memory fades with time: quickly at first, then more slowly.', 'working memory': 'What you can hold in mind at one moment, about four things.', chunking: 'Putting things that belong together in one group, so they take less room.', 'retrieval practice': 'Learning by recalling something instead of reading it again.', spacing: 'Spreading study over several days.' },
  },
  he: {
    lead: 'הכי הרבה שוכחים מיד אחרי הלמידה. כשנזכרים בחומר מהראש, ומחלקים את זה לכמה ימים, הוא נשאר הרבה יותר זמן מאשר בקריאה חוזרת.',
    one: ['ב־1885 הרמן אבינגהאוס למד רשימות של הברות חסרות משמעות, ובדק אחר כך כמה נשאר. רוב השכחה הגיעה בשעות הראשונות. אחר כך הוא שכח לאט יותר ויותר. זאת [עקומת השכחה].', 'להברות שלו לא הייתה משמעות. דברים שיש להם משמעות נשכחים לאט יותר.'],
    curve: ['כמה נשאר לאבינגהאוס', 'מיד אחרי הלמידה', 'אחרי חודש', ['שעה', 'יום', '31 יום'], 'כאן הולך הרוב'],
    formula: ['הוא כתב את זה כנוסחה', 'b הוא כמה עוד נשאר, באחוזים, ו־t הוא הזמן בדקות.'],
    two: ['מידע חדש עובר קודם ב[זיכרון העבודה]. הוא קטן: הוא מחזיק בערך ארבעה דברים בבת אחת. רשימה ארוכה מתפרקת שם.', 'אותה רשימה בכמה קבוצות עם משמעות יכולה להיכנס, כי קבוצה נחשבת לדבר אחד. לזה קוראים [קיבוץ].'],
    slots: ['עשר ספרות: יותר מדי', 'שלוש קבוצות: נכנסות', 'בערך ארבעה מקומות'],
    three: 'במחקר משנת 2006 חלק מהסטודנטים קראו טקסט ארבע פעמים. אחרים קראו פעם אחת, ואז כתבו שלוש פעמים את מה שהם זוכרים. אחרי חמש דקות הקוראים הובילו. אחרי שבוע זה התהפך. לשלוף משהו מהראש זה [תרגול שליפה], והוא מחזק את הזיכרון.',
    four: [['סוגרים את הסיכום ואומרים מה זוכרים.', 'אחר כך בודקים מה היה חסר.'], ['לומדים קצת בכמה ימים.', 'ולא הרבה ביום אחד. זה [פיזור].'], ['ישנים.', 'בזמן השינה המוח ממשיך לשמור את מה שלמדנו.']],
    terms: { 'עקומת השכחה': 'איך הזיכרון דועך עם הזמן: מהר בהתחלה, ואחר כך לאט יותר.', 'זיכרון העבודה': 'מה שאפשר להחזיק בראש ברגע אחד, בערך ארבעה דברים.', 'קיבוץ': 'לשים יחד דברים ששייכים יחד, כדי שיתפסו פחות מקום.', 'תרגול שליפה': 'למידה שבה נזכרים בחומר במקום לקרוא אותו שוב.', 'פיזור': 'לחלק את הלמידה לכמה ימים.' },
  },
};
