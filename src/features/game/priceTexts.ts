import type { Locale } from '@shared/locales';
import type { Effect, Good, Mix } from '@shared/priceGame';

type Shift = Exclude<Effect, 'same'>;
export interface PriceTexts {
  step: (n: number, all: number) => string; ask: string; buyers: string; sellers: string; picture: string;
  goods: Record<Good, string>;
  /** What happened, in a sentence or two. */
  story: Record<Good, Record<Shift, string>>; same: Record<Good, (from: number, to: number) => string>;
  options: Record<Effect, string>;
  mix: Record<Mix, string>; yes: string; right: Record<Shift, string>; stays: (gap: number) => string; shown: string;
  /** Finding the new price */
  now: (old: number, gap: number) => string; set: string; price: string; lower: string; higher: string; tryIt: string; coins: (n: number) => string;
  off: (at: number, gap: number) => string; fits: (at: number, was: number) => string; show: string;
  next: string; result: string; done: (n: number, all: number) => string; doneBody: string; again: string; lesson: string;
}
const g = (n: number | string) => `\u2066${n}\u2069`;
const ru = (n: number, one: string, few: string, many: string) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);

/** So many go without (more than 0), or are left over. */
const outEn = (n: number) => (n > 0 ? `${n} ${n === 1 ? 'goes' : 'go'} without` : `${-n} ${n === -1 ? 'is' : 'are'} left over`);
const outHe = (n: number) => (n === 1 ? 'אחד נשאר בלי' : n > 0 ? `${n} נשארים בלי` : n === -1 ? 'אחד נשאר מיותר' : `${-n} נשארו מיותרים`);
const outRu = (n: number) => (n > 0 ? `${n} ${ru(n, 'человек останется', 'человека останутся', 'человек останутся')} ни с чем` : `лишних останется ${-n}`);

