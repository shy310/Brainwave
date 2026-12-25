// A seventeenth lesson that comes with the app, for about grade 7 up: why a medicine can stop working, and what that has to do with moths.
// It shows what a group that changes looks like here, and gives the AI a model for its own.
// Facts and the wrong ideas it answers: docs/nonstop/RESEARCH.md, "Cycle 97". Every number is counted by herd.ts.
import type { Locale } from '../locales.js';
import type { LessonDraft } from './lessons.js';

type Ask = [heading: string, prompt: string, options: [string, string, string], say: string, replies: [string, string, string]];
interface Words {
  title: string; plain: string; tough: string; light: string; dark: string;
  hook: [chapter: string, heading: string, text: string, say: string];
  meet: [chapter: string, heading: string, say: string];
  four: Ask;
  again: [heading: string, say: string];
  who: Ask;
  proof: [chapter: string, heading: string, a: string, b: string, c: string, say: string];
  moths: [chapter: string, heading: string, say: string];
  trap: [chapter: string, heading: string, sounds: string, is: string, a: [string, string], b: [string, string], c: [string, string], say: string];
  help: [chapter: string, heading: string, a: string, b: string, c: string, say: string];
  recap: [chapter: string, heading: string, a: string, b: string, c: string, say: string];
  cards: { front: string; back: string }[];
}

const lesson = (w: Words): LessonDraft => {
  const first = { id: 'one', text: `N "${w.plain}" 11, R "${w.tough}" 1; left N 2, R 1` };
  return {
    title: w.title,
    scenes: [
      { kind: 'hook', chapter: w.hook[0], heading: w.hook[1], items: [{ id: 'pill', icon: 'pill', text: w.hook[2] }], say: w.hook[3] },
      { kind: 'herd', chapter: w.meet[0], heading: w.meet[1], items: [first], say: w.meet[2] },
      { kind: 'question', heading: w.four[0], keep: true, say: w.four[3], question: { prompt: w.four[1], options: w.four[2], replies: w.four[4], correctIndex: 0, check: 'herd R' } },
      { kind: 'herd', heading: w.again[0], items: [first, { id: 'two', text: 'left N 2, R 4' }], say: w.again[1] },
      { kind: 'question', heading: w.who[0], keep: true, say: w.who[3], question: { prompt: w.who[1], options: w.who[2], replies: w.who[4], correctIndex: 0 } },
      { kind: 'flow', chapter: w.proof[0], heading: w.proof[1], items: [{ id: 'a', text: w.proof[2] }, { id: 'b', text: w.proof[3] }, { id: 'c', text: w.proof[4] }], say: w.proof[5] },
      { kind: 'herd', chapter: w.moths[0], heading: w.moths[1], items: [{ id: 'soot', icon: 'butterfly', text: `L "${w.light}" 9, D "${w.dark}" 3; left L 1, D 2` }], say: w.moths[2] },
      { kind: 'compare', chapter: w.trap[0], heading: w.trap[1], columns: [w.trap[2], w.trap[3]], items: [{ id: 'x1', text: w.trap[4][0], note: w.trap[4][1] }, { id: 'x2', text: w.trap[5][0], note: w.trap[5][1] }, { id: 'x3', text: w.trap[6][0], note: w.trap[6][1] }], say: w.trap[7] },
      { kind: 'list', chapter: w.help[0], heading: w.help[1], items: [{ id: 'cold', icon: 'virus', text: w.help[2] }, { id: 'told', icon: 'clock', text: w.help[3] }, { id: 'rest', icon: 'pill', text: w.help[4] }], say: w.help[5] },
      { kind: 'recap', chapter: w.recap[0], heading: w.recap[1], items: [{ id: 'r1', text: w.recap[2] }, { id: 'r2', text: w.recap[3] }, { id: 'r3', text: w.recap[4] }], say: w.recap[5] },
    ],
    cards: w.cards,
  };
};

