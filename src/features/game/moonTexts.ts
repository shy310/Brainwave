import type { Locale } from '@shared/locales';

export interface MoonTexts {
  look: string; lookBody: string; day: string; dayOf: (n: number) => string; start: string;
  askBody: string; step: (n: number, all: number) => string; places: string; place: (n: number) => string; see: string;
  from: string; try: string; mirrored: string; opposite: string; show: string; right: string; shown: string;
  why: { new: string; growing: string; full: string; shrinking: string };
  next: string; result: string; done: (n: number, all: number) => string; doneBody: string; again: string; back: string; lesson: string; note: string;
}

export const MOON_TEXTS: Record<Locale, MoonTexts> = {
  en: {
    look: 'Look first', lookBody: 'Push the Moon around the Earth, day by day, and watch what we see from here.', day: 'Days since the new moon', dayOf: (n) => `Day ${n}`, start: 'Now find it yourself',
    askBody: 'This is how it looks tonight. Where is it? Put it in the right place.', step: (n, all) => `${n} of ${all}`,
    places: 'Places around the Earth. Place 1 is towards the Sun, place 5 is away from it.', place: (n) => `Place ${n}`, see: 'What we see',
    from: 'From there we would see this:', try: 'Go from the Earth to the Moon with your eyes. How much of the bright half looks at us?', mirrored: 'That much is right, but it’s bright on the other side.', opposite: 'That’s exactly the other way round.', show: 'Show me the place',
    right: 'Yes!', shown: 'Here it is.',
    why: { new: 'The Moon is on the side of the Sun, and its bright half looks away from us.', growing: 'The Moon is moving away from the Sun, so every night we see a little more of the bright half, on the right.', full: 'The Moon is on the side away from the Sun, and the whole bright half looks at us.', shrinking: 'The Moon is on its way back to the Sun, so every night we see a little less of the bright half, on the left.' },
    next: 'Next moon', result: 'See the result', done: (n, all) => `${n} of ${all} at the first try`, doneBody: 'Look for the Moon tonight, or in the daytime sky. Can you tell where it is on its way?',
    again: 'Six more moons', back: 'Look again', lesson: 'Watch the lesson about it', note: 'Not to scale: the real Moon is 30 Earths away. This is how it looks from the northern half of the world. In the southern half, you see it upside down.',
  },
  he: {
    look: 'קודם מסתכלים', lookBody: 'מזיזים את הירח סביב כדור הארץ, יום אחרי יום, ורואים איך הוא נראה מכאן.', day: 'ימים מאז מולד הירח', dayOf: (n) => `יום ${n}`, start: 'עכשיו מוצאים לבד',
    askBody: 'ככה הוא נראה הלילה. איפה הוא? שימו אותו במקום הנכון.', step: (n, all) => `${n} מתוך ${all}`,
    places: 'מקומות סביב כדור הארץ. מקום 1 הוא לכיוון השמש, מקום 5 הכי רחוק ממנה.', place: (n) => `מקום ${n}`, see: 'מה שאנחנו רואים',
    from: 'משם היינו רואים את זה:', try: 'עברו עם העיניים מכדור הארץ אל הירח. כמה מהחצי המואר פונה אלינו?', mirrored: 'הכמות נכונה, אבל הוא מואר בצד השני.', opposite: 'זה בדיוק ההפך.', show: 'להראות לי את המקום',
    right: 'נכון!', shown: 'הנה המקום.',
    why: { new: 'הירח נמצא בצד של השמש, והחצי המואר שלו פונה לצד השני.', growing: 'הירח מתרחק מהכיוון של השמש, ולכן בכל לילה רואים קצת יותר מהחצי המואר, מימין.', full: 'הירח נמצא בצד הרחוק מהשמש, וכל החצי המואר פונה אלינו.', shrinking: 'הירח בדרך חזרה לכיוון השמש, ולכן בכל לילה רואים קצת פחות מהחצי המואר, משמאל.' },
    next: 'הירח הבא', result: 'לתוצאה', done: (n, all) => `${n} מתוך ${all} בניסיון הראשון`, doneBody: 'חפשו את הירח הלילה, או בשמיים של היום. אפשר לדעת איפה הוא נמצא בדרך שלו?',
    again: 'עוד שישה ירחים', back: 'להסתכל שוב', lesson: 'לשיעור על זה', note: 'לא בקנה מידה: הירח האמיתי רחוק מאיתנו כמו 30 כדורי ארץ בשורה. ככה הוא נראה מהחצי הצפוני של העולם. בחצי הדרומי רואים אותו הפוך.',
  },
  ar: {
    look: 'انظر أولًا', lookBody: 'حرّك القمر حول الأرض يومًا بعد يوم، وشاهد كيف نراه من هنا.', day: 'أيام منذ المحاق', dayOf: (n) => `اليوم ${n}`, start: 'الآن ابحث عنه بنفسك',
    askBody: 'هكذا يبدو الليلة. أين هو؟ ضعه في المكان الصحيح.', step: (n, all) => `${n} من ${all}`,
    places: 'أماكن حول الأرض. المكان 1 نحو الشمس، والمكان 5 أبعد ما يكون عنها.', place: (n) => `المكان ${n}`, see: 'ما نراه نحن',
    from: 'من هناك كنّا سنرى هذا:', try: 'انتقل بعينيك من الأرض إلى القمر. كم يواجهنا من النصف المضيء؟', mirrored: 'المقدار صحيح، لكنه مضيء من الجهة الأخرى.', opposite: 'هذا هو العكس تمامًا.', show: 'أرني المكان',
    right: 'صحيح!', shown: 'ها هو المكان.',
    why: { new: 'القمر من جهة الشمس، ونصفه المضيء ينظر بعيدًا عنّا.', growing: 'القمر يبتعد عن جهة الشمس، فنرى كل ليلة أكثر قليلًا من نصفه المضيء، من اليمين.', full: 'القمر في الجهة البعيدة عن الشمس، ونصفه المضيء كله يواجهنا.', shrinking: 'القمر في طريق عودته نحو الشمس، فنرى كل ليلة أقل قليلًا من نصفه المضيء، من اليسار.' },
    next: 'القمر التالي', result: 'شاهد النتيجة', done: (n, all) => `${n} من ${all} من أول محاولة`, doneBody: 'ابحث عن القمر الليلة، أو في سماء النهار. هل تعرف أين هو في طريقه؟',
    again: 'ستة أقمار أخرى', back: 'انظر من جديد', lesson: 'شاهد الدرس عن ذلك', note: 'الأحجام ليست حقيقية: القمر الحقيقي يبعد عنّا بمقدار 30 كرة أرضية. هكذا يبدو من النصف الشمالي للعالم. وفي النصف الجنوبي نراه مقلوبًا.',
  },
  ru: {
    look: 'Сначала посмотрим', lookBody: 'Двигайте Луну вокруг Земли день за днём и смотрите, какой её видно отсюда.', day: 'Дней после новолуния', dayOf: (n) => `День ${n}`, start: 'А теперь сами',
    askBody: 'Такой она видна сегодня. Где она? Поставьте её на нужное место.', step: (n, all) => `${n} из ${all}`,
    places: 'Места вокруг Земли. Место 1 со стороны Солнца, место 5 дальше всего от него.', place: (n) => `Место ${n}`, see: 'Что видим мы',
    from: 'Оттуда мы увидели бы вот что:', try: 'Проведите взглядом от Земли к Луне. Сколько светлой половины смотрит на нас?', mirrored: 'Размер верный, но светлая она с другой стороны.', opposite: 'Всё ровно наоборот.', show: 'Показать место',
    right: 'Верно!', shown: 'Вот это место.',
    why: { new: 'Луна со стороны Солнца, и её светлая половина смотрит от нас.', growing: 'Луна уходит от Солнца, и каждую ночь видно чуть больше светлой половины, справа.', full: 'Луна на стороне, дальней от Солнца, и вся светлая половина смотрит на нас.', shrinking: 'Луна возвращается к Солнцу, и каждую ночь видно чуть меньше светлой половины, слева.' },
    next: 'Следующая Луна', result: 'К результату', done: (n, all) => `${n} из ${all} с первого раза`, doneBody: 'Найдите Луну сегодня вечером или на дневном небе. Сможете сказать, где она на своём пути?',
    again: 'Ещё шесть', back: 'Посмотреть ещё раз', lesson: 'Посмотреть урок об этом', note: 'Не в масштабе: до настоящей Луны уместилось бы 30 таких шаров, как Земля. Такой она видна в северной половине мира. В южной она перевёрнута.',
  },
};