export const PRICE_TEXTS: Record<Locale, PriceTexts> = {
  en: {
    step: (n, all) => `${n} of ${all}`, ask: 'What does that change?', buyers: 'Buyers', sellers: 'Sellers', picture: 'The market',
    goods: { lemonade: 'Lemonade', bikes: 'Used bikes', umbrellas: 'Umbrellas' },
    story: {
      lemonade: { wantMore: 'A heat wave comes. Everybody is thirsty.', wantLess: 'It turns cold and rainy. Hardly anybody is thirsty.', sellMore: 'Lemons and sugar get much cheaper.', sellLess: 'Lemons get much dearer.' },
      bikes: { wantMore: 'The town builds safe bike paths. Now many want to ride.', wantLess: 'The bus is free from now on. Many don’t need a bike any more.', sellMore: 'A garage repairs old bikes for free, so selling one costs less work and money.', sellLess: 'Before a bike may be sold, its owner now has to pay for a safety check.' },
      umbrellas: { wantMore: 'The forecast says: rain for weeks!', wantLess: 'The forecast says: sunshine for weeks!', sellMore: 'New machines make umbrellas with much less work.', sellLess: 'The cloth for umbrellas gets much dearer.' },
    },
    same: {
      lemonade: (a, b) => `The stand changes its sign: a cup costs ${b} coins now, not ${a}. Nothing else happens.`,
      bikes: (a, b) => `The bike market has a new rule: every bike costs ${b} coins now, not ${a}. Nothing else happens.`,
      umbrellas: (a, b) => `The shops write a new price on the umbrellas: ${b} coins, not ${a}. Nothing else happens.`,
    },
    options: { wantMore: 'Buyers would pay more', wantLess: 'Buyers would pay less', sellMore: 'Sellers would take less', sellLess: 'Sellers need more', same: 'Only the price. Nobody changes their mind' },
    mix: {
      side: 'Think about who the story is about: those who buy, or those who sell?',
      way: 'You’ve got the right people. But would they now give or take more, or less?',
      stay: 'Look at the people again. Is there somebody who would now give or take something else than yesterday?',
      moved: 'Look at the faces one by one. Would anybody now pay more or less than yesterday, just because the sign is new?',
    },
    yes: 'Yes.', right: {
      wantMore: 'Every buyer would pay more, so the whole blue line moves up.', wantLess: 'Every buyer would pay less, so the whole blue line moves down.',
      sellMore: 'Every seller would take less, so the whole yellow line moves down.', sellLess: 'Every seller needs more, so the whole yellow line moves up.',
    },
    stays: (n) => `Both lines stay where they are. At the new price we only meet other people on them, and it doesn’t fit any more: ${outEn(n)}.`,
    shown: 'Here’s what happens.',
    now: (old, n) => `The old price of ${old} doesn’t fit any more: ${outEn(n)}.`,
    set: 'Find the price that fits now', price: 'Price', lower: 'One coin less', higher: 'One coin more', tryIt: 'Try this price', coins: (n) => `${n} ${n === 1 ? 'coin' : 'coins'}`,
    off: (at, n) => `At ${at}, ${outEn(n)}. Should it cost more or less?`,
    fits: (at, was) => `At ${at}, as many are wanted as are for sale. So the price has gone ${at > was ? 'up' : 'down'}, from ${was} to ${at}.`, show: 'Show me',
    next: 'Next', result: 'See the result', done: (n, all) => `${n} of ${all} right away`, doneBody: 'A line moves only when people change their minds. A new price is just another place on it.', again: 'Play again', lesson: 'Watch the lesson: Why are the tickets gone in a minute?',
  },
  he: {
    step: (n, all) => `${n} מתוך ${all}`, ask: 'מה זה משנה?', buyers: 'קונים', sellers: 'מוכרים', picture: 'השוק',
    goods: { lemonade: 'לימונדה', bikes: 'אופניים משומשים', umbrellas: 'מטריות' },
    story: {
      lemonade: { wantMore: 'מגיע גל חום. כולם צמאים.', wantLess: 'נהיה קר וגשום. כמעט אף אחד לא צמא.', sellMore: 'הלימונים והסוכר נהיים הרבה יותר זולים.', sellLess: 'הלימונים נהיים הרבה יותר יקרים.' },
      bikes: { wantMore: 'העירייה בונה שבילי אופניים בטוחים. עכשיו הרבה אנשים רוצים לרכוב.', wantLess: 'מעכשיו האוטובוס חינם. הרבה אנשים כבר לא צריכים אופניים.', sellMore: 'מוסך מתקן אופניים ישנים בחינם, אז למכור אותם עולה פחות עבודה וכסף.', sellLess: 'לפני שמוכרים אופניים, הבעלים חייבים עכשיו לשלם על בדיקת בטיחות.' },
      umbrellas: { wantMore: 'התחזית: גשם במשך שבועות!', wantLess: 'התחזית: שמש במשך שבועות!', sellMore: 'מכונות חדשות מייצרות מטריות בהרבה פחות עבודה.', sellLess: 'הבד למטריות נהיה הרבה יותר יקר.' },
    },
    same: {
      lemonade: (a, b) => `בדוכן מחליפים את השלט: עכשיו כוס עולה ${b} מטבעות ולא ${a}. שום דבר אחר לא קורה.`,
      bikes: (a, b) => `בשוק האופניים יש כלל חדש: כל זוג עולה עכשיו ${b} מטבעות ולא ${a}. שום דבר אחר לא קורה.`,
      umbrellas: (a, b) => `בחנויות כותבים מחיר חדש על המטריות: ${b} מטבעות ולא ${a}. שום דבר אחר לא קורה.`,
    },
    options: { wantMore: 'הקונים מוכנים לשלם יותר', wantLess: 'הקונים מוכנים לשלם פחות', sellMore: 'למוכרים מספיק פחות', sellLess: 'המוכרים צריכים יותר', same: 'רק את המחיר. אף אחד לא משנה את דעתו' },
    mix: {
      side: 'על מי מדובר בסיפור: על מי שקונה או על מי שמוכר?',
      way: 'האנשים הנכונים. אבל האם עכשיו הם ייתנו או ייקחו יותר, או פחות?',
      stay: 'כדאי להסתכל שוב על האנשים. יש מישהו שעכשיו ייתן או ייקח סכום אחר מאתמול?',
      moved: 'כדאי לעבור פרצוף פרצוף. האם מישהו ישלם עכשיו יותר או פחות מאתמול, רק כי השלט חדש?',
    },
    yes: 'נכון.', right: {
      wantMore: 'כל קונה מוכן לשלם יותר, אז כל הקו הכחול עולה.', wantLess: 'כל קונה מוכן לשלם פחות, אז כל הקו הכחול יורד.',
      sellMore: 'לכל מוכר מספיק פחות, אז כל הקו הצהוב יורד.', sellLess: 'כל מוכר צריך יותר, אז כל הקו הצהוב עולה.',
    },
    stays: (n) => `שני הקווים נשארים במקום. במחיר החדש רק פוגשים עליהם אנשים אחרים, וזה כבר לא מתאים: ${outHe(n)}.`,
    shown: 'הנה מה שקורה.',
    now: (old, n) => `המחיר הישן, ${old}, כבר לא מתאים: ${outHe(n)}.`,
    set: 'למצוא את המחיר שמתאים עכשיו', price: 'מחיר', lower: 'מטבע אחד פחות', higher: 'מטבע אחד יותר', tryIt: 'לנסות את המחיר', coins: (n) => (n === 1 ? 'מטבע אחד' : `${n} מטבעות`),
    off: (at, n) => `במחיר ${at}, ${outHe(n)}. צריך לעלות יותר או פחות?`,
    fits: (at, was) => `במחיר ${at} רוצים לקנות בדיוק כמה שיש למכירה. אז המחיר ${at > was ? 'עלה' : 'ירד'}, מ־${was} ל־${at}.`, show: 'להראות לי',
    next: 'הבא', result: 'לתוצאה', done: (n, all) => `${n} מתוך ${all} בניסיון הראשון`, doneBody: 'קו זז רק כשאנשים משנים את דעתם. מחיר חדש הוא רק מקום אחר על הקו.', again: 'לשחק שוב', lesson: 'לצפות בשיעור: למה הכרטיסים נגמרים תוך דקה?',
  },
  ar: {
    step: (n, all) => `${g(n)} من ${g(all)}`, ask: 'ما الذي يغيّره هذا؟', buyers: 'المشترون', sellers: 'البائعون', picture: 'السوق',
    goods: { lemonade: 'عصير الليمون', bikes: 'دراجات مستعملة', umbrellas: 'مظلات' },
    story: {
      lemonade: { wantMore: 'جاءت موجة حر، والجميع عطشان.', wantLess: 'صار الجو باردًا وممطرًا، ولا يكاد أحد يعطش.', sellMore: 'صار الليمون والسكر أرخص بكثير.', sellLess: 'صار الليمون أغلى بكثير.' },
      bikes: { wantMore: 'بنت المدينة طرقًا آمنة للدراجات، والآن يريد كثيرون الركوب.', wantLess: 'صارت الحافلة مجانية، ولم يعد كثيرون بحاجة إلى دراجة.', sellMore: 'ورشة تصلح الدراجات القديمة مجانًا، فصار بيعها أقل كلفة وتعبًا.', sellLess: 'قبل بيع أي دراجة، على صاحبها الآن أن يدفع ثمن فحص السلامة.' },
      umbrellas: { wantMore: 'توقعات الطقس: مطر لأسابيع!', wantLess: 'توقعات الطقس: شمس لأسابيع!', sellMore: 'آلات جديدة تصنع المظلات بجهد أقل بكثير.', sellLess: 'صار قماش المظلات أغلى بكثير.' },
    },
    same: {
      lemonade: (a, b) => `غيّر الكشك لافتته: سعر الكوب الآن ${g(b)} قطعة نقدية، لا ${g(a)}. ولا شيء آخر يحدث.`,
      bikes: (a, b) => `في سوق الدراجات قاعدة جديدة: سعر كل دراجة الآن ${g(b)} قطعة نقدية، لا ${g(a)}. ولا شيء آخر يحدث.`,
      umbrellas: (a, b) => `كتبت المتاجر سعرًا جديدًا على المظلات: ${g(b)} قطعة نقدية، لا ${g(a)}. ولا شيء آخر يحدث.`,
    },
    options: { wantMore: 'المشترون يدفعون أكثر', wantLess: 'المشترون يدفعون أقل', sellMore: 'البائعون يقبلون أقل', sellLess: 'البائعون يحتاجون أكثر', same: 'السعر فقط، ولا أحد يغيّر رأيه' },
    mix: {
      side: 'عمّن تتحدث القصة: عمّن يشتري أم عمّن يبيع؟',
      way: 'الأشخاص صحيحون. لكن هل سيدفعون أو يقبلون الآن أكثر أم أقل؟',
      stay: 'انظر إلى الأشخاص مرة أخرى. هل بينهم من سيدفع أو يقبل الآن غير ما كان أمس؟',
      moved: 'انظر إلى الوجوه واحدًا واحدًا. هل سيدفع أحد أكثر أو أقل من أمس لمجرد أن اللافتة جديدة؟',
    },
    yes: 'نعم.', right: {
      wantMore: 'كل مشترٍ يقبل أن يدفع أكثر، فيرتفع الخط الأزرق كله.', wantLess: 'كل مشترٍ يقبل أن يدفع أقل، فينخفض الخط الأزرق كله.',
      sellMore: 'كل بائع يقبل بأقل، فينخفض الخط الأصفر كله.', sellLess: 'كل بائع يحتاج إلى أكثر، فيرتفع الخط الأصفر كله.',
    },
    stays: (n) => `الخطان يبقيان مكانهما. عند السعر الجديد نلتقي عليهما بأشخاص آخرين فقط، ولم يعد السعر مناسبًا: ${n > 0 ? 'النقص' : 'الفائض'} ${g(Math.abs(n))}.`,
    shown: 'هذا ما يحدث.',
    now: (old, n) => `السعر القديم ${g(old)} لم يعد مناسبًا: ${n > 0 ? 'النقص' : 'الفائض'} ${g(Math.abs(n))}.`,
    set: 'جد السعر المناسب الآن', price: 'السعر', lower: 'أقل بقطعة واحدة', higher: 'أكثر بقطعة واحدة', tryIt: 'جرّب هذا السعر', coins: (n) => `السعر ${g(n)}`,
    off: (at, n) => `عند السعر ${g(at)}، ${n > 0 ? 'النقص' : 'الفائض'} ${g(Math.abs(n))}. هل يجب أن يرتفع السعر أم ينخفض؟`,
    fits: (at, was) => `عند السعر ${g(at)} يتساوى المطلوب والمعروض. إذن ${at > was ? 'ارتفع' : 'انخفض'} السعر من ${g(was)} إلى ${g(at)}.`, show: 'أرني',
    next: 'التالي', result: 'إلى النتيجة', done: (n, all) => `${g(n)} من ${g(all)} من أول مرة`, doneBody: 'لا يتحرك الخط إلا عندما يغيّر الناس رأيهم. أما السعر الجديد فهو موضع آخر عليه فقط.', again: 'العب مرة أخرى', lesson: 'شاهد الدرس: لماذا تنفد التذاكر في دقيقة؟',
  },
  ru: {
    step: (n, all) => `${n} из ${all}`, ask: 'Что от этого меняется?', buyers: 'Покупатели', sellers: 'Продавцы', picture: 'Рынок',
    goods: { lemonade: 'Лимонад', bikes: 'Подержанные велосипеды', umbrellas: 'Зонты' },
    story: {
      lemonade: { wantMore: 'Наступила жара. Все хотят пить.', wantLess: 'Стало холодно и дождливо. Пить почти никому не хочется.', sellMore: 'Лимоны и сахар сильно подешевели.', sellLess: 'Лимоны сильно подорожали.' },
      bikes: { wantMore: 'В городе построили безопасные велодорожки. Теперь многие хотят кататься.', wantLess: 'Автобус теперь бесплатный. Многим велосипед больше не нужен.', sellMore: 'Мастерская чинит старые велосипеды бесплатно, и продавать их стало дешевле и проще.', sellLess: 'Теперь перед продажей велосипеда хозяин должен заплатить за проверку безопасности.' },
      umbrellas: { wantMore: 'Прогноз: дожди на несколько недель!', wantLess: 'Прогноз: солнце на несколько недель!', sellMore: 'Новые станки делают зонты с гораздо меньшим трудом.', sellLess: 'Ткань для зонтов сильно подорожала.' },
    },
    same: {
      lemonade: (a, b) => `В киоске сменили табличку: стакан стоит теперь ${b} ${ru(b, 'монету', 'монеты', 'монет')}, а не ${a}. Больше ничего не происходит.`,
      bikes: (a, b) => `На рынке велосипедов новое правило: каждый стоит теперь ${b} ${ru(b, 'монету', 'монеты', 'монет')}, а не ${a}. Больше ничего не происходит.`,
      umbrellas: (a, b) => `В магазинах на зонтах написали новую цену: ${b} ${ru(b, 'монета', 'монеты', 'монет')}, а не ${a}. Больше ничего не происходит.`,
    },
    options: { wantMore: 'Покупатели готовы платить больше', wantLess: 'Покупатели готовы платить меньше', sellMore: 'Продавцам хватит меньшего', sellLess: 'Продавцам нужно больше', same: 'Только цена. Никто не передумал' },
    mix: {
      side: 'О ком эта история: о тех, кто покупает, или о тех, кто продаёт?',
      way: 'Люди выбраны верно. Но они теперь готовы отдать или взять больше или меньше?',
      stay: 'Посмотрите на людей ещё раз. Кто-нибудь готов теперь отдать или взять не столько, сколько вчера?',
      moved: 'Посмотрите на лица по одному. Заплатит ли кто-нибудь больше или меньше, чем вчера, только потому, что табличка новая?',
    },
    yes: 'Верно.', right: {
      wantMore: 'Каждый покупатель готов платить больше, и вся синяя линия поднимается.', wantLess: 'Каждый покупатель готов платить меньше, и вся синяя линия опускается.',
      sellMore: 'Каждому продавцу хватит меньшего, и вся жёлтая линия опускается.', sellLess: 'Каждому продавцу нужно больше, и вся жёлтая линия поднимается.',
    },
    stays: (n) => `Обе линии остаются на месте. При новой цене мы просто встречаем на них других людей, и она уже не подходит: ${outRu(n)}.`,
    shown: 'Вот что происходит.',
    now: (old, n) => `Старая цена ${old} больше не подходит: ${outRu(n)}.`,
    set: 'Найдите цену, которая подходит теперь', price: 'Цена', lower: 'На монету меньше', higher: 'На монету больше', tryIt: 'Проверить цену', coins: (n) => `${n} ${ru(n, 'монета', 'монеты', 'монет')}`,
    off: (at, n) => `При цене ${at} ${outRu(n)}. Цена должна быть выше или ниже?`,
    fits: (at, was) => `При цене ${at} купить хотят ровно столько, сколько продаётся. Значит, цена ${at > was ? 'выросла' : 'снизилась'} с ${was} до ${at}.`, show: 'Показать',
    next: 'Дальше', result: 'К результату', done: (n, all) => `${n} из ${all} с первого раза`, doneBody: 'Линия сдвигается, только когда люди передумали. Новая цена — это просто другое место на ней.', again: 'Сыграть ещё раз', lesson: 'Посмотреть урок: почему билеты исчезают за минуту?',
  },
};
