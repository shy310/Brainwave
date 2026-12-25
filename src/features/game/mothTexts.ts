import type { Locale } from '@shared/locales';
import type { Alike, Band, Why } from '@shared/mothGame';

type Change = 'darker' | 'lighter' | 'same';
export interface MothTexts {
  summer: (n: number, all: number) => string;
  hunt: string; huntBody: string; huntDark: string; bark: Record<'light' | 'dark', string>; moth: (n: number, shade: Band) => string;
  caught: (n: number, all: number) => string; bird: string;
  born: string; bornBody: string; on: string;
  smoke: string; smokeBody: string; guess: string; guesses: [string, string, string]; see: string;
  rows: string; row: (n: number) => string; end: string; told: (light: number, middle: number, dark: number) => string;
  changed: Record<Change, string>; why: string; whys: Record<Why, string>; notWhy: Record<Exclude<Why, 'left'>, string>; whyYes: string;
  alike: string; alikes: Record<Alike, string>; notAlike: Record<Exclude<Alike, 'stuck'>, string>; alikeYes: string;
  next: string; result: string; done: string; doneBody: string; real: string; again: string; lesson: string; peas: string;
}
const g = (n: number | string) => `\u2066${n}\u2069`;

export const MOTH_TEXTS: Record<Locale, MothTexts> = {
  en: {
    summer: (n, all) => `Summer ${n} of ${all}`,
    hunt: 'You’re the bird. Catch seven moths!', huntBody: 'They sit on a tree trunk. Tap the ones you see.', huntDark: 'Same trunk, but dark now. Catch seven moths!',
    bark: { light: 'light bark', dark: 'dark bark' }, moth: (n, s) => `Moth ${n}, ${{ light: 'light', middle: 'grey-brown', dark: 'dark' }[s]}`,
    caught: (n, all) => `${n} of ${all}`, bird: 'Let a bird catch the rest',
    born: 'You didn’t find these seven', bornBody: 'Each one now has a young one. It looks like its parent. Now and then one comes out a little lighter or darker.', on: 'Next summer',
    smoke: 'Then factories are built nearby', smokeBody: 'Soot settles on the trees. The bark is almost black now.', guess: 'What will happen to the moths?',
    guesses: ['Each moth slowly gets darker', 'There’ll be more dark moths', 'Nothing. Young ones look like their parents'], see: 'Let’s see. Your guess is kept.',
    rows: 'The moths, summer by summer', row: (n) => `Summer ${n}`, end: 'Now', told: (l, m, d) => `${l} light, ${m} grey-brown, ${d} dark`,
    changed: { darker: 'The group is darker now.', lighter: 'The group is lighter now, on dark bark! You mostly caught the dark ones.', same: 'The group has hardly changed. You caught light ones and dark ones alike.' },
    why: 'Why does the group look the way it does now?',
    whys: { left: 'Those that weren’t caught had young, and the young look like them', need: 'The moths changed their colour because they had to hide', soot: 'The soot rubbed off on the moths' },
    notWhy: { need: 'Look back: did a single moth ever change its colour? A moth can’t choose its shade, however useful it would be.', soot: 'Then even the light ones would be dark by now, and their young would be born light again. Look at the rows: who had young?' },
    whyYes: 'Exactly. Not one moth changed. The group did, because some had young and others didn’t. That’s natural selection.',
    alike: 'One more. The air gets clean and the bark turns light again. But imagine every moth is dark, and so are all their young. What happens?',
    alikes: { stuck: 'The group stays dark: there’s no lighter moth that could have young', turn: 'They turn light, because now that helps', taught: 'The old moths teach the young ones to be light' },
    notAlike: { turn: 'It would help, yes. But nobody becomes lighter because it helps. Where would the first light moth come from?', taught: 'Colour can’t be learned. It’s passed on from parent to young. Where would the first light moth come from?' },
    alikeYes: 'Right. Selection can only choose from what is there. The first light moth has to be born by chance.',
    next: 'Go on', result: 'What really happened', done: 'This really happened',
    doneBody: 'Around Manchester in England, the first black peppered moth was noted in 1848. By 1895, about 98 of every 100 there were black. Since the air has been cleaner, the light ones have come back.',
    real: 'Our game makes it simpler: real birds don’t find exactly half, and peppered moths are mostly either light or black, not every shade between.', again: 'Play again', lesson: 'Lesson: Why did the medicine stop working?', peas: 'How do colours get passed on?',
  },
  he: {
    summer: (n, all) => `קיץ ${n} מתוך ${all}`,
    hunt: 'אתם הציפור. תפסו שבעה עשים!', huntBody: 'הם יושבים על גזע עץ. הקישו על אלה שאתם רואים.', huntDark: 'אותו גזע, אבל עכשיו כהה. תפסו שבעה עשים!',
    bark: { light: 'גזע בהיר', dark: 'גזע כהה' }, moth: (n, s) => `עש ${n}, ${{ light: 'בהיר', middle: 'חום־אפור', dark: 'כהה' }[s]}`,
    caught: (n, all) => `${n} מתוך ${all}`, bird: 'שציפור תתפוס את השאר',
    born: 'את שבעת אלה לא מצאתם', bornBody: 'לכל אחד נולד עכשיו צאצא, והוא דומה להורה שלו. מדי פעם יוצא אחד קצת יותר בהיר או קצת יותר כהה.', on: 'לקיץ הבא',
    smoke: 'ואז בונים מפעלים בסביבה', smokeBody: 'הפיח מכסה את העצים. הגזע עכשיו כמעט שחור.', guess: 'מה יקרה לעשים?',
    guesses: ['כל עש ילך וייעשה כהה יותר', 'יהיו יותר עשים כהים', 'כלום. הצאצאים דומים להורים'], see: 'בואו נראה. הניחוש שלכם נשמר.',
    rows: 'העשים, קיץ אחרי קיץ', row: (n) => `קיץ ${n}`, end: 'עכשיו', told: (l, m, d) => `בהירים: ${l}, חומים־אפורים: ${m}, כהים: ${d}`,
    changed: { darker: 'הקבוצה כהה יותר עכשיו.', lighter: 'הקבוצה בהירה יותר עכשיו, ועל גזע כהה! תפסתם בעיקר את הכהים.', same: 'הקבוצה כמעט לא השתנתה. תפסתם גם בהירים וגם כהים.' },
    why: 'למה הקבוצה נראית עכשיו כך?',
    whys: { left: 'מי שלא נתפס העמיד צאצאים, והם דומים לו', need: 'העשים שינו צבע כי היו צריכים להסתתר', soot: 'הפיח צבע את העשים' },
    notWhy: { need: 'הסתכלו שוב: היה עש אחד ששינה צבע? עש לא בוחר את הגוון שלו, גם אם זה היה עוזר לו מאוד.', soot: 'אז גם הבהירים היו כבר כהים, והצאצאים שלהם היו שוב נולדים בהירים. הסתכלו בשורות: למי נולדו צאצאים?' },
    whyYes: 'בדיוק. אף עש לא השתנה. הקבוצה השתנתה, כי לחלק נולדו צאצאים ולאחרים לא. לזה קוראים ברירה טבעית.',
    alike: 'ועוד אחת. האוויר מתנקה והגזע שוב בהיר. אבל דמיינו שכל העשים כהים, וגם כל הצאצאים שלהם. מה יקרה?',
    alikes: { stuck: 'הקבוצה תישאר כהה: אין עש בהיר יותר שיכול להעמיד צאצאים', turn: 'הם ייעשו בהירים, כי עכשיו זה עוזר', taught: 'העשים הזקנים ילמדו את הצעירים להיות בהירים' },
    notAlike: { turn: 'זה באמת היה עוזר. אבל אף אחד לא נעשה בהיר יותר רק כי זה עוזר. מאיפה יבוא העש הבהיר הראשון?', taught: 'צבע לא לומדים. הוא עובר בירושה מההורה לצאצא. מאיפה יבוא העש הבהיר הראשון?' },
    alikeYes: 'נכון. הברירה יכולה לבחור רק ממה שיש. העש הבהיר הראשון צריך להיוולד במקרה.',
    next: 'להמשיך', result: 'מה קרה באמת', done: 'זה באמת קרה',
    doneBody: `באזור מנצ׳סטר שבאנגליה תועד העש המנומר השחור הראשון בשנת 1848. ב־1895 כבר היו שם שחורים בערך ${g(98)} מכל ${g(100)}. מאז שהאוויר נקי יותר, הבהירים חזרו.`,
    real: 'במשחק זה פשוט יותר: ציפורים אמיתיות לא מוצאות בדיוק חצי, ורוב העשים המנומרים הם או בהירים או שחורים, בלי כל הגוונים שביניהם.', again: 'לשחק שוב', lesson: 'שיעור: למה התרופה הפסיקה לעזור?', peas: 'איך צבע עובר בירושה?',
  },
  ar: {
    summer: (n, all) => `الصيف ${n} من ${all}`,
    hunt: 'أنت الطائر. اصطد سبع عثّات!', huntBody: 'إنها تجلس على جذع شجرة. انقر ما تراه منها.', huntDark: 'الجذع نفسه، لكنه داكن الآن. اصطد سبع عثّات!',
    bark: { light: 'جذع فاتح', dark: 'جذع داكن' }, moth: (n, s) => `العثّة ${n}، ${{ light: 'فاتحة', middle: 'بنّية رمادية', dark: 'داكنة' }[s]}`,
    caught: (n, all) => `${n} من ${all}`, bird: 'دع طائرًا يصطد الباقي',
    born: 'هذه السبع لم تجدها', bornBody: 'لكل واحدة الآن صغير يشبهها. وأحيانًا يأتي صغير أفتح قليلًا أو أغمق قليلًا.', on: 'الصيف التالي',
    smoke: 'ثم تُبنى مصانع قريبة', smokeBody: 'يغطي السخام الأشجار، ويصبح الجذع شبه أسود.', guess: 'ماذا سيحدث للعثّ؟',
    guesses: ['ستصبح كل عثّة أغمق شيئًا فشيئًا', 'سيزداد عدد العثّات الداكنة', 'لا شيء، فالصغار يشبهون آباءهم'], see: 'لنرَ. تخمينك محفوظ.',
    rows: 'العثّ، صيفًا بعد صيف', row: (n) => `الصيف ${n}`, end: 'الآن', told: (l, m, d) => `فاتحة: ${l}، بنّية رمادية: ${m}، داكنة: ${d}`,
    changed: { darker: 'المجموعة أغمق الآن.', lighter: 'المجموعة أفتح الآن، على جذع داكن! لقد اصطدت الداكنة غالبًا.', same: 'المجموعة لم تتغير تقريبًا. لقد اصطدت الفاتحة والداكنة معًا.' },
    why: 'لماذا تبدو المجموعة هكذا الآن؟',
    whys: { left: 'العثّات التي لم تُصطد أنجبت صغارًا تشبهها', need: 'غيّر العثّ لونه لأنه احتاج إلى الاختباء', soot: 'السخام لوّن العثّ' },
    notWhy: { need: 'انظر مرة أخرى: هل غيّرت عثّة واحدة لونها؟ العثّة لا تختار لونها مهما كان ذلك مفيدًا لها.', soot: 'لو كان كذلك لأصبحت الفاتحة أيضًا داكنة، ولوُلد صغارها فاتحين من جديد. انظر إلى الصفوف: من التي أنجبت؟' },
    whyYes: 'بالضبط. لم تتغير أي عثّة. المجموعة هي التي تغيّرت، لأن بعضها أنجب وبعضها لم ينجب. هذا هو الانتقاء الطبيعي.',
    alike: 'سؤال أخير. أصبح الهواء نظيفًا وعاد الجذع فاتحًا. لكن تخيّل أن كل العثّ داكن، وكل صغاره كذلك. ماذا يحدث؟',
    alikes: { stuck: 'تبقى المجموعة داكنة، فلا توجد عثّة أفتح يمكنها أن تنجب', turn: 'تصبح فاتحة، لأن ذلك يفيدها الآن', taught: 'تعلّم العثّات الكبيرة صغارها أن تكون فاتحة' },
    notAlike: { turn: 'صحيح أن ذلك يفيدها، لكن لا أحد يصبح أفتح لأن ذلك مفيد. من أين ستأتي أول عثّة فاتحة؟', taught: 'اللون لا يُتعلَّم، بل يُورَث من الآباء إلى الصغار. من أين ستأتي أول عثّة فاتحة؟' },
    alikeYes: 'صحيح. الانتقاء يختار مما هو موجود فقط. أول عثّة فاتحة يجب أن تولد بالمصادفة.',
    next: 'متابعة', result: 'ماذا حدث في الواقع', done: 'هذا حدث فعلًا',
    doneBody: `قرب مانشستر في إنجلترا سُجّلت أول عثّة مفلفلة سوداء عام 1848. وبحلول عام 1895 كان نحو ${g(98)} من كل ${g(100)} منها هناك أسود. ومنذ أن أصبح الهواء أنظف عادت الفاتحة.`,
    real: 'لعبتنا أبسط من الواقع: الطيور لا تجد النصف تمامًا، ومعظم العثّ المفلفل إمّا فاتح أو أسود، وليس بكل الدرجات بينهما.', again: 'العب مرة أخرى', lesson: 'درس: لماذا لم يعد الدواء ينفع؟', peas: 'كيف يُورَث اللون؟',
  },
  ru: {
    summer: (n, all) => `Лето ${n} из ${all}`,
    hunt: 'Вы птица. Поймайте семь мотыльков!', huntBody: 'Они сидят на стволе дерева. Нажимайте на тех, кого видите.', huntDark: 'Тот же ствол, но теперь тёмный. Поймайте семь мотыльков!',
    bark: { light: 'светлая кора', dark: 'тёмная кора' }, moth: (n, s) => `Мотылёк ${n}, ${{ light: 'светлый', middle: 'серо-коричневый', dark: 'тёмный' }[s]}`,
    caught: (n, all) => `${n} из ${all}`, bird: 'Пусть остальных поймает птица',
    born: 'Этих семерых вы не нашли', bornBody: 'Теперь у каждого появился потомок, похожий на родителя. Иногда он чуть светлее или чуть темнее.', on: 'Следующее лето',
    smoke: 'Потом рядом строят фабрики', smokeBody: 'Сажа оседает на деревьях. Кора теперь почти чёрная.', guess: 'Что будет с мотыльками?',
    guesses: ['Каждый мотылёк понемногу потемнеет', 'Тёмных мотыльков станет больше', 'Ничего: потомки похожи на родителей'], see: 'Посмотрим. Ваша догадка сохранена.',
    rows: 'Мотыльки, лето за летом', row: (n) => `Лето ${n}`, end: 'Теперь', told: (l, m, d) => `светлых: ${l}, серо-коричневых: ${m}, тёмных: ${d}`,
    changed: { darker: 'Группа стала темнее.', lighter: 'Группа стала светлее, хотя кора тёмная! Вы ловили в основном тёмных.', same: 'Группа почти не изменилась. Вы ловили и светлых, и тёмных.' },
    why: 'Почему группа теперь выглядит так?',
    whys: { left: 'Потомство дали те, кого не поймали, и оно на них похоже', need: 'Мотыльки сменили цвет, потому что им нужно было прятаться', soot: 'Мотыльки испачкались в саже' },
    notWhy: { need: 'Посмотрите ещё раз: хоть один мотылёк сменил цвет? Мотылёк не выбирает свой оттенок, как бы это ему ни помогло.', soot: 'Тогда потемнели бы и светлые, а их потомки снова рождались бы светлыми. Посмотрите на ряды: кто дал потомство?' },
    whyYes: 'Именно. Ни один мотылёк не изменился. Изменилась группа: одни дали потомство, другие нет. Это и есть естественный отбор.',
    alike: 'И ещё один вопрос. Воздух стал чистым, кора снова светлая. Но представьте, что все мотыльки тёмные и все их потомки тоже. Что будет?',
    alikes: { stuck: 'Группа останется тёмной: нет светлого мотылька, который дал бы потомство', turn: 'Они посветлеют, потому что теперь это полезно', taught: 'Старые мотыльки научат молодых быть светлыми' },
    notAlike: { turn: 'Это было бы полезно, да. Но никто не светлеет оттого, что это полезно. Откуда возьмётся первый светлый мотылёк?', taught: 'Цвету нельзя научиться, он передаётся от родителя потомку. Откуда возьмётся первый светлый мотылёк?' },
    alikeYes: 'Верно. Отбор выбирает только из того, что есть. Первый светлый мотылёк должен родиться случайно.',
    next: 'Дальше', result: 'Как было на самом деле', done: 'Так было на самом деле',
    doneBody: 'Возле Манчестера в Англии первую чёрную берёзовую пяденицу отметили в 1848 году. К 1895 году чёрными там были примерно 98 из каждых 100. С тех пор как воздух стал чище, светлые вернулись.',
    real: 'В игре всё проще: настоящие птицы не находят ровно половину, а пяденицы обычно либо светлые, либо чёрные, без всех оттенков между ними.', again: 'Сыграть ещё раз', lesson: 'Урок: почему лекарство перестало помогать?', peas: 'Как цвет передаётся по наследству?',
  },
};
