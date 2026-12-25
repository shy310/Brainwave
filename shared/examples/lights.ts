// A sixth lesson that comes with the app, for physics: why one dead bulb can
// take a whole string of lights with it, and at home it can't. It shows what
// circuits look like here, and gives the AI a model for its own.
// Facts: docs/nonstop/RESEARCH.md, "Cycle 32". Every number is solved by circuit.ts.
import type { Locale } from '../locales.js';
import type { LessonDraft } from './lessons.js';

interface Words {
  title: string;
  hook: [chapter: string, heading: string, text: string, say: string];
  one: [chapter: string, heading: string, say: string];
  row: [heading: string, say: string];
  ask: [heading: string, prompt: string, full: string, half: string, less: string, say: string, fullReply: string, halfReply: string, lessReply: string];
  side: [chapter: string, heading: string, say: string];
  dead: [heading: string, say: string];
  trap: [chapter: string, heading: string, row: string, side: string, a: [string, string], b: [string, string], c: [string, string], say: string];
  recap: [chapter: string, heading: string, a: string, b: string, c: string, say: string];
  cards: { front: string; back: string }[];
}

const lesson = (w: Words): LessonDraft => ({
  title: w.title,
  scenes: [
    { kind: 'hook', chapter: w.hook[0], heading: w.hook[1], items: [{ id: 'bulb', icon: 'bulb', text: w.hook[2] }], say: w.hook[3] },
    { kind: 'circuit', chapter: w.one[0], heading: w.one[1], items: [{ id: 'one', text: '6V: A=10' }], say: w.one[2] },
    { kind: 'circuit', heading: w.row[0], items: [{ id: 'alone', text: '6V: A=10' }, { id: 'row', text: '6V: A=10 + B=10' }], say: w.row[1] },
    { kind: 'question', heading: w.ask[0], keep: true, say: w.ask[5], question: { prompt: w.ask[1], options: [w.ask[2], w.ask[3], w.ask[4]], replies: [w.ask[6], w.ask[7], w.ask[8]], correctIndex: 0, check: 'next amps a=0.6' } },
    { kind: 'circuit', chapter: w.side[0], heading: w.side[1], items: [{ id: 'side', text: '6V: A=10 | B=10' }], say: w.side[2] },
    { kind: 'circuit', heading: w.dead[0], items: [{ id: 'gap', text: '6V: A=10 + B=10 out' }, { id: 'home', text: '6V: A=10 | B=10 out' }], say: w.dead[1] },
    { kind: 'compare', chapter: w.trap[0], heading: w.trap[1], columns: [w.trap[2], w.trap[3]], items: [{ id: 'x1', text: w.trap[4][0], note: w.trap[4][1] }, { id: 'x2', text: w.trap[5][0], note: w.trap[5][1] }, { id: 'x3', text: w.trap[6][0], note: w.trap[6][1] }], say: w.trap[7] },
    { kind: 'recap', chapter: w.recap[0], heading: w.recap[1], items: [{ id: 'r1', text: w.recap[2] }, { id: 'r2', text: w.recap[3] }, { id: 'r3', text: w.recap[4] }], say: w.recap[5] },
  ],
  cards: w.cards,
});

