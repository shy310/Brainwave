// Texts of "Push and pull". Kept here, so the first download stays small.
import type { Locale } from '@shared/locales';
import type { CaseId } from '@shared/pushGame';

/** Who pushes, in the forces of pushGame.ts. At most 18 letters: it stands beside an arrow. */
type ForceId = 'rope' | 'friction' | 'push' | 'pedals' | 'air' | 'weight' | 'engine' | 'pull';
/** The answers about the movement. */
type Moves = 'faster' | 'steady' | 'slower' | 'still' | 'starts';

export interface PushTexts {
  force: Record<ForceId, string>;
  /** What the student sees. */
  says: Record<CaseId, string>;
  /** Where most people go wrong with it; said after the answer. */
  but: Partial<Record<CaseId, string>>;
  asksMoves: string; asksWins: string;
  moves: Record<Moves, string>; does: Record<Moves, string>;
  equal: string; wins: (name: string) => string;
  /** `n`: how strong each of two equal forces is, or how much is left over. */
  why: { even: (n: string) => string; stands: (n: string) => string; nothing: string; with: (n: string) => string; starts: (n: string) => string; against: (n: string) => string; winsEven: string; wins: string };
  dots: string; right: string; wrong: string; next: string; finish: string; again: string; step: (i: number, n: number) => string;
  over: (right: number, all: number) => string; comesBack: string; allRight: string; more: string; lesson: string;
  /** For a screen reader: the picture. */
  board: string; none: string; goes: Record<'right' | 'left' | 'up' | 'down', string>;
}

const en: PushTexts = {
  force: { rope: 'Rope', friction: 'Friction', push: 'Your push', pedals: 'Pedals', air: 'Air', weight: 'Weight', engine: 'Engine', pull: 'Your pull' },
  says: {
    sled: 'You are gliding along on a sled, and a friend pulls it.', box: 'A box stands on the floor. You push it.', boxHard: 'A box stands on the floor. You push it with more force than friction can hold.', cart: 'A shopping cart is rolling. You let go of it.',
    bike: 'You are riding a bike on a flat road.', ice: 'You are gliding over perfectly smooth ice. Nobody pushes you.', jump: 'You have just jumped out of a plane and you are falling.',
    car: 'A car is driving on the motorway.', tired: 'You are riding a bike, but your legs are tired. You pedal more weakly.', engineOn: 'A spaceship is flying. Its engine is on.',
    engineOff: 'A spaceship is flying. Now the engine goes off.', parachute: 'You are falling fast. Now your parachute opens.', suitcase: 'You pull a suitcase. Look at the dots: this is how it moves.',
    thrown: 'You throw a ball straight up. It has just left your hand.', against: 'A heavy ball rolls to the right. You push against it.', braking: 'A spaceship is flying to the right. Its engine pushes to the left.',
    liftUp: 'A lift is going up. Look at the dots.', liftTop: 'A lift is going up and is almost at the top. Look at the dots.', liftDown: 'A lift is going down and is almost at the bottom. Look at the dots.',
  },
  but: {
    boxHard: 'As long as you push like that, it goes faster and faster.',
    box: 'Friction doesn’t push it back either: it is only ever as strong as it has to be.', cart: 'It doesn’t stop because your push is missing. It stops because friction is there.',
    bike: 'You pedal only to make up for the air.', ice: 'Moving on needs no push.', jump: 'The faster you fall, the harder the air pushes. After a while it is as strong as your weight.',
    car: 'The engine is only there to make up for the air. To go faster, it would have to push harder than that.', tired: 'You are still pushing forwards, but the air pushes harder.',
    engineOn: 'As long as the engine is on, the speed grows. It doesn’t settle at one speed.', engineOff: 'Out there is nothing to slow it down.',
    parachute: 'You don’t shoot up: you still fall, only slower and slower.', suitcase: 'If you pulled harder than friction, it would get faster and faster.',
    thrown: 'The push of your hand doesn’t fly along. Only the weight is left, also on the way up.', against: 'It rolls on to the right at first, although you push to the left. Then it turns round.',
    braking: 'It still flies to the right for a while. A force changes the speed, not at once the direction.', liftUp: 'Going up doesn’t mean that the rope wins.',
    liftTop: 'It still goes up, but the weight is winning. That’s why your tummy feels light there.', liftDown: 'It still goes down, but the rope is winning. That’s why you feel heavy there.',
  },
  asksMoves: 'What happens next?', asksWins: 'Which force is stronger?',
  moves: { faster: 'The speed goes up', steady: 'The speed stays the same', slower: 'The speed goes down', still: 'It stays where it is', starts: 'It starts to move' },
  does: { faster: 'The speed goes up.', steady: 'The speed stays the same.', slower: 'The speed goes down.', still: 'It stays where it is.', starts: 'It starts to move.' },
  equal: 'Both are equally strong', wins: (n) => `Stronger: ${n}.`,
  why: {
    even: (n) => `${n} forwards, ${n} backwards: nothing is left over. So nothing changes the speed.`, stands: (n) => `${n} against ${n}: nothing is left over. It was standing, so it goes on standing.`,
    nothing: 'Nothing pushes it, and nothing holds it back. So nothing changes the speed.', with: (n) => `${n} are left over, in the direction it already moves.`, starts: (n) => `${n} are left over.`,
    against: (n) => `${n} are left over, against the movement.`, winsEven: 'The dots are equally far apart: a steady speed. So nothing is left over.', wins: 'The dots get closer together: it slows down. So what is left over points against the movement.',
  },
  dots: 'It leaves a dot at every beat.', right: 'Yes, exactly.', wrong: 'Not quite.', next: 'Next', finish: 'See how it went', again: 'See it again', step: (i, n) => `${i} of ${n}`,
  over: (r, n) => `You got ${r} of ${n} right.`, comesBack: 'The others come back next time.', allRight: 'You think about forces like a physicist.', more: 'Five more', lesson: 'Watch the lesson about this',
  board: 'The forces', none: 'none', goes: { right: 'to the right', left: 'to the left', up: 'up', down: 'down' },
};

