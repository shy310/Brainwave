// A sixteenth lesson that comes with the app, for about grade 6 to 12: what a price does, and why tickets are gone in a minute.
// It shows what a market looks like here, and gives the AI a model for its own.
// Most students mix up "the price changed" with "people changed their minds": docs/nonstop/RESEARCH.md, "Cycle 93".
import type { Locale } from '../locales.js';
import type { LessonDraft } from './lessons.js';

type Ask = [heading: string, prompt: string, options: [string, string, string], say: string, replies: [string, string, string]];
interface Words {
  title: string; fans: string; seats: string;
  hook: [chapter: string, heading: string, text: string, say: string];
  room: [chapter: string, heading: string, say: string];
  five: Ask;
  find: [chapter: string, heading: string, say: string];
  mind: Ask;
  famous: [chapter: string, heading: string, say: string];
  bigger: Ask;
  hall: [chapter: string, heading: string, say: string];
  two: [chapter: string, heading: string, price: string, minds: string, a: [string, string], b: [string, string], c: [string, string], say: string];
  fair: [chapter: string, heading: string, cheap: string, dear: string, both: string, say: string];
  recap: [chapter: string, heading: string, a: string, b: string, c: string, say: string];
  cards: { front: string; back: string }[];
}

const FANS = '10 9 8 7 6 5 4 3', FAMOUS = '13 12 11 10 9 8 7 6', FOUR = '0 0 0 0', SIX = '0 0 0 0 0 0';

const lesson = (w: Words): LessonDraft => {
  const fans = { id: 'buyers', text: FANS, note: w.fans }, famous = { id: 'buyers', text: FAMOUS, note: w.fans }, four = { id: 'sellers', text: FOUR, note: w.seats };
  return {
    title: w.title,
    scenes: [
      { kind: 'hook', chapter: w.hook[0], heading: w.hook[1], items: [{ id: 'show', icon: 'music', text: w.hook[2] }], say: w.hook[3] },
      { kind: 'market', chapter: w.room[0], heading: w.room[1], items: [fans, four], say: w.room[2] },
      { kind: 'question', heading: w.five[0], keep: true, say: w.five[3], question: { prompt: w.five[1], options: w.five[2], replies: w.five[4], correctIndex: 0, check: 'market short 5' } },
      { kind: 'market', chapter: w.find[0], heading: w.find[1], items: [fans, four], say: w.find[2] },
      { kind: 'question', heading: w.mind[0], keep: true, say: w.mind[3], question: { prompt: w.mind[1], options: w.mind[2], replies: w.mind[4], correctIndex: 0 } },
      { kind: 'market', chapter: w.famous[0], heading: w.famous[1], items: [famous, four, { id: 'buyersbefore', text: FANS }], say: w.famous[2] },
      { kind: 'question', heading: w.bigger[0], keep: true, say: w.bigger[3], question: { prompt: w.bigger[1], options: w.bigger[2], replies: w.bigger[4], correctIndex: 0 } },
      { kind: 'market', chapter: w.hall[0], heading: w.hall[1], items: [famous, { id: 'sellers', text: SIX, note: w.seats }, { id: 'sellersbefore', text: FOUR }], say: w.hall[2] },
      { kind: 'compare', chapter: w.two[0], heading: w.two[1], columns: [w.two[2], w.two[3]], items: [{ id: 'x1', text: w.two[4][0], note: w.two[4][1] }, { id: 'x2', text: w.two[5][0], note: w.two[5][1] }, { id: 'x3', text: w.two[6][0], note: w.two[6][1] }], say: w.two[7] },
      { kind: 'list', chapter: w.fair[0], heading: w.fair[1], items: [{ id: 'cheap', icon: 'runner', text: w.fair[2] }, { id: 'dear', icon: 'coin', text: w.fair[3] }, { id: 'both', icon: 'scales', text: w.fair[4] }], say: w.fair[5] },
      { kind: 'recap', chapter: w.recap[0], heading: w.recap[1], items: [{ id: 'r1', text: w.recap[2] }, { id: 'r2', text: w.recap[3] }, { id: 'r3', text: w.recap[4] }], say: w.recap[5] },
    ],
    cards: w.cards,
  };
};