const en: Words = {
  title: 'One bulb dies. Why do the others stay on?',
  hook: ['The puzzle', 'One bulb dies. What do the others do?', 'In some strings of lights they all go out. At home they don’t.',
    '{bulb} In some old strings of lights, one dead bulb makes all the others go dark. But when a lamp dies in your kitchen, the fridge keeps humming. It is the same electricity. So what is different?'],
  one: ['One path', 'One bulb, one way round',
    '{one} Follow the dots. They leave the battery at the plus, pass through bulb A and come back at the minus. {amps a=0.6, battery=0.6} Now compare the two sides of the bulb: just as many dots leave it as enter it. The bulb takes energy from the current. It does not eat the current itself.'],
  row: ['A second bulb on the same path',
    '{alone} Here is our bulb again. {row} And now bulb B, on the same path. {shine a<before, a=b} Both are dimmer, and both exactly the same. {amps battery=0.3} The current has to push through two bulbs, one after the other, so only half as much flows. {volts a=3, b=3} And they share the six volts: three for each.'],
  ask: ['Your turn', 'How bright will A be then?', 'As bright as when it was alone', 'Half as bright: they share the current', 'Dimmer still: B takes the current first', 'Now we take bulb B off that path and give it a path of its own, from plus to minus. What happens to bulb A?',
    'A has the whole battery to itself, and so does B. Look at how the battery manages that.',
    'That would be true if the battery always gave the same current. It doesn’t. With a second path open, more flows out of it.',
    'Bulbs don’t queue up. The current has two ways to go, and neither of them is first.'],
  side: ['Two paths', 'A path for each bulb',
    '{side} Now each bulb has its own way from plus to minus. {volts a=6, b=6} Each gets all six volts. {amps a=0.6, b=0.6} So A shines as if B weren’t there, and B does too. {amps battery=1.2} And the battery? It now delivers twice as much. More paths, more current.'],
  dead: ['And when B dies?',
    '{gap} First on one path. B is broken, so the only way round is cut. {amps battery=0} Nothing flows, and A goes dark, although nothing is wrong with it. {home} Now with two paths. {shine a>b} B is dead, but A doesn’t notice. {amps a=0.6} Its own way round is still whole.'],
  trap: ['The trap', 'Two ways to join bulbs', 'In series: one after the other', 'In parallel: side by side',
    ['They share the volts', 'Each gets all the volts'], ['One dies, all go dark', 'One dies, the rest stay on'], ['Add a bulb: less current', 'Add a bulb: more current'],
    'On one path, bulbs are connected in series. With a path each, in parallel. And here is the trap: it is tempting to think that a battery always gives the same current. {x1} But what it always gives is the same voltage. {x2} How much flows depends on the paths you build. {x3} That is why too many heaters on one socket are dangerous: each one opens another path, and the current in the wall adds up.'],
  recap: ['To remember', 'Why your kitchen stays on', 'At home, everything has its own path', 'One path: shared volts, and one gap stops everything', 'More paths: more current from the source',
    'So why does the fridge keep humming? {r1} Because it has a path of its own. {r2} In the old string of lights there was only one, and one gap cut it. {r3} And every new path makes the source deliver more. Bulbs don’t use up current. They only decide how much of it can flow.'],
  cards: [
    { front: 'Two bulbs are in series, one after the other, and one burns out. What happens to the other, and why?', back: 'It goes out too. There is only one path, and it is cut.' },
    { front: 'Two equal bulbs are in parallel, side by side on a battery. How bright is each, compared with one bulb alone?', back: 'Just as bright. Each gets the full voltage, and the battery delivers twice the current.' },
    { front: 'Is there less current behind a bulb than in front of it?', back: 'No, just as much. The bulb takes energy, not current.' },
    { front: 'A 6 V battery and two equal bulbs one after the other: how many volts does each get?', back: '3 V. On one path the bulbs share the voltage.' },
  ],
};

