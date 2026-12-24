import type { Locale } from '@shared/locales';
import type { Pea } from '@shared/peaGame';

export interface PeaTexts {
  mode: string; modes: { square: string; find: string }; step: (n: number, all: number) => string;
  round: string; wrinkled: string;
  /** The letters read out loud: a screen reader says RR, Rr and rr the same. */
  spell: Record<Pea, string>;
  /** The square */
  ask: string; rule: string; field: (n: number) => string; parents: string; no: string;
  count: (wrinkled: number, of: number) => string; growMany: string; grown: (wrinkled: number, all: number, usual: number) => string; next: string; result: string;
  /** The detective */
  find: string; findBody: string; hidden: string; partner: string; grow: string; more: string; trial: (partner: string) => string; got: (wrinkled: number, all: number) => string;
  say: string; yes: string; not: string; it: (genes: string) => string;
  shown: string; likely: (oneIn: number) => string; guess: string; lucky: string; unlucky: (oneIn: number) => string; blind: string; missed: string; science: string; weak: (oneIn: number) => string; against: string;
  done: (n: number, all: number) => string; squares: string; doneBody: { square: string; find: string }; again: string; toFind: string; toSquare: string; lesson: string;
}

const g = (s: string) => `\u2066${s}\u2069`;

export const PEA_TEXTS: Record<Locale, PeaTexts> = {
  en: {
    mode: 'What to do', modes: { square: 'Fill the square', find: 'Find the hidden letter' }, step: (n, all) => `${n} of ${all}`,
    round: 'round', wrinkled: 'wrinkled', spell: { RR: 'two big R', Rr: 'a big R and a small r', rr: 'two small r' },
    ask: 'What can their children get?', rule: 'One letter from above, one from the side. R wins: with an R the pea is round.', field: (n) => `Field ${n}`, parents: 'The parents', no: 'Not that one. Take the letter above this field and the letter beside it.',
    count: (w, of) => (w === 0 ? 'None of them is wrinkled.' : w === of ? 'All of them are wrinkled.' : `${w} of ${of} ${w === 1 ? 'is' : 'are'} wrinkled.`), growMany: 'Grow 12 peas',
    grown: (w, all, u) => `${w === 0 ? 'None' : w} of ${all} ${w > 1 ? 'are' : 'is'} wrinkled. The square says ${u}${w === u ? '. Exactly!' : ' on average, but every pea is a new throw of the dice.'}`, next: 'Next', result: 'Finish',
    find: 'This pea is round. Is there an r hiding in it?', findBody: 'You can’t see it. But you can choose a partner and look at the children.', hidden: 'A round pea, one letter hidden', partner: 'Choose a partner', grow: 'Grow 4 peas', more: '4 more', trial: (p) => `With ${p}`, got: (w, all) => (w === 0 ? `all ${all} round` : `${w} of ${all} wrinkled`),
    say: 'What do you say?', yes: 'Right!', not: 'It fooled you.', it: (x) => `The pea is ${x}.`,
    shown: 'A wrinkled child needs an r from both parents. That proves it.', likely: (n) => `If there were an r, you’d see only round children just once in ${n} times.`,
    guess: 'But you guessed: without any children, nobody can know.', lucky: 'But the children couldn’t tell you: with an RR partner they’re always round.', unlucky: (n) => `The r was there, but it never came through. That happens once in ${n} times. More children make you surer.`,
    blind: 'Round children alone can’t tell when the partner always gives an R. Try a wrinkled partner.', missed: 'There was a wrinkled child: it got one r from each parent.',
    science: 'That’s rare enough: scientists decide like this too.', weak: (n) => `But one time in ${n}, an r stays hidden just like that. More children would make you surer.`, against: 'But the round children spoke against it, so that was a lucky guess.', squares: 'All four squares are full',
    done: (n, all) => `${n} of ${all} found out`, doneBody: { square: 'Two letters from each side, four fields. That’s all the magic behind three to one.', find: 'A wrinkled partner shows the most, because it only ever gives an r. Farmers and scientists call it a test cross.' }, again: 'Once more', toFind: 'Now find the hidden letter', toSquare: 'Fill the square', lesson: 'Watch the lesson',
  },
  he: {
    mode: 'מה עושים', modes: { square: 'ממלאים את הריבוע', find: 'מוצאים את האות הנסתרת' }, step: (n, all) => `${n} מתוך ${all}`,
    round: 'עגול', wrinkled: 'מקומט', spell: { RR: 'שתי R גדולות', Rr: 'R גדולה ו־r קטנה', rr: 'שתי r קטנות' },
    ask: 'מה הצאצאים שלהם יכולים לקבל?', rule: 'אות אחת מלמעלה ואות אחת מהצד. R שולטת: עם R האפון עגול.', field: (n) => `משבצת ${n}`, parents: 'ההורים', no: 'לא זה. לוקחים את האות שמעל המשבצת ואת האות שלצידה.',
    count: (w, of) => (w === 0 ? 'אף אחד מהם לא מקומט.' : w === of ? 'כולם מקומטים.' : w === 1 ? `אחד מתוך ${of} מקומט.` : `${w} מתוך ${of} מקומטים.`), growMany: 'לגדל 12 אפונים',
    grown: (w, all, u) => `${w === 0 ? `אף אחד מתוך ${all} לא מקומט` : w === 1 ? `אחד מתוך ${all} מקומט` : `${w} מתוך ${all} מקומטים`}. לפי הריבוע: ${u}${w === u ? '. בדיוק!' : ', בממוצע. כל אפון הוא הטלה חדשה.'}`, next: 'הלאה', result: 'לסיום',
    find: 'האפון הזה עגול. האם מסתתרת בו r?', findBody: 'אי אפשר לראות. אבל אפשר לבחור בן זוג ולהסתכל על הצאצאים.', hidden: 'אפון עגול עם אות נסתרת', partner: 'בוחרים בן זוג', grow: 'לגדל 4 אפונים', more: 'עוד 4', trial: (p) => `עם ${g(p)}`, got: (w, all) => (w === 0 ? `כל ה־${all} עגולים` : w === 1 ? `אחד מתוך ${all} מקומט` : `${w} מתוך ${all} מקומטים`),
    say: 'מה המסקנה?', yes: 'נכון!', not: 'הוא הצליח להטעות.', it: (x) => `האפון הוא ${g(x)}.`,
    shown: 'צאצא מקומט צריך r משני ההורים. זו הוכחה.', likely: (n) => `אילו הייתה בו r, רק פעם אחת ב־${n} היו יוצאים כולם עגולים.`,
    guess: 'אבל זה היה ניחוש: בלי צאצאים אי אפשר לדעת.', lucky: 'אבל הצאצאים לא יכלו לגלות: עם בן זוג RR הם תמיד עגולים.', unlucky: (n) => `ה־r הייתה שם, אבל לא עברה הלאה. זה קורה פעם אחת ב־${n}. ככל שיש יותר צאצאים, בטוחים יותר.`,
    blind: 'צאצאים עגולים לא מגלים דבר כשבן הזוג תמיד נותן R. כדאי לנסות בן זוג מקומט.', missed: 'היה שם צאצא מקומט: הוא קיבל r אחת מכל הורה.',
    science: 'זה מספיק נדיר: כך מחליטים גם מדענים.', weak: (n) => `אבל פעם אחת ב־${n} r נשארת נסתרת בדיוק כך. עם עוד צאצאים בטוחים יותר.`, against: 'אבל הצאצאים העגולים רמזו להפך, אז זה היה ניחוש מוצלח.', squares: 'כל ארבעת הריבועים מלאים',
    done: (n, all) => `${n} מתוך ${all} פוענחו`, doneBody: { square: 'שתי אותיות מכל צד, ארבע משבצות. זה כל הסוד של שלוש לאחת.', find: 'בן זוג מקומט מגלה הכי הרבה, כי הוא תמיד נותן r. חקלאים ומדענים קוראים לזה הכלאת מבחן.' }, again: 'שוב', toFind: 'עכשיו מוצאים את האות הנסתרת', toSquare: 'למלא את הריבוע', lesson: 'לצפות בשיעור',
  },
  ar: {
    mode: 'ماذا نفعل', modes: { square: 'املأ المربع', find: 'اكتشف الحرف المخفي' }, step: (n, all) => `${n} من ${all}`,
    round: 'ملساء', wrinkled: 'مجعّدة', spell: { RR: 'حرفا R كبيران', Rr: 'حرف R كبير وحرف r صغير', rr: 'حرفا r صغيران' },
    ask: 'ماذا يمكن أن يأخذ الأبناء؟', rule: 'حرف من الأعلى وحرف من الجانب. R هو السائد: مع R تكون البازلاء ملساء.', field: (n) => `الخانة ${n}`, parents: 'الأبوان', no: 'ليس هذا. خذ الحرف الذي فوق الخانة والحرف الذي بجانبها.',
    count: (w, of) => (w === 0 ? 'لا توجد بينها مجعّدة.' : w === of ? 'كلها مجعّدة.' : w === 1 ? `واحدة من ${of} مجعّدة.` : `${w} من ${of} مجعّدة.`), growMany: 'ازرع 12 حبة',
    grown: (w, all, u) => `${w === 0 ? `لا توجد مجعّدة بين ${all}` : w === 1 ? `واحدة من ${all} مجعّدة` : `${w} من ${all} مجعّدة`}. المربع يقول ${u}${w === u ? '. تمامًا!' : ' في المتوسط. كل حبة رمية نرد جديدة.'}`, next: 'التالي', result: 'إنهاء',
    find: 'هذه الحبة ملساء. هل يختبئ فيها r؟', findBody: 'لا يمكنك أن تراه. لكن يمكنك أن تختار شريكًا وتنظر إلى الأبناء.', hidden: 'حبة ملساء فيها حرف مخفي', partner: 'اختر شريكًا', grow: 'ازرع 4 حبات', more: '4 أخرى', trial: (p) => `مع ${g(p)}`, got: (w, all) => (w === 0 ? `كل الـ${all} ملساء` : w === 1 ? `واحدة من ${all} مجعّدة` : `${w} من ${all} مجعّدة`),
    say: 'ما رأيك؟', yes: 'صحيح!', not: 'لقد خدعتك.', it: (x) => `الحبة هي ${g(x)}.`,
    shown: 'الحبة المجعّدة تحتاج إلى r من كلا الأبوين. هذا دليل قاطع.', likely: (n) => `لو كان فيها r، لخرج كل الأبناء ملسًا مرة واحدة فقط من ${n}.`,
    guess: 'لكنه كان تخمينًا: بلا أبناء لا يمكن لأحد أن يعرف.', lucky: 'لكن الأبناء لم يستطيعوا إخبارك: مع شريك RR يكونون ملسًا دائمًا.', unlucky: (n) => `كان r موجودًا لكنه لم ينتقل. يحدث هذا مرة من ${n}. كلما زاد الأبناء زاد اليقين.`,
    blind: 'الأبناء الملس لا يكشفون شيئًا إذا كان الشريك يعطي R دائمًا. جرّب شريكًا مجعّدًا.', missed: 'كانت بينها حبة مجعّدة: أخذت r من كل واحد من الأبوين.',
    science: 'هذا نادر بما يكفي: هكذا يقرر العلماء أيضًا.', weak: (n) => `لكن مرة من ${n} يبقى r مخفيًا هكذا تمامًا. المزيد من الأبناء يزيدك يقينًا.`, against: 'لكن الأبناء الملس أشاروا إلى العكس، فكان تخمينًا محظوظًا.', squares: 'امتلأت المربعات الأربعة',
    done: (n, all) => `اكتشفت ${n} من ${all}`, doneBody: { square: 'حرفان من كل جانب وأربع خانات. هذا كل سرّ «ثلاثة إلى واحد».', find: 'الشريك المجعّد يكشف أكثر من غيره لأنه يعطي r دائمًا. يسمّيه المزارعون والعلماء التلقيح الاختباري.' }, again: 'مرة أخرى', toFind: 'الآن اكتشف الحرف المخفي', toSquare: 'املأ المربع', lesson: 'شاهد الدرس',
  },
  ru: {
    mode: 'Что делать', modes: { square: 'Решётка', find: 'Скрытая буква' }, step: (n, all) => `${n} из ${all}`,
    round: 'гладкая', wrinkled: 'морщинистая', spell: { RR: 'две большие R', Rr: 'большая R и маленькая r', rr: 'две маленькие r' },
    ask: 'Что могут получить потомки?', rule: 'Одна буква сверху, одна сбоку. R сильнее: если есть R, горошина гладкая.', field: (n) => `Клетка ${n}`, parents: 'Родители', no: 'Не то. Возьмите букву над этой клеткой и букву сбоку от неё.',
    count: (w, of) => (w === 0 ? 'Среди них нет морщинистых.' : w === of ? 'Все они морщинистые.' : `Морщинистых: ${w} из ${of}.`), growMany: 'Вырастить 12 горошин',
    grown: (w, all, u) => `Морщинистых: ${w} из ${all}. По решётке должно быть ${u}${w === u ? '. Точно!' : ' в среднем. Каждая горошина — новый бросок.'}`, next: 'Дальше', result: 'Закончить',
    find: 'Эта горошина гладкая. Скрывается ли в ней r?', findBody: 'Увидеть это нельзя. Но можно выбрать ей пару и посмотреть на потомков.', hidden: 'Гладкая горошина, одна буква скрыта', partner: 'Выберите пару', grow: 'Вырастить 4 горошины', more: 'Ещё 4', trial: (p) => `С ${p}`, got: (w, all) => (w === 0 ? `все ${all} гладкие` : `морщинистых ${w} из ${all}`),
    say: 'Ваш вывод?', yes: 'Верно!', not: 'Она вас обманула.', it: (x) => `Эта горошина — ${x}.`,
    shown: 'Морщинистому потомку нужна r от обоих родителей. Это доказательство.', likely: (n) => `Если бы в ней была r, все потомки вышли бы гладкими лишь в одном случае из ${n}.`,
    guess: 'Но это была догадка: без потомков знать нельзя.', lucky: 'Но потомки не могли этого показать: с парой RR они всегда гладкие.', unlucky: (n) => `Буква r была, но ни разу не передалась. Так бывает в одном случае из ${n}. Чем больше потомков, тем больше уверенность.`,
    blind: 'Гладкие потомки ничего не говорят, если пара всегда даёт R. Попробуйте морщинистую пару.', missed: 'Один потомок был морщинистым: он получил по r от каждого родителя.',
    science: 'Это достаточно редко: так решают и учёные.', weak: (n) => `Но в одном случае из ${n} буква r остаётся скрытой именно так. Чем больше потомков, тем больше уверенность.`, against: 'Но гладкие потомки говорили об обратном, так что это была удачная догадка.', squares: 'Все четыре решётки заполнены',
    done: (n, all) => `Разгадано: ${n} из ${all}`, doneBody: { square: 'По две буквы с каждой стороны, четыре клетки. Вот и весь секрет «три к одному».', find: 'Морщинистая пара показывает больше всего, потому что всегда даёт r. Это называется анализирующее скрещивание.' }, again: 'Ещё раз', toFind: 'Теперь найти скрытую букву', toSquare: 'Заполнить решётку', lesson: 'Посмотреть урок',
  },
};
