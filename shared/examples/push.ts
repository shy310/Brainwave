// A seventh lesson that comes with the app, for physics: a thing that moves needs no push
// to go on moving, the idea students give up last. It shows what forces look like here, and
// gives the AI a model for its own.
// Facts: docs/nonstop/RESEARCH.md, "Cycle 36". Every sum and every movement is worked out by forces.ts.
import type { Locale } from '../locales.js';
import type { LessonDraft } from './lessons.js';

type Ask = [heading: string, prompt: string, options: [string, string, string], say: string, replies: [string, string, string]];
interface Words {
  title: string;
  /** The forces, as short as they fit beside an arrow. */
  push: string; friction: string; weight: string; air: string;
  hook: [chapter: string, heading: string, text: string, say: string];
  start: [chapter: string, heading: string, say: string];
  ask: Ask;
  even: [heading: string, say: string];
  space: [chapter: string, heading: string, say: string];
  jump: Ask;
  fall: [heading: string, say: string];
  trap: [chapter: string, heading: string, feels: string, is: string, a: [string, string], b: [string, string], c: [string, string], say: string];
  recap: [chapter: string, heading: string, a: string, b: string, c: string, say: string];
  cards: { front: string; back: string }[];
}

const lesson = (w: Words): LessonDraft => ({
  title: w.title,
  scenes: [
    { kind: 'hook', chapter: w.hook[0], heading: w.hook[1], items: [{ id: 'probe', icon: 'rocket', text: w.hook[2] }], say: w.hook[3] },
    { kind: 'forces', chapter: w.start[0], heading: w.start[1], items: [{ id: 'box', text: `10kg on floor at rest: push "${w.push}" 60N right, friction "${w.friction}" 20N left` }], say: w.start[2] },
    { kind: 'question', heading: w.ask[0], keep: true, say: w.ask[3], question: { prompt: w.ask[1], options: w.ask[2], replies: w.ask[4], correctIndex: 0, check: 'next speed=steady' } },
    { kind: 'forces', heading: w.even[0], items: [{ id: 'even', text: `10kg on floor moving right: push "${w.push}" 20N right, friction "${w.friction}" 20N left` }, { id: 'alone', text: `10kg on floor moving right: friction "${w.friction}" 20N left` }], say: w.even[1] },
    { kind: 'forces', chapter: w.space[0], heading: w.space[1], items: [{ id: 'far', icon: 'rocket', text: 'in space moving right: none' }], say: w.space[2] },
    { kind: 'question', heading: w.jump[0], say: w.jump[3], question: { prompt: w.jump[1], options: w.jump[2], replies: w.jump[4], correctIndex: 0, check: 'next net=0' } },
    { kind: 'forces', heading: w.fall[0], items: [{ id: 'fall', icon: 'person', text: `80kg in air moving down: weight "${w.weight}" 800N down, air "${w.air}" 800N up` }], say: w.fall[1] },
    { kind: 'compare', chapter: w.trap[0], heading: w.trap[1], columns: [w.trap[2], w.trap[3]], items: [{ id: 'x1', text: w.trap[4][0], note: w.trap[4][1] }, { id: 'x2', text: w.trap[5][0], note: w.trap[5][1] }, { id: 'x3', text: w.trap[6][0], note: w.trap[6][1] }], say: w.trap[7] },
    { kind: 'recap', chapter: w.recap[0], heading: w.recap[1], items: [{ id: 'r1', text: w.recap[2] }, { id: 'r2', text: w.recap[3] }, { id: 'r3', text: w.recap[4] }], say: w.recap[5] },
  ],
  cards: w.cards,
});

