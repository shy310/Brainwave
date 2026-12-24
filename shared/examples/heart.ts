// A tenth lesson that comes with the app, for biology: why the blood goes through the heart twice.
// It shows what a picture with names looks like here, and gives the AI a model for its own.
// Many people think of one single round, medical students too: docs/nonstop/RESEARCH.md, "Cycle 56".
// The pressures are the usual upper values of a healthy adult at rest.
import type { Locale } from '../locales.js';
import type { LessonDraft } from './lessons.js';

type Ask = [heading: string, prompt: string, options: [string, string, string], say: string, replies: [string, string, string]];
interface Words {
  title: string;
  hook: [chapter: string, heading: string, text: string, say: string];
  rooms: [chapter: string, heading: string, say: string];
  lungs: [chapter: string, heading: string, say: string];
  ask: Ask;
  body: [heading: string, say: string];
  turn: Ask;
  why: [chapter: string, heading: string, right: string, left: string, unit: string, say: string];
  trap: [chapter: string, heading: string, seems: string, is: string, a: [string, string], b: [string, string], c: [string, string], say: string];
  recap: [chapter: string, heading: string, a: string, b: string, c: string, say: string];
  cards: { front: string; back: string }[];
}

const HEART = [{ id: 'h', text: 'heart' }];
const lesson = (w: Words): LessonDraft => ({
  title: w.title,
  scenes: [
    { kind: 'hook', chapter: w.hook[0], heading: w.hook[1], items: [{ id: 'heart', icon: 'heart', text: w.hook[2] }], say: w.hook[3] },
    { kind: 'parts', chapter: w.rooms[0], heading: w.rooms[1], items: HEART, say: w.rooms[2] },
    { kind: 'parts', chapter: w.lungs[0], heading: w.lungs[1], items: HEART, say: w.lungs[2] },
    { kind: 'question', heading: w.ask[0], keep: true, say: w.ask[3], question: { prompt: w.ask[1], options: w.ask[2], replies: w.ask[4], correctIndex: 0, check: 'after left-atrium' } },
    { kind: 'parts', heading: w.body[0], items: HEART, say: w.body[1] },
    { kind: 'question', heading: w.turn[0], keep: true, say: w.turn[3], question: { prompt: w.turn[1], options: w.turn[2], replies: w.turn[4], correctIndex: 0 } },
    { kind: 'bars', chapter: w.why[0], heading: w.why[1], items: [{ id: 'b1', text: w.why[2], value: 25, note: w.why[4] }, { id: 'b2', text: w.why[3], value: 120, note: w.why[4] }], say: w.why[5] },
    { kind: 'compare', chapter: w.trap[0], heading: w.trap[1], columns: [w.trap[2], w.trap[3]], items: [{ id: 'x1', text: w.trap[4][0], note: w.trap[4][1] }, { id: 'x2', text: w.trap[5][0], note: w.trap[5][1] }, { id: 'x3', text: w.trap[6][0], note: w.trap[6][1] }], say: w.trap[7] },
    { kind: 'recap', chapter: w.recap[0], heading: w.recap[1], items: [{ id: 'r1', text: w.recap[2] }, { id: 'r2', text: w.recap[3] }, { id: 'r3', text: w.recap[4] }], say: w.recap[5] },
  ],
  cards: w.cards,
});

