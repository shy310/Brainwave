// ── Atoms and molecules ────────────────────────────────────────────────────
// A scene of kind "atoms" is given only as equations: "CH4 + 2 O2 -> CO2 + 2 H2O".
// Everything else is worked out here: which atoms there are, whether both sides
// have the same ones, what each molecule looks like, where it stands, and which
// atom ends up where. So a drawing can't have an atom too many.

/** Every element there is, so "Hydrogen" or "X2" isn't taken for a formula. */
const ELEMENTS = new Set(('H He Li Be B C N O F Ne Na Mg Al Si P S Cl Ar K Ca Sc Ti V Cr Mn Fe Co Ni Cu Zn Ga Ge As Se Br Kr Rb Sr Y Zr Nb Mo Tc Ru Rh Pd Ag Cd In Sn Sb Te I Xe '
  + 'Cs Ba La Ce Pr Nd Pm Sm Eu Gd Tb Dy Ho Er Tm Yb Lu Hf Ta W Re Os Ir Pt Au Hg Tl Pb Bi Po At Rn Fr Ra Ac Th Pa U Np Pu Am Cm Bk Cf Es Fm Md No Lr Rf Db Sg Bh Hs Mt Ds Rg Cn Nh Fl Mc Lv Ts Og').split(' '));

export type Atoms = Record<string, number>;
export interface Substance { formula: string; atoms: Atoms; charge: number; /** (s), (l), (g) or (aq), "" when not said. */ state: string }
export interface Term extends Substance { n: number }
export interface Reaction { left: Term[]; /** Empty: only a look at some molecules, no reaction. */ right: Term[]; bothWays: boolean }

const SUBS: Record<string, string> = { '₀': '0', '₁': '1', '₂': '2', '₃': '3', '₄': '4', '₅': '5', '₆': '6', '₇': '7', '₈': '8', '₉': '9' };
const SUPS: Record<string, string> = { '⁺': '+', '⁻': '-', '²': '2', '³': '3', '⁴': '4' };
const tidy = (s: string) => s.replace(/\\(?:mathrm|text|ce)|\\[,;! ]|[${}_]/g, '').replace(/[₀-₉]/g, (c) => SUBS[c])
  .replace(/[²³⁴]?[⁺⁻]/g, (c) => `^${[...c].map((x) => SUPS[x]).join('')}`).replace(/−|–/g, '-').trim();

/** "Ca(OH)2" → { Ca: 1, O: 2, H: 2 }, or null. */
const countAtoms = (formula: string): Atoms | null => {
  const stack: Atoms[] = [{}];
  let i = 0;
  const number = () => { const m = /^\d+/.exec(formula.slice(i)); if (m) i += m[0].length; return m ? Number(m[0]) : 1; };
  while (i < formula.length) {
    if (formula[i] === '(') { stack.push({}); i++; continue; }
    if (formula[i] === ')') {
      const inner = stack.pop()!; i++;
      if (!stack.length) return null;
      const n = number();
      for (const [el, k] of Object.entries(inner)) stack[stack.length - 1][el] = (stack[stack.length - 1][el] ?? 0) + k * n;
      continue;
    }
    const el = /^[A-Z][a-z]?/.exec(formula.slice(i))?.[0];
    if (!el || !ELEMENTS.has(el)) return null;
    i += el.length;
    const n = number();
    if (!n) return null;
    stack[stack.length - 1][el] = (stack[stack.length - 1][el] ?? 0) + n;
  }
  return stack.length === 1 && Object.keys(stack[0]).length ? stack[0] : null;
};