const en: Words = {
  title: 'Why did the medicine stop working?', plain: 'ordinary', tough: 'resistant', light: 'light moths', dark: 'dark moths',
  hook: ['The puzzle', 'The same pill', 'Once it helped. Now it doesn’t.',
    '{pill} An infection, a pill, and a few days later you’re fine. Years ago that worked almost every time. Today, for some infections, the very same pill does nothing at all. The pill hasn’t changed. So what has?'],
  meet: ['Twelve bacteria', 'One of them is different',
    '{one} Here are twelve bacteria. Really there are millions, but twelve are easier to count. Eleven are ordinary. One is different, by pure chance, and the medicine can’t harm it. It’s resistant. It was like that before anybody took a pill. {left N=2, R=1} Now comes the medicine. Nine ordinary ones are dead. Two were lucky and got less of it. And the resistant one? It didn’t even notice.'],
  four: ['Your turn', 'Each of these three grows into four. How many of the twelve are resistant?', ['4', '1', '3'],
    'Three are left, and suddenly there’s lots of room. Each of them divides, until there are four like it. So how many of the new twelve are resistant?',
    ['The resistant one became four, all just like itself.', 'There was only one before. But it has divided too, and its copies are like itself.', 'Three were left altogether. Look how many of those were resistant, then let that one grow.']],
  again: ['The next time',
    '{one} {left N=2, R=1} {young N=8, R=4} Four of twelve! Before, it was one. {two} And now the same medicine comes again. {left N=2, R=4} It kills most of the ordinary ones, but it can’t touch the four. {young N=4, R=8} They all divide, and now eight of twelve are resistant. That’s why the pill hardly helps any more.'],
  who: ['Look closely', 'What did the medicine do to the resistant ones?', ['Nothing. It removed the others', 'It made them resistant', 'It taught them to defend themselves'],
    'Think back to the very first one. What did the medicine actually do to it?',
    ['It was resistant before the medicine came. All that changed is who’s left.', 'Go back to the start: one was already different, before anybody took a pill.', 'A single one never changed. The ones that couldn’t survive died, and dead ones learn nothing.']],
  proof: ['How we know', 'A trick with a stamp', 'Bacteria grow, no medicine', 'Stamped onto a plate with medicine', 'A few spots live on',
    'But how can anybody know that they were there before? In 1952, Esther and Joshua Lederberg had a clever idea. {a} They let bacteria grow on a plate, without any medicine. {b} Then they pressed a piece of velvet on it, like a stamp, and onto a second plate, this time with medicine. {c} A few spots lived on. And when they went back to the same spots on the first plate, those bacteria were resistant too. And they had never met the medicine!'],
  moths: ['Same rule, other animals', 'Moths on a sooty tree',
    'This doesn’t only happen with bacteria. {soot} Here are twelve moths, nine light, three dark, on a trunk that’s black with soot. {left L=1, D=2} A bird sees the light ones at once. {young L=4, D=8} Those that are left have young that look like them, and next summer most moths are dark. No moth changed its colour. The group did. Biologists call that natural selection.'],
  trap: ['The trap', 'It isn’t your body that gets used to it', 'What many people say', 'What happens',
    ['My body is resistant', 'The bacteria are'], ['They changed because they had to', 'Some were different by chance'], ['Each one got tougher', 'The tough ones are left'],
    'Most people get this wrong, so listen carefully. {x1} It isn’t your body that becomes resistant. It’s the bacteria. {x2} And they don’t change because they have to. Some are different by chance, and usually that’s no use to them. {x3} No single one gets tougher. The tough ones are simply the ones that are left.'],
  help: ['What helps', 'Keeping the medicine useful', 'Not for a cold: that’s viruses', 'Exactly as the doctor says', 'No leftovers, no sharing',
    'So every time this medicine is used, it leaves the wrong ones behind. That’s why we shouldn’t waste it. {cold} Against a cold or the flu it does nothing at all, because those come from viruses. {told} When you do need it, take it exactly as the doctor says. {rest} And don’t use what’s left over from last time, or somebody else’s.'],
  recap: ['To remember', 'The pill is the same. The bacteria aren’t', 'A few were different before', 'The medicine leaves them', 'Their young are like them',
    'So why did the medicine stop working? {r1} Because a few bacteria were different, long before the pill. {r2} The medicine killed the others and left them. {r3} And they multiplied, each one just like itself. Nobody learned anything, and nobody wanted anything. It’s enough that some are left, and others aren’t.'],
  cards: [
    { front: 'Who becomes resistant to an antibiotic: your body or the bacteria?', back: 'The bacteria. A few were already resistant by chance, and they are the ones that are left.' },
    { front: 'Twelve bacteria: two ordinary ones and one resistant one survive, and each grows into four. How many are resistant?', back: 'Four of twelve: the resistant one and three copies.' },
    { front: 'What is natural selection, in one sentence?', back: 'Those that survive better have more young that are like them, so the group changes, although no single one does.' },
  ],
};

