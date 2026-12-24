/**
 * Something chance decides, thrown again and again, written as a line of text:
 *   'die; 120 throws'                                     '2 dice; 3600 throws'          (their sum)
 *   'coin H "heads", T "tails"; 100 throws'               '10 coins "heads"; 1000 throws' (how many heads each time)
 *   'bag 3 R "red", 1 B "blue"; 40 throws'                (one is drawn, and put back)
 *   'die; 10 throws; came 2 5 1 4 3 3 1 5 2 4'            (a story: these came first)
 * How likely everything is gets worked out here, and so are the throws: nobody writes down what came.
 *
 * The throws are the same ones every time (one fixed row of chance numbers), so a lesson looks the same when a
 * student goes back, and a longer run goes on with the shorter one. The start of the row was picked so that a
 * short run looks uneven, as most do, and a long one is close; tests/unit/chance.test.ts holds it to that.
 */
export interface Chance {
  kind: 'coin' | 'coins' | 'dice' | 'bag';
  /** How many coins or dice are thrown at once. */
  n: number;
  /** Everything that can come: its key, its name (empty for numbers), and in how many of `total` equal ways. */
  outcomes: { key: string; name: string; ways: number }[];
  total: number;
  throws: number;
  /** Places in `outcomes`: what came first, in a story. */
  came: number[];
  /** What is counted on many coins. */
  counted: string;
}
export const MOST_THROWS = 10_000, MOST_CAME = 12;

const times = (n: number, one: number[]): number[] => {
  let all = [1];
  for (let i = 0; i < n; i++) { const next = Array<number>(all.length + one.length - 1).fill(0); all.forEach((a, x) => one.forEach((b, y) => { next[x + y] += a * b; })); all = next; }
  return all;
};
const DIE = [1, 1, 1, 1, 1, 1];