const en: Words = {
  title: 'Why are the tickets gone in a minute?', fans: 'Want a seat', seats: 'Seats',
  hook: ['The puzzle', 'Gone in a minute', 'Why does that happen again and again?',
    '{show} Your favourite singer is coming to town. You’re ready, finger on the button. And one minute later: sold out! Half of your friends got nothing. That isn’t bad luck. It was decided the moment somebody wrote a price on the ticket.'],
  room: ['Eight fans', 'Four seats, eight fans',
    '{buyers} Here are eight fans. Each face stands as high as the most that person would pay. The first would give ten coins, the last only three. {sellers} And here are the seats. It’s a tiny room, so there are four. {p3} Now the ticket costs three coins. That’s fine for all eight, but there are only four seats. So four fans go home without one.'],
  five: ['Your turn', 'The ticket costs 5 coins now. How many fans go without?', ['2', '4', '0'],
    'So let’s raise the price to five coins. How many fans want a seat and don’t get one?',
    ['Six fans would still pay five. There are four seats, so two go without.', 'That was at three coins. Who drops out when the ticket costs five?', 'Count the faces at five or higher. Are there really only four?']],
  find: ['The right price', 'One price fits exactly',
    '{buyers} {sellers} {p5} At five coins, two fans go without. {p10} What about ten? Oh dear. Only one fan comes, and three seats stay empty. {p7} And at seven? Four fans, four seats. It fits exactly! In economics this is called the equilibrium price: nobody who would pay it goes without, and nothing is left over.'],
  mind: ['Look closely', 'The price went from 3 to 7. What changed?', ['Only how many fans buy', 'How much the fans like the show', 'How many seats there are'],
    'The price went from three coins up to seven. So what really changed?',
    ['Every face is still where it was. We only looked at another place on the same line.', 'Did any of the faces move? The first one would still give ten coins.', 'Count the seats: four at every price. The room didn’t grow.']],
  famous: ['She gets famous', 'Now the line itself moves',
    '{sellers} {buyersbefore} Then her song is played everywhere. {buyers} Now each fan would give three coins more than before. See that? This time the faces really moved, and the whole line with them. The dashed line shows where it was. {p7} The old price doesn’t fit any more: seven fans want a seat. {p10} Now it takes ten coins until it fits.'],
  bigger: ['What do you think?', 'She moves to a room with 6 seats. The price that fits exactly will be…', ['lower', 'higher', 'the same'],
    'And then she moves to a bigger room, with six seats. What happens to the price that fits exactly?',
    ['Two more seats need two more fans, and those only come when it’s cheaper.', 'At a higher price even fewer fans come. Who would sit in the new seats?', 'At ten coins only four fans come. Then two of the new seats stay empty.']],
  hall: ['A bigger room', 'More seats, a lower price',
    '{buyers} {sellersbefore} {sellers} Six seats now. {p10} At ten coins, two of them stay empty. {p8} At eight, two more fans come in, and it fits again. So when there’s more of something, and people want it just as much, its price goes down.'],
  two: ['Two different things', 'Did the price change, or the minds?', 'Another price', 'Other minds',
    ['The line stays', 'The whole line moves'], ['More or fewer people buy', 'Every price gets a new answer'], ['A sale', 'She gets famous'],
    'Most people mix up two things here. {x1} When only the price changes, the line stays where it is. {x2} You just meet more people on it, or fewer. {x3} A sale is like that. But when she gets famous, the minds change, and the whole line moves.'],
  fair: ['And is it fair?', 'Who gets the seats?', 'Cheap: the fastest get them', 'Dear: those who can pay', 'Four seats, either way',
    'So why do many singers still sell their tickets too cheaply? Often on purpose! {cheap} When tickets are cheap, the fastest get them. {dear} When they’re dear, those who can pay the most. {both} But there are four seats either way. The graph tells you what happens. What’s fair is something people have to decide.'],
  recap: ['To remember', 'Gone in a minute: now you know why', 'Too cheap: some go without', 'Too dear: some is left over', 'New price: same line. New minds: new line',
    'So why are the tickets gone in a minute? {r1} Because at that price, far more people want one than there are seats. {r2} If the price is too high, seats stay empty. {r3} And remember: a new price is only another place on the line. The line itself moves when people change their minds.'],
  cards: [
    { front: 'What is the equilibrium price?', back: 'The price at which as much is wanted as is for sale: nobody who would pay it goes without, and nothing is left over.' },
    { front: 'Only the price of something changes. What happens to its demand curve?', back: 'Nothing: you move along the same curve. It shifts only when people want more or less at every price.' },
    { front: 'There is more of something for sale and people want it as much as before. What happens to its price?', back: 'It goes down, because more buyers are needed and they only come at a lower price.' },
  ],
};

