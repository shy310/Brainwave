/**
 * Electric circuits, written as a line of text and worked out from it alone:
 *   "6V: A=10 + (B=10 | C=10)"   bulb A, then B and C side by side
 * "+" is one after the other, "|" is side by side. A name that starts with R is
 * a resistor, S a switch ("S open", "S closed"), "wire" a bare wire, and
 * everything else a bulb ("A out": burnt out or unscrewed). "=10" is its
 * resistance in ohms. Nobody types in a current or a brightness: they are
 * solved here, so a picture of a circuit can't be wrong.
 *
 * What is left out on purpose, as in every school book: the battery and the
 * wires have no resistance, and a bulb's resistance doesn't change with heat.
 */
export interface Part { name: string; id: string; kind: 'bulb' | 'resistor' | 'switch' | 'wire'; ohms: number; /** Nothing gets through: an open switch, a burnt-out bulb. */ open: boolean }
export type Net = { part: Part } | { row: Net[] } | { side: Net[] };
export interface Circuit { volts: number; net: Net }
/** volts: null when two gaps share it and nobody can say how. */
export interface Flow { amps: number; volts: number | null; watts: number }
export interface Solved { amps: number; ohms: number; parts: Map<string, Flow>; /** Nothing in the way of the current: a real battery would get hot. */ short: boolean }

export const MOST_PARTS = 6;
const MOST_ACROSS = 4, MOST_DEEP = 3;
const USUAL = 10;

export const partsOf = (n: Net): Part[] => ('part' in n ? [n.part] : ('row' in n ? n.row : n.side).flatMap(partsOf));
export const sizeOf = (n: Net): { w: number; h: number } => {
  if ('part' in n) return { w: 1, h: 1 };
  const all = ('row' in n ? n.row : n.side).map(sizeOf), sum = (k: 'w' | 'h') => all.reduce((s, x) => s + x[k], 0), max = (k: 'w' | 'h') => Math.max(...all.map((x) => x[k]));
  return 'row' in n ? { w: sum('w'), h: max('h') } : { w: max('w') + 0.35, h: sum('h') };
};

/** Reads a circuit, or says in English what is wrong with it. */
export const parseCircuit = (text: string): { circuit: Circuit } | { error: string } => {
  const m = /^\s*(\d+(?:\.\d+)?)\s*v?\s*:\s*(.+)$/is.exec(text);
  if (!m) return { error: 'it must start with the battery, like "6V: A + B"' };
  const volts = Number(m[1]);
  if (!(volts > 0 && volts <= 1000)) return { error: 'the battery needs between 0 and 1000 volts' };
  const words = m[2].match(/\d+(?:\.\d+)?|[\p{L}][\p{L}\p{N}_]*|[()+|=]|[^\s]/gu) ?? [];
  let at = 0, wires = 0;
  const used = new Set<string>();
  const fail = (why: string): never => { throw new Error(why); };
  const one = (): Net => {
    const w = words[at++];
    if (w === '(') { const n = many(); if (words[at++] !== ')') fail('a bracket is not closed'); return n; }
    if (!w || !/^\p{L}/u.test(w)) return fail(`"${w ?? 'the end'}" is not a part of a circuit`);
    const kind: Part['kind'] = /^wire$/i.test(w) ? 'wire' : /^r\d*$/i.test(w) ? 'resistor' : /^s\d*$/i.test(w) ? 'switch' : 'bulb';
    const part: Part = { name: w.slice(0, 4), id: w.toLowerCase().slice(0, 4), kind, ohms: kind === 'bulb' || kind === 'resistor' ? USUAL : 0, open: false };
    if (kind === 'wire') { wires++; part.id = wires > 1 ? `wire${wires}` : 'wire'; part.name = ''; }
    if (used.has(part.id)) fail(`there are two parts called "${w}"`);
    used.add(part.id);
    for (; at < words.length && /^(=|open|closed|out)$/i.test(words[at]); at++) {
      if (words[at] === '=') {
        const ohms = Number(words[++at]);
        if (!(ohms > 0 && ohms <= 1e6) || kind === 'switch' || kind === 'wire') fail(`"${w}=${words[at] ?? ''}" is not a resistance in ohms`);
        part.ohms = ohms;
        if (/^(ohms?|Ω|Ω)$/i.test(words[at + 1] ?? '')) at++;
      } else part.open = !/closed/i.test(words[at]);
    }
    return { part };
  };
  const many = (): Net => {
    const all = [one()], sign = words[at];
    while (words[at] === '+' || words[at] === '|') {
      if (words[at] !== sign) fail('"+" and "|" are mixed without brackets, so it can be read in two ways');
      at++;
      all.push(one());
    }
    if (all.length === 1) return all[0];
    // A row inside a row is the same row.
    const flat = all.flatMap((n) => (sign === '+' ? ('row' in n ? n.row : [n]) : 'side' in n ? n.side : [n]));
    return sign === '+' ? { row: flat } : { side: flat };
  };
  try {
    const net = many();
    if (at < words.length) fail(`"${words[at]}" doesn't belong there`);
    const { w, h } = sizeOf(net);
    if (partsOf(net).length > MOST_PARTS) fail(`it has more than ${MOST_PARTS} parts`);
    if (w >= MOST_ACROSS + 1 || h > MOST_DEEP) fail(`it is too big to see: at most ${MOST_ACROSS} parts one after the other and ${MOST_DEEP} side by side`);
    return { circuit: { volts, net } };
  } catch (e) { return { error: (e as Error).message }; }
};