const en: Words = {
  title: 'Why your heart is two pumps',
  hook: ['The puzzle', 'One round, and twice through the heart', 'A fish manages with once. Why don’t we?',
    '{heart} Put a hand on your chest. What beats in there isn’t one pump but two, side by side. And on every round, your blood goes through the heart twice! A fish manages with once. So why do we need two?'],
  rooms: ['Four rooms', 'Two halves and a wall between them',
    '{h} Here’s a heart, cut open. It belongs to someone facing you, so their right side is on your left. {right-atrium} At the top is a small room where blood comes in, an atrium. {right-ventricle} Below it is a strong one that pushes the blood out, a ventricle. {left-atrium} The other half has the same two: one to come in, {left-ventricle} and one to push out. {septum} And in the middle there’s a wall, so the blood of the two sides never mixes.'],
  lungs: ['Two rounds', 'The short round: to the lungs',
    '{h} Now let’s follow the blood. {vena-cava} It comes back from the body, where it left oxygen behind. {right-ventricle} The right side takes it in and pushes it out again, {lungs-loop} but only as far as the lungs. That’s next door! There it picks up new oxygen. And where does it go now? Not to your legs. {pulmonary-veins} It comes straight back to the heart.'],
  ask: ['Your turn', 'The fresh blood is in the left atrium. Where does it go next?', ['The left ventricle', 'The aorta', 'The right ventricle'],
    'So the fresh blood has arrived in the left atrium. Which part comes next?',
    ['Down through the valve, into the strongest room of all.', 'That’s where it’s going, but an atrium can’t push that hard. Which room does the pushing?', 'Then it would have to go through the wall in the middle. Where can it get through?']],
  body: ['The long round: to the whole body',
    '{h} It goes down {left-ventricle} into the left ventricle, the strongest room of all. {aorta} That one presses it into the aorta, {body-loop} and from there it reaches your head, your fingers and your toes. {vena-cava} When it comes back, it’s on the right side again, and everything starts over. So the way of the blood isn’t a circle. It’s a figure eight, with the heart in the middle.'],
  turn: ['Think ahead', 'The left ventricle gets too weak to keep up. Where does the blood back up first?', ['In the lungs', 'In the legs', 'In the head'],
    'Now imagine that the left ventricle gets weak and can’t keep up. The blood starts to queue. Where does it queue first?',
    ['The queue grows backwards, from the left side into the lungs. That’s why people with a weak left side run out of breath.', 'That happens when the right side is weak: its queue reaches back into the body. What lies just before the left side?', 'The head comes after the left side. But a queue grows in front of the weak spot. Where does the blood come from?']],
  why: ['Why two?', 'How hard each side pushes', 'to the lungs', 'to the body', 'mmHg',
    'But why not one pump that simply pushes harder? {b1} Because the lungs can’t take it. Their walls are thinner than a hair, and with too much pressure, water would be pressed into them. So the right side pushes gently, with about twenty-five. {b2} The left side has to reach your toes, with about a hundred and twenty. That’s why its wall is around three times as thick. One pump can’t be gentle and strong at the same time.'],
  trap: ['The trap', 'What drawings make you believe', 'It looks like', 'It is',
    ['Blue blood', 'Dark red, with less oxygen'], ['Right is on the right', 'Right as its owner sees it'], ['Arteries carry fresh blood', 'Arteries lead away from the heart'],
    'Drawings like this one set three traps. {x1} The blood on the right side isn’t blue. It’s dark red, and blue only means less oxygen. {x2} Right and left are meant the way the owner of the heart sees them. {x3} And an artery isn’t the one with the fresh blood. It’s the one that leads away from the heart. The artery to the lungs carries blood that has little oxygen!'],
  recap: ['To remember', 'So why two pumps?', 'Right side: gently, to the lungs', 'Left side: strongly, to the whole body', 'An artery leads away, a vein leads back',
    'So why do we need two pumps? {r1} Because the lungs need a gentle push, {r2} and the body needs a strong one. {r3} Arteries lead away, veins lead back, and in between sits the heart. When you’re resting, your blood takes about a minute for the whole figure eight. And both halves push at the very same moment: that’s the beat you feel.'],
  cards: [
    { front: 'Why does blood go through the heart twice on every round?', back: 'Once on the way to the lungs (right side), once on the way to the body (left side). The lungs need a gentle push, the body a strong one.' },
    { front: 'Fresh blood arrives in the left atrium. Which two parts come next?', back: 'The left ventricle, then the aorta.' },
    { front: 'Which artery carries blood with little oxygen?', back: 'The pulmonary artery. An artery is a vessel that leads away from the heart, whatever is in it.' },
  ],
};