const he: Words = {
  title: 'למה הכרטיסים נגמרים תוך דקה?', fans: 'רוצים מקום', seats: 'מקומות',
  hook: ['החידה', 'נגמר תוך דקה', 'למה זה קורה שוב ושוב?',
    '{show} הזמרת שאתם הכי אוהבים מגיעה לעיר. אתם מוכנים, האצבע על הכפתור. ודקה אחר כך: אזלו הכרטיסים! חצי מהחברים שלכם נשארו בלי. זה לא מזל רע. זה הוחלט ברגע שמישהו כתב מחיר על הכרטיס.'],
  room: ['שמונה מעריצים', 'ארבעה מקומות, שמונה מעריצים',
    '{buyers} הנה שמונה מעריצים. כל פרצוף עומד בגובה הסכום הכי גדול שהוא מוכן לשלם. הראשון ייתן עשרה מטבעות, האחרון רק שלושה. {sellers} והנה המקומות. האולם קטנטן, אז יש רק ארבעה. {p3} עכשיו הכרטיס עולה שלושה מטבעות. זה מתאים לכל השמונה, אבל יש רק ארבעה מקומות. אז ארבעה מעריצים חוזרים הביתה בלי כרטיס.'],
  five: ['תורכם', 'עכשיו הכרטיס עולה 5 מטבעות. כמה מעריצים נשארים בלי?', ['2', '4', '0'],
    'אז נעלה את המחיר לחמישה מטבעות. כמה מעריצים רוצים מקום ולא מקבלים?',
    ['שישה מעריצים עדיין מוכנים לשלם חמישה. יש ארבעה מקומות, אז שניים נשארים בלי.', 'זה היה כשהמחיר היה שלושה. מי מוותר כשהכרטיס עולה חמישה?', 'ספרו את הפרצופים בגובה חמש ומעלה. באמת יש רק ארבעה?']],
  find: ['המחיר הנכון', 'מחיר אחד מתאים בדיוק',
    '{buyers} {sellers} {p5} בחמישה מטבעות, שני מעריצים נשארים בלי. {p10} ומה עם עשרה? אוי. רק מעריץ אחד בא, ושלושה מקומות נשארים ריקים. {p7} ובשבעה? ארבעה מעריצים, ארבעה מקומות. מתאים בדיוק! בכלכלה קוראים לזה מחיר שיווי המשקל: מי שמוכן לשלם אותו לא נשאר בלי, ושום דבר לא נשאר מיותר.'],
  mind: ['להסתכל היטב', 'המחיר עלה מ־3 ל־7. מה השתנה?', ['רק כמה מעריצים קונים', 'כמה המעריצים אוהבים את ההופעה', 'כמה מקומות יש'],
    'המחיר עלה משלושה מטבעות לשבעה. אז מה באמת השתנה?',
    ['כל פרצוף עומד בדיוק איפה שעמד. רק הסתכלנו על מקום אחר באותו קו.', 'האם אחד הפרצופים זז? הראשון עדיין ייתן עשרה מטבעות.', 'ספרו את המקומות: ארבעה בכל מחיר. האולם לא גדל.']],
  famous: ['היא מתפרסמת', 'עכשיו הקו עצמו זז',
    '{sellers} {buyersbefore} ואז השיר שלה מתנגן בכל מקום. {buyers} עכשיו כל מעריץ מוכן לתת שלושה מטבעות יותר מקודם. ראיתם? הפעם הפרצופים באמת זזו, וכל הקו איתם. הקו המקווקו מראה איפה הוא היה. {p7} המחיר הישן כבר לא מתאים: שבעה מעריצים רוצים מקום. {p10} עכשיו צריך עשרה מטבעות כדי שזה יתאים.'],
  bigger: ['מה דעתכם?', 'היא עוברת לאולם עם 6 מקומות. המחיר שמתאים בדיוק יהיה…', ['נמוך יותר', 'גבוה יותר', 'אותו מחיר'],
    'ואז היא עוברת לאולם גדול יותר, עם שישה מקומות. מה קורה למחיר שמתאים בדיוק?',
    ['לשני מקומות נוספים צריך עוד שני מעריצים, והם באים רק כשזול יותר.', 'במחיר גבוה יותר באים עוד פחות מעריצים. מי יֵשב במקומות החדשים?', 'בעשרה מטבעות באים רק ארבעה מעריצים. אז שני המקומות החדשים נשארים ריקים.']],
  hall: ['אולם גדול יותר', 'יותר מקומות, מחיר נמוך יותר',
    '{buyers} {sellersbefore} {sellers} עכשיו יש שישה מקומות. {p10} בעשרה מטבעות, שניים מהם נשארים ריקים. {p8} בשמונה נכנסים עוד שני מעריצים, ושוב זה מתאים. אז כשיש יותר ממשהו, ואנשים רוצים אותו באותה מידה, המחיר שלו יורד.'],
  two: ['שני דברים שונים', 'השתנה המחיר, או הרצון?', 'מחיר אחר', 'רצון אחר',
    ['הקו נשאר במקום', 'כל הקו זז'], ['יותר או פחות אנשים קונים', 'לכל מחיר יש תשובה חדשה'], ['מבצע בחנות', 'הזמרת מתפרסמת'],
    'רוב האנשים מבלבלים כאן בין שני דברים. {x1} כשרק המחיר משתנה, הקו נשאר במקום. {x2} פשוט פוגשים עליו יותר אנשים, או פחות. {x3} ככה זה במבצע. אבל כשהיא מתפרסמת, הרצון של האנשים משתנה, וכל הקו זז.'],
  fair: ['וזה הוגן?', 'מי מקבל את המקומות?', 'בזול: הכי מהירים', 'ביוקר: מי שיכול לשלם', 'בכל מקרה ארבעה מקומות',
    'אז למה הרבה זמרים בכל זאת מוכרים כרטיסים בזול מדי? לעיתים קרובות בכוונה! {cheap} כשהכרטיסים זולים, הכי מהירים מקבלים אותם. {dear} כשהם יקרים, מקבלים מי שיכולים לשלם הכי הרבה. {both} אבל בכל מקרה יש ארבעה מקומות. הגרף מספר מה קורה. מה הוגן, זה משהו שאנשים צריכים להחליט.'],
  recap: ['לזכור', 'נגמר תוך דקה: עכשיו ברור למה', 'זול מדי: יש מי שנשאר בלי', 'יקר מדי: נשאר מיותר', 'מחיר חדש: אותו קו. רצון חדש: קו חדש',
    'אז למה הכרטיסים נגמרים תוך דקה? {r1} כי במחיר הזה, הרבה יותר אנשים רוצים כרטיס ממה שיש מקומות. {r2} אם המחיר גבוה מדי, נשארים מקומות ריקים. {r3} ולזכור: מחיר חדש הוא רק מקום אחר על הקו. הקו עצמו זז כשאנשים רוצים יותר, או פחות.'],
  cards: [
    { front: 'מהו מחיר שיווי המשקל?', back: 'המחיר שבו רוצים לקנות בדיוק כמה שיש למכירה: מי שמוכן לשלם אותו לא נשאר בלי, ושום דבר לא נשאר מיותר.' },
    { front: 'רק המחיר של משהו משתנה. מה קורה לעקומת הביקוש שלו?', back: 'כלום: זזים לאורך אותה עקומה. היא עצמה זזה רק כשאנשים רוצים יותר או פחות בכל מחיר.' },
    { front: 'יש יותר ממשהו למכירה, ואנשים רוצים אותו כמו קודם. מה קורה למחיר?', back: 'הוא יורד, כי צריך עוד קונים, והם באים רק במחיר נמוך יותר.' },
  ],
};