const ohmsOf = (n: Net): number => {
  if ('part' in n) return n.part.open ? Infinity : n.part.ohms;
  if ('row' in n) return n.row.reduce((s, x) => s + ohmsOf(x), 0);
  const all = n.side.map(ohmsOf);
  return all.includes(0) ? 0 : 1 / all.reduce((s, r) => s + 1 / r, 0);
};

/** How much flows through every part, and what it does there. */
export const solve = ({ volts, net }: Circuit): Solved => {
  const parts = new Map<string, Flow>(), ohms = ohmsOf(net), short = ohms === 0;
  const share = (n: Net, v: number | null, amps: number) => {
    if ('part' in n) { parts.set(n.part.id, { amps, volts: v, watts: v === null ? 0 : v * amps }); return; }
    if ('row' in n) {
      const all = n.row.map(ohmsOf), gaps = all.filter((r) => r === Infinity).length;
      // Where the way is cut, the whole push of the battery stands across the gap.
      n.row.forEach((x, i) => share(x, gaps ? (all[i] !== Infinity ? 0 : gaps === 1 || v === 0 ? v : null) : amps * all[i], amps));
      return;
    }
    const all = n.side.map(ohmsOf), bare = all.filter((r) => r === 0).length;
    n.side.forEach((x, i) => share(x, v, bare ? (all[i] === 0 ? amps / bare : 0) : v === null || all[i] === Infinity ? 0 : v / all[i]));
  };
  const amps = short || ohms === Infinity ? 0 : volts / ohms;
  if (short) { for (const p of partsOf(net)) parts.set(p.id, { amps: 0, volts: 0, watts: 0 }); } else share(net, volts, amps);
  return { amps, ohms, parts, short };
};

/** The circuit as text again, always written the same way. */
export const circuitText = ({ volts, net }: Circuit): string => {
  const text = (n: Net, inside: boolean): string => {
    if ('part' in n) { const p = n.part; return `${p.kind === 'wire' ? 'wire' : p.name}${p.kind === 'bulb' || p.kind === 'resistor' ? `=${p.ohms}` : ''}${p.open ? (p.kind === 'switch' ? ' open' : ' out') : p.kind === 'switch' ? ' closed' : ''}`; }
    const s = ('row' in n ? n.row : n.side).map((x) => text(x, true)).join('row' in n ? ' + ' : ' | ');
    return inside ? `(${s})` : s;
  };
  return `${volts}V: ${text(net, false)}`;
};

// ── Where everything is drawn ──────────────────────────────────────────────

export interface Wire { /** Every point where it turns. */ at: [x: number, y: number][]; amps: number }
export interface Drawing { parts: { part: Part; x: number; y: number }[]; wires: Wire[]; joints: [number, number][]; battery: { x: number; y: number }; left: number; right: number; top: number }

/** The battery below in the middle, plus on its left, so the current runs up, across from left to right, and back. Board units, 100 × 50. */
export const drawCircuit = (c: Circuit): Drawing => {
  const { amps, parts: flow } = solve(c), { w, h } = sizeOf(c.net);
  const cell = Math.min(34, 86 / w), wide = Math.max(62, cell * w), high = h > 2 ? 12.4 : 15, y = 19.2;
  const left = 50 - wide / 2, right = 50 + wide / 2, battery = { x: 50, y: 44.4 };
  const out: Drawing = { parts: [], wires: [], joints: [], battery, left, right, top: y };
  const lay = (n: Net, x0: number, x1: number, y: number, amps: number, pen: Wire): Wire => {
    if ('part' in n) { out.parts.push({ part: n.part, x: (x0 + x1) / 2, y }); pen.at.push([x1, y]); return pen; }
    if ('row' in n) {
      const sizes = n.row.map((x) => sizeOf(x).w), all = sizes.reduce((a, b) => a + b, 0);
      let x = x0;
      n.row.forEach((m, i) => { const to = x + ((x1 - x0) * sizes[i]) / all; pen = lay(m, x, to, y, amps, pen); x = to; });
      return pen;
    }
    const a = x0 + 3, b = x1 - 3, heights = n.side.map((x) => sizeOf(x).h), all = heights.reduce((s, v) => s + v, 0);
    pen.at.push([a, y]);
    out.joints.push([a, y], [b, y]);
    let top = y - (all * high) / 2;
    n.side.forEach((m, i) => {
      const at = top + (heights[i] * high) / 2, own = through(m, flow);
      top += heights[i] * high;
      const straight = Math.abs(at - y) < 0.01, wire: Wire = { at: straight ? [[a, y]] : [[a, y], [a, at]], amps: own };
      out.wires.push(wire);
      const end = lay(m, a, b, at, own, wire);
      if (!straight) end.at.push([b, y]);
    });
    const next: Wire = { at: [[b, y], [x1, y]], amps };
    out.wires.push(next);
    return next;
  };
  const first: Wire = { at: [[battery.x - 1.2, battery.y], [left, battery.y], [left, y]], amps };
  out.wires.push(first);
  const last = lay(c.net, 50 - (cell * w) / 2, 50 + (cell * w) / 2, y, amps, first);
  last.at.push([right, y], [right, battery.y], [battery.x + 1.2, battery.y]);
  return out;
};