const he: PushTexts = {
  force: { rope: 'חבל', friction: 'חיכוך', push: 'הדחיפה שלכם', pedals: 'דוושות', air: 'אוויר', weight: 'כוח הכובד', engine: 'מנוע', pull: 'המשיכה שלכם' },
  says: {
    sled: 'אתם מחליקים על מזחלת, וחבר מושך אותה.', box: 'ארגז עומד על הרצפה. אתם דוחפים אותו.', boxHard: 'ארגז עומד על הרצפה. אתם דוחפים חזק מכפי שהחיכוך יכול לעצור.', cart: 'עגלת קניות מתגלגלת. אתם עוזבים אותה.',
    bike: 'אתם רוכבים על אופניים בכביש ישר.', ice: 'אתם מחליקים על קרח חלק לגמרי. אף אחד לא דוחף.', jump: 'הרגע קפצתם ממטוס ואתם נופלים.',
    car: 'מכונית נוסעת בכביש מהיר.', tired: 'אתם רוכבים על אופניים, אבל הרגליים עייפות. אתם מדוושים חלש יותר.', engineOn: 'חללית טסה. המנוע שלה פועל.',
    engineOff: 'חללית טסה. עכשיו המנוע כבה.', parachute: 'אתם נופלים מהר. עכשיו המצנח נפתח.', suitcase: 'אתם מושכים מזוודה. הביטו בנקודות: כך היא נעה.',
    thrown: 'אתם זורקים כדור ישר למעלה. הוא הרגע עזב את היד.', against: 'כדור כבד מתגלגל ימינה. אתם דוחפים נגדו.', braking: 'חללית טסה ימינה. המנוע שלה דוחף שמאלה.',
    liftUp: 'מעלית עולה. הביטו בנקודות.', liftTop: 'מעלית עולה וכמעט הגיעה למעלה. הביטו בנקודות.', liftDown: 'מעלית יורדת וכמעט הגיעה למטה. הביטו בנקודות.',
  },
  but: {
    boxHard: 'כל עוד דוחפים כך, הוא נע מהר יותר ויותר.',
    box: 'גם החיכוך לא ידחוף אותו אחורה: הוא חזק רק כמה שצריך.', cart: 'היא לא נעצרת כי הדחיפה חסרה. היא נעצרת כי יש חיכוך.',
    bike: 'הדיווש רק מקזז את האוויר.', ice: 'כדי להמשיך לנוע לא צריך דחיפה.', jump: 'ככל שנופלים מהר יותר, האוויר דוחף חזק יותר. אחרי זמן מה הוא חזק כמו כוח הכובד.',
    car: 'המנוע רק מקזז את האוויר. כדי להאיץ הוא צריך לדחוף חזק מזה.', tired: 'אתם עדיין דוחפים קדימה, אבל האוויר דוחף חזק יותר.',
    engineOn: 'כל עוד המנוע פועל, המהירות גדלה. היא לא נעצרת על מהירות אחת.', engineOff: 'שם בחוץ אין מה שיאט אותה.',
    parachute: 'אתם לא עפים למעלה: אתם עדיין נופלים, רק לאט יותר ויותר.', suitcase: 'אילו משכתם חזק מהחיכוך, היא הייתה נעה מהר יותר ויותר.',
    thrown: 'הדחיפה של היד לא טסה עם הכדור. נשאר רק כוח הכובד, גם בדרך למעלה.', against: 'בהתחלה הוא ממשיך ימינה, אף שאתם דוחפים שמאלה. אחר כך הוא חוזר אחורה.',
    braking: 'היא עוד טסה ימינה זמן מה. כוח משנה את המהירות, ולא מיד את הכיוון.', liftUp: 'עלייה לא אומרת שהחבל מנצח.',
    liftTop: 'היא עדיין עולה, אבל כוח הכובד מנצח. לכן מרגישים שם קלים בבטן.', liftDown: 'היא עדיין יורדת, אבל החבל מנצח. לכן מרגישים שם כבדים.',
  },
  asksMoves: 'מה יקרה עכשיו?', asksWins: 'איזה כוח חזק יותר?',
  moves: { faster: 'המהירות תגדל', steady: 'המהירות תישמר', slower: 'המהירות תקטן', still: 'הוא יישאר במקום', starts: 'הוא יתחיל לנוע' },
  does: { faster: 'המהירות גדלה.', steady: 'המהירות נשמרת.', slower: 'המהירות קטנה.', still: 'הוא נשאר במקום.', starts: 'הוא מתחיל לנוע.' },
  equal: 'שניהם חזקים באותה מידה', wins: (n) => `חזק יותר: ${n}.`,
  why: {
    even: (n) => `${n} קדימה, ${n} אחורה: לא נשאר כלום. לכן שום דבר לא משנה את המהירות.`, stands: (n) => `${n} מול ${n}: לא נשאר כלום. הוא עמד, ולכן הוא ממשיך לעמוד.`,
    nothing: 'שום דבר לא דוחף, ושום דבר לא מעכב. לכן שום דבר לא משנה את המהירות.', with: (n) => `נשארו ${n}, בכיוון התנועה.`, starts: (n) => `נשארו ${n}.`,
    against: (n) => `נשארו ${n}, נגד כיוון התנועה.`, winsEven: 'המרחק בין הנקודות שווה: מהירות קבועה. לכן לא נשאר שום כוח.', wins: 'הנקודות מתקרבות זו לזו: המהירות קטנה. לכן הכוח שנשאר מכוון נגד התנועה.',
  },
  dots: 'בכל פעימה נשארת נקודה.', right: 'כן, בדיוק.', wrong: 'לא בדיוק.', next: 'הבא', finish: 'לראות איך היה', again: 'לראות שוב', step: (i, n) => `${i} מתוך ${n}`,
  over: (r, n) => `צדקתם ב־${r} מתוך ${n}.`, comesBack: 'האחרים יחזרו בפעם הבאה.', allRight: 'אתם חושבים על כוחות כמו פיזיקאים.', more: 'עוד חמש', lesson: 'לצפות בשיעור על זה',
  board: 'הכוחות', none: 'אין', goes: { right: 'ימינה', left: 'שמאלה', up: 'למעלה', down: 'למטה' },
};

