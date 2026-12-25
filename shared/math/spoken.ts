import type { Locale } from '../locales.js';

/**
 * Sums that are said in words: "three times fourteen is forty-two", "6 כפול 7 זה 42", "семь плюс пять будет двенадцать".
 * Talk mode, podcasts and the voice of a video lesson have no "=" to look for. As careful as claims.ts: what could mean
 * something else is left alone, because calling a right sentence wrong would be worse than missing a wrong one.
 */
export interface SpokenSum { /** "3*14" */ sum: string; /** The same from left to right, when that is something else: a voice has no brackets. */ inOrder?: string; said: number }

type Sign = '+' | '-' | '*' | '/';
interface Lang {
  /** 0 to 19. */ units: Record<string, number>; tens: Record<string, number>; /** 100 to 900 in one word. */ hundreds: Record<string, number>;
  hundred: string[]; thousand: string[]; /** 2000 in one word. */ twoThousand: string[];
  /** "עשרה" after a unit: 13. */ teen?: string[];
  /** A letter joined to the front of a word that means "and", and one that means "to". */ and?: string; to?: string;
  minus: string[];
  signs: [words: string, sign: Sign, /** Only with a clear "equals". */ careful?: true][];
  equals: string[]; is: string[];
  /** "дважды два" */ fold?: Record<string, number>;
  /** Before the sum in the same part of the sentence: then it may be a piece of a longer one, or something nobody claims. */ before: RegExp;
  /** Right after the result: then it isn't the whole result. */ after: RegExp;
  /** The speaker takes it back. */ oops: RegExp;
  /** Little words after which a small result still counts ("… is two, so"). */ then: RegExp;
  /** Where numbers go round. */ round: RegExp;
}
const dict = (words: string, from = 0, step = 1): Record<string, number> => Object.fromEntries(words.split(' ').flatMap((w, i) => w.split('|').map((x) => [x, from + i * step])));