const readNames = (text: string, counted: boolean) => text.split(/,(?=(?:[^"]*"[^"]*")*[^"]*$)/).map((part) => {
  const m = (counted ? /^\s*(\d{1,2})\s*(\p{L})\s*"([^"]+)"\s*$/u : /^\s*()(\p{L})\s*"([^"]+)"\s*$/u).exec(part);
  return m && { key: m[2], name: m[3].trim(), ways: counted ? Number(m[1]) : 1 };
});

/** Reads what is thrown, or says in English what is wrong with it. */
export const parseChance = (text: string): { chance: Chance } | { error: string } => {
  const [what = '', much = '', story = '', ...more] = text.split(/;(?=(?:[^"]*"[^"]*")*[^"]*$)/).map((x) => x.trim());
  const m = /^(\d[\d,]*)\s*(?:throws?|draws?|flips?|rolls?|times)$/i.exec(much);
  if (!m || more.length) return { error: 'after the thing comes how often, like "; 100 throws"' };
  const throws = Number(m[1].replace(/,/g, ''));
  if (throws < 1 || throws > MOST_THROWS) return { error: `1 to ${MOST_THROWS} throws, not ${throws}` };
  let c: Chance;
  const coins = /^(\d{1,2})\s*coins\s*"([^"]+)"$/i.exec(what), dice = /^(?:(?:(1|a)\s+)?die|(\d{1,2})\s*dice)$/i.exec(what), named = /^(coin|bag)\s*:?\s+(.+)$/is.exec(what);
  if (coins) {
    const n = Number(coins[1]);
    if (n < 2 || n > 10) return { error: '2 to 10 coins at once' };
    c = { kind: 'coins', n, outcomes: times(n, [1, 1]).map((ways, i) => ({ key: String(i), name: '', ways })), total: 2 ** n, throws, came: [], counted: coins[2].trim() };
  } else if (dice) {
    const n = Number(dice[2] ?? 1);
    if (n < 1 || n > 3) return { error: '1 to 3 dice at once' };
    c = { kind: 'dice', n, outcomes: times(n, DIE).map((ways, i) => ({ key: String(i + n), name: '', ways })), total: 6 ** n, throws, came: [], counted: '' };
  } else if (named) {
    const bag = named[1].toLowerCase() === 'bag', sides = readNames(named[2], bag);
    if (sides.some((x) => !x) || sides.length < 2 || sides.length > (bag ? 4 : 2)) return { error: bag ? 'a bag needs 2 to 4 kinds, like \'bag 3 R "red", 1 B "blue"\'' : 'a coin needs two sides, like \'coin H "heads", T "tails"\'' };
    const outcomes = sides as Chance['outcomes'], total = outcomes.reduce((a, o) => a + o.ways, 0);
    if (new Set(outcomes.map((o) => o.key.toLowerCase())).size !== outcomes.length) return { error: 'every kind needs a letter of its own' };
    if (outcomes.some((o) => o.name.length > 12)) return { error: 'a name has at most 12 letters' };
    if (outcomes.some((o) => !o.ways) || total > 20) return { error: 'a bag holds 2 to 20 things, at least one of each kind' };
    c = { kind: bag ? 'bag' : 'coin', n: 1, outcomes, total, throws, came: [], counted: '' };
  } else return { error: 'it must be "die", "2 dice", a coin, "10 coins" or a bag' };
  if (story) {
    const s = /^came\s*:?\s+(.+)$/is.exec(story), row = s?.[1].split(/[\s,]+/).filter(Boolean).flatMap((x) => (c.kind === 'dice' ? [x] : [...x])).map((x) => c.outcomes.findIndex((o) => o.key.toLowerCase() === x.toLowerCase()));
    if (!row) return { error: 'what came is written like "; came 2 5 1 4"' };
    if (c.kind === 'coins' || (c.kind === 'dice' && c.n > 1)) return { error: 'only one coin, one die or a bag can have a story of what came' };
    if (row.some((x) => x < 0)) return { error: `"${s![1]}" has something that can't come` };
    if (row.length > MOST_CAME || row.length > throws) return { error: `at most ${Math.min(MOST_CAME, throws)} throws can be written down here` };
    c.came = row;
  }
  return { chance: c };
};

/** What is thrown, without how often: the same thing keeps its picture. */
export const thingText = (c: Chance): string => c.kind === 'coins' ? `${c.n} coins "${c.counted}"` : c.kind === 'dice' ? (c.n === 1 ? 'die' : `${c.n} dice`)
  : `${c.kind} ${c.outcomes.map((o) => `${c.kind === 'bag' ? `${o.ways} ` : ''}${o.key} "${o.name}"`).join(', ')}`;
export const chanceText = (c: Chance): string => `${thingText(c)}; ${c.throws} throws${c.came.length ? `; came ${c.came.map((i) => c.outcomes[i].key).join(' ')}` : ''}`;

const START = 551;
/** Every throw as one number: which faces lie on top (`facesOf`). */
export const throwAll = (c: Chance): number[] => {
  let a = START;
  const next = () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32; };
  for (let i = 0; i < 5; i++) next();
  return Array.from({ length: c.throws }, (_, i) => {
    const r = Math.floor(next() * c.total);
    if (i >= c.came.length) return r;
    // A story: any of the ways this comes.
    return c.outcomes.slice(0, c.came[i]).reduce((n, o) => n + o.ways, 0);
  });
};
/** What lies there: the numbers on the dice, 1 or 0 for each coin, or the one kind that came. */
export const facesOf = (c: Chance, thrown: number): number[] => {
  if (c.kind === 'dice' || c.kind === 'coins') { const of = c.kind === 'dice' ? 6 : 2; return Array.from({ length: c.n }, (_, i) => (Math.floor(thrown / of ** i) % of) + (of === 6 ? 1 : 0)); }
  let r = thrown;
  return [c.outcomes.findIndex((o) => { r -= o.ways; return r < 0; })];
};
export const outcomeOf = (c: Chance, thrown: number): number => { const sum = facesOf(c, thrown).reduce((a, b) => a + b, 0); return c.kind === 'dice' ? sum - c.n : sum; };

const divisor = (a: number, b: number): number => (b ? divisor(b, a % b) : a);
/** "1/6", as short as it gets. */
export const fraction = (ways: number, total: number): string => { const d = divisor(ways, total); return `${ways / d}/${total / d}`; };

/** "1/6", "0.17" or "16.7%" as a share; and how exact it claims to be. */
const readShare = (v: string): { p: number; off: number } | null => {
  const m = /^\s*(\d+(?:[.,]\d+)?)\s*(?:([%٪])|(?:\/|in)\s*(\d+))?\s*$/.exec(v);
  if (!m || m[3] === '0') return null;
  const n = Number(m[1].replace(',', '.')), places = 10 ** -(m[1].split(/[.,]/)[1]?.length ?? 0) / 2;
  return m[2] ? { p: n / 100, off: places / 100 + 1e-9 } : m[3] ? { p: n / Number(m[3]), off: 1e-9 } : { p: n, off: Number.isInteger(n) ? 1e-9 : places + 1e-9 };
};
const find = (c: Chance, key: string) => c.outcomes.find((o) => o.key.toLowerCase() === key.trim().toLowerCase());

/** What is wrong about "6=1/6", "7=1/6, 12=1/36" or "7>6" (which one is more likely). */
export const wrongChance = (c: Chance, claim: string): string | null => {
  for (const part of claim.split(/,(?!\d)/)) {
    const m = /^\s*([^<>=\s]+)\s*([<>=])\s*([^<>=]+?)\s*$/.exec(part), a = m && find(c, m[1]);
    if (!m) return `"${part.trim()}" can't be checked. Write it like "6=1/6" or "7>6"`;
    if (!a) return `"${m[1]}" can't come here`;
    const b = find(c, m[3]), said = readShare(m[3]);
    if (m[2] !== '=') {
      if (!b) return `"${m[3]}" can't come here`;
      if (m[2] === '>' ? a.ways <= b.ways : a.ways >= b.ways) return `${a.key} has a chance of ${fraction(a.ways, c.total)} and ${b.key} of ${fraction(b.ways, c.total)}, so "${part.trim()}" is false`;
    } else if (!said) return `"${part.trim()}" can't be checked. Write the chance like "1/6" or "16.7%"`;
    else if (Math.abs(a.ways / c.total - said.p) > said.off) return `the chance of ${a.key} is ${fraction(a.ways, c.total)}, not ${m[3]}`;
  }
  return null;
};
/** The keys a claim is about: their chance is written on the picture. */
export const saidKeys = (claim: string): string[] => claim.split(/,(?!\d)/).flatMap((p) => (/^\s*([^<>=\s]+)\s*[<>=]\s*([^<>=]+?)\s*$/.exec(p)?.slice(1) ?? []).map((x) => x.trim().toLowerCase()));

/** Reads the check of a question: "chance 6", "next chance most", "chance 7>6". */
export const readChanceCheck = (check: string) => {
  const m = /^\s*(next\s+)?chance\s+(.+?)\s*$/i.exec(check);
  return m && { next: Boolean(m[1]), what: /[<>=]/.test(m[2]) ? '' : m[2], claim: /[<>=]/.test(m[2]) ? m[2] : '' };
};
/** The answer to such a question, in words for the AI, and which options say it. null: nothing like that can come. */
export const answerTo = (c: Chance, what: string): { answer: string; says: (option: string) => boolean } | null => {
  if (/^(most|least)$/i.test(what)) {
    const ways = c.outcomes.map((o) => o.ways), best = /most/i.test(what) ? Math.max(...ways) : Math.min(...ways), all = c.outcomes.filter((o) => o.ways === best);
    if (all.length !== 1) return null;
    return { answer: all[0].name || all[0].key, says: (option) => (all[0].name ? option.toLowerCase().includes(all[0].name.toLowerCase()) : new RegExp(`^\\D*${all[0].key}(?!\\d)`).test(option)) };
  }
  const o = find(c, what);
  return o ? { answer: fraction(o.ways, c.total), says: (option) => {
    const pct = /(\d+(?:[.,]\d+)?)\s*(?:\\?%|٪)/.exec(option), two = option.match(/\d+/g);
    const said = pct ? readShare(`${pct[1]}%`) : two && two.length >= 2 ? readShare(`${two[0]}/${two[1]}`) : null;
    return said ? Math.abs(o.ways / c.total - said.p) <= said.off : false;
  } } : null;
};
