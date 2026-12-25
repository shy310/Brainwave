// Texts of "Light it up". Kept here, so the first download stays small.
import type { Locale } from '@shared/locales';
import type { Answer, DareId, Doing, Reason } from '@shared/bench';

/** The bulb asked about (empty for the battery), what was changed, what was added, and the current or voltage before and after, with units. */
interface Why { ask: string; part: string; fresh: string; from: string; to: string; volts: string }

export interface LightsTexts {
  modes: { label: string; guess: string; build: string };
  happens: Record<'out' | 'row' | 'side' | 'wire' | 'open', (part: string, fresh: string) => string>;
  askBulb: (name: string) => string; askBattery: string;
  bulb: Record<Answer, string>; battery: Record<Answer, string>;
  bulbDoes: Record<Answer, (name: string) => string>; batteryDoes: Record<Answer, string>;
  why: Record<Reason, (w: Why) => string>;
  right: string; wrong: string; numbers: string; again: string; next: string; finish: string; step: (i: number, n: number) => string;
  over: (right: number, all: number) => string; comesBack: string; allRight: string; more: string; lesson: string;
  /** For a screen reader: how it hangs together. */
  board: string; then: string; beside: string; burnt: string; open: string; closed: string;
  tap: string; kind: { bulb: (n: string) => string; switch: (n: string) => string; wire: string; resistor: (n: string) => string };
  acts: Record<Doing, string>; full: string; undo: string; restart: string; cells: string; cellsLess: string; cellsMore: string; cellCount: (n: number, v: string) => string;
  gives: (a: string) => string; short: string; dark: string;
  dares: string; dare: Record<DareId, string>; done: Record<DareId, string>; dareDone: string;
}

const en: LightsTexts = {
  modes: { label: 'What do you want to do?', guess: 'Guess', build: 'Build' },
  happens: {
    out: (p) => `Bulb ${p} burns out.`, open: () => 'The switch opens.', row: (p, f) => `A new bulb, ${f}, goes on the same path, right after ${p}.`,
    side: (p, f) => `A new bulb, ${f}, goes beside ${p}, on a path of its own.`, wire: (p) => `A bare wire goes around ${p}, from one side to the other.`,
  },
  askBulb: (n) => `How bright is ${n} then?`, askBattery: 'How much current does the battery give then?',
  bulb: { more: 'Brighter', same: 'Just as bright', less: 'Dimmer', none: 'Dark' }, battery: { more: 'More', same: 'The same', less: 'Less', none: 'None' },
  bulbDoes: { more: (n) => `${n} gets brighter.`, same: (n) => `${n} stays just as bright.`, less: (n) => `${n} gets dimmer.`, none: (n) => `${n} goes dark.` },
  batteryDoes: { more: 'The battery gives more current.', same: 'The battery gives the same current.', less: 'The battery gives less current.', none: 'The battery gives no current.' },
  why: {
    cut: (w) => `The path through ${w.ask} has a gap now. Current needs a whole way round, so nothing flows there.`,
    around: (w) => `The bare wire doesn’t slow the current down at all, so everything goes that way. Nothing is left for ${w.ask}.`,
    own: (w) => `${w.ask} has its own path to the battery and gets all ${w.volts}, before and after. What happens on the other path doesn’t reach it.`,
    longer: (w) => `There is one more bulb in the way. Less current runs through the whole path: ${w.from} before, ${w.to} now.`,
    shared: (w) => `The current splits between ${w.ask} and ${w.fresh}. A little more comes in, but half of it is still less than ${w.ask} had: ${w.from} before, ${w.to} now.`,
    fewer: (w) => `One way less, so it’s harder to get around. Less current leaves the battery: ${w.from} before, ${w.to} now.`,
    shorter: (w) => `The current goes past ${w.part} through the bare wire. Only ${w.ask} is still in its way, so more flows: ${w.from} before, ${w.to} now.`,
    helper: (w) => `Two ways side by side are easier to get through than one. So more current flows, and all of it goes through ${w.ask}: ${w.from} before, ${w.to} now.`,
    back: (w) => `The battery gives less than before, but ${w.ask} doesn’t have to share any more. It had half, now it has everything: ${w.from} before, ${w.to} now.`,
    left: (w) => `The other path got harder, so a bigger part of the current goes through ${w.ask}: ${w.from} before, ${w.to} now.`,
    paths: (w) => `Each bulb takes its own current, and the battery gives them both: ${w.from} before, ${w.to} now. A battery doesn’t always give the same current.`,
  },
  right: 'Yes, exactly.', wrong: 'Not quite.', numbers: 'Show the numbers', again: 'See it again', next: 'Next', finish: 'See how it went', step: (i, n) => `${i} of ${n}`,
  over: (r, n) => `You guessed ${r} of ${n} right.`, comesBack: 'The others come back next time.', allRight: 'You can see the current in your head.', more: 'Five more', lesson: 'Watch the lesson about this',
  board: 'The circuit', then: 'then', beside: 'beside', burnt: 'burnt out', open: 'open', closed: 'closed',
  tap: 'Tap a part of the circuit to change something there.', kind: { bulb: (n) => `Bulb ${n}`, switch: (n) => `Switch ${n}`, wire: 'Bare wire', resistor: (n) => `Resistor ${n}` },
  acts: { out: 'Unscrew it', in: 'Screw it back in', row: 'Bulb after it', side: 'Bulb beside it', wire: 'Bare wire around it', switch: 'Switch after it', open: 'Open it', close: 'Close it', away: 'Take it out' },
  full: 'What you can’t press doesn’t fit on the board any more.', undo: 'Undo', restart: 'Start over', cells: 'Batteries', cellsLess: 'One battery less', cellsMore: 'One battery more', cellCount: (n, v) => `${n} × 1.5 V = ${v}`,
  gives: (a) => `The battery gives ${a}.`, short: 'Short circuit! One way round has no bulb in it, so nothing slows the current down. A real battery would get dangerously hot. Never try this with a real one.', dark: 'No current flows: there is no whole way round.',
  dares: 'Can you do this?', dareDone: 'Done',
  dare: { dimmer: 'Two or more bulbs, all equally dim', full: 'Two bulbs, each as bright as one alone', boss: 'Three bulbs, and one is brighter than the other two', onlyOne: 'A switch turns one bulb off while another stays on', around: 'A bulb that is fine, but dark', triple: 'The battery gives three times as much as for one bulb' },
  done: { dimmer: 'On one path they share the voltage.', full: 'Each has its own path to the battery.', boss: 'All the current goes through one bulb, and then it splits.', onlyOne: 'The switch cuts only its own path. That’s how a home is wired.', around: 'The bare wire takes all the current.', triple: 'Every new path takes its own current.' },
};