const ar: PushTexts = {
  force: { rope: 'الحبل', friction: 'الاحتكاك', push: 'دفعتك', pedals: 'الدواسات', air: 'الهواء', weight: 'الوزن', engine: 'المحرك', pull: 'سحبك' },
  says: {
    sled: 'أنت تنزلق على زلاجة وصديقك يسحبها.', box: 'صندوق ساكن على الأرض. أنت تدفعه.', boxHard: 'صندوق ساكن على الأرض. تدفعه بقوة أكبر مما يستطيع الاحتكاك إيقافه.', cart: 'عربة تسوق تتدحرج. أنت تتركها.',
    bike: 'أنت تركب دراجة على طريق مستوٍ.', ice: 'أنت تنزلق على جليد أملس تمامًا. لا أحد يدفعك.', jump: 'قفزت للتو من طائرة وأنت تسقط.',
    car: 'سيارة تسير على الطريق السريع.', tired: 'أنت تركب دراجة، لكن ساقيك متعبتان. تدوس أضعف من قبل.', engineOn: 'مركبة فضائية تطير، ومحركها يعمل.',
    engineOff: 'مركبة فضائية تطير. والآن ينطفئ المحرك.', parachute: 'أنت تسقط بسرعة. والآن تنفتح مظلتك.', suitcase: 'أنت تسحب حقيبة. انظر إلى النقاط: هكذا تتحرك.',
    thrown: 'ترمي كرة إلى الأعلى مباشرة. لقد غادرت يدك للتو.', against: 'كرة ثقيلة تتدحرج إلى اليمين. أنت تدفعها في الاتجاه المعاكس.', braking: 'مركبة فضائية تطير إلى اليمين. محركها يدفع إلى اليسار.',
    liftUp: 'مصعد يصعد. انظر إلى النقاط.', liftTop: 'مصعد يصعد ويكاد يصل إلى الأعلى. انظر إلى النقاط.', liftDown: 'مصعد ينزل ويكاد يصل إلى الأسفل. انظر إلى النقاط.',
  },
  but: {
    boxHard: 'ما دمت تدفعه هكذا، يتحرك أسرع فأسرع.',
    box: 'والاحتكاك لا يدفعه إلى الخلف أيضًا: قوته بقدر الحاجة فقط.', cart: 'لا تتوقف لأن دفعتك غابت. تتوقف لأن الاحتكاك موجود.',
    bike: 'أنت تدوس فقط لتعوّض الهواء.', ice: 'مواصلة الحركة لا تحتاج إلى دفع.', jump: 'كلما زادت سرعة سقوطك دفعك الهواء بقوة أكبر. وبعد مدة يصبح بقوة وزنك.',
    car: 'المحرك يعوّض الهواء فقط. ولكي تزداد السرعة يجب أن يدفع أكثر من ذلك.', tired: 'ما زلت تدفع إلى الأمام، لكن الهواء يدفع أقوى.',
    engineOn: 'ما دام المحرك يعمل تزداد السرعة. ولا تستقر على سرعة واحدة.', engineOff: 'هناك في الفضاء لا شيء يبطئها.',
    parachute: 'أنت لا تنطلق إلى الأعلى: ما زلت تسقط، لكن أبطأ فأبطأ.', suitcase: 'لو سحبت أقوى من الاحتكاك لتحركت أسرع فأسرع.',
    thrown: 'دفعة يدك لا تطير مع الكرة. لا يبقى إلا الوزن، حتى أثناء الصعود.', against: 'تواصل التدحرج إلى اليمين أولًا، مع أنك تدفع إلى اليسار. ثم تعود.',
    braking: 'تواصل الطيران إلى اليمين مدة. القوة تغيّر السرعة، ولا تغيّر الاتجاه فورًا.', liftUp: 'الصعود لا يعني أن الحبل هو الأقوى.',
    liftTop: 'ما زال يصعد، لكن الوزن هو الأقوى. لذلك تشعر هناك بأنك خفيف.', liftDown: 'ما زال ينزل، لكن الحبل هو الأقوى. لذلك تشعر هناك بأنك ثقيل.',
  },
  asksMoves: 'ماذا يحدث الآن؟', asksWins: 'أي القوتين أكبر؟',
  moves: { faster: 'تزداد السرعة', steady: 'تبقى السرعة كما هي', slower: 'تقل السرعة', still: 'يبقى في مكانه', starts: 'يبدأ بالحركة' },
  does: { faster: 'تزداد السرعة.', steady: 'تبقى السرعة كما هي.', slower: 'تقل السرعة.', still: 'يبقى في مكانه.', starts: 'يبدأ بالحركة.' },
  equal: 'القوتان متساويتان', wins: (n) => `الأقوى: ${n}.`,
  why: {
    even: (n) => `${n} إلى الأمام و${n} إلى الخلف: لا يبقى شيء. لذلك لا شيء يغيّر السرعة.`, stands: (n) => `${n} مقابل ${n}: لا يبقى شيء. كان ساكنًا، فيظل ساكنًا.`,
    nothing: 'لا شيء يدفع، ولا شيء يعيق. لذلك لا شيء يغيّر السرعة.', with: (n) => `يبقى ${n} في اتجاه الحركة.`, starts: (n) => `يبقى ${n}.`,
    against: (n) => `يبقى ${n} عكس اتجاه الحركة.`, winsEven: 'المسافات بين النقاط متساوية: السرعة ثابتة. إذن لا تبقى أي قوة.', wins: 'النقاط تتقارب: السرعة تقل. إذن القوة الباقية تتجه عكس الحركة.',
  },
  dots: 'يترك نقطة مع كل نبضة.', right: 'نعم، بالضبط.', wrong: 'ليس تمامًا.', next: 'التالي', finish: 'اعرض النتيجة', again: 'شاهد مرة أخرى', step: (i, n) => `${i} من ${n}`,
  over: (r, n) => `أصبت في ${r} من ${n}.`, comesBack: 'ستعود البقية في المرة القادمة.', allRight: 'أنت تفكر في القوى مثل عالم فيزياء.', more: 'خمس أخرى', lesson: 'شاهد الدرس عن هذا',
  board: 'القوى', none: 'لا توجد', goes: { right: 'إلى اليمين', left: 'إلى اليسار', up: 'إلى الأعلى', down: 'إلى الأسفل' },
};