const ar: Words = {
  title: 'لماذا تنفد التذاكر في دقيقة؟', fans: 'يريدون مقعدًا', seats: 'المقاعد',
  hook: ['اللغز', 'نفدت في دقيقة', 'لماذا يحدث هذا مرة بعد مرة؟',
    '{show} مغنيتك المفضلة قادمة إلى مدينتك. أنت مستعد، وإصبعك على الزر. وبعد دقيقة واحدة: نفدت التذاكر! ونصف أصدقائك بقوا بلا تذكرة. هذا ليس حظًا سيئًا. لقد تقرّر الأمر لحظة كتب أحدهم سعرًا على التذكرة.'],
  room: ['ثمانية معجبين', 'أربعة مقاعد وثمانية معجبين',
    '{buyers} هؤلاء ثمانية معجبين. كل وجه يقف عند أعلى سعر يقبل صاحبه أن يدفعه. الأول يدفع عشر قطع نقدية، والأخير ثلاثًا فقط. {sellers} وهذه هي المقاعد. القاعة صغيرة جدًا، ففيها أربعة فقط. {p3} الآن سعر التذكرة ثلاث قطع. هذا يناسب الثمانية كلهم، لكن المقاعد أربعة فقط. فيعود أربعة معجبين إلى بيوتهم بلا تذكرة.'],
  five: ['دورك', 'سعر التذكرة الآن 5 قطع نقدية. كم معجبًا يبقى بلا مقعد؟', ['2', '4', '0'],
    'لنرفع السعر إلى خمس قطع. كم معجبًا يريد مقعدًا ولا يحصل عليه؟',
    ['ستة معجبين ما زالوا يقبلون دفع خمس قطع. والمقاعد أربعة، فيبقى اثنان بلا مقعد.', 'كان هذا عند ثلاث قطع. من ينسحب عندما يصبح السعر خمسًا؟', 'عدّ الوجوه التي عند خمسة أو أعلى. هل هي أربعة فقط حقًا؟']],
  find: ['السعر المناسب', 'سعر واحد يناسب تمامًا',
    '{buyers} {sellers} {p5} عند خمس قطع يبقى اثنان بلا مقعد. {p10} وماذا عن عشر؟ يا للأسف. يأتي معجب واحد فقط، وتبقى ثلاثة مقاعد فارغة. {p7} وعند سبع؟ أربعة معجبين وأربعة مقاعد. العدد مناسب تمامًا! في الاقتصاد نسمّي هذا سعر التوازن: من يقبل أن يدفعه لا يبقى بلا شيء، ولا يفيض شيء.'],
  mind: ['انظر جيدًا', 'ارتفع السعر من 3 إلى 7. ما الذي تغيّر؟', ['عدد من يشترون فقط', 'مقدار حب المعجبين للحفل', 'عدد المقاعد'],
    'ارتفع السعر من ثلاث قطع إلى سبع. فما الذي تغيّر حقًا؟',
    ['كل وجه ما زال في مكانه. نحن فقط نظرنا إلى موضع آخر على الخط نفسه.', 'هل تحرّك أي وجه؟ الأول ما زال يقبل أن يدفع عشر قطع.', 'عدّ المقاعد: أربعة عند كل سعر. القاعة لم تكبر.']],
  famous: ['صارت مشهورة', 'الآن يتحرك الخط نفسه',
    '{sellers} {buyersbefore} ثم انتشرت أغنيتها في كل مكان. {buyers} صار كل معجب يقبل أن يدفع ثلاث قطع أكثر من قبل. هل رأيت؟ هذه المرة تحركت الوجوه فعلًا، وتحرك معها الخط كله. الخط المتقطع يُظهر أين كان. {p7} السعر القديم لم يعد مناسبًا: سبعة معجبين يريدون مقعدًا. {p10} الآن نحتاج إلى عشر قطع حتى يتساوى العددان.'],
  bigger: ['ما رأيك؟', 'انتقلت إلى قاعة فيها 6 مقاعد. السعر المناسب تمامًا سيكون…', ['أقل', 'أعلى', 'السعر نفسه'],
    'ثم تنتقل إلى قاعة أكبر فيها ستة مقاعد. ماذا يحدث للسعر المناسب تمامًا؟',
    ['مقعدان إضافيان يحتاجان إلى معجبَين آخرين، وهما لا يأتيان إلا إذا قلّ السعر.', 'عند سعر أعلى يأتي معجبون أقل. فمن سيجلس في المقاعد الجديدة؟', 'عند عشر قطع يأتي أربعة معجبين فقط. فيبقى المقعدان الجديدان فارغين.']],
  hall: ['قاعة أكبر', 'مقاعد أكثر، سعر أقل',
    '{buyers} {sellersbefore} {sellers} صارت المقاعد ستة. {p10} عند عشر قطع يبقى اثنان منها فارغين. {p8} وعند ثمانٍ يدخل معجبان آخران، ويتساوى العددان من جديد. إذن عندما يكثر الشيء، ويبقى الناس يريدونه بالقدر نفسه، ينخفض سعره.'],
  two: ['أمران مختلفان', 'هل تغيّر السعر أم رغبة الناس؟', 'سعر آخر', 'رغبة أخرى',
    ['الخط يبقى مكانه', 'الخط كله يتحرك'], ['يشتري ناس أكثر أو أقل', 'لكل سعر جواب جديد'], ['تخفيضات في متجر', 'المغنية صارت مشهورة'],
    'أكثر الناس يخلطون هنا بين أمرين. {x1} عندما يتغير السعر وحده، يبقى الخط في مكانه. {x2} نحن فقط نلتقي عليه بناس أكثر، أو أقل. {x3} هكذا تكون التخفيضات. لكن عندما تصبح المغنية مشهورة، تتغير رغبة الناس، ويتحرك الخط كله.'],
  fair: ['وهل هذا عادل؟', 'من يحصل على المقاعد؟', 'رخيصة: للأسرع', 'غالية: لمن يستطيع الدفع', 'أربعة مقاعد في الحالتين',
    'فلماذا يبيع كثير من المغنين تذاكرهم بسعر أقل من اللازم؟ كثيرًا ما يكون ذلك عن قصد! {cheap} عندما تكون التذاكر رخيصة، يحصل عليها الأسرع. {dear} وعندما تكون غالية، يحصل عليها من يستطيع أن يدفع أكثر. {both} لكن المقاعد أربعة في الحالتين. الرسم يخبرك بما يحدث. أما ما هو عادل، فهذا يقرره الناس.'],
  recap: ['للتذكّر', 'نفدت في دقيقة: الآن تعرف السبب', 'رخيص جدًا: يبقى بعضهم بلا شيء', 'غالٍ جدًا: يفيض بعضه', 'سعر جديد: الخط نفسه. رغبة جديدة: خط جديد',
    'فلماذا تنفد التذاكر في دقيقة؟ {r1} لأن من يريدونها بهذا السعر أكثر بكثير من المقاعد. {r2} وإذا كان السعر أعلى من اللازم، بقيت مقاعد فارغة. {r3} وتذكّر: السعر الجديد ليس إلا موضعًا آخر على الخط. أما الخط نفسه فيتحرك عندما تتغير رغبة الناس.'],
  cards: [
    { front: 'ما هو سعر التوازن؟', back: 'السعر الذي تتساوى عنده الكمية المطلوبة والكمية المعروضة: من يقبل أن يدفعه لا يبقى بلا شيء، ولا يفيض شيء.' },
    { front: 'تغيّر سعر شيء فقط. ماذا يحدث لمنحنى الطلب عليه؟', back: 'لا شيء: ننتقل على المنحنى نفسه. وهو يتحرك فقط عندما يريد الناس أكثر أو أقل عند كل سعر.' },
    { front: 'زاد المعروض من شيء، والناس يريدونه كما من قبل. ماذا يحدث لسعره؟', back: 'ينخفض، لأننا نحتاج إلى مشترين أكثر، وهم لا يأتون إلا بسعر أقل.' },
  ],
};

