/**
 * Two parents and one gene, written as a line of text and worked out from it alone:
 *   'Rr x Rr: R "round", r "wrinkled"'
 *   'RW x RW: RR "red", RW "pink", WW "white"'      (no form wins: the mixed one has a look of its own)
 *   'Rr x Rr: R "round", r "wrinkled"; children 4 R, 0 r'   (one family, as chance made it)
 * Nobody types in what the children are like: the square, and how often each look comes, are worked out here.
 *
 * Left out on purpose, as in the first lessons at school: two genes at once, genes on the X chromosome.
 */
export interface Cross {
  /** Two letters each, the winning one first. */
  parents: [string, string];
  /** Every look a child could have: 'R' and 'r', or 'RR', 'RW' and 'WW'. */
  looks: { key: string; name: string }[];
  /** One capital letter wins over its small one. */
  wins: boolean;
  /** One family: how many of each look, in the order of `looks`. */
  children: number[] | null;
}
export const MOST_CHILDREN = 12;
/** Capital and small look alike in handwriting and on a phone. */
const ALIKE = /[cosvwxz]/i;

const sorted = (g: string) => [...g].sort((a, b) => (a.toLowerCase() === b.toLowerCase() ? (a < b ? -1 : 1) : a < b ? -1 : 1)).join('');
export const lookOf = (c: Cross, genes: string): string => (c.wins ? (/[A-Z]/.exec(genes)?.[0] ?? genes[0]) : sorted(genes));
/** The four fields of the square: a row for each letter of the second parent, a column for each of the first. */
export const squareOf = (c: Cross): string[] => [...c.parents[1]].flatMap((b) => [...c.parents[0]].map((a) => sorted(a + b)));
/** How many of the four fields have this look ('R') or exactly these genes ('Rr'); null: neither is known here. */
export const shareOf = (c: Cross, key: string): number | null => {
  const all = squareOf(c), g = key.length === 2 ? sorted(key) : key;
  if (c.looks.some((l) => l.key === g)) return all.filter((x) => lookOf(c, x) === g).length;
  const letters = new Set(c.wins ? [c.looks[0].key, c.looks[1].key] : c.looks.flatMap((l) => [...l.key]));
  return g.length === 2 && [...g].every((x) => letters.has(x)) ? all.filter((x) => x === g).length : null;
};

