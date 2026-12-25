import { PICTURES, type Picture } from './pictures.js';

/**
 * A few people who each have one thing and want another, written as lines of text and played through from them:
 *   'A "Mia" fish > shoe, B "Ben" bread > fish, C "Zoe" shoe > bread'   everybody, what they have and what they want
 *   'ask A C no'    could the two swap, so that both get what they want? A program checks the yes or no.
 *   'swap A B'      they do it
 *   'coin A 1'      somebody is given coins
 *   'buy A C'       A gives C one coin and gets what C has
 * So the app knows at every moment who has what, and nobody pays with a coin they don't have.
 */
export interface Trader { key: string; name: string; /** What is in their hands, each thing called after whoever had it first. */ has: { id: string; what: Picture }[]; wants: Picture; coins: string[] }
export type TradeDeed = { do: 'ask'; a: string; b: string; /** Whether the first and the second would get what they want. */ gets: [boolean, boolean] } | { do: 'swap' | 'buy'; a: string; b: string } | { do: 'coin'; a: string };
export interface TradeFrame { people: Trader[]; deed: TradeDeed | null }

export const TRADERS_LEAST = 2, TRADERS_MOST = 4;
export const isHappy = (p: Trader) => p.has.some((g) => g.what === p.wants);
/** What they would give away: not what they wanted themselves. */
const toGive = (p: Trader) => p.has.find((g) => g.what !== p.wants);
const isPicture = (x: string): x is Picture => (PICTURES as readonly string[]).includes(x);

export const parseTraders = (text: string): { people: Trader[] } | { error: string } => {
  const people: Trader[] = [];
  let coins = 0;
  for (const part of text.split(/,(?=(?:[^"]*"[^"]*")*[^"]*$)/)) {
    const m = /^\s*([A-Z])\s*"([^"]+)"\s*([a-z]+(?:\+[a-z]+)?|-)\s*>\s*([a-z]+)\s*(\d)?\s*$/.exec(part);
    if (!m) return { error: 'write everybody with a capital letter, a name in quotes, what they have and what they want, like A "Mia" fish > shoe' };
    const [, key, name, hands, wants, n] = m, has = hands === '-' ? [] : hands.split('+'), no = [...has, wants].find((x) => !isPicture(x));
    if (no) return { error: `there is no picture "${no}"` };
    if (name.trim().length > 10) return { error: 'a name has at most 10 letters' };
    people.push({ key, name: name.trim(), has: has.map((what, i) => ({ id: i ? `${key}${i}` : key, what: what as Picture })), wants: wants as Picture, coins: Array.from({ length: Number(n ?? 0) }, () => `coin${coins++}`) });
  }
  if (people.length < TRADERS_LEAST || people.length > TRADERS_MOST || new Set(people.map((p) => p.key)).size !== people.length) return { error: `${TRADERS_LEAST} to ${TRADERS_MOST} people, each with a letter of their own` };
  if (coins > 3) return { error: 'at most 3 coins, or nobody can follow them' };
  return { people };
};
export const tradersText = (people: Trader[]) => people.map((p) => `${p.key} "${p.name}" ${p.has.map((g) => g.what).join('+') || '-'} > ${p.wants}${p.coins.length ? ` ${p.coins.length}` : ''}`).join(', ');

/** One step, or in English why it can't happen. */
export const stepTrade = (people: Trader[], text: string): TradeFrame | { error: string } => {
  const m = /^\s*(ask|swap|buy|coin)\s+([A-Z])\s+([A-Z]|\d)\s*(yes|no)?\s*$/.exec(text);
  if (!m) return { error: 'write "ask A B no", "swap A B", "coin A 1" or "buy A B"' };
  const [, what, first, second, said] = m, a = people.find((p) => p.key === first), b = people.find((p) => p.key === second);
  if (!a) return { error: `there is no ${first}` };
  const change = (fn: (p: Trader) => Trader) => people.map(fn);
  if (what === 'coin') {
    const n = Number(second), all = people.reduce((k, p) => k + p.coins.length, 0);
    if (!n || all + n > 3) return { error: 'at most 3 coins, or nobody can follow them' };
    return { people: change((p) => (p === a ? { ...p, coins: [...p.coins, ...Array.from({ length: n }, (_, i) => `coin${all + i}`)] } : p)), deed: { do: 'coin', a: first } };
  }
  if (!b || a === b) return { error: 'two different people are needed' };
  const gift = toGive(b), mine = toGive(a);
  if (!gift) return { error: `${b.name} has nothing to give away` };
  if (what === 'buy') {
    if (!a.coins.length) return { error: `${a.name} has no coin to pay with` };
    if (a.has.length > 1) return { error: `${a.name} already has two things in their hands` };
    return { people: change((p) => (p === a ? { ...p, has: [gift, ...p.has], coins: p.coins.slice(1) } : p === b ? { ...p, has: p.has.filter((g) => g !== gift), coins: [...p.coins, a.coins[0]] } : p)), deed: { do: 'buy', a: first, b: second } };
  }
  if (!mine) return { error: `${a.name} has nothing to swap` };
  if (what === 'swap') return { people: change((p) => (p === a ? { ...p, has: p.has.map((g) => (g === mine ? gift : g)) } : p === b ? { ...p, has: p.has.map((g) => (g === gift ? mine : g)) } : p)), deed: { do: 'swap', a: first, b: second } };
  const gets: [boolean, boolean] = [gift.what === a.wants, mine.what === b.wants], yes = gets[0] && gets[1];
  if (!said) return { error: 'say whether both would get what they want: "ask A B yes" or "ask A B no"' };
  if ((said === 'yes') !== yes) return { error: `${a.name} wants ${a.wants} and ${b.name} wants ${b.wants}, so the answer is "${yes ? 'yes' : 'no'}". Correct what you say about it` };
  return { people, deed: { do: 'ask', a: first, b: second, gets } };
};

/** Every moment of a scene, from its prepared lines: the first says who is there, and may already have a step after "|". */
export const playTrade = (lines: readonly string[]): TradeFrame[] => {
  const frames: TradeFrame[] = [];
  for (const [i, line] of lines.entries()) {
    const [who, step] = i ? ['', line] : line.split('|');
    if (!i) { const r = parseTraders(who); if ('error' in r) throw new Error(r.error); frames.push({ people: r.people, deed: null }); if (!step) continue; }
    const next = stepTrade(frames.at(-1)!.people, step);
    if ('error' in next) throw new Error(next.error);
    if (i) frames.push(next); else frames[0] = next;
  }
  return frames;
};

/** The check of a question: "trade wants fish", "trade coin", "next trade coin" (who has the coin when the next scene is over). */
export const readTradeCheck = (check: string) => { const m = /^\s*(next\s+)?trade\s+(?:(coin)|wants\s+([a-z]+))\s*$/i.exec(check); return m && { next: Boolean(m[1]), wants: m[3]?.toLowerCase() ?? null }; };
/** The one person who is the answer, or null when there is none or more than one. */
export const tradeAnswer = (people: Trader[], wants: string | null): string | null => { const them = people.filter((p) => (wants ? p.wants === wants && !isHappy(p) : p.coins.length)); return them.length === 1 ? them[0].name : null; };