/** One substance: "H2O", "Na+", "SO4^2-", "Fe3+", "NaCl(aq)". */
export const parseSubstance = (text: string): Substance | null => {
  let s = tidy(text).replace(/\s+(\d?[+-])$/, '^$1').replace(/\s+/g, '').replace(/^(SO4|CO3|PO4|SO3|HPO4|CrO4|Cr2O7)(\d[+-])$/, '$1^$2');
  const state = /\((s|l|g|aq)\)$/.exec(s)?.[1] ?? '';
  if (state) s = s.slice(0, -state.length - 2);
  let charge = 0;
  // "Fe3+" is an ion with three charges, "NH4+" an ion of four hydrogens with one.
  const m = /^(.*?)\^(\d*)([+-])$/.exec(s) ?? /^([A-Z][a-z]?)(\d*)([+-])$/.exec(s) ?? /^(.*?)()([+-])$/.exec(s);
  if (m) { s = m[1]; charge = (Number(m[2]) || 1) * (m[3] === '+' ? 1 : -1); }
  const atoms = countAtoms(s);
  return atoms && { formula: s, atoms, charge, state };
};

const parseSide = (text: string): Term[] | null => {
  const terms = text.split(/\s*\+\s*(?=[\d(A-Z\s])(?!\s*(?:\+|$))/).map((part) => {
    const m = /^\s*(\d{1,2}(?![/.\d]))?\s*(.+?)\s*$/.exec(part), sub = m && parseSubstance(m[2]);
    const n = m?.[1] ? Number(m[1]) : 1;
    return sub && n >= 1 ? { ...sub, n } : null;
  });
  return terms.length && terms.every((t) => t !== null) ? terms : null;
};

const ARROW = /\s*(<=>|<->|<-->|⇌|⇄|↔|-->|->|=>|→|⟶|=)\s*/;
/** "2 H2 + O2 -> 2 H2O", or only molecules: "H2O + CO2". null when it can't be read. */
export const parseReaction = (text: string): Reaction | null => {
  const parts = tidy(text).replace(/\\rightleftharpoons/g, '⇌').replace(/\\(?:long)?(?:rightarrow|to)/g, '→').split(ARROW);
  if (parts.length !== 1 && parts.length !== 3) return null;
  const left = parseSide(parts[0]), right = parts.length === 3 ? parseSide(parts[2]) : [];
  return left && right && { left, right, bothWays: /^(<|⇌|⇄|↔)/.test(parts[1] ?? '') };
};

const sum = (terms: Term[]): Atoms => {
  const all: Atoms = {};
  for (const t of terms) for (const [el, k] of Object.entries(t.atoms)) all[el] = (all[el] ?? 0) + k * t.n;
  return all;
};
const chargeOf = (terms: Term[]) => terms.reduce((n, t) => n + t.charge * t.n, 0);

export interface Count { el: string; left: number; right: number }
/** How many atoms of each element stand on each side, in the order they are written. */
export const countSides = (r: Reaction): Count[] => {
  const left = sum(r.left), right = sum(r.right);
  return [...new Set([...Object.keys(left), ...Object.keys(right)])].map((el) => ({ el, left: left[el] ?? 0, right: right[el] ?? 0 }));
};
export const isBalanced = (r: Reaction): boolean => countSides(r).every((c) => c.left === c.right) && chargeOf(r.left) === chargeOf(r.right);
/** What doesn't fit, in English, for the AI's second try. */
export const imbalance = (r: Reaction): string => [
  ...countSides(r).filter((c) => c.left !== c.right).map((c) => `${c.left} ${c.el} on the left but ${c.right} on the right`),
  ...(chargeOf(r.left) !== chargeOf(r.right) ? [`a charge of ${chargeOf(r.left)} on the left but ${chargeOf(r.right)} on the right`] : []),
].join(', ');
/** The same substances on the same sides, whatever the numbers in front. */
export const sameSubstances = (a: Reaction, b: Reaction): boolean => {
  const key = (r: Reaction) => [r.left, r.right].map((side) => side.map((t) => `${t.formula}${t.charge}`).sort().join('+')).join('>');
  return key(a) === key(b);
};

// ── Writing it ─────────────────────────────────────────────────────────────

const charged = (n: number) => (n ? `^{${Math.abs(n) > 1 ? Math.abs(n) : ''}${n > 0 ? '+' : '-'}}` : '');
const texOf = (t: Substance) => `\\mathrm{${t.formula.replace(/\d+/g, '_{$&}')}${charged(t.charge)}}${t.state ? `_{\\mathrm{(${t.state})}}` : ''}`;
/** The equation for RichInline. The numbers in front, which a student may change, have their own colour. */
export const reactionTex = (r: Reaction, numbers = '#febf46'): string => {
  const side = (terms: Term[]) => terms.map((t) => `${t.n > 1 ? `{\\color{${numbers}}${t.n}}\\,` : ''}${texOf(t)}`).join(' + ');
  return `$${side(r.left)}${r.right.length ? ` \\;${r.bothWays ? '\\rightleftharpoons' : '\\rightarrow'}\\; ${side(r.right)}` : ''}$`;
};
/** The same as plain text: "2 H₂ + O₂ → 2 H₂O". */
export const reactionText = (r: Reaction): string => {
  const low = (s: string) => s.replace(/\d/g, (d) => '₀₁₂₃₄₅₆₇₈₉'[Number(d)]);
  const side = (terms: Term[]) => terms.map((t) => `${t.n > 1 ? `${t.n} ` : ''}${low(t.formula)}${t.charge ? `${Math.abs(t.charge) > 1 ? '⁰¹²³⁴⁵⁶⁷⁸⁹'[Math.abs(t.charge)] : ''}${t.charge > 0 ? '⁺' : '⁻'}` : ''}${t.state ? `(${t.state})` : ''}`).join(' + ');
  return r.right.length ? `${side(r.left)} ${r.bothWays ? '⇌' : '→'} ${side(r.right)}` : side(r.left);
};

// ── What a molecule looks like ─────────────────────────────────────────────

export interface Ball { el: string; x: number; y: number; r: number; /** The charge written on an ion. */ charge?: number }
export interface Model {
  balls: Ball[];
  /** Between two balls, one to three lines. Ions have none. */
  bonds: [a: number, b: number, lines: number][];
  /** A charge that belongs to a group of atoms: written at its corner. */
  signs: { x: number; y: number; charge: number }[];
  /** True: the app doesn't know the shape, so the atoms are only counted, in a frame. */
  counted?: boolean;
}

const SMALL = 0.31, MIDDLE = 0.4, LARGE = 0.48;
const LIGHT = ['C', 'N', 'O', 'F', 'B'];
const radius = (el: string) => (el === 'H' || el === 'He' ? SMALL : LIGHT.includes(el) ? MIDDLE : LARGE);

/** Flat drawings as in a schoolbook. Atoms with their places (one bond is about 1 long), then the bonds: "-", "=" or "#" between two of them. */
const SHAPES: Record<string, string> = {
  AB2bent: 'A 0 0 B -.8 .6 B .8 .6 | 0-1 0-2',
  AB3pyramid: 'A 0 0 B -.95 .45 B 0 .98 B .95 .45 | 0-1 0-2 0-3',
  AB4cross: 'A 0 0 B 0 -1 B 1 0 B 0 1 B -1 0 | 0-1 0-2 0-3 0-4',
  CO2: 'O -1.1 0 C 0 0 O 1.1 0 | 0=1 1=2', CS2: 'S -1.2 0 C 0 0 S 1.2 0 | 0=1 1=2', N2O: 'N -1.1 0 N 0 0 O 1.1 0 | 0=1 1=2',
  SO2: 'S 0 0 O -1 .6 O 1 .6 | 0=1 0=2', NO2: 'N 0 0 O -.98 .5 O .98 .5 | 0=1 0-2', O3: 'O 0 0 O -.95 .55 O .95 .55 | 0=1 0-2',
  SO3: 'S 0 0 O 0 -1.15 O -1 .6 O 1 .6 | 0=1 0=2 0=3',
  H2O2: 'H -1.2 .55 O -.52 0 O .52 0 H 1.2 -.55 | 0-1 1-2 2-3',
  HCN: 'H -1 0 C 0 0 N 1.1 0 | 0-1 1#2', HClO: 'H -.8 .55 O 0 0 Cl 1.1 .45 | 0-1 1-2',
  C2H2: 'H -1.55 0 C -.55 0 C .55 0 H 1.55 0 | 0-1 1#2 2-3',
  C2H4: 'C -.58 0 C .58 0 H -1.15 -.8 H -1.15 .8 H 1.15 -.8 H 1.15 .8 | 0=1 0-2 0-3 1-4 1-5',
  C2H6: 'C -.55 0 C .55 0 H -.55 -1 H -.55 1 H -1.5 0 H .55 -1 H .55 1 H 1.5 0 | 0-1 0-2 0-3 0-4 1-5 1-6 1-7',
  C3H8: 'C -1.1 0 C 0 0 C 1.1 0 H -1.1 -1 H -1.1 1 H -2.05 0 H 0 -1 H 0 1 H 1.1 -1 H 1.1 1 H 2.05 0 | 0-1 1-2 0-3 0-4 0-5 1-6 1-7 2-8 2-9 2-10',
  C4H10: 'C -1.65 0 C -.55 0 C .55 0 C 1.65 0 H -1.65 -1 H -1.65 1 H -2.6 0 H -.55 -1 H -.55 1 H .55 -1 H .55 1 H 1.65 -1 H 1.65 1 H 2.6 0 | 0-1 1-2 2-3 0-4 0-5 0-6 1-7 1-8 2-9 2-10 3-11 3-12 3-13',
  CH3OH: 'C -.55 0 O .55 0 H -.55 -1 H -.55 1 H -1.5 0 H 1.25 .6 | 0-1 0-2 0-3 0-4 1-5',
  C2H5OH: 'C -1.1 0 C 0 0 O 1.1 0 H -1.1 -1 H -1.1 1 H -2.05 0 H 0 -1 H 0 1 H 1.8 .6 | 0-1 1-2 0-3 0-4 0-5 1-6 1-7 2-8',
  HCHO: 'C 0 0 O 0 -1.1 H -.85 .6 H .85 .6 | 0=1 0-2 0-3',
  HCOOH: 'C 0 0 O 0 -1.1 O 1 .5 H -.95 .4 H 1.75 .05 | 0=1 0-2 0-3 2-4',
  CH3COOH: 'C -1 .2 C .1 .2 O .1 -.95 O 1.1 .7 H -1 -.8 H -1 1.2 H -1.95 .2 H 1.9 .25 | 0-1 1=2 1-3 0-4 0-5 0-6 3-7',
  H2CO3: 'C 0 0 O 0 -1.1 O -1 .55 O 1 .55 H -1.75 .1 H 1.75 .1 | 0=1 0-2 0-3 2-4 3-5',
  H2SO4: 'S 0 0 O 0 -1.15 O 0 1.15 O -1.15 0 O 1.15 0 H -1.75 .7 H 1.75 -.7 | 0=1 0=2 0-3 0-4 3-5 4-6',
  HNO3: 'N 0 0 O 0 -1.1 O -1 .55 O 1 .55 H 1.75 .1 | 0=1 0-2 0-3 3-4',
  H3PO4: 'P 0 0 O 0 -1.15 O -1.15 0 O 1.15 0 O 0 1.15 H -1.75 .7 H 1.75 -.7 H .75 1.6 | 0=1 0-2 0-3 0-4 2-5 3-6 4-7',
  P4: 'P 0 -1 P -.95 .45 P .95 .45 P 0 -.05 | 0-1 0-2 1-2 0-3 1-3 2-3',
  // Groups that travel together as one ion.
  OH: 'O -.42 0 H .5 0 | 0-1', NH4: 'N 0 0 H 0 -.95 H .95 0 H 0 .95 H -.95 0 | 0-1 0-2 0-3 0-4',
  CO3: 'C 0 0 O 0 -1.1 O -.98 .55 O .98 .55 | 0=1 0-2 0-3', HCO3: 'C 0 0 O 0 -1.1 O -.98 .55 O .98 .55 H 1.75 .1 | 0=1 0-2 0-3 3-4',
  NO3: 'N 0 0 O 0 -1.1 O -.98 .55 O .98 .55 | 0=1 0-2 0-3', SO4: 'S 0 0 O 0 -1.15 O 1.15 0 O 0 1.15 O -1.15 0 | 0=1 0-2 0=3 0-4',
  PO4: 'P 0 0 O 0 -1.15 O 1.15 0 O 0 1.15 O -1.15 0 | 0=1 0-2 0-3 0-4', MnO4: 'Mn 0 0 O 0 -1.15 O 1.15 0 O 0 1.15 O -1.15 0 | 0=1 0=2 0=3 0-4',
  H3O: 'O 0 0 H -.9 .4 H 0 .92 H .9 .4 | 0-1 0-2 0-3',
};
const SAME: Record<string, string> = { CH3CH3: 'C2H6', CH2CH2: 'C2H4', CH3CH2CH3: 'C3H8', CH3CH2OH: 'C2H5OH', CH4O: 'CH3OH', CH2O: 'HCHO', H2CO: 'HCHO', CH2O2: 'HCOOH', C2H4O2: 'CH3COOH', HOCl: 'HClO' };
/** Which general shape a molecule of two elements has, the middle atom first. */
const GENERAL: Record<string, [string, string, string]> = {
  H2O: ['AB2bent', 'O', 'H'], H2S: ['AB2bent', 'S', 'H'], NH3: ['AB3pyramid', 'N', 'H'], PH3: ['AB3pyramid', 'P', 'H'], NCl3: ['AB3pyramid', 'N', 'Cl'], PCl3: ['AB3pyramid', 'P', 'Cl'], NF3: ['AB3pyramid', 'N', 'F'],
  CH4: ['AB4cross', 'C', 'H'], SiH4: ['AB4cross', 'Si', 'H'], CCl4: ['AB4cross', 'C', 'Cl'], CF4: ['AB4cross', 'C', 'F'], SiCl4: ['AB4cross', 'Si', 'Cl'],
};
/** Two atoms, and the lines between them. */
const PAIRS: Record<string, number> = { H2: 1, O2: 2, N2: 3, F2: 1, Cl2: 1, Br2: 1, I2: 1, HF: 1, HCl: 1, HBr: 1, HI: 1, CO: 3, NO: 2 };

const readShape = (key: string, a = '', b = ''): Model => {
  const [atoms, bonds] = SHAPES[key].split('|').map((x) => x.trim().split(' '));
  const balls: Ball[] = [];
  for (let i = 0; i < atoms.length; i += 3) { const el = atoms[i] === 'A' && a ? a : atoms[i] === 'B' && b ? b : atoms[i]; balls.push({ el, x: Number(atoms[i + 1]), y: Number(atoms[i + 2]), r: radius(el) }); }
  return { balls, signs: [], bonds: bonds.map((x) => { const [, p, line, q] = /(\d+)([-=#])(\d+)/.exec(x)!; return [Number(p), Number(q), '-=#'.indexOf(line) + 1]; }) };
};

/** The charges a metal takes in school chemistry. Anything else isn't guessed. */
const METAL: Record<string, number[]> = { Li: [1], Na: [1], K: [1], Rb: [1], Cs: [1], Ag: [1], Mg: [2], Ca: [2], Sr: [2], Ba: [2], Zn: [2], Cd: [2], Ni: [2], Mn: [2], Pb: [2], Sn: [2], Al: [3], Cr: [3], Fe: [2, 3], Co: [2, 3], Cu: [1, 2], NH4: [1] };
const ANION: Record<string, number> = { F: 1, Cl: 1, Br: 1, I: 1, O: 2, S: 2, OH: 1, NO3: 1, HCO3: 1, MnO4: 1, CO3: 2, SO4: 2, PO4: 3 };

/** A salt, an oxide or a base: ions side by side, with their charges and without bonds between them. null when it isn't one we know. */
const ionic = (formula: string): Model | null => {
  const m = /^(?:\((NH4)\)(\d*)|(NH4)|([A-Z][a-z]?)(\d*))(?:\(([A-Za-z0-9]+)\)(\d+)|(.+))$/.exec(formula);
  if (!m) return null;
  const plus = m[1] ?? m[3] ?? m[4], a = Number(m[2] || m[5]) || 1;
  let minus = m[6] ?? m[8], b = Number(m[7]) || 1;
  if (!METAL[plus]) return null;
  if (!ANION[minus]) { const one = /^([A-Z][a-z]?)(\d+)$/.exec(minus); if (!one || !ANION[one[1]]) return null; minus = one[1]; b = Number(one[2]); }
  const charge = (ANION[minus] * b) / a;
  if (!METAL[plus].includes(charge) || a + b > 6) return null;
  // What stands before the metal turns its near side to it: H–O Ca O–H.
  const group = (name: string, q: number, before = false): Model => (SHAPES[name] ? withSign(before ? mirrored(readShape(name)) : readShape(name), q) : { balls: [{ el: name, x: 0, y: 0, r: q > 0 ? 0.5 : 0.62, charge: q }], bonds: [], signs: [] });
  // Plus and minus take turns, as in a crystal.
  const line: Model[] = [];
  for (let i = 0; i < Math.max(a, b); i++) { if (a >= b) { if (i < a) line.push(group(plus, charge)); if (i < b) line.push(group(minus, -ANION[minus])); } else { if (i < b) line.push(group(minus, -ANION[minus], i < a)); if (i < a) line.push(group(plus, charge)); } }
  const out: Model = { balls: [], bonds: [], signs: [] };
  const rows = line.length > 3 ? 2 : 1, perRow = Math.ceil(line.length / rows);
  let y = 0;
  for (let r = 0; r < rows; r++) {
    const row = line.slice(r * perRow, (r + 1) * perRow), boxes = row.map(boxOf);
    const h = Math.max(...boxes.map((x) => x.h)), w = boxes.reduce((n, x) => n + x.w, 0);
    let x = -w / 2;
    row.forEach((g, i) => { add(out, g, x - boxes[i].x, y + h / 2 - (boxes[i].y + boxes[i].h / 2)); x += boxes[i].w; });
    y += h;
  }
  return out;
};

const mirrored = (m: Model): Model => ({ ...m, balls: m.balls.map((b) => ({ ...b, x: -b.x })) });
/** The charge of a whole group stands beside its topmost atom. */
const withSign = (m: Model, charge: number): Model => {
  const top = m.balls.reduce((a, b) => (b.y < a.y - 0.01 || (b.y < a.y + 0.01 && b.x > a.x) ? b : a));
  return { ...m, signs: [{ x: top.x + top.r + 0.22, y: top.y - top.r * 0.45, charge }] };
};

/** The room a model needs, balls included. */
const boxOf = (m: Model) => {
  const x = Math.min(...m.balls.map((b) => b.x - b.r)), y = Math.min(...m.balls.map((b) => b.y - b.r));
  const pad = m.counted ? 0.35 : 0;
  return { x: x - pad, y: y - pad, w: Math.max(...m.balls.map((b) => b.x + b.r), ...m.signs.map((s) => s.x + 0.25)) - x + pad * 2, h: Math.max(...m.balls.map((b) => b.y + b.r)) - y + pad * 2 };
};
const add = (to: Model, m: Model, x: number, y: number) => {
  const from = to.balls.length;
  to.balls.push(...m.balls.map((b) => ({ ...b, x: b.x + x, y: b.y + y })));
  to.bonds.push(...m.bonds.map(([a, b, n]) => [a + from, b + from, n] as Model['bonds'][number]));
  to.signs.push(...m.signs.map((s) => ({ ...s, x: s.x + x, y: s.y + y })));
};

/** The drawing of one particle of a substance. */
export const modelOf = (s: Substance): Model => {
  const key = SAME[s.formula] ?? s.formula, total = Object.values(s.atoms).reduce((a, b) => a + b, 0);
  if (total === 1) { const el = Object.keys(s.atoms)[0]; return { balls: [{ el, x: 0, y: 0, r: s.charge < 0 ? 0.62 : s.charge ? 0.5 : radius(el), charge: s.charge || undefined }], bonds: [], signs: [] }; }
  const whole = (m: Model): Model => (s.charge ? withSign(m, s.charge) : m);
  if (s.charge) { if ((ANION[key] === -s.charge || (METAL[key]?.[0] ?? (key === 'H3O' ? 1 : 0)) === s.charge) && SHAPES[key]) return whole(readShape(key)); }
  else {
    if (PAIRS[key]) { const [a, b] = Object.entries(s.atoms).flatMap(([el, n]) => Array<string>(n).fill(el)), half = (radius(a) + radius(b)) / 2 + 0.13; return { balls: [{ el: a, x: -half, y: 0, r: radius(a) }, { el: b, x: half, y: 0, r: radius(b) }], bonds: [[0, 1, PAIRS[key]]], signs: [] }; }
    if (GENERAL[key]) return readShape(...GENERAL[key]);
    if (SHAPES[key] && !ANION[key] && key !== 'NH4' && key !== 'H3O') return readShape(key);
    const salt = ionic(s.formula);
    if (salt) return salt;
  }
  const els = Object.entries(s.atoms).flatMap(([el, n]) => Array<string>(n).fill(el)), across = Math.ceil(Math.sqrt(els.length * 1.4)), step = els.every((e) => radius(e) < LARGE) ? 0.86 : 1.04;
  return whole({ balls: els.map((el, i) => ({ el, x: (i % across) * step, y: Math.floor(i / across) * step, r: radius(el) })), bonds: [], signs: [], counted: true });
};

// ── Where everything stands ────────────────────────────────────────────────

/** The part of the 100 × 50 board the molecules have. The equation is above, the counting below. */
export const FIELD = { top: 11.5, height: 26, side: 43, gap: 14 };
const BIGGEST = 7;
/** Without a reaction there is nothing to count below, so there is more room. */
const ALONE = { side: 94, height: 34 };
/** The most atoms on one side that can still be told apart on a phone. */
export const MOST_ATOMS = 40;

export interface Molecule { key: string; formula: string; side: 'left' | 'right'; balls: Ball[]; bonds: Model['bonds']; signs: Model['signs']; frame?: { x: number; y: number; w: number; h: number } }
interface Placed { model: Model; box: ReturnType<typeof boxOf>; term: Term; i: number }

/** Rows that fit into w × h at this scale, or null. */
const rowsAt = (groups: Placed[][], scale: number, w: number, h: number): Placed[][] | null => {
  const rows: Placed[][] = [], space = 0.55;
  let high = 0;
  for (const g of groups) {
    let row: Placed[] = [], used = 0;
    for (const p of g) {
      if (row.length && (used + space + p.box.w) * scale > w) { rows.push(row); row = []; used = 0; }
      used += (row.length ? space : 0) + p.box.w;
      if (p.box.w * scale > w) return null;
      row.push(p);
    }
    rows.push(row);
  }
  for (const r of rows) high += Math.max(...r.map((p) => p.box.h));
  return (high + (rows.length - 1) * space * 0.8) * scale <= h ? rows : null;
};
const fit = (terms: Term[], w: number, h: number, together?: boolean): { scale: number; groups: Placed[][] } => {
  const each = terms.map((term) => { const model = modelOf(term), box = boxOf(model); return Array.from({ length: term.n }, (_, i): Placed => ({ model, box, term, i })); });
  const best = (groups: Placed[][]) => { for (let s = BIGGEST; s > 0.8; s *= 0.97) if (rowsAt(groups, s, w, h)) return s; return 0.8; };
  // Every substance in rows of its own is easier to count, as long as it doesn't make everything small.
  const apart = best(each), mixed = best([each.flat()]);
  return !together && apart >= mixed * 0.8 ? { scale: apart, groups: each } : { scale: mixed, groups: [each.flat()] };
};

const place = (terms: Term[], side: 'left' | 'right', middle: number, w: number, h: number, scale: number): Molecule[] => {
  const { groups } = fit(terms, w, h, w === ALONE.side), rows = rowsAt(groups, scale, w, 1e9) ?? groups, space = 0.55 * scale;
  const heights = rows.map((r) => Math.max(...r.map((p) => p.box.h)) * scale);
  let y = FIELD.top + (h - heights.reduce((a, b) => a + b, 0) - (rows.length - 1) * space * 0.8) / 2;
  return rows.flatMap((row, r) => {
    let x = middle - (row.reduce((n, p) => n + p.box.w * scale, 0) + (row.length - 1) * space) / 2;
    const out = row.map((p): Molecule => {
      const dx = x - p.box.x * scale, dy = y + heights[r] / 2 - (p.box.y + p.box.h / 2) * scale;
      const at = <T extends { x: number; y: number }>(b: T): T => ({ ...b, x: b.x * scale + dx, y: b.y * scale + dy });
      const m: Molecule = {
        key: `${side}/${p.term.formula}${p.term.charge || ''}/${p.i}`, formula: p.term.formula, side, bonds: p.model.bonds,
        balls: p.model.balls.map((b) => ({ ...at(b), r: b.r * scale })), signs: p.model.signs.map(at),
        ...(p.model.counted ? { frame: { ...at({ x: p.box.x, y: p.box.y }), w: p.box.w * scale, h: p.box.h * scale } } : {}),
      };
      x += p.box.w * scale + space;
      return m;
    });
    y += heights[r] + space * 0.8;
    return out;
  });
};

export interface AtomsPlan {
  /** For every equation of the scene, in order: its molecules and where they stand. All in one size. */
  steps: { reaction: Reaction; molecules: Molecule[] }[];
  /** For the last equation, when it is balanced: where each atom of a product comes from. Keys are "molecule#atom". */
  journey: Map<string, string>;
}

/** Lay out a scene of kind "atoms" from its equations. */
export const planAtoms = (equations: string[]): AtomsPlan => {
  const reactions = equations.map(parseReaction).filter((r) => r !== null);
  const scale = Math.min(BIGGEST, ...reactions.flatMap((r) => [r.left, r.right].filter((t) => t.length).map((t) => (r.right.length ? fit(t, FIELD.side, FIELD.height) : fit(t, ALONE.side, ALONE.height, true)).scale)));
  const steps = reactions.map((reaction) => ({
    reaction,
    molecules: reaction.right.length
      ? [...place(reaction.left, 'left', 50 - FIELD.gap / 2 - FIELD.side / 2, FIELD.side, FIELD.height, scale), ...place(reaction.right, 'right', 50 + FIELD.gap / 2 + FIELD.side / 2, FIELD.side, FIELD.height, scale)]
      : place(reaction.left, 'left', 50, ALONE.side, ALONE.height, scale),
  }));
  const journey = new Map<string, string>(), last = steps.at(-1);
  if (last?.reaction.right.length && isBalanced(last.reaction)) {
    const atoms = (side: 'left' | 'right') => last.molecules.filter((m) => m.side === side).flatMap((m) => m.balls.map((b, i) => ({ key: `${m.key}#${i}`, b })));
    const from = atoms('left'), to = atoms('right');
    // The shortest ways first, so that paths cross as little as possible.
    const ways = to.flatMap((t) => from.filter((f) => f.b.el === t.b.el).map((f) => ({ t: t.key, f: f.key, d: (t.b.x - f.b.x) ** 2 + 4 * (t.b.y - f.b.y) ** 2 }))).sort((p, q) => p.d - q.d);
    const taken = new Set<string>();
    for (const w of ways) if (!journey.has(w.t) && !taken.has(w.f)) { journey.set(w.t, w.f); taken.add(w.f); }
  }
  return { steps, journey };
};

/** Names a cue can use besides the equations: each substance by its formula ("co2"), the counting, and the reaction itself. */
export const substanceId = (formula: string) => formula.toLowerCase().replace(/[^a-z0-9]/g, '');
