/** A market in a video lesson and a game: who would buy and who would sell at which price. The app counts, so the picture can't be wrong. */
import type { Locale } from './locales.js';

/** `buyers`: the most each one would pay. `sellers`: the least each one would take (0 = it is for sale at any price). Whole coins. */
export interface Market { buyers: readonly number[]; sellers: readonly number[] }
export const DEAREST = 20, FEWEST = 2, CROWD = 12;

/** "10 9 8" → [10, 9, 8]; null when it isn't a list of prices. */
export const parsePrices = (text: string): number[] | null => {
  const all = text.trim().split(/[\s,;]+/).filter(Boolean).map(Number);
  return all.length >= FEWEST && all.length <= CROWD && all.every((n) => Number.isInteger(n) && n >= 0 && n <= DEAREST) ? all : null;
};
/** Buyers from the keenest down, sellers from the cheapest up: the order in which a graph shows them. */
export const inOrder = (m: Market): Market => ({ buyers: [...m.buyers].sort((a, b) => b - a), sellers: [...m.sellers].sort((a, b) => a - b) });

export const wants = (m: Market, price: number) => m.buyers.filter((b) => b >= price).length;
export const sells = (m: Market, price: number) => m.sellers.filter((s) => s <= price).length;
/** More than 0: so many go without. Less than 0: so many are left over. */
export const gap = (m: Market, price: number) => wants(m, price) - sells(m, price);
/** The whole prices at which nobody goes without and nothing is left over. */
export const balance = (m: Market): number[] => Array.from({ length: DEAREST + 1 }, (_, p) => p).filter((p) => sells(m, p) > 0 && gap(m, p) === 0);

/** The cue {p7} moves the price to 7. */
export const priceIn = (id: string): number | null => { const m = /^p(\d{1,2})$/.exec(id); return m && Number(m[1]) <= DEAREST ? Number(m[1]) : null; };
export const PRICE_CUES = Array.from({ length: DEAREST + 1 }, (_, p) => `p${p}`);

/** What a question can have checked: "market wants 5", "market sells 5", "market short 3", "market left 9", "market price". */
export interface MarketCheck { what: 'wants' | 'sells' | 'short' | 'left' | 'price'; at: number }
export const readMarketCheck = (check: string): MarketCheck | null => {
  const m = /^\s*market\s+(?:(price)|(wants|sells|short|left)\s+(\d{1,2}))\s*$/i.exec(check);
  return m && { what: (m[1] ?? m[2]).toLowerCase() as MarketCheck['what'], at: Number(m[3] ?? 0) };
};
const numbersIn = (s: string) => (s.match(/\d+/g) ?? []).map(Number);
/** What is wrong with a question about a market, or null. */
export const wrongMarket = (c: MarketCheck, m: Market | null, options: string[], right: number): string | null => {
  if (!m) return 'there is no market before it';
  const g = gap(m, c.at), answers = c.what === 'price' ? balance(m) : [c.what === 'wants' ? wants(m, c.at) : c.what === 'sells' ? sells(m, c.at) : Math.max(0, c.what === 'short' ? g : -g)];
  if (!answers.length) return 'there is no whole price at which nobody goes without and nothing is left over. Change one buyer or seller';
  const says = options.map((o) => { const n = numbersIn(o); return n.length === 1 && answers.includes(n[0]); });
  return says.filter(Boolean).length === 1 && says[right] ? null : `the answer is ${answers.join(' or ')}, and exactly that must be the right option, as a number, and only one`;
};

export interface MarketWords {
  price: string; people: string; wants: string; sells: string;
  short: string; left: string; fits: string;
  told: (m: Market) => string;
}
export const MARKET_WORDS: Record<Locale, MarketWords> = {
  en: { price: 'Price', people: 'How many', wants: 'Want to buy', sells: 'For sale', short: 'Go without', left: 'Left over', fits: 'It fits exactly',
    told: (m) => `the most each buyer would pay: ${m.buyers.join(', ')}; the least each seller would take: ${m.sellers.join(', ')}` },
  he: { price: 'מחיר', people: 'כמות', wants: 'רוצים לקנות', sells: 'למכירה', short: 'נשארים בלי', left: 'נשארו', fits: 'בדיוק מתאים',
    told: (m) => `הכי הרבה שכל קונה ישלם: ${m.buyers.join(', ')}; הכי מעט שכל מוכר ייקח: ${m.sellers.join(', ')}` },
  ar: { price: 'السعر', people: 'العدد', wants: 'يريدون الشراء', sells: 'للبيع', short: 'نقص', left: 'فائض', fits: 'العددان متساويان',
    told: (m) => `أكثر ما يدفعه كل مشترٍ: ${m.buyers.join('، ')}؛ أقل ما يقبله كل بائع: ${m.sellers.join('، ')}` },
  ru: { price: 'Цена', people: 'Количество', wants: 'Хотят купить', sells: 'Продаётся', short: 'Не хватит', left: 'Останется', fits: 'Ровно поровну',
    told: (m) => `сколько готов отдать каждый покупатель: ${m.buyers.join(', ')}; за сколько готов отдать каждый продавец: ${m.sellers.join(', ')}` },
};