const he: Words = {
  title: 'נורה אחת נשרפת. למה האחרות ממשיכות לדלוק?',
  hook: ['החידה', 'נורה אחת נשרפת. מה עושות האחרות?', 'בחלק משרשראות האורות כולן נכבות. בבית לא.',
    '{bulb} בשרשראות אורות ישנות, נורה שרופה אחת מחשיכה לפעמים את כל השאר. אבל כשמנורה נשרפת במטבח, המקרר ממשיך לזמזם. זה אותו חשמל. אז מה ההבדל?'],
  one: ['מסלול אחד', 'נורה אחת, דרך אחת מסביב',
    '{one} עקבו אחרי הנקודות. הן יוצאות מהסוללה בפלוס, עוברות דרך נורה A וחוזרות במינוס. {amps a=0.6, battery=0.6} עכשיו השוו בין שני הצדדים של הנורה: יוצאות ממנה בדיוק אותן נקודות שנכנסו אליה. הנורה לוקחת מהזרם אנרגיה. את הזרם עצמו היא לא אוכלת.'],
  row: ['נורה שנייה על אותו מסלול',
    '{alone} הנה שוב הנורה שלנו. {row} ועכשיו נורה B, על אותו מסלול. {shine a<before, a=b} שתיהן חלשות יותר, ושתיהן בדיוק אותו דבר. {amps battery=0.3} הזרם צריך לעבור דרך שתי נורות, זו אחרי זו, ולכן זורם רק חצי. {volts a=3, b=3} ואת ששת הוולטים הן מחלקות ביניהן: שלושה לכל אחת.'],
  ask: ['תורכם', 'כמה חזק תאיר A אז?', 'כמו כשהייתה לבד', 'חצי: הן מחלקות ביניהן את הזרם', 'עוד פחות: B לוקחת את הזרם קודם', 'עכשיו ניקח את נורה B מהמסלול הזה וניתן לה מסלול משלה, מהפלוס אל המינוס. מה קורה לנורה A?',
    'ל־A יש סוללה שלמה לעצמה, וגם ל־B. שימו לב איך הסוללה מצליחה בזה.',
    'זה היה נכון אילו הסוללה הייתה נותנת תמיד אותו זרם. היא לא. כשנפתח מסלול שני, יוצא ממנה יותר.',
    'נורות לא עומדות בתור. לזרם יש שתי דרכים, ואף אחת מהן לא ראשונה.'],
  side: ['שני מסלולים', 'מסלול לכל נורה',
    '{side} עכשיו לכל נורה יש דרך משלה מהפלוס אל המינוס. {volts a=6, b=6} כל אחת מקבלת את כל ששת הוולטים. {amps a=0.6, b=0.6} לכן A מאירה כאילו B לא קיימת, וגם B כך. {amps battery=1.2} והסוללה? היא נותנת עכשיו פי שניים. יותר מסלולים, יותר זרם.'],
  dead: ['ומה אם B נשרפת?',
    '{gap} קודם על מסלול אחד. B שרופה, אז הדרך היחידה מסביב נקטעה. {amps battery=0} שום דבר לא זורם, ו־A נכבית, למרות שהיא תקינה לגמרי. {home} ועכשיו עם שני מסלולים. {shine a>b} B שרופה, אבל A לא מרגישה בזה. {amps a=0.6} הדרך שלה עדיין שלמה.'],
  trap: ['המלכודת', 'שתי דרכים לחבר נורות', 'בטור: זו אחרי זו', 'במקביל: זו לצד זו',
    ['מחלקות ביניהן את המתח', 'כל אחת מקבלת את כל המתח'], ['אחת נשרפת, כולן נכבות', 'אחת נשרפת, השאר דולקות'], ['עוד נורה: פחות זרם', 'עוד נורה: יותר זרם'],
    'על מסלול אחד הנורות מחוברות בטור. כשלכל אחת יש מסלול, הן מחוברות במקביל. וזו המלכודת: קל לחשוב שסוללה נותנת תמיד אותו זרם. {x1} אבל מה שהיא נותנת תמיד הוא אותו מתח. {x2} כמה זרם יזרום, זה תלוי במסלולים שבונים. {x3} לכן מסוכן לחבר יותר מדי תנורים לשקע אחד: כל אחד פותח עוד מסלול, והזרם שבקיר מצטבר.'],
  recap: ['לזכור', 'למה המטבח נשאר דולק', 'בבית, לכל מכשיר יש מסלול משלו', 'מסלול אחד: המתח מתחלק, ופער אחד עוצר הכול', 'יותר מסלולים: יותר זרם מהמקור',
    'אז למה המקרר ממשיך לזמזם? {r1} כי יש לו מסלול משלו. {r2} בשרשרת הישנה היה רק מסלול אחד, ופער אחד קטע אותו. {r3} וכל מסלול חדש גורם למקור לתת יותר. נורות לא גומרות את הזרם. הן רק קובעות כמה ממנו יכול לזרום.'],
  cards: [
    { front: 'שתי נורות מחוברות בטור, זו אחרי זו, ואחת נשרפת. מה קורה לשנייה, ולמה?', back: 'גם היא נכבית. יש רק מסלול אחד, והוא נקטע.' },
    { front: 'שתי נורות שוות מחוברות לסוללה במקביל, זו לצד זו. כמה חזק מאירה כל אחת, לעומת נורה אחת לבד?', back: 'אותו דבר. כל אחת מקבלת את כל המתח, והסוללה נותנת פי שניים זרם.' },
    { front: 'האם אחרי הנורה יש פחות זרם מאשר לפניה?', back: 'לא, בדיוק אותו זרם. הנורה לוקחת אנרגיה, לא זרם.' },
    { front: 'סוללה של 6 וולט ושתי נורות שוות זו אחרי זו: כמה וולט מקבלת כל אחת?', back: '3 וולט. על מסלול אחד הנורות מחלקות ביניהן את המתח.' },
  ],
};

