import type { Locale } from '@shared/locales';
import type { PictureId } from '@shared/parts';

export interface PartsTexts {
  choose: string; pictures: Record<PictureId, string>; look: string; tap: string; simple: string; note: Partial<Record<PictureId, string>>;
  start: string; what: string; byJob: (job: string) => string; count: (n: number, of: number) => string; again: string;
  right: string; wrong: (name: string) => string; next: string; toResult: string;
  done: (n: number, of: number) => string; missed: string; other: string; repeat: string; names: string;
}

/** What each part does. The same part has the same job in every picture. No sentence says the part's own name. */
type Jobs = Record<string, string>;

export const PARTS_TEXTS: Record<Locale, PartsTexts> = {
  en: {
    choose: 'Choose a picture', pictures: { animal: 'Animal cell', plant: 'Plant cell', flower: 'Flower', heart: 'Heart', eye: 'Eye', neuron: 'Nerve cell' },
    look: 'Look first', tap: 'Tap a name to see where it is and what it does.', simple: 'A simple drawing: sizes aren’t to scale.',
    note: { heart: 'This heart belongs to someone facing you, so its right side is on your left. Blue only means “little oxygen”: blood is always red.' },
    start: 'Now without the names', what: 'What is this?', byJob: (job) => `Which part is this? ${job}`, count: (n, of) => `${n} of ${of}`, again: 'Once more',
    right: 'Yes!', wrong: (name) => `This is: ${name}`, next: 'Next', toResult: 'See the result',
    done: (n, of) => `${n} of ${of} at the first try`, missed: 'Look at these again', other: 'Another picture', repeat: 'Play this one again', names: 'See the names',
  },
  he: {
    choose: 'בוחרים תמונה', pictures: { animal: 'תא של בעל חיים', plant: 'תא של צמח', flower: 'פרח', heart: 'לב', eye: 'עין', neuron: 'תא עצב' },
    look: 'קודם מסתכלים', tap: 'הקישו על שם כדי לראות איפה החלק ומה הוא עושה.', simple: 'ציור פשוט: הגדלים לא לפי קנה מידה.',
    note: { heart: 'זה לב של מישהו שעומד מולכם, ולכן הצד הימני שלו נמצא אצלכם משמאל. הכחול רק אומר „מעט חמצן”: הדם תמיד אדום.' },
    start: 'ועכשיו בלי השמות', what: 'מה זה?', byJob: (job) => `איזה חלק זה? ${job}`, count: (n, of) => `${n} מתוך ${of}`, again: 'עוד פעם',
    right: 'נכון!', wrong: (name) => `זה: ${name}`, next: 'הבא', toResult: 'לתוצאה',
    done: (n, of) => `${n} מתוך ${of} בניסיון הראשון`, missed: 'כדאי להסתכל שוב על אלה', other: 'תמונה אחרת', repeat: 'לשחק שוב באותה תמונה', names: 'לראות את השמות',
  },
  ar: {
    choose: 'اختر صورة', pictures: { animal: 'خلية حيوانية', plant: 'خلية نباتية', flower: 'زهرة', heart: 'القلب', eye: 'العين', neuron: 'خلية عصبية' },
    look: 'انظر أولًا', tap: 'اضغط على اسم لترى أين هو وماذا يفعل.', simple: 'رسم مبسّط: الأحجام ليست بمقياس حقيقي.',
    note: { heart: 'هذا قلب شخص يقف أمامك، لذلك جهته اليمنى على يسارك. الأزرق يعني فقط «أكسجين قليل»: الدم أحمر دائمًا.' },
    start: 'والآن بدون الأسماء', what: 'ما هذا؟', byJob: (job) => `أي جزء هذا؟ ${job}`, count: (n, of) => `${n} من ${of}`, again: 'مرة أخرى',
    right: 'صحيح!', wrong: (name) => `هذا هو: ${name}`, next: 'التالي', toResult: 'شاهد النتيجة',
    done: (n, of) => `${n} من ${of} من أول محاولة`, missed: 'انظر إلى هذه مرة أخرى', other: 'صورة أخرى', repeat: 'العب هذه الصورة من جديد', names: 'شاهد الأسماء',
  },
  ru: {
    choose: 'Выберите картинку', pictures: { animal: 'Животная клетка', plant: 'Растительная клетка', flower: 'Цветок', heart: 'Сердце', eye: 'Глаз', neuron: 'Нервная клетка' },
    look: 'Сначала посмотрите', tap: 'Нажмите на название, чтобы увидеть, где эта часть и что она делает.', simple: 'Простой рисунок: размеры не в масштабе.',
    note: { heart: 'Это сердце человека, который стоит к вам лицом, поэтому его правая сторона у вас слева. Синий значит лишь «мало кислорода»: кровь всегда красная.' },
    start: 'А теперь без названий', what: 'Что это?', byJob: (job) => `Какая это часть? ${job}`, count: (n, of) => `${n} из ${of}`, again: 'Ещё раз',
    right: 'Верно!', wrong: (name) => `Это ${name}`, next: 'Дальше', toResult: 'К результату',
    done: (n, of) => `${n} из ${of} с первой попытки`, missed: 'Посмотрите на эти ещё раз', other: 'Другая картинка', repeat: 'Сыграть ещё раз', names: 'Посмотреть названия',
  },
};