const en: Words = {
  title: 'Does a moving thing need a push?',
  push: 'Your push', friction: 'Friction', weight: 'Weight', air: 'Air',
  hook: ['The puzzle', 'Its motor burned out in 1977. Why does it still fly?', 'Voyager 1: about 17 kilometres every second',
    '{probe} Voyager 1 left the Earth in 1977. Its rocket motor burned out that same day. And still it races on, seventeen kilometres every second. So who is pushing it?'],
  start: ['Push', 'Push a box',
    '{box} Let’s start on the floor, with a box of ten kilograms. {push} You push it with sixty newtons. {friction} The floor holds it back with twenty. {net=40 right} Put the two together, and forty newtons are left, forwards. {speed=faster} Now watch the dots. The box leaves one at every beat, and they lie further and further apart. It gets faster and faster.'],
  ask: ['Your turn', 'The box is moving. Now you push with only 20 N, exactly as hard as friction. What does the box do?', ['It goes on at the same speed', 'It gets slower and stops', 'It stops at once'],
    'The box is on its way. Now you push less: twenty newtons, exactly as much as friction. What does the box do?',
    ['Nothing is left over to change its speed, so its speed stays.', 'To get slower, it would need a force left over that points backwards. Look at what is left over here.', 'Equal forces do hold a box still if it stands. But this one is already moving.']],
  even: ['Twenty against twenty',
    '{even} Here it is. {net=0} Twenty forwards, twenty backwards, and nothing is left over. {speed=steady} And the box goes on! The dots lie equally far apart: always the same speed. No force left over means no change. It doesn’t mean no movement. {alone} And now you let go. {net=20 left} Only friction is left, and it points backwards. {speed=stops} The box gets slower and stops. Not because your push is missing. Because friction is there.'],
  space: ['No floor', 'And without friction?',
    '{far} So take the friction away. Out there is no floor and no air. {net=0} Nothing pushes, and nothing holds back. {speed=steady} So Voyager simply goes on. The Sun still pulls at it a little, but so weakly by now that it can’t stop it.'],
  jump: ['Your turn', 'A parachutist floats down at a steady speed. Which is stronger?', ['Neither: weight and air are equal', 'The weight, because she is falling', 'The air, because it carries her'],
    'Now back to the Earth. A parachutist floats down, always at the same speed. Which force is stronger: her weight, or the air?',
    ['A steady speed means that nothing is left over, even on the way down.', 'If her weight were stronger, she would fall faster and faster. But her speed is steady.', 'If the air were stronger, she would get slower and slower. But her speed is steady.']],
  fall: ['Down, at a steady speed',
    '{fall} She weighs eighty kilograms. {weight} The Earth pulls her down with about eight hundred newtons. {air} And the air under the parachute pushes up, with exactly the same. {net=0} Nothing left over. {speed=steady} So her speed stays as it is. She falls, although the forces cancel out.'],
  trap: ['The trap', 'Why it feels different', 'It feels as if', 'What is really so',
    ['Moving needs a force', 'Only a change needs a force'], ['It stops by itself', 'Friction stops it'], ['Forces cancel: it stands still', 'Forces cancel: its speed stays'],
    'So why does nearly everyone get this wrong? {x1} Because on the Earth you have to keep pushing, or the shopping cart stops. It feels as if the movement itself needed the push. {x2} But your push only makes up for the friction, and that you don’t see. {x3} When the forces cancel out, the speed stays as it is, whatever it was before.'],
  recap: ['To remember', 'Nobody is pushing Voyager', 'No force left over: the speed stays', 'A force left over: the speed changes', 'On the Earth, friction hides this',
    'So who is pushing Voyager? {r1} Nobody. No force is left over, so its speed stays. {r2} Only when some force is left over does a thing get faster, slower or turn. {r3} And on the Earth friction hides all this from us. A push doesn’t keep things moving. It changes how they move.'],
  cards: [
    { front: 'A box slides at a steady speed. You push with 20 N. How strong is the friction, and why?', back: '20 N too. A steady speed means that all forces together are zero.' },
    { front: 'All forces on a thing cancel out. Does it have to stand still?', back: 'No. Its speed stays as it is: it stands still, or it goes on, straight and equally fast.' },
    { front: 'You let go of a sliding box and it stops. What stops it?', back: 'Friction: now it’s the only force along the floor, and it points against the movement. Without friction the box would go on.' },
  ],
};