const ru: PushTexts = {
  force: { rope: 'Верёвка', friction: 'Трение', push: 'Вы толкаете', pedals: 'Педали', air: 'Воздух', weight: 'Сила тяжести', engine: 'Двигатель', pull: 'Вы тянете' },
  says: {
    sled: 'Вы скользите на санках, а друг их тянет.', box: 'На полу стоит ящик. Вы его толкаете.', boxHard: 'На полу стоит ящик. Вы толкаете его сильнее, чем может удержать трение.', cart: 'Тележка из магазина катится. Вы её отпускаете.',
    bike: 'Вы едете на велосипеде по ровной дороге.', ice: 'Вы скользите по идеально гладкому льду. Никто вас не толкает.', jump: 'Вы только что прыгнули из самолёта и падаете.',
    car: 'Машина едет по шоссе.', tired: 'Вы едете на велосипеде, но ноги устали. Вы крутите педали слабее.', engineOn: 'Космический корабль летит. Двигатель включён.',
    engineOff: 'Космический корабль летит. И вот двигатель выключается.', parachute: 'Вы быстро падаете. И вот раскрывается парашют.', suitcase: 'Вы тянете чемодан. Посмотрите на точки: вот как он движется.',
    thrown: 'Вы бросаете мяч прямо вверх. Он только что вылетел из руки.', against: 'Тяжёлый шар катится вправо. Вы толкаете ему навстречу.', braking: 'Космический корабль летит вправо. Двигатель толкает его влево.',
    liftUp: 'Лифт едет вверх. Посмотрите на точки.', liftTop: 'Лифт едет вверх и почти доехал. Посмотрите на точки.', liftDown: 'Лифт едет вниз и почти доехал. Посмотрите на точки.',
  },
  but: {
    boxHard: 'Пока вы так толкаете, он едет всё быстрее.',
    box: 'Назад трение его тоже не толкает: оно ровно такое, какое нужно.', cart: 'Она останавливается не потому, что её перестали толкать. А потому, что есть трение.',
    bike: 'Вы крутите педали, только чтобы возместить сопротивление воздуха.', ice: 'Чтобы двигаться дальше, толчок не нужен.', jump: 'Чем быстрее вы падаете, тем сильнее толкает воздух. Через некоторое время он сравняется с силой тяжести.',
    car: 'Двигатель лишь возмещает сопротивление воздуха. Чтобы ехать быстрее, он должен толкать сильнее.', tired: 'Вы всё ещё толкаете вперёд, но воздух толкает сильнее.',
    engineOn: 'Пока двигатель включён, скорость растёт. На одной скорости корабль не останется.', engineOff: 'Там его нечему тормозить.',
    parachute: 'Вверх вы не взлетите: вы всё ещё падаете, только медленнее и медленнее.', suitcase: 'Если тянуть сильнее трения, он поедет всё быстрее.',
    thrown: 'Толчок руки не летит вместе с мячом. Остаётся только сила тяжести, и на пути вверх тоже.', against: 'Сначала он катится вправо, хотя вы толкаете влево. Потом поворачивает назад.',
    braking: 'Какое-то время он ещё летит вправо. Сила меняет скорость, а не сразу направление.', liftUp: 'Движение вверх не значит, что верёвка сильнее.',
    liftTop: 'Он ещё едет вверх, но сила тяжести уже больше. Поэтому там появляется лёгкость в животе.', liftDown: 'Он ещё едет вниз, но верёвка уже сильнее. Поэтому там чувствуешь себя тяжелее.',
  },
  asksMoves: 'Что будет дальше?', asksWins: 'Какая сила больше?',
  moves: { faster: 'Скорость растёт', steady: 'Скорость не меняется', slower: 'Скорость падает', still: 'Он останется на месте', starts: 'Он сдвинется с места' },
  does: { faster: 'Скорость растёт.', steady: 'Скорость не меняется.', slower: 'Скорость падает.', still: 'Он остаётся на месте.', starts: 'Он сдвигается с места.' },
  equal: 'Обе одинаковы', wins: (n) => `Больше: ${n}.`,
  why: {
    even: (n) => `${n} вперёд, ${n} назад: ничего не остаётся. Поэтому скорость ничто не меняет.`, stands: (n) => `${n} против ${n}: ничего не остаётся. Он стоял, поэтому стоит и дальше.`,
    nothing: 'Ничто не толкает и ничто не сдерживает. Поэтому скорость ничто не меняет.', with: (n) => `Остаётся ${n} в сторону движения.`, starts: (n) => `Остаётся ${n}.`,
    against: (n) => `Остаётся ${n} против движения.`, winsEven: 'Точки лежат на равном расстоянии: скорость постоянна. Значит, лишней силы не остаётся.', wins: 'Точки сближаются: скорость падает. Значит, оставшаяся сила направлена против движения.',
  },
  dots: 'Через равное время остаётся точка.', right: 'Да, именно так.', wrong: 'Не совсем.', next: 'Дальше', finish: 'Посмотреть итог', again: 'Посмотреть ещё раз', step: (i, n) => `${i} из ${n}`,
  over: (r, n) => `Верно ${r} из ${n}.`, comesBack: 'Остальные вернутся в следующий раз.', allRight: 'Вы думаете о силах как физик.', more: 'Ещё пять', lesson: 'Посмотреть урок об этом',
  board: 'Силы', none: 'нет', goes: { right: 'вправо', left: 'влево', up: 'вверх', down: 'вниз' },
};

export const PUSH_TEXTS: Record<Locale, PushTexts> = { en, he, ar, ru };