const ru: Words = {
  title: 'Почему билеты исчезают за минуту?', fans: 'Хотят место', seats: 'Места',
  hook: ['Загадка', 'Раскупили за минуту', 'Почему так бывает снова и снова?',
    '{show} Ваша любимая певица приезжает в город. Вы готовы, палец на кнопке. А через минуту: билетов нет! Половина ваших друзей осталась ни с чем. И это не невезение. Всё решилось в ту минуту, когда на билете написали цену.'],
  room: ['Восемь поклонников', 'Четыре места, восемь поклонников',
    '{buyers} Вот восемь поклонников. Каждое лицо стоит на высоте самой большой цены, которую этот человек готов отдать. Первый отдаст десять монет, последний только три. {sellers} А вот места. Зал крошечный, их всего четыре. {p3} Пусть билет стоит три монеты. Это устраивает всех восьмерых, но мест только четыре. Значит, четверо уйдут без билета.'],
  five: ['Ваш ход', 'Теперь билет стоит 5 монет. Скольким не хватит места?', ['2', '4', '0'],
    'Поднимем цену до пяти монет. Сколько поклонников хотят место, но не получат его?',
    ['Пять монет готовы отдать шестеро. Мест четыре, значит, двоим не хватит.', 'Так было при цене три монеты. Кто откажется, когда билет стоит пять?', 'Посчитайте лица на высоте пять и выше. Их и правда только четыре?']],
  find: ['Подходящая цена', 'Одна цена подходит точно',
    '{buyers} {sellers} {p5} При пяти монетах двоим не хватает места. {p10} А если десять? Увы. Приходит один человек, и три места пустуют. {p7} А при семи? Четыре поклонника, четыре места. Ровно поровну! В экономике это называют равновесной ценой: тому, кто готов её заплатить, место достанется, и ничего лишнего не останется.'],
  mind: ['Посмотрите внимательно', 'Цена выросла с 3 до 7. Что изменилось?', ['Только число покупателей', 'То, как сильно людям нравится концерт', 'Число мест в зале'],
    'Цена выросла с трёх монет до семи. Так что же изменилось на самом деле?',
    ['Каждое лицо осталось там, где было. Мы просто посмотрели на другое место той же линии.', 'Разве хоть одно лицо сдвинулось? Первый по-прежнему отдаст десять монет.', 'Посчитайте места: при любой цене их четыре. Зал не вырос.']],
  famous: ['Она стала знаменитой', 'Теперь сдвигается сама линия',
    '{sellers} {buyersbefore} И вот её песню играют повсюду. {buyers} Теперь каждый готов отдать на три монеты больше, чем раньше. Видите? На этот раз лица действительно сдвинулись, а с ними и вся линия. Пунктир показывает, где она была. {p7} Старая цена больше не подходит: место хотят семеро. {p10} Теперь поровну выходит только при десяти монетах.'],
  bigger: ['Как вы думаете?', 'Она переезжает в зал на 6 мест. Подходящая цена станет…', ['ниже', 'выше', 'такой же'],
    'А потом она переезжает в зал побольше, на шесть мест. Что будет с подходящей ценой?',
    ['На два новых места нужны ещё двое, а они придут, только если станет дешевле.', 'При более высокой цене придёт ещё меньше людей. Кто же сядет на новые места?', 'При десяти монетах приходят только четверо. Тогда два новых места останутся пустыми.']],
  hall: ['Зал побольше', 'Мест больше, цена ниже',
    '{buyers} {sellersbefore} {sellers} Теперь мест шесть. {p10} При десяти монетах два из них пустуют. {p8} При восьми приходят ещё двое, и снова всё сходится. Значит, когда чего-то становится больше, а хотят этого так же сильно, цена падает.'],
  two: ['Две разные вещи', 'Изменилась цена или желание?', 'Другая цена', 'Другое желание',
    ['Линия на месте', 'Сдвигается вся линия'], ['Покупают больше или меньше людей', 'У каждой цены новый ответ'], ['Распродажа', 'Певица стала знаменитой'],
    'Здесь многие путают две вещи. {x1} Когда меняется только цена, линия остаётся на месте. {x2} Просто мы встречаем на ней больше людей или меньше. {x3} Так бывает на распродаже. А когда певица становится знаменитой, меняется само желание, и сдвигается вся линия.'],
  fair: ['А это честно?', 'Кому достанутся места?', 'Дёшево: самым быстрым', 'Дорого: тем, кто может заплатить', 'Мест всё равно четыре',
    'Почему же многие певцы всё-таки продают билеты слишком дёшево? Часто нарочно! {cheap} Когда билеты дешёвые, они достаются самым быстрым. {dear} Когда дорогие, тем, кто может больше заплатить. {both} Но мест в любом случае четыре. График показывает, что произойдёт. А что честно, решают люди.'],
  recap: ['Запомним', 'За минуту: теперь понятно почему', 'Слишком дёшево: кому-то не хватит', 'Слишком дорого: что-то останется', 'Новая цена: та же линия. Новое желание: новая линия',
    'Так почему билеты исчезают за минуту? {r1} Потому что по такой цене желающих гораздо больше, чем мест. {r2} Если цена слишком высокая, места пустуют. {r3} И запомните: новая цена — это просто другое место на линии. Сама линия сдвигается, когда люди хотят чего-то больше или меньше.'],
  cards: [
    { front: 'Что такое равновесная цена?', back: 'Цена, при которой купить хотят ровно столько, сколько продаётся: тому, кто готов её заплатить, хватит, и ничего лишнего не останется.' },
    { front: 'Изменилась только цена товара. Что происходит с кривой спроса?', back: 'Ничего: мы движемся вдоль той же кривой. Сама она сдвигается, только когда при каждой цене хотят больше или меньше.' },
    { front: 'Товара стало больше, а хотят его так же, как раньше. Что будет с ценой?', back: 'Она снизится: нужно больше покупателей, а они придут только при более низкой цене.' },
  ],
};

export const TICKETS_LESSON: Record<Locale, LessonDraft> = { en: lesson(en), he: lesson(he), ar: lesson(ar), ru: lesson(ru) };
/** What the AI sees: a price that moves, and a question that a program can check. */
export const MARKET_EXAMPLE = TICKETS_LESSON.en.scenes.slice(1, 3);