const he: Words = {
  title: 'האם גוף שנע צריך שידחפו אותו?',
  push: 'הדחיפה שלכם', friction: 'חיכוך', weight: 'כוח הכובד', air: 'האוויר',
  hook: ['החידה', 'המנוע שלה כבה ב־1977. למה היא עדיין טסה?', 'וויאג׳ר 1: בערך 17 קילומטר בכל שנייה',
    '{probe} החללית וויאג׳ר 1 עזבה את כדור הארץ בשנת 1977. המנוע הרקטי שלה כבה עוד באותו יום. ובכל זאת היא ממשיכה לדהור, שבעה עשר קילומטרים בכל שנייה. אז מי דוחף אותה?'],
  start: ['דוחפים', 'דוחפים ארגז',
    '{box} נתחיל על הרצפה, עם ארגז של עשרה קילוגרמים. {push} אתם דוחפים אותו בכוח של שישים ניוטון. {friction} הרצפה מעכבת אותו בכוח של עשרים. {net=40 right} מחברים את שניהם, ונשארים ארבעים ניוטון קדימה. {speed=faster} עכשיו הביטו בנקודות. הארגז משאיר נקודה בכל פעימה, והן הולכות ומתרחקות זו מזו. הוא נע מהר יותר ויותר.'],
  ask: ['תורכם', 'הארגז כבר נע. עכשיו אתם דוחפים בכוח של 20 ניוטון בלבד, בדיוק כמו החיכוך. מה יעשה הארגז?', ['ימשיך באותה מהירות', 'יאט עד שייעצר', 'ייעצר מיד'],
    'הארגז כבר בדרך. עכשיו אתם דוחפים פחות: עשרים ניוטון, בדיוק כמו החיכוך. מה יעשה הארגז?',
    ['לא נשאר שום כוח שישנה את המהירות, ולכן היא נשמרת.', 'כדי להאט, צריך להישאר כוח שמכוון אחורה. בדקו מה נשאר כאן.', 'כוחות שווים באמת משאירים במקום ארגז שעומד. אבל הארגז הזה כבר נע.']],
  even: ['עשרים מול עשרים',
    '{even} הנה הוא. {net=0} עשרים קדימה, עשרים אחורה, ולא נשאר כלום. {speed=steady} והארגז ממשיך! המרחק בין הנקודות שווה: תמיד אותה מהירות. כשלא נשאר כוח, אין שינוי. זה לא אומר שאין תנועה. {alone} ועכשיו אתם מרפים. {net=20 left} נשאר רק החיכוך, והוא מכוון אחורה. {speed=stops} הארגז מאט ונעצר. לא מפני שהדחיפה חסרה. מפני שהחיכוך ישנו.'],
  space: ['בלי רצפה', 'ובלי חיכוך?',
    '{far} אז נוריד גם את החיכוך. שם בחוץ אין רצפה ואין אוויר. {net=0} שום דבר לא דוחף, ושום דבר לא מעכב. {speed=steady} ולכן וויאג׳ר פשוט ממשיכה. השמש עדיין מושכת אותה מעט, אבל כבר כל כך חלש שזה לא יעצור אותה.'],
  jump: ['תורכם', 'צנחנית יורדת במהירות קבועה. איזה כוח חזק יותר?', ['אף אחד: כוח הכובד והאוויר שווים', 'כוח הכובד, כי היא נופלת', 'האוויר, כי הוא נושא אותה'],
    'עכשיו נחזור לכדור הארץ. צנחנית מרחפת למטה, תמיד באותה מהירות. איזה כוח חזק יותר: כוח הכובד או האוויר?',
    ['מהירות קבועה אומרת שלא נשאר שום כוח, גם בדרך למטה.', 'אם כוח הכובד היה חזק יותר, היא הייתה נופלת מהר יותר ויותר. אבל המהירות שלה קבועה.', 'אם האוויר היה חזק יותר, היא הייתה מאטה עוד ועוד. אבל המהירות שלה קבועה.']],
  fall: ['למטה, במהירות קבועה',
    '{fall} המסה שלה שמונים קילוגרם. {weight} כדור הארץ מושך אותה למטה בכוח של כשמונה מאות ניוטון. {air} והאוויר שמתחת למצנח דוחף למעלה, בדיוק באותו כוח. {net=0} לא נשאר כלום. {speed=steady} ולכן המהירות נשארת כמו שהיא. היא יורדת, אף שהכוחות מבטלים זה את זה.'],
  trap: ['המלכודת', 'למה זה מרגיש אחרת', 'ההרגשה', 'מה שקורה באמת',
    ['כדי לנוע צריך כוח', 'רק כדי לשנות צריך כוח'], ['זה נעצר מעצמו', 'החיכוך עוצר אותו'], ['הכוחות מתבטלים: הגוף עומד', 'הכוחות מתבטלים: המהירות נשמרת'],
    'אז למה כמעט כולם טועים בזה? {x1} כי על כדור הארץ חייבים להמשיך לדחוף, אחרת עגלת הקניות נעצרת. נדמה שהתנועה עצמה צריכה את הדחיפה. {x2} אבל הדחיפה שלכם רק מקזזת את החיכוך, ואותו לא רואים. {x3} כשהכוחות מבטלים זה את זה, המהירות נשארת כמו שהייתה קודם, תהיה אשר תהיה.'],
  recap: ['לזכור', 'אף אחד לא דוחף את וויאג׳ר', 'לא נשאר כוח: המהירות נשמרת', 'נשאר כוח: המהירות משתנה', 'על כדור הארץ החיכוך מסתיר את זה',
    'אז מי דוחף את וויאג׳ר? {r1} אף אחד. לא נשאר שום כוח, ולכן המהירות נשמרת. {r2} רק כשנשאר כוח, הגוף מאיץ, מאט או פונה. {r3} ועל כדור הארץ החיכוך מסתיר מאיתנו את כל זה. דחיפה לא שומרת על התנועה. היא משנה אותה.'],
  cards: [
    { front: 'ארגז מחליק במהירות קבועה. אתם דוחפים בכוח של 20 ניוטון. מה גודל החיכוך, ולמה?', back: 'גם 20 ניוטון. מהירות קבועה אומרת שסכום כל הכוחות הוא אפס.' },
    { front: 'כל הכוחות על גוף מבטלים זה את זה. האם הוא חייב לעמוד במקום?', back: 'לא. המהירות שלו נשמרת: הוא עומד, או ממשיך בקו ישר ובאותה מהירות.' },
    { front: 'מרפים מארגז מחליק והוא נעצר. מה עוצר אותו?', back: 'החיכוך: עכשיו הוא הכוח היחיד לאורך הרצפה, והוא מכוון נגד התנועה. בלי חיכוך הארגז היה ממשיך.' },
  ],
};