const he: Words = {
  title: 'למה הלב הוא בעצם שתי משאבות',
  hook: ['החידה', 'סיבוב אחד, ופעמיים דרך הלב', 'לדג מספיקה פעם אחת. למה לא לנו?',
    '{heart} שימו יד על החזה. מה שפועם שם הוא לא משאבה אחת אלא שתיים, זו לצד זו. ובכל סיבוב הדם שלכם עובר דרך הלב פעמיים! לדג מספיקה פעם אחת. אז למה אנחנו צריכים שתיים?'],
  rooms: ['ארבעה חדרים', 'שני חצאים וקיר ביניהם',
    '{h} הנה לב, חתוך לאורכו. הוא שייך למישהו שעומד מולכם, ולכן הצד הימני שלו נמצא אצלכם משמאל. {right-atrium} למעלה יש חלל קטן שהדם נכנס אליו: עלייה. {right-ventricle} מתחתיה יש חלל חזק שדוחף את הדם החוצה: חדר. {left-atrium} גם בחצי השני יש שניים כאלה: אחד לכניסה, {left-ventricle} ואחד לדחיפה החוצה. {septum} ובאמצע עומד קיר, כך שהדם משני הצדדים אף פעם לא מתערבב.'],
  lungs: ['שני סיבובים', 'הסיבוב הקצר: אל הריאות',
    '{h} עכשיו נעקוב אחרי הדם. {vena-cava} הוא חוזר מהגוף, ושם הוא השאיר חמצן. {right-ventricle} הצד הימני מקבל אותו ודוחף אותו שוב החוצה, {lungs-loop} אבל רק עד הריאות. זה ממש ליד! שם הוא אוסף חמצן חדש. ולאן עכשיו? לא אל הרגליים. {pulmonary-veins} הוא חוזר ישר אל הלב.'],
  ask: ['תורכם', 'הדם הטרי נמצא בעלייה השמאלית. לאן הוא ממשיך?', ['החדר השמאלי', 'אבי העורקים', 'החדר הימני'],
    'אז הדם הטרי הגיע אל העלייה השמאלית. איזה חלק בא אחריה?',
    ['למטה, דרך המסתם, אל החלל החזק ביותר בלב.', 'לשם הוא בדרך, אבל עלייה לא מסוגלת לדחוף כל כך חזק. מי דוחף באמת?', 'בשביל זה הוא היה צריך לעבור דרך הקיר שבאמצע. איפה יש לו מעבר?']],
  body: ['הסיבוב הארוך: אל כל הגוף',
    '{h} הוא יורד {left-ventricle} אל החדר השמאלי, החלל החזק מכולם. {aorta} החדר דוחס אותו אל אבי העורקים, {body-loop} ומשם הוא מגיע אל הראש, אל האצבעות ואל כפות הרגליים. {vena-cava} כשהוא חוזר, הוא שוב בצד ימין, והכול מתחיל מחדש. אז הדרך של הדם היא לא מעגל. היא הספרה שמונה, והלב באמצע.'],
  turn: ['חושבים קדימה', 'החדר השמאלי נחלש ולא עומד בקצב. איפה הדם נתקע קודם?', ['בריאות', 'ברגליים', 'בראש'],
    'עכשיו דמיינו שהחדר השמאלי נחלש ולא עומד בקצב. הדם מתחיל לעמוד בתור. איפה התור נוצר קודם?',
    ['התור גדל לאחור, מהצד השמאלי אל תוך הריאות. לכן אנשים עם צד שמאלי חלש מתנשפים.', 'זה קורה כשדווקא הצד הימני חלש: התור שלו מגיע לאחור אל הגוף. מה נמצא רגע לפני הצד השמאלי?', 'הראש בא אחרי הצד השמאלי. אבל תור נוצר לפני המקום החלש. מאיפה הדם מגיע?']],
  why: ['למה שתיים?', 'כמה חזק כל צד דוחף', 'אל הריאות', 'אל הגוף', 'ממ״כ',
    'אבל למה לא משאבה אחת שפשוט דוחפת חזק יותר? {b1} כי הריאות לא יעמדו בזה. הדפנות שלהן דקות משערה, ובלחץ גבוה מדי היו נדחסים לתוכן נוזלים. לכן הצד הימני דוחף בעדינות, בלחץ של בערך עשרים וחמש. {b2} הצד השמאלי צריך להגיע עד אצבעות הרגליים, בלחץ של בערך מאה ועשרים. לכן הדופן שלו עבה בערך פי שלושה. משאבה אחת לא יכולה להיות גם עדינה וגם חזקה באותו זמן.'],
  trap: ['המלכודת', 'במה ציורים מבלבלים אותנו', 'זה נראה כמו', 'זה באמת',
    ['דם כחול', 'אדום כהה, עם פחות חמצן'], ['ימין נמצא מימין', 'ימין של בעל הלב'], ['בעורקים זורם דם טרי', 'עורקים יוצאים מהלב'],
    'בציורים כאלה מסתתרות שלוש מלכודות. {x1} הדם בצד הימני לא כחול. הוא אדום כהה, והכחול רק אומר שיש בו פחות חמצן. {x2} ימין ושמאל הם כמו שבעל הלב רואה אותם. {x3} ועורק הוא לא הכלי עם הדם הטרי. הוא הכלי שיוצא מהלב. בעורק הריאה זורם דם שיש בו מעט חמצן!'],
  recap: ['לזכור', 'אז למה שתי משאבות?', 'צד ימין: בעדינות, אל הריאות', 'צד שמאל: בכוח, אל כל הגוף', 'עורק יוצא מהלב, וריד חוזר אליו',
    'אז למה אנחנו צריכים שתי משאבות? {r1} כי הריאות צריכות דחיפה עדינה, {r2} והגוף צריך דחיפה חזקה. {r3} עורקים יוצאים, ורידים חוזרים, והלב יושב באמצע. במנוחה הדם משלים את כל השמונה בערך בדקה. ושני החצאים דוחפים בדיוק באותו רגע: זו הפעימה שאתם מרגישים.'],
  cards: [
    { front: 'למה הדם עובר דרך הלב פעמיים בכל סיבוב?', back: 'פעם אחת בדרך אל הריאות (צד ימין) ופעם אחת בדרך אל הגוף (צד שמאל). הריאות צריכות דחיפה עדינה, והגוף דחיפה חזקה.' },
    { front: 'דם טרי מגיע אל העלייה השמאלית. אילו שני חלקים באים אחריה?', back: 'החדר השמאלי, ואחריו אבי העורקים.' },
    { front: 'באיזה עורק זורם דם שיש בו מעט חמצן?', back: 'בעורק הריאה. עורק הוא כלי דם שיוצא מהלב, לא חשוב מה זורם בו.' },
  ],
};

