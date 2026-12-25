import type { Locale } from '@shared/locales';
import type { Hint, Step } from '@shared/voice';

export interface VoiceTexts {
  mode: string; modes: { voice: string; dials: string }; step: (n: number, all: number) => string;
  task: Record<Step, string>; body: Record<Step, string>; seen: Record<Step, (hz: number) => string>;
  /** Said while the student tries: with the voice, and with the two dials where that differs. */
  hint: Record<Hint, string>; dialHint: Partial<Record<Hint, string>>; /** The first task with the two dials: nobody hums there. */ dialHold: string;
  start: string; stop: string; stays: string; play: string; pause: string; high: string; loud: string; strength: (n: number) => string;
  blocked: string; none: string; window: string; now: string; first: string; hz: (n: string) => string; noTone: string;
  next: string; result: string; skip: string; done: string; doneBody: string; again: string; toVoice: string; toDials: string; lesson: string;
}
const g = (s: string | number) => `\u2066${s}\u2069`;

export const VOICE_TEXTS: Record<Locale, VoiceTexts> = {
  en: {
    mode: 'Where the sound comes from', modes: { voice: 'My voice', dials: 'Two dials' }, step: (n, all) => `${n} of ${all}`,
    task: { hold: 'Hold one tone', louder: 'The same tone, louder', higher: 'A higher tone', double: 'Exactly twice as many waves' },
    body: { hold: 'Hum, sing “aaa” or whistle, and stay on one tone.', louder: 'Louder, but not higher. What do the waves do?', higher: 'Go clearly above your first tone.', double: 'Slide up from your first tone until twice as many waves fit.' },
    seen: { hold: (hz) => `That’s your tone. The air swings about ${hz} times a second.`, louder: () => 'The waves are taller, and just as many. Louder isn’t higher.', higher: () => 'More waves fit into the same time. That’s what makes a tone high.', double: () => 'Twice as many swings a second: in music that’s an octave. The two sound so alike that they have the same name.' },
    hint: { silent: 'I don’t hear a clear tone yet.', steady: 'Stay on one tone.', keep: 'Yes, hold it!', louder: 'Good tone. Now louder.', slipUp: 'It got higher too: the waves moved together. Only louder!', slipDown: 'It got lower: the waves moved apart. Only louder!', higher: 'Higher still.', lower: 'A bit too high. Come down slowly.' },
    dialHold: 'Turn on the tone and look at its waves.', dialHint: { silent: 'Turn the tone on.', louder: 'Now make it louder.' },
    start: 'Turn on the microphone', stop: 'Microphone off', stays: 'Your sound stays on this device. Nothing is recorded or sent.', play: 'Turn on the tone', pause: 'Tone off', high: 'How high', loud: 'How loud', strength: (n) => `${n} percent`,
    blocked: 'The microphone is blocked. Allow it in your browser’s settings, or use the two dials.', none: 'This browser can’t use a microphone here. The two dials work without one.', window: 'one fiftieth of a second', now: 'Now', first: 'First tone', hz: (n) => `${n} Hz`, noTone: 'no tone',
    next: 'Next', result: 'Finish', skip: 'Skip', done: 'You’ve seen what your ear hears', doneBody: 'Waves close together are a high tone, tall waves a loud one. The one has nothing to do with the other.', again: 'Once more', toVoice: 'Now with your voice', toDials: 'Now with the two dials', lesson: 'Watch: why does a mosquito whine?',
  },
  he: {
    mode: 'מאיפה בא הצליל', modes: { voice: 'הקול שלי', dials: 'שני מחוונים' }, step: (n, all) => `${n} מתוך ${all}`,
    task: { hold: 'צליל אחד, בלי לזוז', louder: 'אותו צליל, חזק יותר', higher: 'צליל גבוה יותר', double: 'בדיוק פי שניים גלים' },
    body: { hold: 'מזמזמים, שרים „אאא” או שורקים, ונשארים על צליל אחד.', louder: 'חזק יותר, אבל לא גבוה יותר. מה הגלים עושים?', higher: 'עולים הרבה מעל הצליל הראשון.', double: 'עולים לאט מהצליל הראשון, עד שנכנסים פי שניים גלים.' },
    seen: { hold: (hz) => `זה הצליל שלכם. האוויר מתנדנד בערך ${g(hz)} פעמים בשנייה.`, louder: () => 'הגלים גדולים יותר, ומספרם לא השתנה. חזק זה לא גבוה.', higher: () => 'יותר גלים נכנסים לאותו זמן. זה מה שעושה צליל גבוה.', double: () => 'פי שניים תנודות בשנייה: במוזיקה זו אוקטבה. שני הצלילים כל כך דומים שיש להם אותו שם.' },
    hint: { silent: 'עוד לא נשמע צליל ברור.', steady: 'נשארים על צליל אחד.', keep: 'כן, להחזיק!', louder: 'צליל טוב. עכשיו חזק יותר.', slipUp: 'הוא גם נעשה גבוה יותר: הגלים הצטופפו. רק חזק יותר!', slipDown: 'הוא נעשה נמוך יותר: הגלים התרחקו. רק חזק יותר!', higher: 'עוד קצת גבוה יותר.', lower: 'קצת גבוה מדי. יורדים לאט.' },
    dialHold: 'מפעילים את הצליל ומסתכלים על הגלים.', dialHint: { silent: 'מפעילים את הצליל.', louder: 'עכשיו מגבירים.' },
    start: 'להפעיל את המיקרופון', stop: 'לכבות את המיקרופון', stays: 'הקול נשאר במכשיר הזה. שום דבר לא מוקלט ולא נשלח.', play: 'להפעיל את הצליל', pause: 'לכבות את הצליל', high: 'כמה גבוה', loud: 'כמה חזק', strength: (n) => `${g(n)} אחוז`,
    blocked: 'המיקרופון חסום. אפשר לאשר אותו בהגדרות הדפדפן, או להשתמש בשני המחוונים.', none: 'הדפדפן הזה לא יכול להשתמש כאן במיקרופון. שני המחוונים עובדים גם בלעדיו.', window: `${g('1/50')} שנייה`, now: 'עכשיו', first: 'הצליל הראשון', hz: (n) => `${g(n)} הרץ`, noTone: 'אין צליל',
    next: 'הלאה', result: 'סיום', skip: 'לדלג', done: 'ראיתם מה שהאוזן שומעת', doneBody: 'גלים צפופים הם צליל גבוה, גלים גדולים הם צליל חזק. האחד לא קשור לשני.', again: 'עוד פעם', toVoice: 'עכשיו עם הקול', toDials: 'עכשיו עם שני המחוונים', lesson: 'לצפות: למה יתוש מצפצף?',
  },
  ar: {
    mode: 'من أين يأتي الصوت', modes: { voice: 'صوتي', dials: 'مؤشران' }, step: (n, all) => `${n} من ${all}`,
    task: { hold: 'نغمة واحدة ثابتة', louder: 'النغمة نفسها، بصوت أعلى', higher: 'نغمة أحدّ', double: 'ضعف عدد الموجات بالضبط' },
    body: { hold: 'دندن أو غنِّ «آآآ» أو صفّر، وابقَ على نغمة واحدة.', louder: 'ارفع صوتك دون أن تجعل النغمة أحدّ. ماذا تفعل الموجات؟', higher: 'اصعد بوضوح فوق نغمتك الأولى.', double: 'اصعد ببطء من نغمتك الأولى حتى يتسع الخط لضعف عدد الموجات.' },
    seen: { hold: (hz) => `هذه نغمتك. يهتز الهواء نحو ${g(hz)} مرة في الثانية.`, louder: () => 'صارت الموجات أطول وعددها كما هو. الصوت المرتفع ليس صوتًا حادًّا.', higher: () => 'يتسع الوقت نفسه لموجات أكثر. هذا ما يجعل النغمة حادّة.', double: () => 'ضعف الاهتزازات في الثانية: يُسمى هذا في الموسيقى أوكتافًا. النغمتان متشابهتان جدًا حتى إن لهما الاسم نفسه.' },
    hint: { silent: 'لا أسمع نغمة واضحة بعد.', steady: 'ابقَ على نغمة واحدة.', keep: 'نعم، استمر!', louder: 'نغمة جيدة. ارفع صوتك الآن.', slipUp: 'صارت النغمة أحدّ أيضًا: تقاربت الموجات. ارفع الصوت فقط!', slipDown: 'صارت النغمة أغلظ: تباعدت الموجات. ارفع الصوت فقط!', higher: 'أحدّ من ذلك قليلًا.', lower: 'حادّة أكثر من اللازم. انزل ببطء.' },
    dialHold: 'شغّل النغمة وانظر إلى موجاتها.', dialHint: { silent: 'شغّل النغمة.', louder: 'الآن ارفع الصوت.' },
    start: 'شغّل الميكروفون', stop: 'أوقف الميكروفون', stays: 'يبقى صوتك على هذا الجهاز. لا يُسجَّل شيء ولا يُرسَل.', play: 'شغّل النغمة', pause: 'أوقف النغمة', high: 'حدّة النغمة', loud: 'قوة الصوت', strength: (n) => `${g(n)} بالمئة`,
    blocked: 'الميكروفون محظور. اسمح به في إعدادات المتصفح، أو استخدم المؤشرين.', none: 'لا يستطيع هذا المتصفح استخدام الميكروفون هنا. المؤشران يعملان من دونه.', window: 'جزء من خمسين من الثانية', now: 'الآن', first: 'النغمة الأولى', hz: (n) => `${g(n)} هرتز`, noTone: 'لا نغمة',
    next: 'التالي', result: 'إنهاء', skip: 'تخطَّ', done: 'رأيت ما تسمعه أذنك', doneBody: 'الموجات المتقاربة نغمة حادّة، والموجات الطويلة صوت مرتفع. ولا علاقة لأحدهما بالآخر.', again: 'مرة أخرى', toVoice: 'الآن بصوتك', toDials: 'الآن بالمؤشرين', lesson: 'شاهد: لماذا تطنّ البعوضة بصوت حادّ؟',
  },
  ru: {
    mode: 'Откуда звук', modes: { voice: 'Мой голос', dials: 'Два ползунка' }, step: (n, all) => `${n} из ${all}`,
    task: { hold: 'Держите один звук', louder: 'Тот же звук, но громче', higher: 'Звук повыше', double: 'Ровно вдвое больше волн' },
    body: { hold: 'Мычите, пойте «ааа» или свистите, не меняя высоты.', louder: 'Громче, но не выше. Что делают волны?', higher: 'Поднимитесь заметно выше первого звука.', double: 'Поднимайтесь от первого звука, пока волн не станет вдвое больше.' },
    seen: { hold: (hz) => `Это ваш звук. Воздух качается примерно ${hz} раз в секунду.`, louder: () => 'Волны стали больше, а число их прежнее. Громче — не значит выше.', higher: () => 'За то же время помещается больше волн. От этого звук и становится высоким.', double: () => 'Вдвое больше колебаний в секунду: в музыке это октава. Два звука так похожи, что называются одинаково.' },
    hint: { silent: 'Пока не слышно ясного звука.', steady: 'Держите одну высоту.', keep: 'Да, держите!', louder: 'Хороший звук. Теперь громче.', slipUp: 'Звук стал и выше: волны сблизились. Только громче!', slipDown: 'Звук стал ниже: волны разошлись. Только громче!', higher: 'Ещё выше.', lower: 'Чуть высоковато. Медленно вниз.' },
    dialHold: 'Включите звук и посмотрите на его волны.', dialHint: { silent: 'Включите звук.', louder: 'Теперь сделайте громче.' },
    start: 'Включить микрофон', stop: 'Выключить', stays: 'Ваш голос остаётся на этом устройстве. Ничего не записывается и не отправляется.', play: 'Включить звук', pause: 'Выключить звук', high: 'Высота', loud: 'Громкость', strength: (n) => `${n} процентов`,
    blocked: 'Микрофон заблокирован. Разрешите его в настройках браузера или возьмите два ползунка.', none: 'Этот браузер не может использовать здесь микрофон. Два ползунка работают и без него.', window: 'одна пятидесятая секунды', now: 'Сейчас', first: 'Первый звук', hz: (n) => `${n} Гц`, noTone: 'звука нет',
    next: 'Дальше', result: 'Закончить', skip: 'Пропустить', done: 'Вы увидели то, что слышит ухо', doneBody: 'Частые волны — это высокий звук, большие волны — громкий. Одно с другим не связано.', again: 'Ещё раз', toVoice: 'Теперь голосом', toDials: 'Теперь ползунками', lesson: 'Посмотреть: почему комар пищит?',
  },
};