const ar: Words = {
  title: 'هل يحتاج الجسم المتحرك إلى من يدفعه؟',
  push: 'دفعتك', friction: 'الاحتكاك', weight: 'الوزن', air: 'الهواء',
  hook: ['اللغز', 'انطفأ محركها عام 1977. فلماذا ما زالت تطير؟', 'فوياجر 1: نحو 17 كيلومترًا في كل ثانية',
    '{probe} غادرت المركبة فوياجر 1 الأرض عام 1977. وانطفأ محركها الصاروخي في اليوم نفسه. ومع ذلك ما زالت تنطلق، سبعة عشر كيلومترًا في كل ثانية. فمن الذي يدفعها؟'],
  start: ['الدفع', 'ادفع صندوقًا',
    '{box} لنبدأ على الأرض، بصندوق كتلته عشرة كيلوغرامات. {push} تدفعه بقوة ستين نيوتن. {friction} والأرضية تعيقه بقوة عشرين. {net=40 right} نجمع القوتين، فيبقى أربعون نيوتن إلى الأمام. {speed=faster} انظر الآن إلى النقاط. يترك الصندوق نقطة مع كل نبضة، وهي تتباعد أكثر فأكثر. إنه يزداد سرعة.'],
  ask: ['دورك', 'الصندوق يتحرك. والآن تدفعه بقوة 20 نيوتن فقط، أي بقدر الاحتكاك تمامًا. ماذا يفعل الصندوق؟', ['يواصل بالسرعة نفسها', 'يتباطأ حتى يتوقف', 'يتوقف فورًا'],
    'الصندوق في طريقه. والآن تدفع أقل: عشرين نيوتن، بقدر الاحتكاك تمامًا. ماذا يفعل الصندوق؟',
    ['لم تبق قوة تغيّر سرعته، فتبقى سرعته كما هي.', 'لكي يتباطأ يجب أن تبقى قوة تتجه إلى الخلف. انظر ماذا بقي هنا.', 'القوى المتساوية تُبقي الصندوق ساكنًا إن كان ساكنًا. لكن هذا الصندوق يتحرك أصلًا.']],
  even: ['عشرون مقابل عشرين',
    '{even} ها هو. {net=0} عشرون إلى الأمام وعشرون إلى الخلف، ولا يبقى شيء. {speed=steady} والصندوق يواصل! المسافات بين النقاط متساوية: السرعة نفسها دائمًا. عندما لا تبقى قوة لا يحدث تغيّر. وهذا لا يعني أنه لا توجد حركة. {alone} والآن تتركه. {net=20 left} لم يبق إلا الاحتكاك، وهو يتجه إلى الخلف. {speed=stops} يتباطأ الصندوق ويتوقف. ليس لأن دفعتك غابت. بل لأن الاحتكاك موجود.'],
  space: ['بلا أرضية', 'وبلا احتكاك؟',
    '{far} فلنُزل الاحتكاك أيضًا. هناك في الفضاء لا أرضية ولا هواء. {net=0} لا شيء يدفع، ولا شيء يعيق. {speed=steady} لذلك تواصل فوياجر طريقها ببساطة. ما زالت الشمس تجذبها قليلًا، لكن بضعف شديد لا يكفي لإيقافها.'],
  jump: ['دورك', 'مظلية تهبط بسرعة ثابتة. أي القوتين أكبر؟', ['لا هذه ولا تلك: الوزن والهواء متساويان', 'الوزن، لأنها تسقط', 'الهواء، لأنه يحملها'],
    'لنعد الآن إلى الأرض. مظلية تهبط ببطء، وبالسرعة نفسها دائمًا. أي القوتين أكبر: وزنها أم الهواء؟',
    ['السرعة الثابتة تعني أنه لا تبقى أي قوة، حتى أثناء الهبوط.', 'لو كان وزنها أكبر لسقطت أسرع فأسرع. لكن سرعتها ثابتة.', 'لو كان الهواء أقوى لتباطأت أكثر فأكثر. لكن سرعتها ثابتة.']],
  fall: ['إلى الأسفل بسرعة ثابتة',
    '{fall} كتلتها ثمانون كيلوغرامًا. {weight} تجذبها الأرض إلى الأسفل بنحو ثمانمئة نيوتن. {air} والهواء تحت المظلة يدفعها إلى الأعلى بالقدر نفسه تمامًا. {net=0} لا يبقى شيء. {speed=steady} لذلك تبقى سرعتها كما هي. إنها تهبط، مع أن القوى يلغي بعضها بعضًا.'],
  trap: ['الفخ', 'لماذا يبدو الأمر مختلفًا', 'ما نشعر به', 'ما يحدث حقًا',
    ['الحركة تحتاج إلى قوة', 'التغيّر وحده يحتاج إلى قوة'], ['يتوقف من تلقاء نفسه', 'الاحتكاك يوقفه'], ['القوى تتلاشى: يقف الجسم', 'القوى تتلاشى: تبقى سرعته'],
    'فلماذا يخطئ الجميع تقريبًا في هذا؟ {x1} لأنك على الأرض مضطر إلى مواصلة الدفع، وإلا توقفت عربة التسوق. فيبدو أن الحركة نفسها تحتاج إلى الدفع. {x2} لكن دفعتك لا تفعل إلا تعويض الاحتكاك، وهو لا يُرى. {x3} عندما يلغي بعض القوى بعضًا، تبقى السرعة كما كانت من قبل، أيًا كانت.'],
  recap: ['للتذكر', 'لا أحد يدفع فوياجر', 'لا قوة باقية: تبقى السرعة', 'قوة باقية: تتغير السرعة', 'على الأرض يخفي الاحتكاك ذلك',
    'فمن يدفع فوياجر؟ {r1} لا أحد. لا تبقى أي قوة، فتبقى سرعتها. {r2} عندما تبقى قوة فقط يتسارع الجسم أو يتباطأ أو ينعطف. {r3} وعلى الأرض يخفي الاحتكاك عنا كل هذا. الدفع لا يحفظ الحركة. بل يغيّرها.'],
  cards: [
    { front: 'صندوق ينزلق بسرعة ثابتة وأنت تدفعه بقوة 20 نيوتن. ما مقدار الاحتكاك، ولماذا؟', back: '20 نيوتن أيضًا. السرعة الثابتة تعني أن مجموع كل القوى صفر.' },
    { front: 'كل القوى المؤثرة في جسم يلغي بعضها بعضًا. هل يجب أن يكون ساكنًا؟', back: 'لا. تبقى سرعته كما هي: يظل ساكنًا، أو يواصل في خط مستقيم وبالسرعة نفسها.' },
    { front: 'تترك صندوقًا ينزلق فيتوقف. ما الذي يوقفه؟', back: 'الاحتكاك: صار القوة الوحيدة على امتداد الأرضية، وهو يتجه عكس الحركة. ولولا الاحتكاك لواصل الصندوق حركته.' },
  ],
};