const ar: Words = {
  title: 'مصباح واحد يحترق. لماذا تبقى المصابيح الأخرى مضاءة؟',
  hook: ['اللغز', 'مصباح واحد يحترق. فماذا تفعل البقية؟', 'في بعض سلاسل الأضواء تنطفئ كلها. في البيت لا.',
    '{bulb} في بعض سلاسل الأضواء القديمة، مصباح تالف واحد يُطفئ كل المصابيح الأخرى. لكن حين يحترق مصباح في المطبخ، تواصل الثلاجة عملها. إنها الكهرباء نفسها. فما الفرق؟'],
  one: ['مسار واحد', 'مصباح واحد وطريق واحد',
    '{one} تتبّع النقاط. تخرج من البطارية عند القطب الموجب، وتمر عبر المصباح A، وتعود عند القطب السالب. {amps a=0.6, battery=0.6} قارن الآن بين جهتي المصباح: يخرج منه العدد نفسه الذي دخل إليه تمامًا. المصباح يأخذ من التيار طاقة. أما التيار نفسه فلا يستهلكه.'],
  row: ['مصباح ثانٍ على المسار نفسه',
    '{alone} هذا مصباحنا من جديد. {row} والآن المصباح B على المسار نفسه. {shine a<before, a=b} كلاهما أضعف، وكلاهما متساويان تمامًا. {amps battery=0.3} على التيار أن يعبر مصباحين، واحدًا بعد الآخر، فلا يجري إلا نصفه. {volts a=3, b=3} ويتقاسمان الفولتات الستة: ثلاثة لكل منهما.'],
  ask: ['دورك', 'كم ستكون شدة إضاءة A عندئذ؟', 'كما كانت وهو وحده', 'النصف: يتقاسمان التيار', 'أضعف أيضًا: B يأخذ التيار أولًا', 'الآن نرفع المصباح B من هذا المسار ونعطيه مسارًا خاصًا به، من الموجب إلى السالب. ماذا يحدث للمصباح A؟',
    'لدى A البطارية كاملة، وكذلك B. انظر كيف تفعل البطارية ذلك.',
    'كان هذا سيصح لو أن البطارية تعطي التيار نفسه دائمًا. لكنها لا تفعل. حين يُفتح مسار ثانٍ، يخرج منها تيار أكبر.',
    'المصابيح لا تقف في طابور. أمام التيار طريقان، وليس أي منهما الأول.'],
  side: ['مساران', 'مسار لكل مصباح',
    '{side} الآن لكل مصباح طريقه الخاص من الموجب إلى السالب. {volts a=6, b=6} كل منهما يحصل على الفولتات الستة كلها. {amps a=0.6, b=0.6} لذلك يضيء A كأن B غير موجود، وكذلك B. {amps battery=1.2} والبطارية؟ إنها تعطي الآن الضعف. مسارات أكثر، تيار أكبر.'],
  dead: ['وماذا لو احترق B؟',
    '{gap} أولًا على مسار واحد. B تالف، فانقطع الطريق الوحيد. {amps battery=0} لا يجري شيء، وينطفئ A مع أنه سليم تمامًا. {home} والآن مع مسارين. {shine a>b} B تالف، لكن A لا يتأثر. {amps a=0.6} طريقه ما زال كاملًا.'],
  trap: ['الفخ', 'طريقتان لوصل المصابيح', 'على التوالي: واحد بعد الآخر', 'على التوازي: جنبًا إلى جنب',
    ['تتقاسم الجهد', 'كل مصباح يحصل على الجهد كله'], ['واحد يحترق، فتنطفئ كلها', 'واحد يحترق، وتبقى البقية مضاءة'], ['مصباح إضافي: تيار أقل', 'مصباح إضافي: تيار أكبر'],
    'على مسار واحد تكون المصابيح موصولة على التوالي. وحين يكون لكل منها مسار، فهي على التوازي. وهنا الفخ: من السهل أن نظن أن البطارية تعطي التيار نفسه دائمًا. {x1} لكن ما تعطيه دائمًا هو الجهد نفسه. {x2} أما مقدار التيار فتحدده المسارات التي نبنيها. {x3} لذلك من الخطر وصل مدافئ كثيرة بمقبس واحد: كل مدفأة تفتح مسارًا آخر، والتيار داخل الجدار يتجمع.'],
  recap: ['للتذكر', 'لماذا يبقى المطبخ مضاءً', 'في البيت لكل جهاز مساره الخاص', 'مسار واحد: جهد مقسوم، وانقطاع واحد يوقف كل شيء', 'مسارات أكثر: تيار أكبر من المصدر',
    'فلماذا تواصل الثلاجة عملها؟ {r1} لأن لها مسارًا خاصًا بها. {r2} في سلسلة الأضواء القديمة كان هناك مسار واحد فقط، وقطعه انقطاع واحد. {r3} وكل مسار جديد يجعل المصدر يعطي أكثر. المصابيح لا تستهلك التيار. إنها تحدد فقط كم يمكن أن يجري منه.'],
  cards: [
    { front: 'مصباحان موصولان على التوالي، واحدًا بعد الآخر، واحترق أحدهما. ماذا يحدث للآخر، ولماذا؟', back: 'ينطفئ أيضًا. هناك مسار واحد فقط، وقد انقطع.' },
    { front: 'مصباحان متساويان موصولان ببطارية على التوازي، جنبًا إلى جنب. ما شدة إضاءة كل منهما مقارنة بمصباح وحده؟', back: 'الشدة نفسها. كل منهما يحصل على الجهد كله، والبطارية تعطي ضعف التيار.' },
    { front: 'هل التيار بعد المصباح أقل منه قبله؟', back: 'لا، هو نفسه تمامًا. المصباح يأخذ طاقة، لا تيارًا.' },
    { front: 'بطارية 6 فولت ومصباحان متساويان واحد بعد الآخر: كم فولتًا يحصل عليه كل منهما؟', back: '3 فولت. على مسار واحد تتقاسم المصابيح الجهد.' },
  ],
};

