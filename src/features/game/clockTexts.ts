import type { Locale } from '@shared/locales';
import type { ClockPart, Doing, ReadSlip, SetSlip } from '@shared/clock';

/** Short sentences: they are read aloud to children who can't read yet. `h` and `n` are the numbers the short hand stands between. */
export interface ClockTexts {
  part: string; parts: Record<ClockPart, string>;
  /** What Wave does, and the same as a title for the picture at the end. */
  doing: Record<Doing, string>;
  set: string; read: string; choose: string; clock: string;
  /** Where the hands stand, for whoever can't see them. `n` 0: right at `h`; `long` 0: there is only one hand. */
  hands: (h: number, n: number, long: number) => string;
  turn: Record<ClockPart, string>; back: string; on: string; ready: string;
  shows: (time: string) => string;
  setSlips: Record<SetSlip, string>; readSlips: Record<ReadSlip, (h: number, n: number) => string>;
  told: string; yes: (time: string) => string;
  why: { hour: (h: number) => string; half: (h: number, n: number) => string; five: (at: number, count: string) => string };
  next: string; say: string; stop: string; step: (n: number, all: number) => string;
  done: string; doneBody: Record<ClockPart, string>; again: string; then: Record<ClockPart, string>;
}

export const CLOCK_TEXTS: Record<Locale, ClockTexts> = {
  en: {
    part: 'What to play', parts: { hour: 'One hand', half: 'Half past', five: 'All times' },
    doing: { up: 'Wave gets up', breakfast: 'Wave has breakfast', school: 'Wave goes to school', lunch: 'Wave eats lunch', play: 'Wave plays ball', bed: 'Wave goes to bed' },
    set: 'Set the clock:', read: 'What time is it?', choose: 'Your answer', clock: 'Clock', hands: (h, n, long) => `short hand ${n ? `between ${h} and ${n}` : `at ${h}`}${long ? `, long hand at ${long}` : ''}`,
    turn: { hour: 'Turn the hand. It shows the hour.', half: 'Turn the hands. They move together.', five: 'Turn the hands. The long one counts in fives.' }, back: 'Turn back', on: 'Turn on', ready: 'Check it',
    shows: (time) => `Your clock says ${time}.`,
    setSlips: {
      hour: 'The long hand is right. Now look at the short one.', minute: 'The short hand is in the right place. Now look at the long one.',
      swap: 'The hands have changed places. The short one shows the hour.', other: 'Look at the short hand first: it shows the hour.',
    },
    readSlips: {
      near: () => 'Look closely: which number does the short hand point at?', next: (h, n) => `The short hand is past ${h}, but it isn’t at ${n} yet.`, long: () => 'That’s the long hand. The short one shows the hour.',
      flat: () => 'The short hand is already on its way to the next number.', full: () => 'The long hand points straight up. Then the hour is full.',
      side: () => 'Start at the top and count in fives, the way the clock turns.', number: () => 'From one number to the next it’s five minutes. Count in fives.',
    },
    told: 'Look, this is how it goes.', yes: (time) => `Yes! It’s ${time}.`,
    why: { hour: (h) => `The short hand points at ${h}.`, half: (h, n) => `The short hand is halfway from ${h} to ${n}. The long hand points down.`, five: (at, count) => `The long hand is at ${at}: ${count}.` },
    next: 'Next', say: 'Read it to me', stop: 'Stop reading', step: (n, all) => `${n} of ${all}`,
    done: 'Good night, Wave!', doneBody: { hour: 'The short hand shows the hour. That’s the most important one.', half: 'At half past, the short hand stands between two numbers.', five: 'From one number to the next it’s five minutes.' },
    again: 'Another day', then: { hour: 'Now with two hands', half: 'Now all times', five: 'Back to one hand' },
  },
  he: {
    part: 'במה משחקים', parts: { hour: 'מחוג אחד', half: 'וחצי', five: 'כל השעות' },
    doing: { up: 'Wave קם', breakfast: 'Wave אוכל ארוחת בוקר', school: 'Wave הולך לבית הספר', lunch: 'Wave אוכל צהריים', play: 'Wave משחק בכדור', bed: 'Wave הולך לישון' },
    set: 'כוונו את השעון:', read: 'מה השעה?', choose: 'התשובה', clock: 'שעון', hands: (h, n, long) => `המחוג הקצר ${n ? `בין ${h} ל־${n}` : `על ${h}`}${long ? `, הארוך על ${long}` : ''}`,
    turn: { hour: 'סובבו את המחוג. הוא מראה את השעה.', half: 'סובבו את המחוגים. הם זזים ביחד.', five: 'סובבו את המחוגים. הארוך סופר בקפיצות של חמש.' }, back: 'לסובב אחורה', on: 'לסובב קדימה', ready: 'בדיקה',
    shows: (time) => `השעון שלכם מראה: ${time}.`,
    setSlips: {
      hour: 'המחוג הארוך במקום. עכשיו הסתכלו על הקצר.', minute: 'המחוג הקצר במקום. עכשיו הסתכלו על הארוך.',
      swap: 'המחוגים התחלפו. הקצר מראה את השעה.', other: 'קודם הסתכלו על המחוג הקצר: הוא מראה את השעה.',
    },
    readSlips: {
      near: () => 'הסתכלו טוב: על איזה מספר מצביע המחוג הקצר?', next: (h, n) => `המחוג הקצר כבר עבר את ${h}, אבל עוד לא הגיע ל־${n}.`, long: () => 'זה המחוג הארוך. הקצר מראה את השעה.',
      flat: () => 'המחוג הקצר כבר בדרך למספר הבא.', full: () => 'המחוג הארוך מצביע ישר למעלה. אז השעה שלמה.',
      side: () => 'התחילו מלמעלה וספרו בקפיצות של חמש, לכיוון שהשעון מסתובב.', number: () => 'ממספר למספר עוברות חמש דקות. ספרו בקפיצות של חמש.',
    },
    told: 'הנה, ככה זה נראה.', yes: (time) => `כן! ${time}.`,
    why: { hour: (h) => `המחוג הקצר מצביע על ${h}.`, half: (h, n) => `המחוג הקצר באמצע הדרך בין ${h} ל־${n}. הארוך מצביע למטה.`, five: (at, count) => `המחוג הארוך על ${at}: ${count}.` },
    next: 'הלאה', say: 'הקריאו לי', stop: 'להפסיק להקריא', step: (n, all) => `${n} מתוך ${all}`,
    done: 'לילה טוב, Wave!', doneBody: { hour: 'המחוג הקצר מראה את השעה. הוא החשוב ביותר.', half: 'ב„וחצי” המחוג הקצר עומד בין שני מספרים.', five: 'ממספר למספר עוברות חמש דקות.' },
    again: 'עוד יום', then: { hour: 'עכשיו עם שני מחוגים', half: 'עכשיו כל השעות', five: 'בחזרה למחוג אחד' },
  },
  ar: {
    part: 'ماذا نلعب', parts: { hour: 'عقرب واحد', half: 'والنصف', five: 'كل الأوقات' },
    doing: { up: 'Wave يستيقظ', breakfast: 'Wave يتناول الفطور', school: 'Wave يذهب إلى المدرسة', lunch: 'Wave يتناول الغداء', play: 'Wave يلعب بالكرة', bed: 'Wave يذهب إلى النوم' },
    set: 'اضبط الساعة:', read: 'كم الساعة؟', choose: 'إجابتك', clock: 'ساعة', hands: (h, n, long) => `العقرب القصير ${n ? `بين ${h} و${n}` : `عند ${h}`}${long ? `، والطويل عند ${long}` : ''}`,
    turn: { hour: 'أدر العقرب. إنه يبيّن الساعة.', half: 'أدر العقربين. إنهما يتحركان معًا.', five: 'أدر العقربين. الطويل يعدّ خمسة خمسة.' }, back: 'أدر إلى الوراء', on: 'أدر إلى الأمام', ready: 'تحقّق',
    shows: (time) => `ساعتك تقول: ${time}.`,
    setSlips: {
      hour: 'العقرب الطويل في مكانه. انظر الآن إلى القصير.', minute: 'العقرب القصير في مكانه. انظر الآن إلى الطويل.',
      swap: 'تبادل العقربان مكانيهما. القصير هو الذي يبيّن الساعة.', other: 'انظر أولًا إلى العقرب القصير: إنه يبيّن الساعة.',
    },
    readSlips: {
      near: () => 'انظر جيدًا: إلى أي رقم يشير العقرب القصير؟', next: (h, n) => `تجاوز العقرب القصير الرقم ${h}، لكنه لم يصل إلى ${n} بعد.`, long: () => 'هذا هو العقرب الطويل. القصير هو الذي يبيّن الساعة.',
      flat: () => 'العقرب القصير في طريقه إلى الرقم التالي.', full: () => 'العقرب الطويل يشير إلى الأعلى تمامًا. إذن الساعة كاملة.',
      side: () => 'ابدأ من الأعلى وعدّ خمسة خمسة في اتجاه دوران الساعة.', number: () => 'من رقم إلى الذي يليه خمس دقائق. عدّ خمسة خمسة.',
    },
    told: 'انظر، هكذا يكون.', yes: (time) => `نعم! ${time}.`,
    why: { hour: (h) => `العقرب القصير يشير إلى ${h}.`, half: (h, n) => `العقرب القصير في منتصف الطريق بين ${h} و${n}. والطويل يشير إلى الأسفل.`, five: (at, count) => `العقرب الطويل عند ${at}: ${count}.` },
    next: 'التالي', say: 'اقرأ لي', stop: 'أوقف القراءة', step: (n, all) => `${n} من ${all}`,
    done: 'ليلة سعيدة يا Wave!', doneBody: { hour: 'العقرب القصير يبيّن الساعة. إنه الأهم.', half: 'عند النصف يقف العقرب القصير بين رقمين.', five: 'من رقم إلى الذي يليه خمس دقائق.' },
    again: 'يوم آخر', then: { hour: 'الآن بعقربين', half: 'الآن كل الأوقات', five: 'العودة إلى عقرب واحد' },
  },
  ru: {
    part: 'Во что играть', parts: { hour: 'Одна стрелка', half: 'Половина', five: 'Любое' },
    doing: { up: 'Wave встаёт', breakfast: 'Wave завтракает', school: 'Wave идёт в школу', lunch: 'Wave обедает', play: 'Wave играет в мяч', bed: 'Wave ложится спать' },
    set: 'Поставьте часы:', read: 'Сколько времени?', choose: 'Ваш ответ', clock: 'Часы', hands: (h, n, long) => `короткая стрелка ${n ? `между ${h} и ${n}` : `у числа ${h}`}${long ? `, длинная у числа ${long}` : ''}`,
    turn: { hour: 'Поверните стрелку. Она показывает час.', half: 'Поверните стрелки. Они двигаются вместе.', five: 'Поверните стрелки. Длинная считает по пять.' }, back: 'Повернуть назад', on: 'Повернуть вперёд', ready: 'Проверить',
    shows: (time) => `Ваши часы показывают: ${time}.`,
    setSlips: {
      hour: 'Длинная стрелка стоит верно. Теперь посмотрите на короткую.', minute: 'Короткая стрелка стоит верно. Теперь посмотрите на длинную.',
      swap: 'Стрелки поменялись местами. Час показывает короткая.', other: 'Сначала посмотрите на короткую стрелку: она показывает час.',
    },
    readSlips: {
      near: () => 'Присмотритесь: на какое число показывает короткая стрелка?', next: (h, n) => `Короткая стрелка уже прошла ${h}, но до ${n} ещё не дошла.`, long: () => 'Это длинная стрелка. Час показывает короткая.',
      flat: () => 'Короткая стрелка уже на пути к следующему числу.', full: () => 'Длинная стрелка смотрит прямо вверх. Значит, час ровный.',
      side: () => 'Начните сверху и считайте по пять в ту сторону, куда идут часы.', number: () => 'От числа до числа пять минут. Считайте по пять.',
    },
    told: 'Смотрите, вот как это выглядит.', yes: (time) => `Да! ${time[0].toUpperCase()}${time.slice(1)}.`,
    why: { hour: (h) => `Короткая стрелка показывает на ${h}.`, half: (h, n) => `Короткая стрелка ровно посередине между ${h} и ${n}. Длинная смотрит вниз.`, five: (at, count) => `Длинная стрелка у числа ${at}: ${count}.` },
    next: 'Дальше', say: 'Прочитать вслух', stop: 'Не читать', step: (n, all) => `${n} из ${all}`,
    done: 'Спокойной ночи, Wave!', doneBody: { hour: 'Короткая стрелка показывает час. Она самая важная.', half: 'Когда половина, короткая стрелка стоит между двумя числами.', five: 'От числа до числа пять минут.' },
    again: 'Ещё один день', then: { hour: 'Теперь с двумя стрелками', half: 'Теперь любое время', five: 'Снова одна стрелка' },
  },
};