const he: Words = {
  title: 'למה התרופה הפסיקה לעזור?', plain: 'רגילים', tough: 'עמידים', light: 'עשים בהירים', dark: 'עשים כהים',
  hook: ['החידה', 'אותו כדור', 'פעם הוא עזר. עכשיו לא.',
    '{pill} זיהום, כדור, וכעבור כמה ימים הכול עבר. לפני שנים זה עבד כמעט תמיד. היום יש זיהומים שאותו כדור בדיוק לא עוזר להם בכלל. הכדור לא השתנה. אז מה כן השתנה?'],
  meet: ['שנים עשר חיידקים', 'אחד מהם שונה',
    '{one} הנה שנים עשר חיידקים. באמת יש מיליונים, אבל שנים עשר קל יותר לספור. אחד עשר מהם רגילים. אחד שונה, במקרה לגמרי, והתרופה לא יכולה לפגוע בו. הוא עמיד. הוא היה כזה עוד לפני שמישהו לקח כדור. {left N=2, R=1} עכשיו מגיעה התרופה. תשעה חיידקים רגילים מתו. לשניים היה מזל, והגיע אליהם פחות. והעמיד? הוא אפילו לא הרגיש.'],
  four: ['תורכם', 'כל אחד משלושת אלה הופך לארבעה. כמה מתוך השנים עשר עמידים?', ['4', '1', '3'],
    'נשארו שלושה, ופתאום יש הרבה מקום. כל אחד מהם מתחלק, עד שיש ארבעה כמוהו. אז כמה מתוך השנים עשר החדשים עמידים?',
    ['העמיד הפך לארבעה, וכולם בדיוק כמוהו.', 'קודם היה רק אחד. אבל גם הוא התחלק, והעותקים שלו דומים לו.', 'שלושה נשארו בסך הכול. בדקו כמה מהם עמידים, ואז תנו לו להתחלק.']],
  again: ['בפעם הבאה',
    '{one} {left N=2, R=1} {young N=8, R=4} ארבעה מתוך שנים עשר! קודם היה אחד. {two} ועכשיו אותה תרופה מגיעה שוב. {left N=2, R=4} היא הורגת את רוב הרגילים, אבל לארבעה האלה היא לא יכולה לעשות כלום. {young N=4, R=8} כולם מתחלקים, ועכשיו שמונה מתוך שנים עשר עמידים. לכן הכדור כמעט כבר לא עוזר.'],
  who: ['מסתכלים היטב', 'מה התרופה עשתה לחיידקים העמידים?', ['כלום. היא סילקה את האחרים', 'היא הפכה אותם לעמידים', 'היא לימדה אותם להתגונן'],
    'חזרו בראש לחיידק העמיד הראשון. מה בעצם התרופה עשתה לו?',
    ['הוא היה עמיד עוד לפני שהתרופה הגיעה. רק מי שנשאר השתנה.', 'חזרו להתחלה: אחד כבר היה שונה, לפני שמישהו לקח כדור.', 'אף חיידק לא השתנה. מי שלא יכול היה לשרוד מת, ומי שמת לא לומד כלום.']],
  proof: ['איך יודעים', 'טריק עם חותמת', 'חיידקים גדלים בלי תרופה', 'מחתימים על צלחת עם תרופה', 'כמה כתמים ממשיכים לחיות',
    'אבל איך אפשר לדעת שהם היו שם קודם? בשנת 1952 היה לאסתר וליהושע לדרברג רעיון מבריק. {a} הם גידלו חיידקים על צלחת, בלי שום תרופה. {b} אחר כך הצמידו אליה פיסת קטיפה, כמו חותמת, והחתימו צלחת שנייה, הפעם עם תרופה. {c} כמה כתמים המשיכו לחיות. וכשהם חזרו לאותם מקומות בצלחת הראשונה, גם שם החיידקים היו עמידים. והם אף פעם לא פגשו את התרופה!'],
  moths: ['אותו כלל, בעלי חיים אחרים', 'עשים על עץ מפויח',
    'זה לא קורה רק לחיידקים. {soot} הנה שנים עשר עשים, תשעה בהירים ושלושה כהים, על גזע שחור מפיח. {left L=1, D=2} ציפור רואה מיד את הבהירים. {young L=4, D=8} למי שנשאר נולדים צאצאים שדומים לו, ובקיץ הבא רוב העשים כהים. אף עש לא שינה צבע. הקבוצה השתנתה. ביולוגים קוראים לזה ברירה טבעית.'],
  trap: ['המלכודת', 'זה לא הגוף שמתרגל', 'מה הרבה אנשים אומרים', 'מה קורה באמת',
    ['הגוף שלי נעשה עמיד', 'החיידקים עמידים'], ['הם השתנו כי היו חייבים', 'כמה היו שונים במקרה'], ['כל אחד נעשה חזק יותר', 'החזקים הם אלה שנשארו'],
    'רוב האנשים טועים כאן, אז הקשיבו טוב. {x1} לא הגוף נעשה עמיד. החיידקים עמידים. {x2} והם לא משתנים כי הם חייבים. כמה מהם שונים במקרה, ובדרך כלל זה לא עוזר להם בכלום. {x3} אף חיידק לא נעשה חזק יותר. החזקים הם פשוט אלה שנשארו.'],
  help: ['מה עוזר', 'שהתרופה תמשיך לעבוד', 'לא נגד הצטננות: אלה נגיפים', 'בדיוק כמו שהרופאים אומרים', 'בלי שאריות ובלי לחלוק',
    'אז בכל פעם שמשתמשים בתרופה הזאת, היא משאירה דווקא את החיידקים הלא נכונים. לכן לא כדאי לבזבז אותה. {cold} נגד הצטננות או שפעת היא לא עושה כלום, כי אותן גורמים נגיפים. {told} כשבאמת צריך אותה, לוקחים בדיוק כמו שהרופאים אומרים. {rest} ולא משתמשים במה שנשאר מהפעם הקודמת, או בתרופה של מישהו אחר.'],
  recap: ['לזכור', 'הכדור אותו כדור. החיידקים לא', 'כמה היו שונים עוד קודם', 'התרופה משאירה אותם', 'הצאצאים שלהם דומים להם',
    'אז למה התרופה הפסיקה לעזור? {r1} כי כמה חיידקים היו שונים, הרבה לפני הכדור. {r2} התרופה הרגה את האחרים והשאירה אותם. {r3} והם התרבו, וכל אחד יצר עותקים של עצמו. אף אחד לא למד כלום, ואף אחד לא רצה כלום. מספיק שחלק נשארים ואחרים לא.'],
  cards: [
    { front: 'מי נעשה עמיד לאנטיביוטיקה: הגוף או החיידקים?', back: 'החיידקים. כמה מהם כבר היו עמידים במקרה, והם אלה שנשארים.' },
    { front: 'מתוך שנים עשר חיידקים שרדו שניים רגילים ואחד עמיד, וכל אחד הופך לארבעה. כמה עמידים יש עכשיו?', back: 'ארבעה מתוך שנים עשר: העמיד ושלושה עותקים שלו.' },
    { front: 'מהי ברירה טבעית, במשפט אחד?', back: 'למי ששורד טוב יותר יש יותר צאצאים שדומים לו, ולכן הקבוצה משתנה, אף שאף פרט לא משתנה.' },
  ],
};