/** Reads a cross, or says in English what is wrong with it. */
export const parseCross = (text: string): { cross: Cross } | { error: string } => {
  const m = /^\s*([A-Za-z]{2})\s*[x×*]\s*([A-Za-z]{2})\s*:\s*([^;]+?)\s*(?:;\s*children\s*:?\s*(.+?))?\s*$/s.exec(text);
  if (!m) return { error: 'it must be two parents with two letters each, a colon and the looks' };
  const looks: Cross['looks'] = [];
  for (const part of m[3].split(/,(?=(?:[^"]*"[^"]*")*[^"]*$)/)) {
    const l = /^\s*([A-Za-z]{1,2})\s*"([^"]+)"\s*$/.exec(part);
    if (!l) return { error: `"${part.trim()}" is not a look. Write its letter and a word in quotes, like R "round"` };
    looks.push({ key: l[1].length === 2 ? sorted(l[1]) : l[1], name: l[2].trim() });
  }
  if (looks.some((l) => l.name.length > 16)) return { error: 'a look needs a name of at most 16 letters' };
  const parents = [sorted(m[1]), sorted(m[2])] as Cross['parents'], letters = new Set(parents.join(''));
  const wins = looks.every((l) => l.key.length === 1);
  if (wins) {
    looks.sort((a, b) => (a.key < b.key ? -1 : 1));
    if (looks.length !== 2 || looks[0].key === looks[1].key || looks[0].key.toLowerCase() !== looks[1].key) return { error: 'when one form wins there are two looks, a capital letter and the same small one, like R "round", r "wrinkled"' };
    if (ALIKE.test(looks[0].key)) return { error: `"${looks[0].key}" and "${looks[1].key}" look too much alike. Take a letter like R, T, B or G` };
    if ([...letters].some((x) => x !== looks[0].key && x !== looks[1].key)) return { error: 'the parents have a letter that has no look' };
  } else {
    const own = looks.find((l) => l.key.length === 2 && l.key[0] !== l.key[1]);
    if (looks.length !== 3 || !own || looks.some((l) => l.key.length !== 2) || new Set(looks.map((l) => l.key)).size !== 3 || looks.some((l) => ![...l.key].every((x) => own.key.includes(x))) || own.key[0].toLowerCase() === own.key[1].toLowerCase()) {
      return { error: 'when no form wins there are three looks and two different capital letters, like RR "red", RW "pink", WW "white"' };
    }
    if ([...letters].some((x) => !own.key.includes(x))) return { error: 'the parents have a letter that has no look' };
    looks.sort((a, b) => (a.key < b.key ? -1 : 1));
  }
  const c: Cross = { parents, looks, wins, children: null };
  if (m[4]) {
    const n = looks.map(() => 0);
    for (const part of m[4].split(',')) {
      const x = /^\s*(\d{1,2})\s*([A-Za-z]{1,2})\s*$/.exec(part), at = x ? looks.findIndex((l) => l.key === (x[2].length === 2 ? sorted(x[2]) : x[2])) : -1;
      if (!x || at < 0) return { error: `"${part.trim()}" is not a number of children. Write them like "children 3 R, 1 r"` };
      if (Number(x[1]) && !shareOf(c, looks[at].key)) return { error: `these parents can't have a child that is ${looks[at].key} "${looks[at].name}"` };
      n[at] += Number(x[1]);
    }
    const all = n.reduce((a, b) => a + b, 0);
    if (!all || all > MOST_CHILDREN) return { error: `a family here has 1 to ${MOST_CHILDREN} children` };
    c.children = n;
  }
  return { cross: c };
};

/** The parents and the looks, without the family: the same square. */
export const pairText = (c: Cross): string => `${c.parents[0]} x ${c.parents[1]}: ${c.looks.map((l) => `${l.key} "${l.name}"`).join(', ')}`;
export const crossText = (c: Cross): string => pairText(c) + (c.children ? `; children ${c.children.map((n, i) => `${n} ${c.looks[i].key}`).join(', ')}` : '');

/** "3", "3/4", "75%" as so many of four. */
const ofFour = (v: string): number | null => {
  const m = /^\s*(\d+(?:\.\d+)?)\s*(?:(%)|\/\s*(\d+))?\s*$/.exec(v);
  return !m || m[3] === '0' ? null : m[2] ? Number(m[1]) / 25 : m[3] ? (Number(m[1]) / Number(m[3])) * 4 : Number(m[1]);
};
/** What is wrong about "R=3, r=1" (of four), "r=1/4" or "Rr=50%"; for "children" the numbers of the family. */
export const wrongCross = (c: Cross, what: 'ratio' | 'children', claim: string): string | null => {
  for (const part of claim.split(',')) {
    const [key, value, more] = part.split('=').map((x) => x.trim()), said = value === undefined || more !== undefined ? null : ofFour(value);
    if (said === null) return `"${part.trim()}" can't be checked. Write it like "R=3, r=1"`;
    if (what === 'children') {
      const at = c.looks.findIndex((l) => l.key === (key.length === 2 ? sorted(key) : key));
      if (!c.children) return 'this item has no children. Add them, like "; children 3 R, 1 r"';
      if (at < 0) return `"${key}" is not one of the looks`;
      if (c.children[at] !== said) return `in this family ${c.children[at]} are ${key}, not ${value}`;
      continue;
    }
    const n = shareOf(c, key);
    if (n === null) return `"${key}" is neither a look nor a pair of letters here`;
    if (Math.abs(n - said) > 0.021) return `${key} comes ${n} times in 4, not ${value}`;
  }
  return null;
};

/** Reads the check of a question: "genes r", "next genes r=1/4". */
export const readGenesCheck = (check: string) => {
  const m = /^\s*(next\s+)?genes\s+(?:([A-Za-z]{1,2})|(.+=.+))\s*$/i.exec(check);
  return m && { next: Boolean(m[1]), what: m[2] ?? '', claim: m[3]?.trim() ?? '' };
};
/** Does this option say that share? "1/4", "25 %", "$\frac14$", "1 in 4" (two numbers: one of the other). null: it has no number to compare. */
export const isShare = (option: string, n: number): boolean | null => {
  const pct = /(\d+(?:[.,]\d+)?)\s*(?:\\?%|٪)/.exec(option);
  if (pct) return Math.abs(Number(pct[1].replace(',', '.')) / 25 - n) < 0.021;
  const two = option.match(/\d+/g);
  return two?.length === 1 && /^\D*[01]\D*$/.test(option) ? Number(two[0]) * 4 === n : two?.length === 2 && Number(two[1]) > 0 ? Math.abs((Number(two[0]) / Number(two[1])) * 4 - n) < 1e-6 : null;
};
