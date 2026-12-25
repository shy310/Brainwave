// A lesson for young children: what money is good for. Three people each have what another one wants, and no two of
// them can swap. One coin goes around, and everybody has what they wanted. It doesn't say that this is how money
// began: nobody knows that for sure. Why like this: docs/nonstop/RESEARCH.md, "Cycle 102".
import type { Locale } from '../locales.js';
import type { LessonDraft } from './lessons.js';

type Three = [string, string, string];
type Ask = [heading: string, prompt: string, options: Three, say: string, replies: Three];
interface Words {
  title: string; names: Three;
  hook: [chapter: string, heading: string, text: string, say: string];
  meet: [chapter: string, heading: string, say: string];
  fish: Ask;
  stuck: [chapter: string, heading: string, say: string];
  help: Ask;
  coin: [chapter: string, heading: string, say: string];
  who: Ask;
  round: [chapter: string, heading: string, say: string];
  forms: [chapter: string, heading: string, coins: string, card: string, shells: string, say: string];
  trap: [chapter: string, heading: string, seems: string, is: string, a: [string, string], b: [string, string], c: [string, string], say: string];
  home: [chapter: string, heading: string, toys: string, button: string, swap: string, say: string];
  recap: [chapter: string, heading: string, a: string, b: string, c: string, say: string];
  cards: { front: string; back: string }[];
}

const lesson = (w: Words): LessonDraft => {
  const [a, b, c] = w.names;
  return {
    title: w.title,
    scenes: [
      { kind: 'hook', chapter: w.hook[0], heading: w.hook[1], items: [{ id: 'coin', icon: 'coin', text: w.hook[2] }], say: w.hook[3] },
      { kind: 'trade', chapter: w.meet[0], heading: w.meet[1], items: [{ id: 'all', text: `A "${a}" fish > shoe, B "${b}" bread > fish, C "${c}" shoe > bread` }, { id: 'ask', text: 'ask A C no' }], say: w.meet[2] },
      { kind: 'question', heading: w.fish[0], keep: true, say: w.fish[3], question: { prompt: w.fish[1], options: w.fish[2], replies: w.fish[4], correctIndex: 0, check: 'trade wants fish' } },
      { kind: 'trade', chapter: w.stuck[0], heading: w.stuck[1], items: [{ id: 'fish', text: 'ask A B no' }, { id: 'bread', text: 'ask B C no' }], say: w.stuck[2] },
      { kind: 'question', heading: w.help[0], keep: true, say: w.help[3], question: { prompt: w.help[1], options: w.help[2], replies: w.help[4], correctIndex: 0 } },
      { kind: 'trade', chapter: w.coin[0], heading: w.coin[1], items: [{ id: 'coin', text: 'coin A 1' }, { id: 'one', text: 'buy A C' }], say: w.coin[2] },
      { kind: 'question', heading: w.who[0], keep: true, say: w.who[3], question: { prompt: w.who[1], options: w.who[2], replies: w.who[4], correctIndex: 0, check: 'trade coin' } },
      { kind: 'trade', chapter: w.round[0], heading: w.round[1], items: [{ id: 'two', text: 'buy C B' }, { id: 'three', text: 'buy B A' }], say: w.round[2] },
      { kind: 'list', chapter: w.forms[0], heading: w.forms[1], items: [{ id: 'coins', icon: 'money', text: w.forms[2] }, { id: 'card', icon: 'phone', text: w.forms[3] }, { id: 'shells', icon: 'waves', text: w.forms[4] }], say: w.forms[5] },
      { kind: 'compare', chapter: w.trap[0], heading: w.trap[1], columns: [w.trap[2], w.trap[3]], items: [{ id: 'x1', text: w.trap[4][0], note: w.trap[4][1] }, { id: 'x2', text: w.trap[5][0], note: w.trap[5][1] }, { id: 'x3', text: w.trap[6][0], note: w.trap[6][1] }], say: w.trap[7] },
      { kind: 'flow', chapter: w.home[0], heading: w.home[1], items: [{ id: 'toys', icon: 'gift', text: w.home[2] }, { id: 'button', icon: 'coin', text: w.home[3] }, { id: 'swap', icon: 'handshake', text: w.home[4] }], say: w.home[5] },
      { kind: 'recap', chapter: w.recap[0], heading: w.recap[1], items: [{ id: 'r1', text: w.recap[2] }, { id: 'r2', text: w.recap[3] }, { id: 'r3', text: w.recap[4] }], say: w.recap[5] },
    ],
    cards: w.cards,
  };
};