const he: LightsTexts = {
  modes: { label: 'מה עושים?', guess: 'לנחש', build: 'לבנות' },
  happens: {
    out: (p) => `נורה ${p} נשרפת.`, open: () => 'המתג נפתח.', row: (p, f) => `נורה חדשה, ${f}, מתחברת באותו מסלול, מיד אחרי ${p}.`,
    side: (p, f) => `נורה חדשה, ${f}, מתחברת ליד ${p}, במסלול משלה.`, wire: (p) => `חוט חשוף עוקף את ${p}, מצד לצד.`,
  },
  askBulb: (n) => `כמה חזק תאיר ${n} אז?`, askBattery: 'כמה זרם תיתן הסוללה אז?',
  bulb: { more: 'חזק יותר', same: 'בדיוק אותו דבר', less: 'חלש יותר', none: 'תכבה' }, battery: { more: 'יותר', same: 'אותו דבר', less: 'פחות', none: 'כלום' },
  bulbDoes: { more: (n) => `${n} מאירה חזק יותר.`, same: (n) => `${n} מאירה בדיוק כמו קודם.`, less: (n) => `${n} מאירה חלש יותר.`, none: (n) => `${n} כבה.` },
  batteryDoes: { more: 'הסוללה נותנת יותר זרם.', same: 'הסוללה נותנת אותו זרם.', less: 'הסוללה נותנת פחות זרם.', none: 'הסוללה לא נותנת זרם.' },
  why: {
    cut: (w) => `במסלול של ${w.ask} יש עכשיו פער. זרם צריך דרך שלמה סביב, ולכן שום דבר לא זורם שם.`,
    around: (w) => `החוט החשוף לא מעכב את הזרם בכלל, ולכן הכול עובר דרכו. ל-${w.ask} לא נשאר כלום.`,
    own: (w) => `ל-${w.ask} יש מסלול משלה אל הסוללה, והיא מקבלת את כל ה-${w.volts}, גם לפני וגם אחרי. מה שקורה במסלול האחר לא מגיע אליה.`,
    longer: (w) => `יש עוד נורה בדרך. פחות זרם עובר בכל המסלול: ${w.from} קודם, ${w.to} עכשיו.`,
    shared: (w) => `הזרם מתחלק בין ${w.ask} ל-${w.fresh}. נכנס קצת יותר זרם, אבל חצי ממנו הוא עדיין פחות ממה שהיה ל-${w.ask}: ${w.from} קודם, ${w.to} עכשיו.`,
    fewer: (w) => `יש דרך אחת פחות, ולכן קשה יותר לעבור. פחות זרם יוצא מהסוללה: ${w.from} קודם, ${w.to} עכשיו.`,
    shorter: (w) => `הזרם עוקף את ${w.part} דרך החוט החשוף. רק ${w.ask} עוד עומדת בדרכו, ולכן זורם יותר: ${w.from} קודם, ${w.to} עכשיו.`,
    helper: (w) => `קל יותר לעבור בשתי דרכים זו לצד זו מאשר באחת. לכן זורם יותר, והכול עובר דרך ${w.ask}: ${w.from} קודם, ${w.to} עכשיו.`,
    back: (w) => `הסוללה נותנת פחות מקודם, אבל ${w.ask} כבר לא צריכה להתחלק. היה לה חצי, ועכשיו יש לה הכול: ${w.from} קודם, ${w.to} עכשיו.`,
    left: (w) => `המסלול האחר נעשה קשה יותר, ולכן חלק גדול יותר מהזרם עובר דרך ${w.ask}: ${w.from} קודם, ${w.to} עכשיו.`,
    paths: (w) => `כל נורה לוקחת זרם משלה, והסוללה נותנת לשתיהן: ${w.from} קודם, ${w.to} עכשיו. סוללה לא נותנת תמיד אותו זרם.`,
  },
  right: 'כן, בדיוק.', wrong: 'לא בדיוק.', numbers: 'להראות את המספרים', again: 'לראות שוב', next: 'הבא', finish: 'איך היה?', step: (i, n) => `${i} מתוך ${n}`,
  over: (r, n) => `ניחשתם נכון ${r} מתוך ${n}.`, comesBack: 'האחרות יחזרו בפעם הבאה.', allRight: 'אתם רואים את הזרם בראש.', more: 'עוד חמש', lesson: 'לצפות בשיעור על זה',
  board: 'המעגל', then: 'ואז', beside: 'ולצידה', burnt: 'שרופה', open: 'פתוח', closed: 'סגור',
  tap: 'הקישו על חלק במעגל כדי לשנות משהו שם.', kind: { bulb: (n) => `נורה ${n}`, switch: (n) => `מתג ${n}`, wire: 'חוט חשוף', resistor: (n) => `נגד ${n}` },
  acts: { out: 'לשחרר את הנורה', in: 'להבריג בחזרה', row: 'עוד נורה אחרי', side: 'עוד נורה לצד', wire: 'חוט חשוף מסביב', switch: 'מתג אחרי', open: 'לפתוח', close: 'לסגור', away: 'להוציא' },
  full: 'מה שאי אפשר ללחוץ עליו כבר לא נכנס ללוח.', undo: 'ביטול', restart: 'מהתחלה', cells: 'סוללות', cellsLess: 'סוללה אחת פחות', cellsMore: 'סוללה אחת יותר', cellCount: (n, v) => `${n} × 1.5 V = ${v}`,
  gives: (a) => `הסוללה נותנת ${a}.`, short: 'קצר! באחת הדרכים אין אף נורה, ולכן שום דבר לא מעכב את הזרם. סוללה אמיתית תתחמם עד כדי סכנה. לעולם אל תנסו את זה עם סוללה אמיתית.', dark: 'לא זורם זרם: אין דרך שלמה סביב.',
  dares: 'תצליחו לבנות את זה?', dareDone: 'הצלחתם',
  dare: { dimmer: 'שתי נורות או יותר, כולן חלשות באותה מידה', full: 'שתי נורות, וכל אחת מאירה כמו נורה לבד', boss: 'שלוש נורות, ואחת חזקה משתי האחרות', onlyOne: 'מתג שמכבה נורה אחת בזמן שאחרת נשארת דולקת', around: 'נורה תקינה, אבל כבויה', triple: 'הסוללה נותנת פי שלושה מאשר לנורה אחת' },
  done: { dimmer: 'במסלול אחד הן מתחלקות במתח.', full: 'לכל אחת מסלול משלה אל הסוללה.', boss: 'כל הזרם עובר דרך נורה אחת, ואחר כך מתפצל.', onlyOne: 'המתג מנתק רק את המסלול שלו. כך מחווט בית.', around: 'החוט החשוף לוקח את כל הזרם.', triple: 'כל מסלול חדש לוקח זרם משלו.' },
};