const ar: Words = {
  title: 'لماذا لم يعد الدواء ينفع؟', plain: 'عادية', tough: 'مقاومة', light: 'عثّ فاتح', dark: 'عثّ داكن',
  hook: ['اللغز', 'الحبّة نفسها', 'كانت تنفع، والآن لا تنفع',
    '{pill} عدوى، ثم حبّة دواء، وبعد أيام قليلة تصبح بخير. قبل سنوات كان ذلك ينجح في كل مرة تقريبًا. أما اليوم فهناك أنواع من العدوى لا تنفع معها الحبّة نفسها أبدًا. الحبّة لم تتغيّر. فما الذي تغيّر؟'],
  meet: ['اثنتا عشرة بكتيريا', 'واحدة منها مختلفة',
    '{one} هذه اثنتا عشرة بكتيريا. في الحقيقة هناك ملايين، لكن عدّ اثنتي عشرة أسهل. إحدى عشرة منها عادية. وواحدة مختلفة، بالمصادفة تمامًا، ولا يستطيع الدواء أن يضرّها. إنها مقاومة. وكانت كذلك قبل أن يتناول أحد أي حبّة. {left N=2, R=1} والآن يأتي الدواء. ماتت تسع من العادية. ونجت اثنتان بالحظ، لأن الدواء وصلهما بكمية أقل. والمقاومة؟ لم تشعر بشيء أصلًا.'],
  four: ['دورك', 'كل واحدة من هذه الثلاث تصبح أربعًا. كم بكتيريا مقاومة بين الاثنتي عشرة؟', ['4', '1', '3'],
    'بقيت ثلاث، وفجأة صار هناك متّسع كبير. كل واحدة منها تنقسم حتى تصبح أربعًا مثلها. فكم بكتيريا مقاومة بين الاثنتي عشرة الجديدة؟',
    ['المقاومة أصبحت أربعًا، وكلها مثلها تمامًا.', 'كانت هناك واحدة فقط من قبل. لكنها انقسمت هي أيضًا، ونُسخها تشبهها.', 'بقيت ثلاث في المجموع. انظر كم منها مقاومة، ثم دعها تنقسم.']],
  again: ['في المرة التالية',
    '{one} {left N=2, R=1} {young N=8, R=4} أربع من اثنتي عشرة! وكانت من قبل واحدة. {two} والآن يأتي الدواء نفسه مرة أخرى. {left N=2, R=4} يقتل معظم العادية، لكنه لا يستطيع أن يمسّ تلك الأربع. {young N=4, R=8} تنقسم كلها، والآن ثمانٍ من اثنتي عشرة مقاومة. لهذا لم تعد الحبّة تنفع إلا قليلًا.'],
  who: ['انظر جيدًا', 'ماذا فعل الدواء بالبكتيريا المقاومة؟', ['لا شيء، بل أزال غيرها', 'جعلها مقاومة', 'علّمها أن تدافع عن نفسها'],
    'عد بذاكرتك إلى أول بكتيريا مقاومة. ماذا فعل بها الدواء فعلًا؟',
    ['كانت مقاومة قبل أن يأتي الدواء. ما تغيّر هو من بقي فقط.', 'عد إلى البداية: كانت واحدة مختلفة قبل أن يتناول أحد أي حبّة.', 'لم تتغيّر أي واحدة منها. التي لم تستطع النجاة ماتت، والميت لا يتعلّم شيئًا.']],
  proof: ['كيف نعرف', 'حيلة بختم', 'بكتيريا تنمو بلا دواء', 'ختم على طبق فيه دواء', 'بقع قليلة تبقى حية',
    'لكن كيف نعرف أنها كانت هناك من قبل؟ عام 1952 خطرت لإستر وجوشوا ليدربرغ فكرة ذكية. {a} تركا بكتيريا تنمو على طبق بلا أي دواء. {b} ثم ضغطا عليها قطعة مخمل، مثل الختم، وطبعاها على طبق ثانٍ فيه دواء هذه المرة. {c} بقيت بقع قليلة حية. وعندما عادا إلى الأماكن نفسها في الطبق الأول، كانت البكتيريا هناك مقاومة أيضًا. مع أنها لم تلتقِ بالدواء قط!'],
  moths: ['القاعدة نفسها، حيوانات أخرى', 'عثّ على شجرة يغطيها السخام',
    'لا يحدث هذا للبكتيريا وحدها. {soot} هذه اثنتا عشرة عثّة، تسع فاتحة وثلاث داكنة، على جذع أسود من السخام. {left L=1, D=2} يرى الطائر الفاتحة فورًا. {young L=4, D=8} والتي بقيت تنجب صغارًا يشبهونها، وفي الصيف التالي يكون معظم العثّ داكنًا. لم تغيّر أي عثّة لونها. المجموعة هي التي تغيّرت. يسمّي علماء الأحياء هذا الانتقاء الطبيعي.'],
  trap: ['الفخ', 'ليس جسمك هو الذي يعتاد', 'ما يقوله كثيرون', 'ما يحدث فعلًا',
    ['جسمي أصبح مقاومًا', 'البكتيريا هي المقاومة'], ['تغيّرت لأنها مضطرة', 'بعضها مختلف بالمصادفة'], ['كل واحدة صارت أقوى', 'القوية هي التي بقيت'],
    'معظم الناس يخطئون هنا، فاستمع جيدًا. {x1} ليس جسمك هو الذي يصبح مقاومًا، بل البكتيريا. {x2} وهي لا تتغيّر لأنها مضطرة. بعضها مختلف بالمصادفة، وغالبًا لا ينفعها ذلك في شيء. {x3} لا تصبح أي واحدة منها أقوى. القوية هي ببساطة التي بقيت.'],
  help: ['ما الذي يساعد', 'كي يبقى الدواء نافعًا', 'ليس للزكام، فسببه فيروسات', 'كما يقول الطبيب تمامًا', 'لا بقايا ولا مشاركة',
    'إذن في كل مرة يُستعمل فيها هذا الدواء، يترك خلفه البكتيريا التي لا نريدها. لذلك يجب ألا نهدره. {cold} وهو لا ينفع أبدًا ضد الزكام أو الإنفلونزا، لأن سببهما فيروسات. {told} وعندما تحتاج إليه فعلًا، تناوله كما يقول الطبيب تمامًا. {rest} ولا تستعمل ما بقي من المرة السابقة، ولا دواء شخص آخر.'],
  recap: ['للتذكّر', 'الحبّة نفسها، لكن البكتيريا تغيّرت', 'بعضها كان مختلفًا من قبل', 'الدواء يتركها', 'نسلها يشبهها',
    'إذن لماذا لم يعد الدواء ينفع؟ {r1} لأن بعض البكتيريا كان مختلفًا قبل الحبّة بوقت طويل. {r2} قتل الدواء غيرها وتركها. {r3} ثم تكاثرت، وكل واحدة أنتجت نسخًا مثلها. لم يتعلّم أحد شيئًا، ولم يُرد أحد شيئًا. يكفي أن يبقى بعضها ولا يبقى غيرها.'],
  cards: [
    { front: 'من يصبح مقاومًا للمضاد الحيوي: جسمك أم البكتيريا؟', back: 'البكتيريا. بعضها كان مقاومًا بالمصادفة من قبل، وهو الذي يبقى.' },
    { front: 'نجت من اثنتي عشرة بكتيريا اثنتان عاديتان وواحدة مقاومة، وأصبحت كل منها أربعًا. كم المقاومة الآن؟', back: 'أربع من اثنتي عشرة: المقاومة وثلاث نسخ منها.' },
    { front: 'ما الانتقاء الطبيعي في جملة واحدة؟', back: 'الكائنات التي تنجو أكثر تنجب صغارًا أكثر يشبهونها، فتتغيّر المجموعة مع أن أي فرد لا يتغيّر.' },
  ],
};