const ar: Words = {
  title: 'لماذا قلبك مضختان لا واحدة',
  hook: ['اللغز', 'دورة واحدة، ومرتان عبر القلب', 'السمكة تكفيها مرة واحدة. فلماذا لا تكفينا؟',
    '{heart} ضع يدك على صدرك. ما ينبض هناك ليس مضخة واحدة بل اثنتان، جنبًا إلى جنب. وفي كل دورة يمر دمك عبر القلب مرتين! السمكة تكفيها مرة واحدة. فلماذا نحتاج نحن إلى مضختين؟'],
  rooms: ['أربع حجرات', 'نصفان وبينهما جدار',
    '{h} هذا قلب مفتوح. إنه لشخص يقف أمامك، لذلك جهته اليمنى على يسارك. {right-atrium} في الأعلى حجرة صغيرة يدخل إليها الدم، وهي الأذين. {right-ventricle} وتحتها حجرة قوية تدفع الدم إلى الخارج، وهي البطين. {left-atrium} وفي النصف الآخر مثلهما: حجرة للدخول، {left-ventricle} وحجرة للدفع. {septum} وفي الوسط جدار، فلا يختلط دم الجهتين أبدًا.'],
  lungs: ['دورتان', 'الدورة القصيرة: إلى الرئتين',
    '{h} لنتبع الدم الآن. {vena-cava} يعود من الجسم بعد أن ترك فيه الأكسجين. {right-ventricle} تستقبله الجهة اليمنى وتدفعه من جديد، {lungs-loop} لكن إلى الرئتين فقط. إنهما قريبتان جدًا! هناك يأخذ أكسجينًا جديدًا. وإلى أين يذهب الآن؟ ليس إلى ساقيك. {pulmonary-veins} بل يعود مباشرة إلى القلب.'],
  ask: ['دورك', 'الدم المحمّل بالأكسجين في الأذين الأيسر. إلى أين يذهب بعد ذلك؟', ['البطين الأيسر', 'الشريان الأبهر', 'البطين الأيمن'],
    'وصل الدم المحمّل بالأكسجين إذن إلى الأذين الأيسر. أي جزء يأتي بعده؟',
    ['ينزل عبر الصمام إلى أقوى حجرة في القلب.', 'هو في طريقه إلى هناك، لكن الأذين لا يستطيع أن يدفع بهذه القوة. أي حجرة تتولى الدفع؟', 'عندها عليه أن يخترق الجدار في الوسط. من أين يمكنه أن يمر؟']],
  body: ['الدورة الطويلة: إلى الجسم كله',
    '{h} ينزل الدم {left-ventricle} إلى البطين الأيسر، أقوى الحجرات كلها. {aorta} يضغطه البطين في الشريان الأبهر، {body-loop} ومن هناك يصل إلى رأسك وأصابع يديك وقدميك. {vena-cava} وعندما يعود يكون في الجهة اليمنى من جديد، ويبدأ كل شيء مرة أخرى. فطريق الدم ليس دائرة واحدة، بل حلقتان تلتقيان عند القلب.'],
  turn: ['فكّر أبعد', 'ضعف البطين الأيسر ولم يعد يلحق. أين يتجمع الدم أولًا؟', ['في الرئتين', 'في الساقين', 'في الرأس'],
    'تخيّل الآن أن البطين الأيسر ضعف ولم يعد يلحق. يبدأ الدم في الانتظار كأنه في طابور. أين يتكوّن الطابور أولًا؟',
    ['يمتد الطابور إلى الخلف، من الجهة اليسرى إلى الرئتين. لهذا يضيق نفس من ضعفت الجهة اليسرى من قلبه.', 'يحدث هذا حين تضعف الجهة اليمنى: يمتد طابورها إلى الخلف نحو الجسم. ماذا يوجد قبل الجهة اليسرى مباشرة؟', 'الرأس يأتي بعد الجهة اليسرى. لكن الطابور يتكوّن قبل المكان الضعيف. من أين يأتي الدم؟']],
  why: ['لماذا اثنتان؟', 'بأي قوة تدفع كل جهة', 'إلى الرئتين', 'إلى الجسم', 'ملم زئبق',
    'لكن لماذا لا تكفي مضخة واحدة تدفع بقوة أكبر؟ {b1} لأن الرئتين لا تحتملان ذلك. جدرانهما أرقّ من الشعرة، ولو زاد الضغط كثيرًا لتسرّب إليهما الماء. لذلك تدفع الجهة اليمنى برفق، بضغط يقارب خمسة وعشرين. {b2} أما الجهة اليسرى فعليها أن تصل إلى أصابع قدميك، بضغط يقارب مئة وعشرين. لذلك جدارها أسمك بنحو ثلاث مرات. لا يمكن لمضخة واحدة أن تكون رفيقة وقوية في الوقت نفسه.'],
  trap: ['الفخ', 'ما توهمنا به الرسوم', 'يبدو أنه', 'وهو في الحقيقة',
    ['دم أزرق', 'أحمر داكن، فيه أكسجين أقل'], ['اليمين على يمينك', 'يمين صاحب القلب'], ['الشرايين تحمل دمًا غنيًا بالأكسجين', 'الشرايين تخرج من القلب'],
    'في رسوم كهذه ثلاثة أفخاخ. {x1} الدم في الجهة اليمنى ليس أزرق. إنه أحمر داكن، والأزرق يعني فقط أن الأكسجين فيه أقل. {x2} واليمين واليسار هما كما يراهما صاحب القلب. {x3} والشريان ليس الوعاء الذي فيه أكسجين كثير، بل الوعاء الذي يخرج من القلب. الشريان الرئوي يحمل دمًا قليل الأكسجين!'],
  recap: ['للتذكّر', 'فلماذا مضختان؟', 'الجهة اليمنى: برفق إلى الرئتين', 'الجهة اليسرى: بقوة إلى الجسم كله', 'الشريان يخرج من القلب، والوريد يعود إليه',
    'فلماذا نحتاج إلى مضختين؟ {r1} لأن الرئتين تحتاجان إلى دفعة رفيقة، {r2} والجسم يحتاج إلى دفعة قوية. {r3} الشرايين تخرج، والأوردة تعود، والقلب في الوسط. عندما تستريح يحتاج دمك إلى دقيقة تقريبًا ليقطع الحلقتين معًا. ويدفع النصفان في اللحظة نفسها: هذه هي النبضة التي تشعر بها.'],
  cards: [
    { front: 'لماذا يمر الدم عبر القلب مرتين في كل دورة؟', back: 'مرة في طريقه إلى الرئتين (الجهة اليمنى)، ومرة في طريقه إلى الجسم (الجهة اليسرى). الرئتان تحتاجان إلى دفعة رفيقة، والجسم إلى دفعة قوية.' },
    { front: 'يصل الدم المحمّل بالأكسجين إلى الأذين الأيسر. ما الجزآن التاليان؟', back: 'البطين الأيسر، ثم الشريان الأبهر.' },
    { front: 'أي شريان يحمل دمًا قليل الأكسجين؟', back: 'الشريان الرئوي. الشريان وعاء يخرج من القلب، مهما كان ما فيه.' },
  ],
};