export const JOBS: Record<Locale, Jobs> = {
  en: {
    membrane: 'A thin skin that decides what gets in and out.', cytoplasm: 'The jelly that fills the cell and holds everything in it.', nucleus: 'Keeps the DNA, the instructions for the whole cell.',
    mitochondrion: 'Releases energy from food with the help of oxygen. Plants have it too.', er: 'A network of folded channels where proteins and fats are made and moved.', golgi: 'Packs proteins and sends them where they’re needed.', ribosome: 'A tiny machine that builds proteins.',
    wall: 'A stiff layer around the outside that keeps the shape. Animals don’t have it.', vacuole: 'A big bag of water. When it’s full, the plant stands firm.', chloroplast: 'Makes sugar from light, water and carbon dioxide.',
    petal: 'Its colour and scent attract insects.', sepal: 'A small green leaf that protected the bud.', anther: 'Makes the pollen.', filament: 'A thin stalk that holds up the part with the pollen.', stigma: 'The sticky tip where pollen lands.', style: 'The stalk the pollen tube grows down through.', ovary: 'Keeps the ovules safe. It later becomes the fruit.', ovule: 'After fertilisation it becomes a seed.',
    'right-atrium': 'Takes in the blood that comes back from the body.', 'right-ventricle': 'Pumps blood to the lungs.', 'left-atrium': 'Takes in the blood that comes from the lungs.', 'left-ventricle': 'Pumps blood to the whole body, so its wall is the thickest.',
    septum: 'The wall between the two halves. Blood from the two sides doesn’t mix.', valve: 'A door that opens one way, so the blood can’t flow back.', 'vena-cava': 'Brings the blood from the body back to the heart.', 'pulmonary-artery': 'Leads from the heart to the lungs. It carries blood with little oxygen.', 'pulmonary-veins': 'Lead from the lungs to the heart. They carry blood with a lot of oxygen.', aorta: 'The biggest artery. All the blood for the body leaves through it.',
    cornea: 'The clear window at the front. It bends the light the most.', iris: 'The coloured ring. It makes the opening bigger or smaller.', pupil: 'The opening the light comes in through. It looks black because it’s dark inside.', lens: 'Changes its shape to focus near or far.', retina: 'The layer at the back that senses light.', vitreous: 'Clear jelly that keeps the eye round.', nerve: 'Carries the signals to the brain.',
    dendrite: 'A branch that receives signals from other cells.', body: 'The middle, where all incoming signals come together.', axon: 'The long fibre the signal runs along.', myelin: 'A fatty cover in pieces. It makes the signal much faster.', terminal: 'Passes the signal on to the next cell.',
  },
  he: {
    membrane: 'עור דק שקובע מה נכנס ומה יוצא.', cytoplasm: 'החומר דמוי הג׳לי שממלא את התא ומחזיק בו הכול.', nucleus: 'שומר את ה־DNA, ההוראות לכל התא.',
    mitochondrion: 'משחרר אנרגיה מהמזון בעזרת חמצן. גם לצמחים יש אותו.', er: 'רשת של תעלות מקופלות שבהן מייצרים חלבונים ושומנים ומעבירים אותם.', golgi: 'אורזת חלבונים ושולחת אותם למקום שצריך.', ribosome: 'מכונה זעירה שבונה חלבונים.',
    wall: 'שכבה קשיחה מבחוץ ששומרת על הצורה. לבעלי חיים אין אותה.', vacuole: 'שק גדול של מים. כשהוא מלא, הצמח עומד זקוף.', chloroplast: 'מייצר סוכר מאור, ממים ומפחמן דו־חמצני.',
    petal: 'הצבע והריח שלו מושכים חרקים.', sepal: 'עלה ירוק קטן שהגן על הניצן.', anther: 'מייצר את גרגרי האבקה.', filament: 'גבעול דק שמחזיק את החלק עם האבקה.', stigma: 'הקצה הדביק שעליו נוחתת האבקה.', style: 'הגבעול שדרכו צומחת הנחשון של האבקה כלפי מטה.', ovary: 'שומרת על הביציות. בהמשך היא הופכת לפרי.', ovule: 'אחרי ההפריה היא הופכת לזרע.',
    'right-atrium': 'מקבלת את הדם שחוזר מהגוף.', 'right-ventricle': 'דוחף דם אל הריאות.', 'left-atrium': 'מקבלת את הדם שמגיע מהריאות.', 'left-ventricle': 'דוחף דם לכל הגוף, ולכן הדופן שלו היא העבה ביותר.',
    septum: 'הקיר בין שני חצאי הלב. הדם משני הצדדים לא מתערבב.', valve: 'דלת שנפתחת רק לכיוון אחד, כדי שהדם לא יזרום חזרה.', 'vena-cava': 'מחזיר את הדם מהגוף אל הלב.', 'pulmonary-artery': 'מוביל מהלב אל הריאות. הדם שבו דל בחמצן.', 'pulmonary-veins': 'מובילים מהריאות אל הלב. הדם שבהם עשיר בחמצן.', aorta: 'העורק הגדול ביותר. כל הדם שיוצא אל הגוף עובר בו.',
    cornea: 'החלון השקוף בקדמת העין. הוא שובר את האור יותר מכול.', iris: 'הטבעת הצבעונית. היא מגדילה ומקטינה את הפתח.', pupil: 'הפתח שדרכו נכנס האור. הוא נראה שחור כי בפנים חשוך.', lens: 'משנה את צורתה כדי למקד קרוב או רחוק.', retina: 'השכבה האחורית שקולטת את האור.', vitreous: 'ג׳לי שקוף ששומר על העין עגולה.', nerve: 'מעביר את האותות אל המוח.',
    dendrite: 'ענף שמקבל אותות מתאים אחרים.', body: 'המרכז, שבו נפגשים כל האותות שמגיעים.', axon: 'הסיב הארוך שלאורכו רץ האות.', myelin: 'כיסוי שומני בנוי מקטעים. בזכותו האות מהיר הרבה יותר.', terminal: 'מעביר את האות אל התא הבא.',
  },
  ar: {
    membrane: 'طبقة رقيقة تحدّد ما يدخل وما يخرج.', cytoplasm: 'المادة الهلامية التي تملأ الخلية وتحمل كل ما فيها.', nucleus: 'تحفظ الـ DNA، أي تعليمات الخلية كلها.',
    mitochondrion: 'تُطلق الطاقة من الغذاء بمساعدة الأكسجين. وهي موجودة في النباتات أيضًا.', er: 'شبكة من القنوات المطوية تُصنع فيها البروتينات والدهون وتُنقل.', golgi: 'يغلّف البروتينات ويرسلها إلى حيث تلزم.', ribosome: 'آلة صغيرة جدًا تبني البروتينات.',
    wall: 'طبقة صلبة من الخارج تحافظ على الشكل. لا توجد عند الحيوانات.', vacuole: 'كيس كبير من الماء. عندما يمتلئ يقف النبات منتصبًا.', chloroplast: 'تصنع السكر من الضوء والماء وثاني أكسيد الكربون.',
    petal: 'لونها ورائحتها يجذبان الحشرات.', sepal: 'ورقة خضراء صغيرة كانت تحمي البرعم.', anther: 'يصنع حبوب اللقاح.', filament: 'ساق رفيعة تحمل الجزء الذي فيه حبوب اللقاح.', stigma: 'الطرف اللزج الذي تهبط عليه حبوب اللقاح.', style: 'الساق التي ينمو أنبوب اللقاح داخلها نحو الأسفل.', ovary: 'يحمي البويضات. ويصبح لاحقًا الثمرة.', ovule: 'بعد الإخصاب تصبح بذرة.',
    'right-atrium': 'يستقبل الدم العائد من الجسم.', 'right-ventricle': 'يضخّ الدم إلى الرئتين.', 'left-atrium': 'يستقبل الدم القادم من الرئتين.', 'left-ventricle': 'يضخّ الدم إلى الجسم كله، لذلك جداره هو الأسمك.',
    septum: 'الجدار بين نصفي القلب. لا يختلط دم الجهتين.', valve: 'باب يُفتح في اتجاه واحد، فلا يعود الدم إلى الخلف.', 'vena-cava': 'يعيد الدم من الجسم إلى القلب.', 'pulmonary-artery': 'يصل القلب بالرئتين. يحمل دمًا قليل الأكسجين.', 'pulmonary-veins': 'تصل الرئتين بالقلب. تحمل دمًا غنيًا بالأكسجين.', aorta: 'أكبر الشرايين. يخرج منه كل الدم الذاهب إلى الجسم.',
    cornea: 'النافذة الشفافة في الأمام. هي التي تكسر الضوء أكثر من غيرها.', iris: 'الحلقة الملوّنة. توسّع الفتحة أو تضيّقها.', pupil: 'الفتحة التي يدخل منها الضوء. تبدو سوداء لأن الداخل مظلم.', lens: 'تغيّر شكلها لتركّز على القريب أو البعيد.', retina: 'الطبقة الخلفية التي تحسّ بالضوء.', vitreous: 'هلام شفاف يحافظ على شكل العين الكروي.', nerve: 'ينقل الإشارات إلى الدماغ.',
    dendrite: 'فرع يستقبل الإشارات من خلايا أخرى.', body: 'الوسط الذي تجتمع فيه كل الإشارات القادمة.', axon: 'الليف الطويل الذي تجري الإشارة على امتداده.', myelin: 'غطاء دهني من قطع. يجعل الإشارة أسرع بكثير.', terminal: 'تنقل الإشارة إلى الخلية التالية.',
  },
  ru: {
    membrane: 'Тонкая оболочка, которая решает, что войдёт и что выйдет.', cytoplasm: 'Желеобразное вещество, которое заполняет клетку и держит всё, что в ней есть.', nucleus: 'Хранит ДНК — инструкции для всей клетки.',
    mitochondrion: 'Освобождает энергию из пищи с помощью кислорода. Есть и у растений.', er: 'Сложенные каналы, где создаются и перемещаются белки и жиры.', golgi: 'Упаковывает белки и отправляет их туда, где они нужны.', ribosome: 'Крошечная машина, которая строит белки.',
    wall: 'Жёсткий слой снаружи, который держит форму. У животных его нет.', vacuole: 'Большой мешок с водой. Когда он полон, растение стоит прямо.', chloroplast: 'Делает сахар из света, воды и углекислого газа.',
    petal: 'Его цвет и запах привлекают насекомых.', sepal: 'Маленький зелёный листок, который защищал бутон.', anther: 'Создаёт пыльцу.', filament: 'Тонкая ножка, которая держит часть с пыльцой.', stigma: 'Липкий кончик, на который попадает пыльца.', style: 'Ножка, внутри которой пыльцевая трубка растёт вниз.', ovary: 'Защищает семязачатки. Позже становится плодом.', ovule: 'После оплодотворения становится семенем.',
    'right-atrium': 'Принимает кровь, которая возвращается от тела.', 'right-ventricle': 'Качает кровь в лёгкие.', 'left-atrium': 'Принимает кровь, которая приходит из лёгких.', 'left-ventricle': 'Качает кровь ко всему телу, поэтому его стенка самая толстая.',
    septum: 'Стенка между двумя половинами. Кровь двух сторон не смешивается.', valve: 'Дверца, которая открывается в одну сторону, чтобы кровь не текла назад.', 'vena-cava': 'Возвращает кровь от тела к сердцу.', 'pulmonary-artery': 'Ведёт от сердца к лёгким. Несёт кровь, в которой мало кислорода.', 'pulmonary-veins': 'Ведут от лёгких к сердцу. Несут кровь, богатую кислородом.', aorta: 'Самая большая артерия. Через неё уходит вся кровь для тела.',
    cornea: 'Прозрачное окно спереди. Сильнее всего преломляет свет.', iris: 'Цветное кольцо. Делает отверстие больше или меньше.', pupil: 'Отверстие, через которое входит свет. Кажется чёрным, потому что внутри темно.', lens: 'Меняет форму, чтобы видеть чётко вблизи и вдали.', retina: 'Слой сзади, который чувствует свет.', vitreous: 'Прозрачное желе, которое держит глаз круглым.', nerve: 'Передаёт сигналы в мозг.',
    dendrite: 'Ветка, которая принимает сигналы от других клеток.', body: 'Середина, где сходятся все входящие сигналы.', axon: 'Длинное волокно, по которому бежит сигнал.', myelin: 'Жировое покрытие из отдельных кусочков. С ним сигнал намного быстрее.', terminal: 'Передаёт сигнал следующей клетке.',
  },
};