const ar: LightsTexts = {
  modes: { label: 'ماذا تريد أن تفعل؟', guess: 'خمّن', build: 'ابنِ' },
  happens: {
    out: (p) => `يحترق المصباح ${p}.`, open: () => 'يُفتح المفتاح.', row: (p, f) => `يُضاف مصباح جديد، ${f}، على المسار نفسه بعد ${p} مباشرة.`,
    side: (p, f) => `يُضاف مصباح جديد، ${f}، إلى جانب ${p} على مسار خاص به.`, wire: (p) => `يلتف سلك عارٍ حول ${p} من طرف إلى طرف.`,
  },
  askBulb: (n) => `كم ستكون شدة إضاءة ${n} عندئذ؟`, askBattery: 'كم من التيار تعطي البطارية عندئذ؟',
  bulb: { more: 'أقوى', same: 'كما هي تمامًا', less: 'أضعف', none: 'ينطفئ' }, battery: { more: 'أكثر', same: 'المقدار نفسه', less: 'أقل', none: 'لا شيء' },
  bulbDoes: { more: (n) => `يضيء ${n} بقوة أكبر.`, same: (n) => `يضيء ${n} كما كان تمامًا.`, less: (n) => `يضيء ${n} بشكل أضعف.`, none: (n) => `ينطفئ ${n}.` },
  batteryDoes: { more: 'تعطي البطارية تيارًا أكبر.', same: 'تعطي البطارية التيار نفسه.', less: 'تعطي البطارية تيارًا أقل.', none: 'لا تعطي البطارية أي تيار.' },
  why: {
    cut: (w) => `في مسار ${w.ask} فجوة الآن. يحتاج التيار إلى طريق كامل، لذلك لا يمر شيء هناك.`,
    around: (w) => `السلك العاري لا يعيق التيار أبدًا، فيمر كله من خلاله. ولا يبقى شيء لـ ${w.ask}.`,
    own: (w) => `لـ ${w.ask} مسار خاص إلى البطارية، ويحصل على ${w.volts} كاملة قبل التغيير وبعده. ما يحدث على المسار الآخر لا يصل إليه.`,
    longer: (w) => `صار في الطريق مصباح إضافي. فيمر تيار أقل في المسار كله: ${w.from} من قبل، و${w.to} الآن.`,
    shared: (w) => `يتوزع التيار بين ${w.ask} و${w.fresh}. يدخل تيار أكبر قليلًا، لكن نصفه يظل أقل مما كان لـ ${w.ask}: ${w.from} من قبل، و${w.to} الآن.`,
    fewer: (w) => `نقص طريق واحد، فصار المرور أصعب. ويخرج من البطارية تيار أقل: ${w.from} من قبل، و${w.to} الآن.`,
    shorter: (w) => `يتجاوز التيار ${w.part} عبر السلك العاري. لم يبقَ في طريقه إلا ${w.ask}، فيمر أكثر: ${w.from} من قبل، و${w.to} الآن.`,
    helper: (w) => `المرور في طريقين متجاورين أسهل من طريق واحد. لذلك يمر تيار أكبر، وكله يعبر ${w.ask}: ${w.from} من قبل، و${w.to} الآن.`,
    back: (w) => `تعطي البطارية أقل من قبل، لكن ${w.ask} لم يعد يتقاسم مع أحد. كان له النصف، وصار له الكل: ${w.from} من قبل، و${w.to} الآن.`,
    left: (w) => `صار المسار الآخر أصعب، فيمر جزء أكبر من التيار عبر ${w.ask}: ${w.from} من قبل، و${w.to} الآن.`,
    paths: (w) => `يأخذ كل مصباح تياره الخاص، والبطارية تعطيهما معًا: ${w.from} من قبل، و${w.to} الآن. البطارية لا تعطي دائمًا التيار نفسه.`,
  },
  right: 'نعم، بالضبط.', wrong: 'ليس تمامًا.', numbers: 'أظهر الأرقام', again: 'شاهد مرة أخرى', next: 'التالي', finish: 'شاهد النتيجة', step: (i, n) => `${i} من ${n}`,
  over: (r, n) => `خمّنت ${r} من ${n} بشكل صحيح.`, comesBack: 'ستعود الأسئلة الأخرى في المرة القادمة.', allRight: 'أنت ترى التيار في ذهنك.', more: 'خمسة أخرى', lesson: 'شاهد الدرس عن هذا',
  board: 'الدائرة', then: 'ثم', beside: 'وإلى جانبه', burnt: 'محترق', open: 'مفتوح', closed: 'مغلق',
  tap: 'اضغط على جزء من الدائرة لتغيّر شيئًا فيه.', kind: { bulb: (n) => `المصباح ${n}`, switch: (n) => `المفتاح ${n}`, wire: 'سلك عارٍ', resistor: (n) => `المقاومة ${n}` },
  acts: { out: 'فكّ المصباح', in: 'أعد تركيبه', row: 'مصباح بعده', side: 'مصباح إلى جانبه', wire: 'سلك عارٍ حوله', switch: 'مفتاح بعده', open: 'افتحه', close: 'أغلقه', away: 'أزله' },
  full: 'ما لا يمكن الضغط عليه لم يعد له مكان على اللوح.', undo: 'تراجع', restart: 'من البداية', cells: 'البطاريات', cellsLess: 'بطارية أقل', cellsMore: 'بطارية أكثر', cellCount: (n, v) => `${n} × 1.5 V = ${v}`,
  gives: (a) => `تعطي البطارية ${a}.`, short: 'دائرة قصر! أحد الطرق ليس فيه أي مصباح، فلا شيء يعيق التيار. البطارية الحقيقية تسخن إلى حد الخطر. لا تجرّب هذا أبدًا ببطارية حقيقية.', dark: 'لا يمر تيار: ليس هناك طريق كامل.',
  dares: 'هل تستطيع بناء هذا؟', dareDone: 'تم',
  dare: { dimmer: 'مصباحان أو أكثر، كلها ضعيفة بالقدر نفسه', full: 'مصباحان، كل منهما ساطع كمصباح وحده', boss: 'ثلاثة مصابيح، وواحد أقوى من الاثنين الآخرين', onlyOne: 'مفتاح يطفئ مصباحًا بينما يبقى آخر مضيئًا', around: 'مصباح سليم لكنه مطفأ', triple: 'البطارية تعطي ثلاثة أضعاف ما تعطيه لمصباح واحد' },
  done: { dimmer: 'على مسار واحد تتقاسم المصابيح الجهد.', full: 'لكل منهما مسار خاص إلى البطارية.', boss: 'يمر التيار كله عبر مصباح واحد، ثم يتفرع.', onlyOne: 'يقطع المفتاح مساره فقط. هكذا تُمدّ أسلاك البيت.', around: 'السلك العاري يأخذ التيار كله.', triple: 'كل مسار جديد يأخذ تياره الخاص.' },
};