const ru: Words = {
  title: 'Нужно ли толкать то, что уже движется?',
  push: 'Вы толкаете', friction: 'Трение', weight: 'Сила тяжести', air: 'Воздух',
  hook: ['Загадка', 'Двигатель погас в 1977 году. Почему он всё ещё летит?', '«Вояджер-1»: около 17 километров в секунду',
    '{probe} «Вояджер-1» покинул Землю в 1977 году. Его ракетный двигатель погас в тот же день. И всё же он мчится дальше, по семнадцать километров в секунду. Так кто же его толкает?'],
  start: ['Толчок', 'Толкаем ящик',
    '{box} Начнём на полу, с ящика в десять килограммов. {push} Вы толкаете его с силой шестьдесят ньютонов. {friction} Пол сдерживает его с силой двадцать. {net=40 right} Сложим обе силы, и останется сорок ньютонов вперёд. {speed=faster} А теперь следите за точками. Ящик оставляет по одной через равное время, и они ложатся всё дальше друг от друга. Он движется всё быстрее.'],
  ask: ['Ваш ход', 'Ящик уже движется. Теперь вы толкаете с силой всего 20 Н, ровно как трение. Что сделает ящик?', ['Поедет дальше с той же скоростью', 'Замедлится и остановится', 'Остановится сразу'],
    'Ящик уже в пути. Теперь вы толкаете слабее: двадцать ньютонов, ровно столько же, сколько трение. Что сделает ящик?',
    ['Не остаётся силы, которая изменила бы скорость, поэтому скорость сохраняется.', 'Чтобы замедлиться, нужна оставшаяся сила, направленная назад. Посмотрите, что остаётся здесь.', 'Равные силы и правда держат ящик на месте, если он стоит. Но этот уже движется.']],
  even: ['Двадцать против двадцати',
    '{even} Вот он. {net=0} Двадцать вперёд, двадцать назад, и ничего не остаётся. {speed=steady} А ящик едет дальше! Точки лежат на равном расстоянии: скорость всё та же. Если силы не осталось, ничего не меняется. Это не значит, что нет движения. {alone} А теперь вы отпускаете ящик. {net=20 left} Осталось только трение, и оно направлено назад. {speed=stops} Ящик замедляется и останавливается. Не потому, что вы перестали толкать. А потому, что есть трение.'],
  space: ['Без пола', 'А если трения нет?',
    '{far} Уберём и трение. Там, далеко, нет ни пола, ни воздуха. {net=0} Ничто не толкает и ничто не сдерживает. {speed=steady} Поэтому «Вояджер» просто летит дальше. Солнце ещё немного притягивает его, но уже так слабо, что остановить не может.'],
  jump: ['Ваш ход', 'Парашютистка опускается с постоянной скоростью. Какая сила больше?', ['Никакая: сила тяжести и воздух равны', 'Сила тяжести, ведь она падает', 'Воздух, ведь он её держит'],
    'Вернёмся на Землю. Парашютистка плавно опускается, всё время с одной скоростью. Какая сила больше: сила тяжести или воздух?',
    ['Постоянная скорость значит, что лишней силы не остаётся, даже по пути вниз.', 'Будь сила тяжести больше, она падала бы всё быстрее. Но скорость постоянна.', 'Будь воздух сильнее, она опускалась бы всё медленнее. Но скорость постоянна.']],
  fall: ['Вниз с постоянной скоростью',
    '{fall} Её масса — восемьдесят килограммов. {weight} Земля тянет её вниз с силой около восьмисот ньютонов. {air} А воздух под парашютом толкает вверх, ровно с такой же силой. {net=0} Ничего не остаётся. {speed=steady} Поэтому её скорость не меняется. Она опускается, хотя силы уравновешены.'],
  trap: ['Ловушка', 'Почему кажется иначе', 'Как кажется', 'Как на самом деле',
    ['Для движения нужна сила', 'Сила нужна только для перемен'], ['Всё останавливается само', 'Останавливает трение'], ['Силы равны: тело стоит', 'Силы равны: скорость та же'],
    'Почему же здесь ошибаются почти все? {x1} На Земле приходится толкать всё время, иначе тележка в магазине остановится. Кажется, что толчок нужен самому движению. {x2} Но вы лишь возмещаете трение, а его не видно. {x3} Когда силы уравновешены, скорость остаётся такой, какой была, какой бы она ни была.'],
  recap: ['Запомнить', '«Вояджер» никто не толкает', 'Силы не осталось: скорость сохраняется', 'Сила осталась: скорость меняется', 'На Земле это скрывает трение',
    'Так кто же толкает «Вояджер»? {r1} Никто. Лишней силы не остаётся, и скорость сохраняется. {r2} Только когда сила остаётся, тело ускоряется, замедляется или поворачивает. {r3} А на Земле всё это прячет от нас трение. Толчок не поддерживает движение. Он его меняет.'],
  cards: [
    { front: 'Ящик скользит с постоянной скоростью. Вы толкаете с силой 20 Н. Каково трение и почему?', back: 'Тоже 20 Н. Постоянная скорость значит, что сумма всех сил равна нулю.' },
    { front: 'Все силы, действующие на тело, уравновешены. Обязано ли оно стоять?', back: 'Нет. Его скорость сохраняется: оно стоит или движется дальше, прямо и так же быстро.' },
    { front: 'Вы отпускаете скользящий ящик, и он останавливается. Что его останавливает?', back: 'Трение: теперь это единственная сила вдоль пола, и направлена она против движения. Без трения ящик скользил бы дальше.' },
  ],
};

export const PUSH_LESSON: Record<Locale, LessonDraft> = { en: lesson(en), he: lesson(he), ar: lesson(ar), ru: lesson(ru) };
/** A box that gets faster, the question students get wrong, and what really happens, as the AI should write them. */
export const FORCES_EXAMPLE = PUSH_LESSON.en.scenes.slice(1, 4);