/** What flows through one branch as a whole. */
const through = (n: Net, flow: Map<string, Flow>): number => ('part' in n ? flow.get(n.part.id)!.amps : 'row' in n ? through(n.row[0], flow) : n.side.reduce((s, x) => s + through(x, flow), 0));

// ── Checking what is said about it ─────────────────────────────────────────

const CLOSE = 0.02;
const near = (a: number, b: number) => Math.abs(a - b) <= Math.max(Math.abs(a), Math.abs(b)) * CLOSE + 1e-9;
/** At most two decimals that matter: 0.33, 1.5, 12. */
export const short = (v: number) => String(Number(v.toPrecision(v >= 100 ? 3 : 2)));

/** "battery", or the name of a part. null: there is no such thing. */
const measure = (c: Circuit, what: string, name: string): number | null => {
  const s = solve(c), id = name.trim().toLowerCase();
  if (id === 'battery') return what === 'volts' ? c.volts : what === 'amps' ? s.amps : s.amps * c.volts;
  const f = s.parts.get(id);
  return f ? (what === 'volts' ? f.volts : what === 'amps' ? f.amps : f.watts) : null;
};

const UNIT: Record<string, string> = { amps: 'A', volts: 'V', shine: 'W' };
/**
 * What is wrong with a claim about a circuit, or null. "amps" and "volts" take
 * values ("a=0.5, battery=1"), all three can compare ("c>a", "a=b"), and
 * "before" is the same thing in the circuit before this one ("a=before").
 */
export const wrongAbout = (c: Circuit, what: string, claims: string, before?: Circuit): string | null => {
  for (const claim of claims.split(',').map((x) => x.trim()).filter(Boolean)) {
    const words = claim.split(/\s*(>|<|=)=?\s*/);
    if (words.length < 3) return `"${claim}" can't be read; write it like "a=0.5" or "c>a"`;
    let last: { name: string; v: number } | null = null, sign = '';
    for (let i = 0; i < words.length; i += 2) {
      const name = words[i], number = /^(\d+(?:\.\d+)?)\s*(m?)\s*[av]?$/i.exec(name);
      if (/^before$/i.test(name) && !before) return `there is no circuit before this one to compare with`;
      const v = number ? Number(number[1]) / (number[2] ? 1000 : 1) : /^before$/i.test(name) ? measure(before!, what, words[0]) : measure(c, what, name);
      if (v === null) return `"${name}" is not a part of this circuit, or nobody can say its value`;
      if (last && !(sign === '=' ? near(last.v, v) : near(last.v, v) ? false : sign === '>' ? last.v > v : last.v < v)) {
        const said = (n: string, x: number) => (Number.isFinite(Number(n)) ? n : `${n} has ${short(x)} ${UNIT[what]}`);
        return `"${claim}" is not true: ${said(last.name, last.v)}, ${said(name, v)}${number ? ` (it is ${short(last.v)} ${UNIT[what]})` : ''}`;
      }
      last = { name, v };
      sign = words[i + 1];
    }
  }
  return null;
};

/** A question's check: [next] amps|volts|shine and a claim, or just the name whose number is asked. */
export const readCheck = (check: string) => {
  const m = /^\s*(next\s+)?(amps|volts|shine)\s+(.+)$/i.exec(check);
  return m && { next: Boolean(m[1]), what: m[2].toLowerCase(), rest: m[3].trim(), asks: !/[<>=]/.test(m[3]) };
};
/** The number a question asks for. */
export const askedNumber = (c: Circuit, what: string, name: string) => measure(c, what, name);
/** Is this option that number? "0.5 A", "500 mA", "$0.5$" */
export const isNumber = (option: string, v: number): boolean => {
  const m = /(\d+(?:[.,]\d+)?)\s*([a-zа-я]*)/iu.exec(option.replace(/[$\\{}~]|\\,/g, ' '));
  return Boolean(m) && near(Number(m![1].replace(',', '.')) / (/^(m|м)/i.test(m![2]) ? 1000 : 1), v);
};

/** Numbers with their unit. All in one unit, so they can be compared; Russian books write 0,3 А and 6 В. */
export const unitsFor = (most: number, russian: boolean) => {
  const milli = most > 0 && most < 0.1, write = (v: number) => (russian ? short(v).replace('.', ',') : short(v));
  return { amps: (v: number) => `${write(milli ? v * 1000 : v)} ${milli ? (russian ? 'мА' : 'mA') : russian ? 'А' : 'A'}`, volts: (v: number) => `${write(v)} ${russian ? 'В' : 'V'}` };
};