const en: Words = {
  title: 'What is money good for?', names: ['Mia', 'Ben', 'Zoe'],
  hook: ['The puzzle', 'You can’t eat a coin', 'So why does everybody want it?',
    '{coin} Look, a coin. You can’t eat it. You can’t wear it. You can’t even play ball with it! And still, people give you bread and shoes for it. Why do they do that?'],
  meet: ['The market', 'A market without money',
    '{all} Let’s go to a market where nobody has any money. This is Mia. She has a fish, but she’s thinking of shoes. Ben has bread and would like a fish. And Zoe has shoes and would like bread. {ask} Mia asks Zoe: your shoes for my fish? Mia would be happy. But Zoe says: no, thank you. I don’t want a fish.'],
  fish: ['Look closely', 'Who would like to have the fish?', ['Ben', 'Zoe', 'Mia'],
    'Look at the thoughts in the white bubbles. Who would like to have Mia’s fish?',
    ['Yes, Ben is thinking of a fish! Let’s ask him.', 'Zoe is thinking of something else. Look into her bubble.', 'Mia has the fish already. She’s thinking of shoes.']],
  stuck: ['Stuck', 'Everybody wants something, and nobody can swap',
    '{fish} So Mia asks Ben. He wants the fish! But Ben only has bread, and Mia wants shoes. {bread} Then Ben asks Zoe. She wants the bread! But Ben doesn’t want shoes. Hm. Everybody has something good. Everybody wants something good. And no two of them can swap!'],
  help: ['Your idea', 'What would help them?', ['Something that all three would take', 'A bigger fish', 'Three more loaves of bread'],
    'What would help them? Think about it for a moment.',
    ['Yes! Then nobody has to look for exactly the right person. Let’s try it.', 'Zoe doesn’t want a small fish, and she doesn’t want a big one.', 'Mia still wouldn’t have her shoes. Bread is only good for whoever wants bread.']],
  coin: ['A coin', 'One coin comes to the market',
    '{coin} Now Mia gets one coin. Watch where it goes! {one} Mia gives Zoe the coin, and Zoe gives her the shoes. Zoe can’t eat the coin. But she knows that Ben will take it.'],
  who: ['Your turn', 'Who can go and buy something now?', ['Zoe', 'Mia', 'Ben'],
    'Who can go and buy something now? Look for the coin.',
    ['Yes, Zoe has the coin now. What will she buy?', 'Mia had the coin, but she paid with it. Who did she give it to?', 'Ben hasn’t sold his bread yet. Look for the coin.']],
  round: ['All around', 'The coin goes around',
    '{two} Zoe goes to Ben. She gives him the coin and gets the bread. {three} And Ben goes to Mia. He gives her the coin and gets the fish. Look! Everybody has what they wanted. And the coin? It’s back with Mia. Nobody used it up. It only went around!'],
  forms: ['Many kinds', 'Money can look very different', 'Coins and notes', 'A number in the bank', 'Shells, long ago',
    'Money doesn’t have to be round. {coins} It can be coins and paper notes. {card} It can be a number that the bank writes down. Then you pay with a card or a phone. {shells} And long ago, people in many places paid with little sea shells. It only has to be something that everybody takes.'],
  trap: ['Careful', 'Is that right?', 'Some people think', 'Really',
    ['More coins are more money', 'Look at the numbers'], ['The bank gives you money for free', 'It’s money somebody put there'], ['We know who invented money', 'Nobody knows for sure'],
    'Now be careful. {x1} Are more coins always more money? No! One coin with a ten is worth more than four coins with a one. {x2} Does the machine at the bank give you money for free? No, it’s money that somebody earned and put there before. {x3} And who invented money? Nobody knows for sure. Long ago many people simply helped each other, and remembered it.'],
  home: ['Try it', 'Play market at home', 'Three toys', 'One button', 'Everybody wants a different toy',
    'Now you! {toys} Take three toys. Give one to yourself and two to other people, or to your teddy bears. {swap} Everybody wants the toy of somebody else, just like Mia, Ben and Zoe. {button} And one button is your money. Can the button go all the way around, until everybody has what they want?'],
  recap: ['To remember', 'What is money good for?', 'Swapping only works when both want it', 'Everybody takes money', 'It goes around and isn’t used up',
    'So what is money good for? {r1} You can only swap when each one wants what the other one has. {r2} But everybody takes money, because they can buy something with it, too. {r3} And money isn’t used up when you pay. It goes on to the next person. Where has your coin been before?'],
  cards: [
    { front: 'When can two people swap things?', back: 'When each one wants what the other one has.' },
    { front: 'Why does Zoe take a coin that she can’t eat?', back: 'Because Ben will take it too, and she can buy bread with it.' },
    { front: 'What happens to a coin when you pay with it?', back: 'It isn’t used up. It goes to the next person.' },
  ],
};
const he: Words = {
  title: 'בשביל מה צריך כסף?', names: ['נועה', 'דן', 'מאיה'],
  hook: ['החידה', 'מטבע אי אפשר לאכול', 'אז למה כולם רוצים אותו?',
    '{coin} הנה מטבע. אי אפשר לאכול אותו. אי אפשר ללבוש אותו. אפילו לשחק איתו בכדור אי אפשר! ובכל זאת נותנים לנו בשבילו לחם ונעליים. למה בעצם?'],
  meet: ['השוק', 'שוק בלי כסף',
    '{all} בואו נלך לשוק שאין בו כסף לאף אחד. זאת נועה. יש לה דג, אבל היא חושבת על נעליים. לדן יש לחם, והוא רוצה דג. ולמאיה יש נעליים, והיא רוצה לחם. {ask} נועה שואלת את מאיה: הנעליים שלך תמורת הדג שלי? נועה הייתה שמחה. אבל מאיה אומרת: לא, תודה. אני לא רוצה דג.'],
  fish: ['מסתכלים טוב', 'מי רוצה את הדג?', ['דן', 'מאיה', 'נועה'],
    'הסתכלו על המחשבות בבועות הלבנות. מי רוצה את הדג של נועה?',
    ['נכון, דן חושב על דג! בואו נשאל אותו.', 'מאיה חושבת על משהו אחר. הציצו בבועה שלה.', 'לנועה כבר יש את הדג. היא חושבת על נעליים.']],
  stuck: ['נתקעו', 'כולם רוצים משהו, ואף אחד לא יכול להתחלף',
    '{fish} אז נועה שואלת את דן. הוא רוצה את הדג! אבל לדן יש רק לחם, ונועה רוצה נעליים. {bread} ואז דן שואל את מאיה. היא רוצה את הלחם! אבל דן לא רוצה נעליים. הממ. לכולם יש משהו טוב. כולם רוצים משהו טוב. ואין שניים שיכולים להתחלף!'],
  help: ['הרעיון שלכם', 'מה יעזור להם?', ['משהו ששלושתם ייקחו', 'דג גדול יותר', 'עוד שלוש כיכרות לחם'],
    'מה יעזור להם? חשבו על זה רגע.',
    ['כן! אז לא צריך לחפש בדיוק את האדם הנכון. בואו ננסה.', 'מאיה לא רוצה דג קטן, וגם לא דג גדול.', 'ועדיין לא יהיו לנועה נעליים. לחם טוב רק למי שרוצה לחם.']],
  coin: ['מטבע', 'מטבע אחד מגיע לשוק',
    '{coin} עכשיו נועה מקבלת מטבע אחד. עקבו אחריו! {one} נועה נותנת למאיה את המטבע, ומאיה נותנת לה את הנעליים. מאיה לא יכולה לאכול את המטבע. אבל היא יודעת שדן ייקח אותו.'],
  who: ['תורכם', 'מי יכול לקנות משהו עכשיו?', ['מאיה', 'נועה', 'דן'],
    'מי יכול לקנות משהו עכשיו? חפשו את המטבע.',
    ['נכון, עכשיו המטבע אצל מאיה. מה היא תקנה?', 'לנועה היה המטבע, אבל היא שילמה בו. למי היא נתנה אותו?', 'דן עוד לא מכר את הלחם שלו. חפשו את המטבע.']],
  round: ['סיבוב שלם', 'המטבע עובר מיד ליד',
    '{two} מאיה הולכת לדן. היא נותנת לו את המטבע ומקבלת את הלחם. {three} ודן הולך לנועה. הוא נותן לה את המטבע ומקבל את הדג. תראו! לכולם יש מה שרצו. והמטבע? הוא שוב אצל נועה. הוא לא נגמר. הוא רק עשה סיבוב!'],
  forms: ['כל מיני סוגים', 'כסף יכול להיראות אחרת לגמרי', 'מטבעות ושטרות', 'מספר בבנק', 'צדפים, לפני הרבה שנים',
    'כסף לא חייב להיות עגול. {coins} הוא יכול להיות מטבעות ושטרות מנייר. {card} הוא יכול להיות מספר שהבנק רושם. אז משלמים בכרטיס או בטלפון. {shells} ולפני הרבה שנים שילמו בהרבה מקומות בצדפים קטנים מהים. זה רק צריך להיות משהו שכולם לוקחים.'],
  trap: ['זהירות', 'זה נכון?', 'יש מי שחושבים', 'באמת',
    ['יותר מטבעות זה יותר כסף', 'מסתכלים על המספרים'], ['הבנק נותן כסף בחינם', 'זה כסף שמישהו שם שם'], ['יודעים מי המציא את הכסף', 'אף אחד לא יודע בוודאות'],
    'עכשיו צריך להיזהר. {x1} יותר מטבעות זה תמיד יותר כסף? לא! מטבע אחד של עשר שווה יותר מארבעה מטבעות של אחד. {x2} המכשיר של הבנק נותן כסף בחינם? לא, זה כסף שמישהו הרוויח ושם שם קודם. {x3} ומי המציא את הכסף? אף אחד לא יודע בוודאות. לפני הרבה שנים אנשים רבים פשוט עזרו זה לזה, וזכרו את זה.'],
  home: ['לנסות', 'משחקים בשוק בבית', 'שלושה צעצועים', 'כפתור אחד', 'כל אחד רוצה צעצוע אחר',
    'עכשיו אתם! {toys} קחו שלושה צעצועים. אחד בשבילכם, ושניים לאנשים אחרים, או לדובים שלכם. {swap} כל אחד רוצה צעצוע של מישהו אחר, בדיוק כמו נועה, דן ומאיה. {button} וכפתור אחד הוא הכסף שלכם. האם הכפתור יצליח לעשות סיבוב שלם, עד שלכולם יהיה מה שהם רוצים?'],
  recap: ['לזכור', 'בשביל מה צריך כסף?', 'מתחלפים רק כששניהם רוצים', 'כסף כולם לוקחים', 'הוא עובר הלאה ולא נגמר',
    'אז בשביל מה צריך כסף? {r1} להתחלף אפשר רק כשכל אחד רוצה את מה שיש לשני. {r2} אבל כסף כולם לוקחים, כי גם הם יכולים לקנות בו משהו. {r3} וכשמשלמים, המטבע לא נגמר. הוא עובר לאדם הבא. איפה היה המטבע שלכם קודם?'],
  cards: [
    { front: 'מתי שני אנשים יכולים להחליף דברים?', back: 'כשכל אחד רוצה את מה שיש לשני.' },
    { front: 'למה מאיה לוקחת מטבע שאי אפשר לאכול?', back: 'כי גם דן ייקח אותו, והיא תוכל לקנות בו לחם.' },
    { front: 'מה קורה למטבע כשמשלמים בו?', back: 'הוא לא נגמר. הוא עובר לאדם הבא.' },
  ],
};
const ar: Words = {
  title: 'ما فائدة النقود؟', names: ['ليلى', 'سامي', 'نور'],
  hook: ['اللغز', 'لا يمكنك أن تأكل قطعة نقود', 'فلماذا يريدها الجميع؟',
    '{coin} انظر، هذه قطعة نقود. لا يمكنك أن تأكلها. ولا يمكنك أن تلبسها. ولا يمكنك حتى أن تلعب بها الكرة! ومع ذلك يعطيك الناس مقابلها خبزًا وحذاء. لماذا يفعلون ذلك؟'],
  meet: ['السوق', 'سوق بلا نقود',
    '{all} هيا نذهب إلى سوق لا يملك فيه أحد نقودًا. هذه ليلى. معها سمكة، لكنها تفكر في حذاء. وسامي معه خبز ويريد سمكة. ونور معها حذاء وتريد خبزًا. {ask} تسأل ليلى نور: هل تعطينني الحذاء مقابل السمكة؟ ليلى ستفرح بذلك. لكن نور تقول: لا، شكرًا. لا أريد سمكة.'],
  fish: ['انظر جيدًا', 'من يريد السمكة؟', ['سامي', 'نور', 'ليلى'],
    'انظر إلى الأفكار في الفقاعات البيضاء. من يريد سمكة ليلى؟',
    ['نعم، سامي يفكر في سمكة! هيا نسأله.', 'نور تفكر في شيء آخر. انظر إلى فقاعتها.', 'السمكة مع ليلى أصلًا. هي تفكر في حذاء.']],
  stuck: ['لا حل', 'الكل يريد شيئًا، ولا أحد يستطيع أن يبادل',
    '{fish} فتسأل ليلى سامي. إنه يريد السمكة! لكن سامي معه خبز فقط، وليلى تريد حذاء. {bread} ثم يسأل سامي نور. إنها تريد الخبز! لكن سامي لا يريد حذاء. مممم. مع كل واحد شيء جيد. وكل واحد يريد شيئًا جيدًا. ولا يوجد اثنان يستطيعان أن يتبادلا!'],
  help: ['فكرتك', 'ما الذي يساعدهم؟', ['شيء يقبله الثلاثة', 'سمكة أكبر', 'ثلاثة أرغفة خبز أخرى'],
    'ما الذي يساعدهم؟ فكّر قليلًا.',
    ['نعم! عندها لا يحتاج أحد إلى البحث عن الشخص المناسب تمامًا. هيا نجرّب.', 'نور لا تريد سمكة صغيرة، ولا تريد سمكة كبيرة.', 'لن تحصل ليلى على حذائها بعد. الخبز مفيد فقط لمن يريد خبزًا.']],
  coin: ['قطعة نقود', 'قطعة نقود واحدة تصل إلى السوق',
    '{coin} الآن تحصل ليلى على قطعة نقود واحدة. راقب أين تذهب! {one} تعطي ليلى القطعة لنور، وتعطيها نور الحذاء. لا تستطيع نور أن تأكل القطعة. لكنها تعرف أن سامي سيقبلها.'],
  who: ['دورك', 'من يستطيع أن يشتري شيئًا الآن؟', ['نور', 'ليلى', 'سامي'],
    'من يستطيع أن يشتري شيئًا الآن؟ ابحث عن قطعة النقود.',
    ['نعم، القطعة مع نور الآن. ماذا ستشتري؟', 'كانت القطعة مع ليلى، لكنها دفعتها. لمن أعطتها؟', 'لم يبع سامي خبزه بعد. ابحث عن قطعة النقود.']],
  round: ['دورة كاملة', 'القطعة تنتقل من يد إلى يد',
    '{two} تذهب نور إلى سامي. تعطيه القطعة وتأخذ الخبز. {three} ويذهب سامي إلى ليلى. يعطيها القطعة ويأخذ السمكة. انظر! حصل كل واحد على ما أراد. وقطعة النقود؟ عادت إلى ليلى. لم تنته. لقد دارت دورة فقط!'],
  forms: ['أنواع كثيرة', 'قد يكون شكل النقود مختلفًا جدًا', 'قطع معدنية وأوراق', 'رقم في البنك', 'أصداف، قبل زمن طويل',
    'ليس من الضروري أن تكون النقود مستديرة. {coins} قد تكون قطعًا معدنية وأوراقًا. {card} وقد تكون رقمًا يسجّله البنك. عندها تدفع بالبطاقة أو بالهاتف. {shells} وقبل زمن طويل دفع الناس في أماكن كثيرة بأصداف صغيرة من البحر. المهم أن تكون شيئًا يقبله الجميع.'],
  trap: ['انتبه', 'هل هذا صحيح؟', 'يظن بعضهم', 'في الحقيقة',
    ['قطع أكثر تعني نقودًا أكثر', 'انظر إلى الأرقام'], ['البنك يعطي النقود مجانًا', 'هي نقود وضعها أحد هناك'], ['نعرف من اخترع النقود', 'لا أحد يعرف بالتأكيد'],
    'انتبه الآن. {x1} هل القطع الأكثر تعني دائمًا نقودًا أكثر؟ لا! قطعة واحدة عليها عشرة قيمتها أكبر من أربع قطع على كل منها واحد. {x2} هل تعطيك آلة البنك نقودًا مجانًا؟ لا، هذه نقود كسبها أحد ووضعها هناك من قبل. {x3} ومن اخترع النقود؟ لا أحد يعرف بالتأكيد. قبل زمن طويل كان كثير من الناس يساعد بعضهم بعضًا ويتذكرون ذلك.'],
  home: ['جرّب', 'العب لعبة السوق في البيت', 'ثلاث ألعاب', 'زر واحد', 'كل واحد يريد لعبة مختلفة',
    'والآن أنت! {toys} خذ ثلاث ألعاب. واحدة لك، واثنتان لغيرك، أو لدببتك. {swap} كل واحد يريد لعبة شخص آخر، تمامًا مثل ليلى وسامي ونور. {button} وزر واحد هو نقودك. هل يستطيع الزر أن يدور دورة كاملة، حتى يحصل كل واحد على ما يريد؟'],
  recap: ['لنتذكر', 'ما فائدة النقود؟', 'المبادلة تنجح فقط حين يريدها الاثنان', 'الجميع يقبل النقود', 'تنتقل ولا تنتهي',
    'إذن ما فائدة النقود؟ {r1} لا يمكنك أن تبادل إلا إذا أراد كل واحد ما مع الآخر. {r2} لكن الجميع يقبل النقود، لأنهم يستطيعون أن يشتروا بها شيئًا أيضًا. {r3} والنقود لا تنتهي حين تدفع. إنها تنتقل إلى الشخص التالي. أين كانت قطعتك من قبل؟'],
  cards: [
    { front: 'متى يستطيع شخصان أن يتبادلا الأشياء؟', back: 'حين يريد كل واحد ما مع الآخر.' },
    { front: 'لماذا تقبل نور قطعة نقود لا تستطيع أن تأكلها؟', back: 'لأن سامي سيقبلها أيضًا، فتشتري بها خبزًا.' },
    { front: 'ماذا يحدث لقطعة النقود حين تدفع بها؟', back: 'لا تنتهي. تنتقل إلى الشخص التالي.' },
  ],
};
const ru: Words = {
  title: 'Зачем нужны деньги?', names: ['Аня', 'Петя', 'Катя'],
  hook: ['Загадка', 'Монету нельзя съесть', 'Почему же она всем нужна?',
    '{coin} Смотрите, монета. Её нельзя съесть. Её нельзя надеть. С ней даже в мяч не поиграешь! И всё-таки за неё дают хлеб и ботинки. Почему?'],
  meet: ['Рынок', 'Рынок без денег',
    '{all} Пойдёмте на рынок, где ни у кого нет денег. Это Аня. У неё есть рыба, а думает она о ботинках. У Пети есть хлеб, а хочет он рыбу. А у Кати есть ботинки, и она хочет хлеба. {ask} Аня спрашивает Катю: твои ботинки за мою рыбу? Аня была бы рада. Но Катя говорит: нет, спасибо. Я не хочу рыбу.'],
  fish: ['Посмотрите внимательно', 'Кто хочет рыбу?', ['Петя', 'Катя', 'Аня'],
    'Посмотрите на мысли в белых кружках. Кто хочет Анину рыбу?',
    ['Да, Петя думает о рыбе! Давайте спросим его.', 'Катя думает о другом. Загляните в её кружок.', 'Рыба и так у Ани. Она думает о ботинках.']],
  stuck: ['Не выходит', 'Все чего-то хотят, а поменяться не может никто',
    '{fish} И Аня спрашивает Петю. Он хочет рыбу! Но у Пети только хлеб, а Аня хочет ботинки. {bread} Тогда Петя спрашивает Катю. Она хочет хлеба! Но Пете не нужны ботинки. Хм. У каждого есть что-то хорошее. Каждый хочет что-то хорошее. И никакие двое не могут поменяться!'],
  help: ['Ваша идея', 'Что им поможет?', ['То, что возьмут все трое', 'Рыба побольше', 'Ещё три буханки хлеба'],
    'Что им поможет? Подумайте немного.',
    ['Да! Тогда не надо искать именно того, кто нужен. Давайте попробуем.', 'Кате не нужна маленькая рыба, и большая тоже не нужна.', 'У Ани всё равно не будет ботинок. Хлеб нужен только тому, кто хочет хлеба.']],
  coin: ['Монета', 'На рынке появляется одна монета',
    '{coin} Теперь у Ани есть одна монета. Следите за ней! {one} Аня даёт Кате монету, а Катя даёт ей ботинки. Съесть монету Катя не может. Но она знает, что Петя её возьмёт.'],
  who: ['Ваша очередь', 'Кто теперь может что-нибудь купить?', ['Катя', 'Аня', 'Петя'],
    'Кто теперь может что-нибудь купить? Найдите монету.',
    ['Да, монета теперь у Кати. Что она купит?', 'Монета была у Ани, но она ею заплатила. Кому она её отдала?', 'Петя ещё не продал свой хлеб. Найдите монету.']],
  round: ['По кругу', 'Монета идёт по кругу',
    '{two} Катя идёт к Пете. Она даёт ему монету и получает хлеб. {three} А Петя идёт к Ане. Он даёт ей монету и получает рыбу. Смотрите! У каждого есть то, что он хотел. А монета? Она снова у Ани. Она не кончилась. Она просто прошла по кругу!'],
  forms: ['Разные деньги', 'Деньги бывают совсем разными', 'Монеты и купюры', 'Число в банке', 'Ракушки, давным-давно',
    'Деньги не обязательно круглые. {coins} Это могут быть монеты и бумажные купюры. {card} Это может быть число, которое записывает банк. Тогда платят картой или телефоном. {shells} А давным-давно во многих местах платили маленькими морскими ракушками. Нужно только, чтобы их брали все.'],
  trap: ['Осторожно', 'Это правда?', 'Кто-то думает', 'На самом деле',
    ['Больше монет — больше денег', 'Смотрите на числа'], ['Банк даёт деньги просто так', 'Их туда кто-то положил'], ['Мы знаем, кто придумал деньги', 'Точно не знает никто'],
    'А теперь осторожно. {x1} Если монет больше, то и денег всегда больше? Нет! Одна монета с десяткой стоит больше, чем четыре монеты с единицей. {x2} Банкомат даёт деньги просто так? Нет, это деньги, которые кто-то заработал и положил туда раньше. {x3} А кто придумал деньги? Точно не знает никто. Давным-давно многие люди просто помогали друг другу и помнили об этом.'],
  home: ['Попробуйте', 'Поиграйте в рынок дома', 'Три игрушки', 'Одна пуговица', 'Каждый хочет другую игрушку',
    'Теперь вы! {toys} Возьмите три игрушки. Одну себе, а две дайте другим людям или своим мишкам. {swap} Каждый хочет чужую игрушку, совсем как Аня, Петя и Катя. {button} А одна пуговица — ваши деньги. Сможет ли пуговица пройти весь круг, чтобы у каждого было то, что он хочет?'],
  recap: ['Запомним', 'Зачем нужны деньги?', 'Меняются, только если хотят оба', 'Деньги берут все', 'Они идут дальше и не кончаются',
    'Так зачем нужны деньги? {r1} Поменяться можно, только если каждый хочет то, что есть у другого. {r2} А деньги берут все, потому что на них тоже можно что-то купить. {r3} И когда вы платите, монета не кончается. Она идёт к следующему человеку. Где была ваша монета раньше?'],
  cards: [
    { front: 'Когда два человека могут поменяться вещами?', back: 'Когда каждый хочет то, что есть у другого.' },
    { front: 'Почему Катя берёт монету, которую нельзя съесть?', back: 'Потому что Петя её тоже возьмёт, и она купит на неё хлеб.' },
    { front: 'Что происходит с монетой, когда ею платят?', back: 'Она не кончается. Она идёт к следующему человеку.' },
  ],
};

export const COIN_LESSON: Record<Locale, LessonDraft> = { en: lesson(en), he: lesson(he), ar: lesson(ar), ru: lesson(ru) };
/** For the instructions: the market, a question about it, and one coin. */
export const TRADE_EXAMPLE = [COIN_LESSON.en.scenes[1], COIN_LESSON.en.scenes[2], COIN_LESSON.en.scenes[5]];