const ru: LightsTexts = {
  modes: { label: 'Что будем делать?', guess: 'Угадать', build: 'Собрать' },
  happens: {
    out: (p) => `Лампочка ${p} перегорает.`, open: () => 'Выключатель размыкается.', row: (p, f) => `Новая лампочка ${f} встаёт на тот же путь, сразу после ${p}.`,
    side: (p, f) => `Новая лампочка ${f} встаёт рядом с ${p}, на свой собственный путь.`, wire: (p) => `Голый провод идёт в обход ${p}, с одной стороны на другую.`,
  },
  askBulb: (n) => `Как ярко тогда будет гореть ${n}?`, askBattery: 'Какой ток тогда даст батарейка?',
  bulb: { more: 'Ярче', same: 'Точно так же', less: 'Слабее', none: 'Погаснет' }, battery: { more: 'Больше', same: 'Такой же', less: 'Меньше', none: 'Никакого' },
  bulbDoes: { more: (n) => `${n} горит ярче.`, same: (n) => `${n} горит точно так же.`, less: (n) => `${n} горит слабее.`, none: (n) => `${n} гаснет.` },
  batteryDoes: { more: 'Батарейка даёт больше тока.', same: 'Батарейка даёт такой же ток.', less: 'Батарейка даёт меньше тока.', none: 'Батарейка не даёт тока.' },
  why: {
    cut: (w) => `На пути через ${w.ask} теперь разрыв. Току нужен целый путь по кругу, поэтому там ничего не течёт.`,
    around: (w) => `Голый провод совсем не мешает току, поэтому весь ток идёт через него. Для ${w.ask} ничего не остаётся.`,
    own: (w) => `У ${w.ask} свой путь к батарейке, и ей достаются все ${w.volts}, и до, и после. То, что происходит на другом пути, до неё не доходит.`,
    longer: (w) => `На пути стало на одну лампочку больше. По всему пути течёт меньше тока: было ${w.from}, стало ${w.to}.`,
    shared: (w) => `Ток делится между ${w.ask} и ${w.fresh}. Приходит немного больше, но половина от этого всё равно меньше, чем было у ${w.ask}: было ${w.from}, стало ${w.to}.`,
    fewer: (w) => `Одним путём меньше, поэтому пройти труднее. Из батарейки выходит меньше тока: было ${w.from}, стало ${w.to}.`,
    shorter: (w) => `Ток обходит ${w.part} по голому проводу. На его пути осталась только ${w.ask}, поэтому течёт больше: было ${w.from}, стало ${w.to}.`,
    helper: (w) => `По двум путям рядом пройти легче, чем по одному. Поэтому тока больше, и весь он идёт через ${w.ask}: было ${w.from}, стало ${w.to}.`,
    back: (w) => `Батарейка даёт меньше, чем раньше, но ${w.ask} больше ни с кем не делится. Была половина, теперь всё: было ${w.from}, стало ${w.to}.`,
    left: (w) => `Другой путь стал труднее, поэтому через ${w.ask} идёт бо́льшая часть тока: было ${w.from}, стало ${w.to}.`,
    paths: (w) => `Каждая лампочка берёт свой ток, и батарейка даёт его обеим: было ${w.from}, стало ${w.to}. Батарейка не всегда даёт один и тот же ток.`,
  },
  right: 'Да, именно так.', wrong: 'Не совсем.', numbers: 'Показать числа', again: 'Посмотреть ещё раз', next: 'Дальше', finish: 'Посмотреть итог', step: (i, n) => `${i} из ${n}`,
  over: (r, n) => `Вы угадали ${r} из ${n}.`, comesBack: 'Остальные вернутся в следующий раз.', allRight: 'Вы видите ток в уме.', more: 'Ещё пять', lesson: 'Посмотреть урок об этом',
  board: 'Цепь', then: 'затем', beside: 'рядом с ней', burnt: 'перегорела', open: 'разомкнут', closed: 'замкнут',
  tap: 'Нажмите на часть цепи, чтобы что-то в ней изменить.', kind: { bulb: (n) => `Лампочка ${n}`, switch: (n) => `Выключатель ${n}`, wire: 'Голый провод', resistor: (n) => `Резистор ${n}` },
  acts: { out: 'Выкрутить', in: 'Вкрутить обратно', row: 'Лампочка после', side: 'Лампочка рядом', wire: 'Провод в обход', switch: 'Выключатель после', open: 'Разомкнуть', close: 'Замкнуть', away: 'Убрать' },
  full: 'То, что нельзя нажать, больше не помещается на доске.', undo: 'Отменить', restart: 'Сначала', cells: 'Батарейки', cellsLess: 'На одну батарейку меньше', cellsMore: 'На одну батарейку больше', cellCount: (n, v) => `${n} × 1,5 В = ${v}`,
  gives: (a) => `Батарейка даёт ${a}.`, short: 'Короткое замыкание! На одном из путей нет ни одной лампочки, и току ничто не мешает. Настоящая батарейка опасно нагреется. Никогда не пробуйте это с настоящей.', dark: 'Ток не течёт: нет целого пути по кругу.',
  dares: 'Получится собрать?', dareDone: 'Готово',
  dare: { dimmer: 'Две лампочки или больше, и все горят одинаково слабо', full: 'Две лампочки, и каждая яркая, как одна сама по себе', boss: 'Три лампочки, и одна ярче двух других', onlyOne: 'Выключатель гасит одну лампочку, а другая горит', around: 'Лампочка исправна, но не горит', triple: 'Батарейка даёт втрое больше, чем для одной лампочки' },
  done: { dimmer: 'На одном пути они делят напряжение.', full: 'У каждой свой путь к батарейке.', boss: 'Весь ток идёт через одну лампочку, а потом делится.', onlyOne: 'Выключатель размыкает только свой путь. Так проведён свет в доме.', around: 'Голый провод забирает весь ток.', triple: 'Каждый новый путь берёт свой ток.' },
};

export const LIGHTS_TEXTS: Record<Locale, LightsTexts> = { en, he, ar, ru };