const ru: Words = {
  title: 'Одна лампочка перегорела. Почему остальные горят?',
  hook: ['Загадка', 'Одна лампочка перегорела. А что остальные?', 'В некоторых гирляндах гаснут все. Дома — нет.',
    '{bulb} В старых гирляндах одна перегоревшая лампочка порой гасит все остальные. Но если лампа перегорит у вас на кухне, холодильник продолжит гудеть. Электричество одно и то же. В чём же разница?'],
  one: ['Один путь', 'Одна лампочка, один путь по кругу',
    '{one} Проследите за точками. Они выходят из батарейки у плюса, проходят через лампочку A и возвращаются у минуса. {amps a=0.6, battery=0.6} Теперь сравните обе стороны лампочки: выходит из неё ровно столько же точек, сколько входит. Лампочка берёт у тока энергию. Сам ток она не съедает.'],
  row: ['Вторая лампочка на том же пути',
    '{alone} Вот снова наша лампочка. {row} А теперь лампочка B, на том же пути. {shine a<before, a=b} Обе горят слабее, и обе совершенно одинаково. {amps battery=0.3} Току приходится пройти через две лампочки, одну за другой, поэтому течёт лишь половина. {volts a=3, b=3} И шесть вольт они делят между собой: по три каждой.'],
  ask: ['Ваш ход', 'Как ярко тогда будет гореть A?', 'Так же, как в одиночку', 'Вдвое слабее: они делят ток', 'Ещё слабее: B забирает ток первой', 'Теперь снимем лампочку B с этого пути и дадим ей свой собственный, от плюса к минусу. Что будет с лампочкой A?',
    'У A вся батарейка в распоряжении, и у B тоже. Посмотрите, как батарейка с этим справляется.',
    'Так было бы, если бы батарейка всегда давала один и тот же ток. Но это не так. Когда открывается второй путь, из неё течёт больше.',
    'Лампочки не стоят в очереди. У тока два пути, и ни один из них не первый.'],
  side: ['Два пути', 'Каждой лампочке свой путь',
    '{side} Теперь у каждой лампочки свой путь от плюса к минусу. {volts a=6, b=6} Каждая получает все шесть вольт. {amps a=0.6, b=0.6} Поэтому A горит так, будто B и нет, и B тоже. {amps battery=1.2} А батарейка? Она отдаёт теперь вдвое больше. Больше путей — больше тока.'],
  dead: ['А если B перегорит?',
    '{gap} Сначала на одном пути. B перегорела, и единственный путь разорван. {amps battery=0} Ничего не течёт, и A гаснет, хотя сама она в порядке. {home} А теперь с двумя путями. {shine a>b} B перегорела, но A этого не замечает. {amps a=0.6} Её собственный путь по-прежнему цел.'],
  trap: ['Ловушка', 'Два способа соединить лампочки', 'Последовательно: одна за другой', 'Параллельно: у каждой свой путь',
    ['Делят напряжение', 'Каждой всё напряжение'], ['Одна перегорит — погаснут все', 'Одна перегорит — остальные горят'], ['Ещё лампочка: ток меньше', 'Ещё лампочка: ток больше'],
    'На одном пути лампочки соединены последовательно. Когда у каждой свой путь, параллельно. А вот и ловушка: легко подумать, что батарейка всегда даёт один и тот же ток. {x1} Но всегда одинаково у неё другое — напряжение. {x2} А сколько потечёт, зависит от путей, которые вы построите. {x3} Поэтому опасно включать много обогревателей в одну розетку: каждый открывает ещё один путь, и токи в стене складываются.'],
  recap: ['Главное', 'Почему кухня не гаснет', 'Дома у каждого прибора свой путь', 'Один путь: напряжение делится, и один разрыв останавливает всё', 'Больше путей: больше тока из источника',
    'Так почему холодильник продолжает гудеть? {r1} Потому что у него свой путь. {r2} В старой гирлянде путь был один, и его оборвал один разрыв. {r3} А каждый новый путь заставляет источник отдавать больше. Лампочки не расходуют ток. Они лишь решают, сколько его может течь.'],
  cards: [
    { front: 'Две лампочки включены последовательно, одна за другой, и одна перегорела. Что будет с другой и почему?', back: 'Она тоже погаснет. Путь только один, и он разорван.' },
    { front: 'Две одинаковые лампочки включены параллельно, каждая своим путём. Как ярко горит каждая по сравнению с одной?', back: 'Так же ярко. Каждая получает всё напряжение, а батарейка даёт вдвое больший ток.' },
    { front: 'За лампочкой ток меньше, чем перед ней?', back: 'Нет, ровно такой же. Лампочка берёт энергию, а не ток.' },
    { front: 'Батарейка на 6 В и две одинаковые лампочки одна за другой: сколько вольт получает каждая?', back: '3 В. На одном пути лампочки делят напряжение.' },
  ],
};

export const LIGHTS_LESSON: Record<Locale, LessonDraft> = { en: lesson(en), he: lesson(he), ar: lesson(ar), ru: lesson(ru) };
/** Two bulbs on one path, the question before the change, and what really happens, as the AI should write them. */
export const CIRCUIT_EXAMPLE = LIGHTS_LESSON.en.scenes.slice(2, 5);