const ru: Words = {
  title: 'Почему сердце — это два насоса',
  hook: ['Загадка', 'Один круг, и дважды через сердце', 'Рыбе хватает одного раза. А нам почему нет?',
    '{heart} Положите руку на грудь. Там бьётся не один насос, а два, бок о бок. И на каждом круге кровь проходит через сердце дважды! Рыбе хватает одного раза. Так зачем нам два?'],
  rooms: ['Четыре камеры', 'Две половины и стенка между ними',
    '{h} Вот сердце в разрезе. Это сердце человека, который стоит к вам лицом, поэтому его правая сторона у вас слева. {right-atrium} Наверху маленькая камера, куда кровь входит, — предсердие. {right-ventricle} Под ним сильная камера, которая выталкивает кровь, — желудочек. {left-atrium} В другой половине то же самое: одна камера принимает, {left-ventricle} другая выталкивает. {septum} А посередине стенка, поэтому кровь двух сторон никогда не смешивается.'],
  lungs: ['Два круга', 'Малый круг: к лёгким',
    '{h} А теперь пойдём за кровью. {vena-cava} Она возвращается из тела, где оставила кислород. {right-ventricle} Правая сторона принимает её и снова выталкивает, {lungs-loop} но только до лёгких. Это совсем рядом! Там она набирает новый кислород. И куда теперь? Не к ногам. {pulmonary-veins} Она сразу возвращается в сердце.'],
  ask: ['Ваша очередь', 'Кровь с кислородом пришла в левое предсердие. Куда она пойдёт дальше?', ['Левый желудочек', 'Аорта', 'Правый желудочек'],
    'Итак, кровь с кислородом пришла в левое предсердие. Какая часть следующая?',
    ['Вниз через клапан, в самую сильную камеру сердца.', 'Туда она и направляется, но предсердие не может толкать так сильно. Какая камера толкает?', 'Тогда ей пришлось бы пройти сквозь стенку посередине. А где есть проход?']],
  body: ['Большой круг: ко всему телу',
    '{h} Кровь спускается {left-ventricle} в левый желудочек, самую сильную камеру. {aorta} Он выталкивает её в аорту, {body-loop} и оттуда она доходит до головы, до пальцев рук и ног. {vena-cava} А когда возвращается, она снова справа, и всё начинается сначала. Значит, путь крови — не кольцо, а восьмёрка, и сердце у неё посередине.'],
  turn: ['Подумайте дальше', 'Левый желудочек ослаб и не справляется. Где кровь застаивается сначала?', ['В лёгких', 'В ногах', 'В голове'],
    'А теперь представьте, что левый желудочек ослаб и не справляется. Кровь встаёт в очередь. Где эта очередь появится сначала?',
    ['Очередь растёт назад, от левой стороны в лёгкие. Поэтому людям со слабой левой стороной не хватает воздуха.', 'Так бывает, когда слаба правая сторона: её очередь тянется назад, в тело. А что находится прямо перед левой?', 'Голова идёт после левой стороны. Но очередь растёт перед слабым местом. Откуда приходит кровь?']],
  why: ['Почему два?', 'Как сильно толкает каждая сторона', 'к лёгким', 'к телу', 'мм рт. ст.',
    'Но почему не один насос, который просто толкает сильнее? {b1} Потому что лёгкие этого не выдержат. Их стенки тоньше волоса, и при слишком большом давлении в них просочилась бы вода. Поэтому правая сторона толкает мягко, с давлением около двадцати пяти. {b2} А левой нужно дотянуться до пальцев ног: около ста двадцати. Поэтому её стенка примерно втрое толще. Один насос не может быть мягким и сильным одновременно.'],
  trap: ['Ловушка', 'Чем нас путают рисунки', 'Кажется', 'На самом деле',
    ['Синяя кровь', 'Тёмно-красная, в ней меньше кислорода'], ['Право — это справа', 'Право для хозяина сердца'], ['В артериях кровь с кислородом', 'Артерии ведут от сердца'],
    'В таких рисунках три ловушки. {x1} Кровь в правой половине не синяя. Она тёмно-красная, а синий цвет значит лишь, что кислорода в ней меньше. {x2} Право и лево здесь такие, какими их видит хозяин сердца. {x3} И артерия — это не сосуд с богатой кислородом кровью. Это сосуд, который ведёт от сердца. В лёгочной артерии кислорода как раз мало!'],
  recap: ['Запомнить', 'Так зачем два насоса?', 'Правая сторона: мягко, к лёгким', 'Левая сторона: сильно, ко всему телу', 'Артерия ведёт от сердца, вена — к сердцу',
    'Так зачем нам два насоса? {r1} Потому что лёгким нужен мягкий толчок, {r2} а телу сильный. {r3} Артерии ведут от сердца, вены ведут к нему, а оно посередине. В покое кровь проходит всю восьмёрку примерно за минуту. И обе половины толкают в один и тот же миг: это и есть удар, который вы чувствуете.'],
  cards: [
    { front: 'Почему на каждом круге кровь проходит через сердце дважды?', back: 'Один раз по пути к лёгким (правая сторона), другой по пути к телу (левая сторона). Лёгким нужен мягкий толчок, телу сильный.' },
    { front: 'Кровь с кислородом пришла в левое предсердие. Какие две части следующие?', back: 'Левый желудочек, а за ним аорта.' },
    { front: 'В какой артерии кровь бедна кислородом?', back: 'В лёгочной. Артерия — это сосуд, который ведёт от сердца, что бы в нём ни текло.' },
  ],
};

export const HEART_LESSON: Record<Locale, LessonDraft> = { en: lesson(en), he: lesson(he), ar: lesson(ar), ru: lesson(ru) };
/** The model for the AI: a round, a question about what comes next, and the answer. */
export const PARTS_EXAMPLE = HEART_LESSON.en.scenes.slice(2, 5);