const ru: Words = {
  title: 'Почему лекарство перестало помогать?', plain: 'обычные', tough: 'устойчивые', light: 'светлые мотыльки', dark: 'тёмные мотыльки',
  hook: ['Загадка', 'Та же самая таблетка', 'Раньше помогала. Теперь нет.',
    '{pill} Инфекция, таблетка, и через несколько дней всё прошло. Много лет назад это срабатывало почти всегда. А сегодня при некоторых инфекциях та же самая таблетка совсем не помогает. Таблетка не изменилась. Что же тогда изменилось?'],
  meet: ['Двенадцать бактерий', 'Одна из них другая',
    '{one} Вот двенадцать бактерий. На самом деле их миллионы, но двенадцать легче сосчитать. Одиннадцать обычные. А одна другая, по чистой случайности, и лекарство не может ей навредить. Она устойчивая. И была такой ещё до того, как кто-то выпил таблетку. {left N=2, R=1} Теперь приходит лекарство. Девять обычных погибли. Двум повезло: до них дошло меньше. А устойчивая? Она даже ничего не заметила.'],
  four: ['Ваша очередь', 'Каждая из этих трёх превращается в четыре. Сколько из двенадцати устойчивых?', ['4', '1', '3'],
    'Остались три, и вдруг стало много места. Каждая делится, пока таких, как она, не станет четыре. Сколько же из новых двенадцати устойчивых?',
    ['Устойчивая превратилась в четыре, и все точно такие же.', 'Раньше была только одна. Но она тоже делилась, и её копии такие же, как она.', 'Три осталось всего. Посмотрите, сколько из них устойчивых, и дайте ей поделиться.']],
  again: ['В следующий раз',
    '{one} {left N=2, R=1} {young N=8, R=4} Четыре из двенадцати! А была одна. {two} И вот то же лекарство приходит снова. {left N=2, R=4} Оно убивает большинство обычных, но с этими четырьмя ничего не может сделать. {young N=4, R=8} Все делятся, и теперь устойчивых восемь из двенадцати. Поэтому таблетка почти не помогает.'],
  who: ['Присмотритесь', 'Что лекарство сделало с устойчивыми?', ['Ничего. Оно убрало остальных', 'Сделало их устойчивыми', 'Научило их защищаться'],
    'Вспомните самую первую устойчивую бактерию. Что лекарство на самом деле с ней сделало?',
    ['Она была устойчивой ещё до лекарства. Изменилось только то, кто остался.', 'Вернитесь к началу: одна уже была другой, до всякой таблетки.', 'Ни одна бактерия не изменилась. Те, кто не мог выжить, погибли, а погибшие ничему не учатся.']],
  proof: ['Откуда мы знаем', 'Хитрость со штампом', 'Бактерии растут без лекарства', 'Отпечаток на чашке с лекарством', 'Несколько пятен живут дальше',
    'Но откуда известно, что они были там раньше? В 1952 году Эстер и Джошуа Ледерберг придумали хитрость. {a} Они вырастили бактерии на чашке без всякого лекарства. {b} Потом прижали к ней кусочек бархата, как штамп, и отпечатали на второй чашке, уже с лекарством. {c} Несколько пятен продолжили жить. А когда учёные вернулись к тем же местам на первой чашке, бактерии там тоже оказались устойчивыми. Хотя с лекарством они никогда не встречались!'],
  moths: ['То же правило, другие животные', 'Мотыльки на закопчённом дереве',
    'Так бывает не только с бактериями. {soot} Вот двенадцать мотыльков, девять светлых и три тёмных, на стволе, чёрном от сажи. {left L=1, D=2} Светлых птица видит сразу. {young L=4, D=8} У тех, кто остался, появляется потомство, похожее на них, и следующим летом большинство мотыльков тёмные. Ни один мотылёк не сменил цвет. Изменилась группа. Биологи называют это естественным отбором.'],
  trap: ['Ловушка', 'Привыкает не ваше тело', 'Что говорят многие', 'Что происходит',
    ['Мой организм устойчив', 'Устойчивы бактерии'], ['Они изменились, потому что пришлось', 'Некоторые были другими случайно'], ['Каждая стала крепче', 'Остались те, кто крепче'],
    'Здесь ошибается большинство, так что слушайте внимательно. {x1} Устойчивым становится не ваше тело, а бактерии. {x2} И меняются они не потому, что им нужно. Некоторые другие по случайности, и обычно им от этого никакой пользы. {x3} Ни одна бактерия не становится крепче. Крепкие просто те, кто остался.'],
  help: ['Что помогает', 'Чтобы лекарство работало и дальше', 'Не от простуды: это вирусы', 'Точно как сказал врач', 'Без остатков и без чужого',
    'Выходит, каждый раз это лекарство оставляет в живых как раз не тех. Поэтому тратить его зря нельзя. {cold} От простуды и гриппа оно совсем не помогает: их вызывают вирусы. {told} А когда оно действительно нужно, принимайте его точно так, как сказал врач. {rest} И не берите то, что осталось с прошлого раза, или чужое лекарство.'],
  recap: ['Запомнить', 'Таблетка та же. Бактерии нет', 'Некоторые уже были другими', 'Лекарство их оставляет', 'Потомство похоже на них',
    'Так почему же лекарство перестало помогать? {r1} Потому что несколько бактерий были другими задолго до таблетки. {r2} Лекарство убило остальных, а их оставило. {r3} И они размножились, каждая создала свои копии. Никто ничему не научился, и никто ничего не хотел. Достаточно того, что одни остаются, а другие нет.'],
  cards: [
    { front: 'Кто становится устойчивым к антибиотику: организм или бактерии?', back: 'Бактерии. Некоторые уже были устойчивыми случайно, и именно они остаются.' },
    { front: 'Из двенадцати бактерий выжили две обычные и одна устойчивая, и каждая превратилась в четыре. Сколько теперь устойчивых?', back: 'Четыре из двенадцати: сама устойчивая и три её копии.' },
    { front: 'Что такое естественный отбор, одним предложением?', back: 'Те, кто лучше выживает, оставляют больше похожего на них потомства, поэтому группа меняется, хотя ни одна особь не меняется.' },
  ],
};

export const PILL_LESSON: Record<Locale, LessonDraft> = { en: lesson(en), he: lesson(he), ar: lesson(ar), ru: lesson(ru) };
/** For the instructions: the group, the question before the young come, and the next round. */
export const HERD_EXAMPLE = PILL_LESSON.en.scenes.slice(1, 4);