const EN: Lang = {
  units: dict('zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'),
  tens: dict('twenty thirty forty|fourty fifty sixty seventy eighty ninety', 20, 10), hundreds: {}, hundred: ['hundred'], thousand: ['thousand'], twoThousand: [],
  minus: ['minus', 'negative'],
  signs: [['plus', '+'], ['minus', '-'], ['times', '*'], ['multiplied by', '*'], ['divided by', '/'], ['over', '/', true]],
  equals: ['equals', 'equal', 'is equal to', 'are equal to'], is: ['is', 'are', 'makes', 'make', 'gives', 'give', 'that\'s', 'that is'],
  before: /^(?:half|halves|third|thirds|quarter|quarters|root|squared|cubed|power|percent|double|twice|triple|sum|product|difference|not|n't|isn't|never|nobody|wrong|mistake|think|thinks|thought|said|say|says|wrote|if|imagine|suppose|pretend|claim|claims|believe|believes|why|of)$/,
  after: /^(?:percent|squared|cubed|point|something|odd|or|to|times|plus|minus|over|divided|multiplied|hundred|thousand|million|billion|dozen|half|third|thirds|quarter|quarters|tenths|hundredths|remainder|o'clock|of|and|tens|ones|hundreds|thousands)$/,
  oops: /^(?:no|wait|sorry|oops|not|wrong|hang|hold|um|er|isn't|right)$/, then: /^(?:so|and|but|because|then|too|exactly|right|again)$/,
  round: /\b(?:clock|clocks|o'clock|modulo|mod|binary|remainder|midnight|noon)\b/i,
};
const HE: Lang = {
  units: dict('אפס אחד|אחת שניים|שתיים|שתים שלוש|שלושה ארבע|ארבעה חמש|חמישה שש|שישה|ששה שבע|שבעה שמונה תשע|תשעה עשר|עשרה'),
  tens: dict('עשרים שלושים ארבעים חמישים|חמשים שישים|ששים שבעים שמונים תשעים', 20, 10), hundreds: { מאתיים: 200 }, hundred: ['מאה', 'מאות'], thousand: ['אלף', 'אלפים'], twoThousand: ['אלפיים'],
  teen: ['עשר', 'עשרה'], and: 'ו', to: 'ל', minus: ['מינוס'],
  signs: [['ועוד', '+'], ['פלוס', '+'], ['פחות', '-'], ['מינוס', '-'], ['כפול', '*'], ['לחלק ל', '/'], ['מחולק ל', '/'], ['מחולק ב', '/'], ['חלקי', '/']],
  equals: ['שווה ל', 'שווים ל', 'שווה', 'שווים'], is: ['זה', 'הם', 'הן', 'נותן', 'נותנים', 'יוצא', 'זה יוצא', 'עושה'],
  before: /^(?:חצי|שליש|רבע|שורש|בריבוע|בחזקת|אחוז|אחוזים|פעמיים|סכום|לא|אף|טעות|חושב|חושבת|חושבים|חשב|חשבה|חשבתי|אמר|אמרה|אמרת|אמרתם|כתב|כתבה|כתבת|כתבתם|אם|נניח|של|מתוך|למה)$/,
  after: /^(?:אחוז|אחוזים|בריבוע|נקודה|ומשהו|או|עד|כפול|ועוד|פלוס|פחות|מינוס|חלקי|לחלק|מאות|אלף|אלפים|מיליון|וחצי|ורבע|ושליש|ושארית|שארית|בערך|עשרות|יחידות)$/,
  oops: /^(?:לא|רגע|סליחה|אופס|טעות|בעצם|אה)$/, then: /^(?:אז|ולכן|לכן|אבל|כי|בדיוק|ואז|נכון|שוב)$/, round: /(?:שעון|השעה|מודולו|בינארי|חצות|שארית)/,
};
const AR: Lang = {
  units: dict('صفر واحد|واحده|احد|احدي اثنان|اثنين|اثنتان|اثنتين|اثنا|اثني|اثنتا|اثنتي ثلاث|ثلاثه اربع|اربعه خمس|خمسه ست|سته سبع|سبعه ثمان|ثماني|ثمانيه تسع|تسعه عشر|عشره'),
  tens: dict('عشرون|عشرين ثلاثون|ثلاثين اربعون|اربعين خمسون|خمسين ستون|ستين سبعون|سبعين ثمانون|ثمانين تسعون|تسعين', 20, 10),
  hundreds: Object.fromEntries(['مئه', 'مائه'].flatMap((h) => [['مئتان', 200], ['مئتين', 200], ['مائتان', 200], ['مائتين', 200], ...['ثلاث', 'اربع', 'خمس', 'ست', 'سبع', 'ثمان', 'تسع'].map((x, i) => [x + h, 300 + i * 100] as [string, number])] as [string, number][])),
  hundred: ['مئه', 'مائه'], thousand: ['الف', 'الاف'], twoThousand: ['الفان', 'الفين'], teen: ['عشر', 'عشره'], and: 'و', minus: ['سالب', 'ناقص'],
  signs: [['زائد', '+'], ['ناقص', '-'], ['ضرب', '*'], ['مضروب في', '*'], ['مضروبه في', '*'], ['مضروبا في', '*'], ['في', '*', true], ['مقسوم علي', '/'], ['مقسومه علي', '/'], ['مقسوما علي', '/'], ['تقسيم', '/'], ['قسمه', '/'], ['علي', '/', true]],
  equals: ['يساوي', 'تساوي'], is: ['هو', 'هي', 'يعطي', 'تعطي', 'يعطينا', 'يكون'],
  before: /^(?:نصف|ثلث|ربع|جذر|الجذر|تربيع|بالمئه|بالمائه|ضعف|مجموع|ليس|لا|خطا|يظن|يعتقد|قال|قالت|قلت|كتب|كتبت|اذا|لو|لنفترض|من|لماذا)$/,
  after: /^(?:بالمئه|بالمائه|تربيع|فاصله|او|الي|ضرب|زائد|ناقص|علي|في|مئه|مائه|الف|الاف|مليون|ونصف|وربع|وثلث|والباقي|الباقي|تقريبا|عشرات|احاد)$/,
  oops: /^(?:لا|لحظه|عفوا|اسف|خطا|بل)$/, then: /^(?:اذن|لذلك|لكن|لان|ثم|تماما|فقط|صحيح)$/, round: /(?:ساعه|الساعه|ثنائي|باقي)/,
};
const RU: Lang = {
  units: dict('ноль|нуль один|одна|одно два|две три четыре пять шесть семь восемь девять десять одиннадцать двенадцать тринадцать четырнадцать пятнадцать шестнадцать семнадцать восемнадцать девятнадцать'),
  tens: dict('двадцать тридцать сорок пятьдесят шестьдесят семьдесят восемьдесят девяносто', 20, 10), hundreds: dict('сто двести триста четыреста пятьсот шестьсот семьсот восемьсот девятьсот', 100, 100),
  hundred: [], thousand: ['тысяча', 'тысячи', 'тысяч'], twoThousand: [], minus: ['минус'],
  signs: [['плюс', '+'], ['минус', '-'], ['умножить на', '*'], ['помножить на', '*'], ['умноженное на', '*'], ['разделить на', '/'], ['поделить на', '/'], ['делить на', '/'], ['деленное на', '/']],
  equals: ['равно', 'равняется'], is: ['это', 'будет', 'это будет', 'получится', 'получается', 'дает', '—', '–'],
  fold: { дважды: 2, трижды: 3, четырежды: 4, пятью: 5, шестью: 6, семью: 7, восемью: 8, девятью: 9 },
  before: /^(?:половина|треть|четверть|корень|квадрате|кубе|степени|процент|процентов|процента|сумма|не|ошибка|думает|думают|думал|думала|сказал|сказала|сказали|написал|написала|написали|если|пусть|допустим|из|почему)$/,
  after: /^(?:процент|процента|процентов|целых|целая|с|или|до|плюс|минус|умножить|разделить|делить|тысяч|тысячи|миллион|миллиона|миллионов|десятых|сотых|раз|раза|примерно|остаток|и|десятков|десятка|единиц)$/,
  oops: /^(?:нет|стой|стоп|ой|не|извини|извините|погоди|подожди)$/, then: /^(?:значит|поэтому|а|но|потому|тогда|точно|верно|ровно)$/, round: /(?:часов|циферблат|двоичн|модул|полноч|остат)/i,
};
const LANGS: Record<Locale, Lang> = { en: EN, he: HE, ar: AR, ru: RU };

interface Token { w: string; /** No space before it. */ glued: boolean }
const DIGITS = /^\d+(?:[.,]\d+)*$/;
const tokensOf = (text: string): Token[] => {
  const clean = text.normalize('NFC').replace(/[\u0591-\u05c7\u064b-\u065f\u0670\u0640\u200e\u200f\u2066-\u2069]/g, '').toLowerCase()
    .replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/ё/g, 'е').replace(/[’‘`]/g, "'");
  return [...clean.matchAll(/(\s*)(\d+(?:[.,]\d+)*|[\p{L}\p{M}]+(?:'[\p{L}]+)*|[^\s])/gu)].map((m) => ({ w: m[2], glued: !m[1] }));
};
const isWord = (w?: string) => Boolean(w && /^\p{L}/u.test(w));

/** The number that begins at `i`, in digits or in words, and where it ends. */
const numberAt = (tk: Token[], i: number, l: Lang): { v: number; next: number } | null => {
  const first = tk[i]?.w;
  if (!first) return null;
  if (DIGITS.test(first)) {
    // "1,000" is a thousand; in Russian "3,5" is three and a half.
    const v = l === RU ? Number(first.replace(',', '.')) : /^\d{1,3}(?:,\d{3})+(?:\.\d+)?$/.test(first) ? Number(first.replaceAll(',', '')) : Number(first);
    return Number.isFinite(v) && !DIGITS.test(tk[i + 1]?.w ?? '') ? { v, next: i + 1 } : null;
  }
  let total = 0, cur = 0, rank = Infinity, at = i;
  for (; at < tk.length; at++) {
    // "forty-two", "a hundred and five"
    if (at > i && l === EN && (tk[at].w === '-' && tk[at].glued || (tk[at].w === 'and' && rank >= 100)) && isPart(tk[at + 1]?.w, l)) { at++; if (tk[at].w in l.tens && rank <= 10) return null; }
    let w = tk[at]?.w ?? '';
    const joined = Boolean(at > i && l.and && w.startsWith(l.and) && !isPart(w, l) && isPart(w.slice(1), l));
    if (joined) w = w.slice(1);
    if (l === EN && w === 'a' && at === i && EN.hundred.concat(EN.thousand).includes(tk[at + 1]?.w)) continue;
    if (!isPart(w, l)) break;
    if (l.teen?.includes(w) && rank === 1 && cur % 10 && !joined) { cur += 10; rank = 0; continue; }
    if (w in l.units) {
      const u = l.units[w];
      // Arabic says "seven and thirty": the unit comes first there.
      if (rank <= (u < 10 ? 1 : 10) || (l.and && at > i && !joined && u > 0)) break;
      cur += u; rank = u < 10 ? 1 : 0; continue;
    }
    if (w in l.tens) {
      if (rank > 10) { cur += l.tens[w]; rank = 10; continue; }
      if (l === AR && rank === 1 && joined) { cur += l.tens[w]; rank = 0; continue; }
      break;
    }
    if (w in l.hundreds) { if (rank <= 100) break; cur += l.hundreds[w]; rank = 100; continue; }
    if (l.hundred.includes(w)) {
      if (rank === 1 && cur < 10) cur *= 100; else if (rank > 100) cur += 100; else break;
      rank = 100; continue;
    }
    if (l.twoThousand.includes(w)) { if (rank <= 1000) break; total = 2000; rank = 1000; continue; }
    if (l.thousand.includes(w)) { if (total) break; total = (cur || 1) * 1000; cur = 0; rank = 1000; continue; }
  }
  return at > i && rank !== Infinity ? { v: total + cur, next: at } : null;
};
const isPart = (w: string | undefined, l: Lang): boolean => w !== undefined && (Object.hasOwn(l.units, w) || Object.hasOwn(l.tens, w) || Object.hasOwn(l.hundreds, w) || l.hundred.includes(w) || l.thousand.includes(w) || l.twoThousand.includes(w));

/** The first of these phrases that begins at `i`. A last word of one letter ("לחלק ל") is written onto the number. */
const phraseAt = (tk: Token[], i: number, phrases: string[], l: Lang): { phrase: string; next: number; tk: Token[] } | null => {
  for (const phrase of phrases) {
    const words = phrase.split(' '), tail = words.length > 1 && words.at(-1)!.length === 1 && l === HE ? words.pop()! : '';
    if (!words.every((w, k) => tk[i + k]?.w === w)) continue;
    const next = i + words.length;
    if (!tail) return { phrase, next, tk };
    const w = tk[next]?.w ?? '';
    if (w === tail) return { phrase, next: next + (/^[-־]$/.test(tk[next + 1]?.w ?? '') ? 2 : 1), tk };
    if (w.startsWith(tail) && isPart(w.slice(1), l)) return { phrase, next, tk: tk.map((t, k) => (k === next ? { ...t, w: w.slice(1) } : t)) };
  }
  return null;
};
const SIGNS: Record<string, Sign> = { '+': '+', '×': '*', '·': '*', '÷': '/', '−': '-' };
const signed = (tk: Token[], i: number, l: Lang) => {
  const below = l.minus.includes(tk[i]?.w ?? '') || (/^[-−]$/.test(tk[i]?.w ?? '') && tk[i + 1]?.glued);
  const n = numberAt(tk, below ? i + 1 : i, l);
  return n && { v: below ? -n.v : n.v, next: n.next };
};

/** `asking`: also what is asked, thought or said by somebody ("I think 3 times 14 is 44?"). */
export const spokenSums = (text: string, asking = false): SpokenSum[] => {
  if (text.length > 60_000) return [];
  const l = LANGS[/[\u0590-\u05ff]/.test(text) ? 'he' : /[\u0600-\u06ff]/.test(text) ? 'ar' : /[а-яё]/i.test(text) ? 'ru' : 'en'];
  const out: SpokenSum[] = [];
  for (const sentence of text.match(/(?:[^!?؟\n;؛.]|\.(?!\s|$))+[!?؟\n;؛.]*/g) ?? []) out.push(...sumsIn(tokensOf(sentence), l, asking));
  return out;
};
const sumsIn = (all: Token[], l: Lang, asking: boolean): SpokenSum[] => {
  if (all.length < 4 || l.round.test(all.map((t) => t.w).join(' '))) return [];
  const out: SpokenSum[] = [], signs = [...l.signs].sort((a, b) => b[0].length - a[0].length), names = signs.map((s) => s[0]);
  /** The part of the sentence before the sum has something in it that belongs to it. */
  const open = (from: number) => {
    for (let k = from - 1; k >= 0 && !/^[,،:"“”„«»()؟?…]$/.test(all[k].w); k--) {
      const w = all[k].w;
      if (DIGITS.test(w) || (isPart(w, l) && !(l === EN && w === 'one') && !(l === AR && w === 'واحد')) || /^[+×·÷−=~%°²³√/*^]$/.test(w) || (/^[b-hj-z]$/.test(w)) || (!(asking && !/^(?:half|third|quarter|root|squared|חצי|שורש|نصف|جذر|корень|половина)$/.test(w)) && l.before.test(w))) return true;
      if (signs.some(([s, , careful]) => !careful && s.split(' ')[0] === w)) return true;
    }
    return Boolean(from && all[from].glued && !/^[,،:"“”„«»(—–]$/.test(all[from - 1].w));
  };
  for (let i = 0; i < all.length; i++) {
    let tk = all, careful = false, word = false;
    const fold = l.fold?.[tk[i].w], a = fold ? { v: fold, next: i + 1 } : numberAt(tk, i, l);
    if (!a) continue;
    if (open(i)) { i = a.next - 1; continue; }
    const parts: number[] = [a.v], ops: Sign[] = [];
    let at = a.next;
    for (;;) {
      let sign: Sign | undefined, next = at;
      if (fold && !ops.length) { sign = '*'; word = true; } else {
        const p = phraseAt(tk, at, names, l);
        if (p) { const s = signs.find((x) => x[0] === p.phrase)!; sign = s[1]; careful ||= Boolean(s[2]); word = true; next = p.next; tk = p.tk; }
        else if (SIGNS[tk[at]?.w ?? '']) { sign = SIGNS[tk[at].w]; next = at + 1; }
      }
      const b = sign && signed(tk, next, l);
      if (!sign || !b) break;
      parts.push(b.v); ops.push(sign); at = b.next;
    }
    if (!ops.length) { i = a.next - 1; continue; }
    if (/^[,،]$/.test(tk[at]?.w ?? '')) at++;
    const strict = tk[at]?.w === '=' && word ? { next: at + 1, tk } : phraseAt(tk, at, [...l.equals].sort((x, y) => y.length - x.length), l);
    const eq = strict ?? (careful ? null : phraseAt(tk, at, [...l.is].sort((x, y) => y.length - x.length), l));
    const r = eq && signed(eq.tk, eq.next, l);
    i = at - 1;
    if (!eq || !r) continue;
    i = r.next - 1;
    // What comes after the result: an end, or a word that leaves it as it is.
    const after = eq.tk[r.next], end = !after || /^[.,;:!?…)"“”«»،؛؟—–]$/.test(after.w);
    if (!asking && /^[?؟]$/.test(after?.w ?? '')) continue;
    if (after && (/^[-/:.,]$/.test(after.w) && after.glued && eq.tk[r.next + 1]?.glued)) continue;
    if (!end && (!isWord(after.w) || l.after.test(after.w) || isPart(after.w, l) || (Math.abs(r.v) < 5 && !l.then.test(after.w)))) continue;
    // "is forty-four, no, forty-two"
    if (!asking && eq.tk.slice(r.next, r.next + 4).some((t) => l.oops.test(t.w) && t.w !== 'right')) continue;
    const say = (v: number) => (v < 0 ? `(${v})` : String(v));
    const sum = parts.slice(1).reduce((s, v, k) => `${s}${ops[k]}${say(v)}`, say(parts[0]));
    const mixed = ops.some((o, k) => k > 0 && /[*/]/.test(o) && /[-+]/.test(ops.slice(0, k).join('')));
    out.push({ sum, said: r.v, ...(mixed && { inOrder: parts.slice(1).reduce((s, v, k) => `(${s}${ops[k]}${say(v)})`, say(parts[0])) }) });
  }
  return out;
};
/** All numbers in a text, in digits or words. */
export const spokenNumbers = (text: string): number[] => {
  const l = LANGS[/[\u0590-\u05ff]/.test(text) ? 'he' : /[\u0600-\u06ff]/.test(text) ? 'ar' : /[а-яё]/i.test(text) ? 'ru' : 'en'], tk = tokensOf(text), out: number[] = [];
  for (let i = 0; i < tk.length; i++) { const n = numberAt(tk, i, l); if (n) { out.push(n.v); i = n.next - 1; } }
  return out;
};
