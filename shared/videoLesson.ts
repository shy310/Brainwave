// ── Video lessons ──────────────────────────────────────────────────────────
// A lesson is a list of scenes. A scene is one picture and what the teacher
// says while it builds up. Stage directions sit inside the spoken words, so a
// thing appears exactly when it is said: "Light from {sun} the sun…" (see
// speech.ts). The AI only fills in this form; all drawing, placing and timing
// is ours, so a lesson can't have overlapping labels or text off the edge.
//
// prepareLesson() cleans an AI answer, checks its maths with code and lists
// what is wrong with it. Lessons saved before this format (narration + bullets)
// still play: toVideoLesson() converts them.
import { formulasInWords } from './say.js';
import { z } from 'zod';
import { LOCALES, isLocale } from './locales.js';
import { MOST_ATOMS, imbalance, isBalanced, parseReaction, reactionText, sameSubstances, substanceId } from './chem.js';
import { TOO_FAR, forcesText, isNewtons, netOf, parseForces, readForcesCheck, scaleFor, shortN, wrongForces, type Pushed } from './forces.js';
import { PARTS, PICTURE_NAMES, ROUTES, partAfter, partNamed, partOf, pictureOf, readPartsCheck, type PictureId } from './parts.js';
import { spokenProblems } from './math/claims.js';
import { isAmount, parseStrips, readStripsCheck, stripsAnswer, stripsOf, stripsText, stripsTold, tooThin, type Strips } from './strips.js';
import { playTrade, readTradeCheck, stepTrade, tradeAnswer, tradersText, parseTraders, type Trader } from './trade.js';
import { countAt, herdOf, herdText, isHerdCount, parseHerd, readHerdCheck, wrongHerd, type Herd } from './herd.js';
import { crossText, isShare, pairText, parseCross, readGenesCheck, shareOf, wrongCross, type Cross } from './genes.js';
import { answerTo, chanceText, parseChance, readChanceCheck, thingText, wrongChance, type Chance } from './chance.js';
import { askedNumber, circuitText, isNumber, parseCircuit, partsOf, readCheck, short, solve, wrongAbout, type Circuit } from './circuit.js';
import { boardSpot, layoutBoard, moveShape } from './board.js';
import { holds, kmBetween, kmIn, placeMap, viewOf } from './geo.js';
import { FIGURE_SHAPES, namesOf, placeFigure, solveFigure, type Solved } from './figure.js';
import { askedValue, claimsOf, isAsked, linesAfter, programOf, runTo, wrongClaim } from './codeScene.js';
import { KeepCardsSchema, prepareCards } from './keep.js';
import { equivalent, parseAnswer } from './math/check.js';
import { placeAnswers, type Place } from './math/place.js';
import { compilePlot, samplePlot } from './math/plot.js';
import { sanitizeQuestion } from './math/validate.js';
import { findPicture } from './pictures.js';
import { plain } from './plain.js';
import { DOT, HIGHEST, LOUDNESS, LOWEST, SOUND_WORDS, parseTone, readSoundCheck, toneText, wrongSound } from './sound.js';
import { MARKET_WORDS, PRICE_CUES, parsePrices, priceIn, readMarketCheck, wrongMarket, CROWD, DEAREST, FEWEST, type Market } from './market.js';
import { GO, WALK_WORDS, momentsOf, parseWalk, readWalkCheck, wrongWalk, FAREST, LEAST, MOST, type Walk } from './walk.js';
import { ROUND, SKY, SKY_VIEWS, SKY_WORDS, stopAfter, skyOf, stopNamed, type SkyView } from './sky.js';
import { canQuote, checkQuotes, quoteReader } from './quotes.js';
import { estimateMs, parseBeats, spoken, type Beat } from './speech.js';

export const LESSON_KINDS = ['hook', 'board', 'figure', 'map', 'atoms', 'circuit', 'forces', 'genes', 'herd', 'chance', 'parts', 'sky', 'walk', 'market', 'trade', 'strips', 'sound', 'graph', 'line', 'math', 'list', 'compare', 'timeline', 'bars', 'flow', 'cycle', 'code', 'sentence', 'term', 'question', 'place', 'recap'] as const;
export type LessonKind = (typeof LESSON_KINDS)[number];

export const SHAPES = ['icon', 'circle', 'box', 'text', 'arrow', 'path', 'dots', 'fraction', 'curve', 'point', 'tangent', 'area', 'jump', 'triangle', 'quad', 'polygon', 'segment', 'angle', 'square', 'pin'] as const;
export const COLORS = ['white', 'yellow', 'blue', 'green', 'red', 'purple'] as const;
export type LessonColor = (typeof COLORS)[number];

const num = z.number().default(0).catch(0);
const str = (max: number) => z.string().max(max).default('').catch('');

export const ShapeSchema = z.object({
  id: str(24),
  shape: z.enum(SHAPES),
  label: str(80),
  /** Board: the middle of the shape, x 0–100 and y 0–50 (down). Graph and number line: real units. Map: longitude and latitude. */
  x: num, y: num,
  /** Second end: an arrow without from/to, an area or a jump. */
  x2: num, y2: num,
  /** How big: an icon or circle's width, a box's width. 0 = a good default. Map: a circle's radius in km. */
  size: num,
  /** An arrow between two shapes. */
  from: str(24), to: str(24),
  icon: str(24),
  color: z.enum(COLORS).default('white').catch('white'),
  /** Graph: a function of x in plain maths. */
  fn: str(200),
  /** path: "x,y x,y x,y …" drawn as one line. figure: the names of its points, "A B C". */
  points: str(400),
  /** figure: what is known about it, "AB=3, BC=4, B=90"; for a point where it is, "mid A B". The rest is computed (figure.ts). Map: the country a pin is in today. */
  given: str(120),
  /** fraction: n of `of`; dots: n; polygon: its corners; segment and angle: marks for "equal". */
  n: num, of: num,
  /** Computed: came from the scene before, so it is there from the start. */
  kept: z.boolean().optional(),
  /** Computed by layoutBoard: the shape's size, and its label's place. */
  w: z.number().optional(), h: z.number().optional(),
  lx: z.number().optional(), ly: z.number().optional(), lw: z.number().optional(), lh: z.number().optional(),
  /** Computed by placeFigure: the drawing in board units, its points' names, and squares to count. */
  at: z.array(z.number()).max(30).optional(), marks: z.array(z.object({ t: z.string().max(12), x: z.number(), y: z.number() })).max(12).optional(), grid: z.number().optional(),
});
export type Shape = z.infer<typeof ShapeSchema>;

export const ItemSchema = z.object({
  id: str(24),
  text: str(220),
  /** The second half: a reason, a date, the other column, a comment. */
  note: str(160),
  value: num,
  icon: str(24),
  /** Maths the app checks, e.g. "3*4 + 2 = 14". */
  check: str(160),
});
export type LessonItem = z.infer<typeof ItemSchema>;

export const LessonQuestionSchema = z.object({
  prompt: str(300),
  options: z.array(z.string().max(160)).max(4).default([]).catch([]),
  /** What the teacher answers to each option, in the same order. */
  replies: z.array(z.string().max(400)).max(4).default([]).catch([]),
  correctIndex: num,
  /** place: where the right spot is, and its check in x: "slope(x) = 4", "f(x) = 9", "x = 3/4". Its replies: right, too far left, too far right. */
  x: num,
  check: str(160),
});
export type LessonQuestion = z.infer<typeof LessonQuestionSchema>;

export const LessonSceneSchema = z.object({
  kind: z.enum(LESSON_KINDS),
  /** Starts a new chapter with this name; "" continues the chapter. */
  chapter: str(60),
  heading: str(120),
  say: str(1400),
  /** Go on drawing on the picture of the scene before. */
  keep: z.boolean().default(false).catch(false),
  items: z.array(ItemSchema).max(8).default([]).catch([]),
  /** Up to 16 from the AI, and what is kept from the scene before. */
  shapes: z.array(ShapeSchema).max(24).default([]).catch([]),
  /** Graph and number line. */
  xMin: num, xMax: num,
  /** Computed by layMaps: the part of the world a map shows (geo.ts). */
  view: z.array(z.number()).length(4).optional().catch(undefined),
  /** Column names for compare. */
  columns: z.array(z.string().max(60)).max(2).default([]).catch([]),
  code: str(900),
  /** Computed: how much of the program (codeScene.ts) ran in the scenes before. */
  ran: z.number().int().min(0).max(400).optional().catch(undefined),
  /** Computed: the strongest current and the brightest bulb of all circuits this one is compared with (circuit.ts). */
  most: z.array(z.number()).length(2).optional().catch(undefined),
  /** Computed: how long the arrows are and how fast the film runs, one for all forces that are compared (forces.ts). */
  scale: z.array(z.number()).length(4).optional().catch(undefined),
  /** Computed: the language the app writes the names of the parts in (parts.ts). */
  lang: z.enum(LOCALES).optional().catch(undefined),
  question: LessonQuestionSchema.nullable().default(null).catch(null),
  /** Made from a lecture: the lecture's own words for this scene. */
  from: str(300),
});
export type LessonScene = z.infer<typeof LessonSceneSchema>;

export const VideoLessonSchema = z.object({
  /** The format, so saved lessons of every age can be told apart. */
  v: z.literal(2).default(2).catch(2),
  title: z.string().min(1).max(160),
  scenes: z.array(LessonSceneSchema).min(3).max(20),
  /** For Review, days later. Lessons made before cycle 12 have none. */
  cards: KeepCardsSchema.optional(),
});
export type VideoLesson = z.infer<typeof VideoLessonSchema>;

/** What the AI fills in: the same, without what the app computes, and in plain types every provider accepts. */
export const LessonScriptSchema = z.object({
  title: z.string().min(1).max(160),
  scenes: z.array(LessonSceneSchema.omit({ view: true, ran: true, most: true, scale: true, lang: true }).extend({
    question: LessonQuestionSchema.optional().catch(undefined),
    shapes: z.array(ShapeSchema.omit({ kept: true, w: true, h: true, lx: true, ly: true, lw: true, lh: true, at: true, marks: true, grid: true })).max(16).default([]).catch([]),
  })).min(3).max(20),
  cards: KeepCardsSchema,
});
export type LessonScript = { title: string; scenes: (Omit<LessonScene, 'question'> & { question?: LessonQuestion | null })[]; cards?: VideoLesson['cards'] };

// ── Cleaning and checking ──────────────────────────────────────────────────

const slug = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N}_-]/gu, '').slice(0, 24);
const clean = (s: string) => s.replace(/\s+/g, ' ').trim();
/** Spoken words: no Markdown, no LaTeX; stage directions stay. */
const cleanSay = (s: string) => clean(plain(formulasInWords(s)).replace(/\*\*|__|`/g, '').replace(/\\[a-zA-Z]+/g, ' '));

const isPicture = (k: LessonKind): k is 'board' | 'figure' | 'map' | 'graph' | 'line' => k === 'board' || k === 'figure' || k === 'map' || k === 'graph' || k === 'line';
/** A scene that shows rather than lists. */
const isVisual = (k: LessonKind) => isPicture(k) || ['atoms', 'circuit', 'forces', 'genes', 'herd', 'chance', 'parts', 'sky', 'walk', 'market', 'trade', 'strips', 'sound', 'math', 'compare', 'timeline', 'bars', 'flow', 'cycle', 'code', 'sentence', 'place'].includes(k);
/** The least a list-like scene needs to be worth showing. */
const NEEDS: Partial<Record<LessonKind, number>> = { list: 1, compare: 2, timeline: 2, bars: 2, flow: 2, cycle: 3, sentence: 2, recap: 1, math: 1, atoms: 1, circuit: 1, forces: 1, genes: 1, herd: 1, chance: 1, parts: 1, sky: 1, walk: 1, market: 2, trade: 1, strips: 1, sound: 1 };

/** Is "3*4 + 2 = 14" true? null when it isn't something the checker can compute. */
export const checkEquation = (check: string): boolean | null => {
  const sides = check.split('=').map((x) => x.trim());
  if (sides.length < 2 || sides.some((x) => !x || !parseAnswer(x).ok)) return null;
  return sides.slice(1).every((x) => equivalent(sides[0], x).equal);
};

export interface Prepared {
  lesson: VideoLesson;
  /** What a second try should fix, in English, worst first. Empty when the lesson is good. */
  problems: string[];
}

/** Every name a scene's cues can use. */
export const sceneIds = (s: LessonScene): string[] => {
  if (s.kind === 'code') return s.code.split('\n').map((_, i) => `l${i + 1}`);
  if (s.kind === 'atoms') return [...atomsIds(s), ...new Set(s.items.flatMap((x) => { const e = parseReaction(x.text); return e ? [...e.left, ...e.right].map((t) => substanceId(t.formula)) : []; }))];
  if (s.kind === 'circuit') return [...s.items.map((x) => x.id), ...new Set(s.items.flatMap((x) => { const c = circuitOf(x.text); return c ? partsOf(c.net).map((p) => p.id) : []; })), ...NUMBERS];
  if (s.kind === 'forces') return [...s.items.map((x) => x.id), ...new Set(s.items.flatMap((x) => forcesOf(x.text)?.forces.map((f) => f.id) ?? [])), ...MOVES];
  if (s.kind === 'genes') return [...s.items.map((x) => x.id), ...CROSSED];
  if (s.kind === 'herd') return [...s.items.map((x) => x.id), ...HERDED];
  if (s.kind === 'chance') return [...s.items.map((x) => x.id), ...THROWN];
  if (s.kind === 'sky') return [...s.items.map((x) => x.id), ...s.items.flatMap((x) => stopsIn(x.text as SkyView))];
  if (s.kind === 'walk') return [...s.items.map((x) => x.id), ...momentsOf(walkOf(s.items[0]))];
  if (s.kind === 'market') return [...s.items.map((x) => x.id), ...PRICE_CUES];
  if (s.kind === 'sound') return [...s.items.map((x) => x.id), DOT];
  if (s.kind === 'parts') return [...s.items.map((x) => x.id), ...new Set(s.items.flatMap((x) => namesIn(x.text as PictureId)))];
  return [...s.shapes, ...s.items].map((x) => x.id);
};
/** The buyers and sellers of a scene (after `prepareMarket`). */
export const marketOf = (s: Pick<LessonScene, 'items'>): Market => {
  const of = (id: string) => parsePrices(s.items.find((x) => x.id === id)?.text ?? '') ?? [];
  return { buyers: of('buyers'), sellers: of('sellers') };
};
const walkOf = (it: LessonItem): Walk => parseWalk(it.text)!;
/** Where the Moon or the Earth can go in a picture of the sky. */
const stopsIn = (view: SkyView): string[] => [...SKY[view].map((x) => x.id), ROUND];
/** What can be pointed at or set in motion in a picture whose parts have names. */
const namesIn = (picture: PictureId): string[] => [...PARTS[picture].map((p) => p.id), ...(ROUTES[picture] ?? []).map((x) => x.id)];
/** Something thrown: {throw} lets it go for the first time, {chance 6=1/6} shows how often each result should come. */
const THROWN = ['throw', 'chance'];
export const chanceOf = (text: string): Chance | null => { const r = parseChance(text); return 'chance' in r ? r.chance : null; };
/** On a cross: the letters go their ways, the square fills, how often each look comes, and one family. */
const CROSSED = ['split', 'square', 'ratio', 'children'];
/** In a group: some are left, and then those have young. */
const HERDED = ['left', 'young'];
export const crossOf = (text: string): Cross | null => { const r = parseCross(text); return 'cross' in r ? r.cross : null; };
/** What can be written on a circuit: the current, the voltage; {shine c>a} only checks what is said about the light. */
const NUMBERS = ['amps', 'volts', 'shine'];
/** On a thing that is pushed: all forces as one arrow, and two that let it move. */
const MOVES = ['net', 'speed', 'go'];
export const forcesOf = (text: string): Pushed | null => { const r = parseForces(text); return 'pushed' in r ? r.pushed : null; };
export const circuitOf = (text: string): Circuit | null => { const r = parseCircuit(text); return 'circuit' in r ? r.circuit : null; };
/** An "atoms" scene also has the counting under the equation, and the reaction itself: "go", once the equation is balanced. */
const atomsIds = (s: LessonScene): string[] => {
  const all = s.items.map((x) => parseReaction(x.text)), last = all.at(-1), ids = s.items.map((x) => x.id);
  return [...ids.slice(0, 1), ...(all.some((e) => e?.right.length) ? ['count'] : []), ...ids.slice(1), ...(last?.right.length && isBalanced(last) ? ['go'] : [])];
};

const prepareItems = (s: LessonScene, where: string, problems: string[]): LessonItem[] => {
  const used = new Set<string>();
  return s.items.map((it, i) => {
    let id = slug(it.id) || `i${i + 1}`;
    if (used.has(id)) id = `i${i + 1}-${id}`.slice(0, 24);
    used.add(id);
    return { ...it, id, text: clean(it.text), note: clean(it.note), icon: findPicture(it.icon) ?? '', check: it.check.trim() };
  }).filter((it) => {
    if (!it.text) return false;
    if (it.check && checkEquation(it.check) === false) { problems.push(`${where}: this maths is false: "${it.check}". Work it out again and fix every place that uses it.`); return false; }
    return true;
  });
};

/** The equations of an "atoms" scene, read by a program; what can't be read or drawn is left out. */
const prepareAtoms = (items: LessonItem[], where: string, problems: string[]): LessonItem[] => items.slice(0, 3).map((it): LessonItem | null => {
  const e = parseReaction(it.text);
  if (!e) { problems.push(`${where}: "${it.text}" is not an equation or a formula a program can read. Write it like "CH4 + 2 O2 -> CO2 + 2 H2O", with whole numbers in front, real element symbols, ions like "Ca2+" or "SO4^2-", and no electrons.`); return null; }
  const most = Math.max(...[e.left, e.right].map((side) => side.reduce((n, t) => n + t.n * Object.values(t.atoms).reduce((a, b) => a + b, 0), 0)));
  if (most > MOST_ATOMS) { problems.push(`${where}: "${it.text}" has ${most} atoms on one side, too many to see. Take an example with at most ${MOST_ATOMS}.`); return null; }
  return { ...it, id: it.id === 'go' || it.id === 'count' ? `${it.id}1` : it.id, text: reactionText(e) };
}).filter((it) => it !== null);

/** The circuits of a scene, solved by a program; what can't be read, or would burn the battery, is left out. */
const prepareCircuits = (items: LessonItem[], where: string, problems: string[]): LessonItem[] => {
  const names = new Set([...NUMBERS, ...items.flatMap((it) => { const c = circuitOf(it.text); return c ? partsOf(c.net).map((p) => p.id) : []; })]);
  return items.slice(0, 3).map((it, i): LessonItem | null => {
    const r = parseCircuit(it.text);
    if ('error' in r) { problems.push(`${where}: "${it.text}" can't be drawn: ${r.error}. Write it like "6V: A=10 + (B=10 | C=10)".`); return null; }
    if (solve(r.circuit).short) { problems.push(`${where}: in "${it.text}" the current can go from plus to minus with nothing in its way. That is a short circuit: a real battery would get dangerously hot. Put a bulb or a resistor in the way.`); return null; }
    return { ...it, id: names.has(it.id) ? `${it.id}-${i + 1}` : it.id, text: circuitText(r.circuit) };
  }).filter((it) => it !== null);
};

/** The forces of a scene, added up by a program; what can't be read, or can't be, is left out. */
const prepareForces = (items: LessonItem[], where: string, problems: string[]): LessonItem[] => {
  const names = new Set([...MOVES, ...items.flatMap((it) => forcesOf(it.text)?.forces.map((f) => f.id) ?? [])]);
  return items.slice(0, 3).map((it, i): LessonItem | null => {
    const r = parseForces(it.text);
    if ('error' in r) { problems.push(`${where}: '${it.text}' can't be drawn: ${r.error}. Write it like '10kg on floor moving right: push "Push" 40N right, friction "Friction" 40N left'.`); return null; }
    return { ...it, id: names.has(it.id) ? `${it.id}-${i + 1}` : it.id, text: forcesText(r.pushed) };
  }).filter((it) => it !== null);
};

/** The crosses of a scene, worked out by a program; what can't be read, or can't be, is left out. */
const prepareGenes = (items: LessonItem[], where: string, problems: string[]): LessonItem[] => items.slice(0, 3).map((it, i): LessonItem | null => {
  const r = parseCross(it.text);
  if ('error' in r) { problems.push(`${where}: '${it.text}' can't be drawn: ${r.error}. Write it like 'Rr x Rr: R "round", r "wrinkled"'.`); return null; }
  return { ...it, id: CROSSED.includes(it.id) ? `${it.id}-${i + 1}` : it.id, text: crossText(r.cross) };
}).filter((it) => it !== null);

/** One picture whose parts have names, or two next to each other. */
const prepareParts = (items: LessonItem[], where: string, problems: string[]): LessonItem[] => {
  const seen = new Set<string>();
  return items.slice(0, 2).map((it, i): LessonItem | null => {
    const picture = pictureOf(it.text);
    if (!picture) { problems.push(`${where}: there is no picture "${it.text}". There are only these: ${Object.keys(PARTS).join(', ')}.`); return null; }
    if (seen.has(picture)) return null;
    seen.add(picture);
    return { ...it, id: namesIn(picture).includes(it.id) ? `${it.id}-${i + 1}` : it.id, text: picture };
  }).filter((it) => it !== null);
};
/** One picture of the sky: the Moon's month, a day, or a year. */
const prepareSky = (items: LessonItem[], where: string, problems: string[]): LessonItem[] => items.slice(0, 1).flatMap((it) => {
  const view = skyOf(it.text);
  if (!view) { problems.push(`${where}: there is no picture of the sky "${it.text}". There are only these: ${SKY_VIEWS.join(', ')}.`); return []; }
  return [{ ...it, id: stopsIn(view).includes(it.id) ? `${it.id}-1` : it.id, text: view }];
});
const checkSky = (s: LessonScene, where: string, problems: string[], minor: string[]) => {
  const view = s.items[0].text as SkyView, known = new Set(sceneIds(s)), cued = new Set(parseBeats(s.say).flatMap((b) => b.cues).map((c) => c.id));
  const lost = [...cued].filter((id) => !known.has(id));
  if (lost.length) problems.push(`${where}: ${lost.map((x) => `{${x}}`).join(', ')} isn't in the picture "${view}". It has only: ${stopsIn(view).join(', ')}.`);
  if (![...cued].some((id) => stopsIn(view).includes(id))) minor.push(`${where}: nothing moves. Say where things go with cues like {${SKY[view][0].id}}.`);
};
/** One walker, or two on the same path at the same time. */
const prepareWalk = (items: LessonItem[], where: string, problems: string[]): LessonItem[] => {
  const all = items.slice(0, 2).filter((it) => {
    if (parseWalk(it.text)) return true;
    problems.push(`${where}: "${it.text}" is no walk. Write the metres from home at second 0, 1, 2 and so on: ${LEAST} to ${MOST} whole numbers from 0 to ${FAREST}, like "0 1 2 3 3 3 0".`);
    return false;
  });
  if (all.length === 2 && walkOf(all[0]).length !== walkOf(all[1]).length) { problems.push(`${where}: both walks must be equally long.`); all.pop(); }
  if (all.length === 2 && all.some((it) => !it.note.trim())) problems.push(`${where}: give each of the two walkers a short name in "note".`);
  return all.map((it, i) => ({ ...it, id: /^(?:s\d|go)$/.test(it.id) ? `walker-${i + 1}` : it.id, text: walkOf(it).join(' ') }));
};
const checkWalk = (s: LessonScene, where: string, problems: string[], minor: string[]) => {
  const times = momentsOf(walkOf(s.items[0])), known = new Set(sceneIds(s)), cued = new Set(parseBeats(s.say).flatMap((b) => b.cues).map((c) => c.id));
  const lost = [...cued].filter((id) => !known.has(id));
  if (lost.length) problems.push(`${where}: ${lost.map((x) => `{${x}}`).join(', ')} isn't in this walk. It has only: ${[...known].join(', ')}.`);
  if (!times.some((id) => cued.has(id))) minor.push(`${where}: nobody walks. Say when with cues like {s2} (on to second 2) and {go} (to the end).`);
};
const MARKET_ITEMS = ['buyers', 'sellers', 'buyersbefore', 'sellersbefore'];
/** Buyers and sellers, and where they stood before something changed. */
const prepareMarket = (items: LessonItem[], where: string, problems: string[]): LessonItem[] => {
  const all = MARKET_ITEMS.flatMap((id) => {
    const it = items.find((x) => x.id === id);
    if (!it) return [];
    const prices = parsePrices(it.text);
    if (prices) return [{ ...it, text: prices.join(' ') }];
    problems.push(`${where}: "${it.text}" can't be drawn. Write one price for every person: ${FEWEST} to ${CROWD} whole numbers from 0 to ${DEAREST}, like "10 9 8 7 6 5 4 3".`);
    return [];
  });
  if (all.filter((it) => it.id === 'buyers' || it.id === 'sellers').length === 2) return all;
  problems.push(`${where}: a "market" needs an item with the id "buyers" and one with the id "sellers".`);
  return [];
};
const checkMarket = (s: LessonScene, where: string, problems: string[], minor: string[]) => {
  const cued = parseBeats(s.say).flatMap((b) => b.cues).map((c) => c.id), known = new Set(sceneIds(s)), prices = cued.filter((id) => priceIn(id) !== null);
  const lost = cued.filter((id) => !known.has(id));
  if (lost.length) problems.push(`${where}: ${lost.map((x) => `{${x}}`).join(', ')} isn't in this market. It has only: ${s.items.map((x) => x.id).join(', ')}, and {p0} to {p${DEAREST}} for the price.`);
  if (!prices.length) minor.push(`${where}: there is no price. Set it with cues like {p4}.`);
};
/** One tone, or two to compare. */
const prepareSound = (items: LessonItem[], where: string, problems: string[]): LessonItem[] => {
  const all = items.slice(0, 2).filter((it) => {
    if (parseTone(it.text)) return true;
    problems.push(`${where}: "${it.text}" is no tone the app can play. Write how often it swings in a second, a whole number from ${LOWEST} to ${HIGHEST}, and one of ${Object.keys(LOUDNESS).join(', ')}: "440 medium".`);
    return false;
  });
  if (all.length === 2 && all.some((it) => !it.note)) problems.push(`${where}: give each of the two tones a short name in "note".`);
  return all.map((it, i) => ({ ...it, id: it.id === DOT ? `tone-${i + 1}` : it.id, text: toneText(parseTone(it.text)!) }));
};
const checkSound = (s: LessonScene, where: string, minor: string[]) => {
  if (parseBeats(s.say).some((b) => b.cues.filter((c) => s.items.some((it) => it.id === c.id)).length > 1)) minor.push(`${where}: two tones start in one sentence. A tone is heard when its sentence is over, so give each one a sentence of its own.`);
};
/** More names than this at once and nobody reads them. */
export const MOST_NAMES = 6;
/** Does the voice point only at what is there? "An animal cell has no wall" is a mistake about biology, not about ids. */
const checkParts = (s: LessonScene, where: string, problems: string[], minor: string[]) => {
  const all = s.items.map((it) => it.text as PictureId), known = new Set(sceneIds(s)), cued = new Set(parseBeats(s.say).flatMap((b) => b.cues).map((c) => c.id));
  const lost = [...cued].filter((id) => !known.has(id));
  if (lost.length) problems.push(`${where}: ${lost.map((x) => `{${x}}`).join(', ')} isn't in this picture. ${all.map((x) => `"${x}" has only: ${namesIn(x).join(', ')}`).join('. ')}.`);
  const named = [...cued].filter((id) => all.some((x) => partOf(x, id)));
  if (!named.length) minor.push(`${where}: name the parts you talk about with cues like {${PARTS[all[0]][0].id}}, so they light up.`);
  if (named.length > MOST_NAMES) minor.push(`${where}: ${named.length} names in one scene are too many. Take at most ${MOST_NAMES}, or two scenes.`);
};

/** Who has what, step by step. A scene that starts with a step goes on from the last one like it; here its first line says who is there. */
const prepareTrade = (items: LessonItem[], before: Trader[] | undefined, where: string, problems: string[]): LessonItem[] => {
  let people: Trader[] | undefined;
  const all: LessonItem[] = [];
  for (const it of items.slice(0, 6)) {
    const first = !people, start = first ? parseTraders(it.text) : null;
    if (start && 'people' in start) { people = start.people; all.push({ ...it, text: tradersText(people) }); continue; }
    const from: Trader[] | undefined = people ?? before;
    const next = from ? stepTrade(from, it.text) : { error: (start as { error: string }).error };
    if ('error' in next) { problems.push(`${where}: '${it.text}' can't be drawn: ${next.error}.`); break; }
    all.push({ ...it, text: first ? `${tradersText(from!)} | ${it.text.trim()}` : it.text.trim() });
    people = next.people;
  }
  return all;
};
const tradeEnd = (s: LessonScene): Trader[] => playTrade(s.items.map((it) => it.text)).at(-1)!.people;
/** Every step has to be told, in its order: each one goes on from the one before. */
const checkTrade = (s: LessonScene, where: string, problems: string[]) => {
  const cued = parseBeats(s.say).flatMap((b) => b.cues).map((c) => c.id).filter((id) => s.items.some((it) => it.id === id)), first = [...new Set(cued)];
  const real = s.items.map((it) => it.id);
  if (first.join() !== real.join()) problems.push(`${where}: put the cues of all steps into "say", in the order of the items: ${real.map((x) => `{${x}}`).join(' ')}.`);
};
/** Every moment written out in full, and nothing on it that isn't so. */
const prepareStrips = (items: LessonItem[], where: string, problems: string[]): LessonItem[] => {
  const all = items.slice(0, 6).flatMap((it) => {
    const r = parseStrips(it.text);
    if ('strips' in r) return [{ ...it, text: stripsText(r.strips) }];
    problems.push(`${where}: '${it.text}' can't be drawn: ${r.error}.`);
    return [];
  });
  const thin = all.length ? tooThin(all.map((it) => stripsOf(it.text))) : null;
  if (thin) problems.push(`${where}: the part "${thin}" is too thin to write its number on it. Take rounder numbers, or fewer parts.`);
  return all;
};
const nextStrips = (rest: LessonScript['scenes']): Strips | undefined => {
  const it = rest.find((s) => s.kind === 'strips')?.items.at(-1), r = it && parseStrips(it.text);
  return r && 'strips' in r ? r.strips : undefined;
};
/** The groups of a scene. A line that only says who is left goes on from the one before, also from the scene before; here every line is written out. */
const prepareHerd = (items: LessonItem[], before: Herd | undefined, where: string, problems: string[]): LessonItem[] => {
  let last = before;
  const all: LessonItem[] = [];
  for (const [i, it] of items.slice(0, 4).entries()) {
    const r = parseHerd(it.text, last);
    if ('error' in r) { problems.push(`${where}: '${it.text}' can't be drawn: ${r.error}.`); break; }
    const goesOn = !all.length || countAt(last!, 'young').join() === countAt(r.herd, 'start').join();
    if (!goesOn) { problems.push(`${where}: '${it.text}' doesn't go on from the group before it. Write only who is left, like "left N 2, R 4".`); break; }
    all.push({ ...it, id: HERDED.includes(it.id) ? `${it.id}-${i + 1}` : it.id, text: herdText(r.herd) });
    last = r.herd;
  }
  return all;
};
/** Compares what is said about a group, cue by cue, with what the app counts. */
const checkHerd = (s: LessonScene, where: string, problems: string[], minor: string[]) => {
  const cues = sceneBeats(s).flatMap((b) => b.cues), told = cues.filter((c) => c.claim);
  let now = 0, step = 0;
  for (const c of cues) {
    const at = s.items.findIndex((it) => it.id === c.id);
    if (at > now && step < 2) problems.push(`${where}: "${c.id}" comes before the group before it had young. Between two groups there must be {left …} and then {young …}.`);
    if (at >= 0) { now = at; step = 0; }
    if (c.id === 'young' && step < 1) problems.push(`${where}: {young} comes before {left}. First some are left, then those have young.`);
    if (HERDED.includes(c.id)) step = c.id === 'left' ? 1 : 2;
    if (!c.claim || !HERDED.includes(c.id)) continue;
    const no = wrongHerd(herdOf(s.items[now].text), c.id as 'left' | 'young', c.claim);
    if (no) problems.push(`${where}: a program counted the group, and ${no}. Correct everything you say about it.`);
  }
  if (!told.length) minor.push(`${where}: write who is left and what the group is then into the cues, like {left N=2, R=1} and {young N=8, R=4}, so a program can check it.`);
};

/** Compares what is said about the children, cue by cue, with the square. */
const checkGenes = (s: LessonScene, where: string, problems: string[], minor: string[]) => {
  const cues = sceneBeats(s).flatMap((b) => b.cues);
  let now = 0;
  for (const c of cues) {
    const at = s.items.findIndex((it) => it.id === c.id);
    if (at >= 0) now = at;
    if (!c.claim || (c.id !== 'ratio' && c.id !== 'children')) continue;
    const no = wrongCross(crossOf(s.items[now].text)!, c.id, c.claim);
    if (no) problems.push(`${where}: a program worked the cross out, and ${no}. Correct everything you say about it.`);
  }
  if (!cues.some((c) => c.claim)) minor.push(`${where}: write what you say about the children into the cues, like {ratio R=3, r=1}, so a program can check it.`);
};

/** What chance decides in a scene: one thing, thrown more and more often. What can't be read is left out. */
const prepareChance = (items: LessonItem[], where: string, problems: string[]): LessonItem[] => {
  let first: Chance | undefined, before = 0;
  return items.slice(0, 3).map((it, i): LessonItem | null => {
    const r = parseChance(it.text);
    if ('error' in r) { problems.push(`${where}: '${it.text}' can't be thrown: ${r.error}. Write it like 'die; 120 throws'.`); return null; }
    const c = r.chance;
    if (first && thingText(first) !== thingText(c)) { problems.push(`${where}: '${it.text}' is another thing than the first item. Everything in one scene is the same thing, thrown more often. Give it its own scene.`); return null; }
    if (c.throws <= before) { problems.push(`${where}: '${it.text}' must have more throws than the item before, because it goes on from there.`); return null; }
    before = c.throws;
    // A longer run goes on with the story of the first one.
    if (first) c.came = first.came; else first = c;
    return { ...it, id: THROWN.includes(it.id) ? `${it.id}-${i + 1}` : it.id, text: chanceText(c) };
  }).filter((it) => it !== null);
};

const checkChance = (s: LessonScene, where: string, problems: string[], minor: string[]) => {
  const c = chanceOf(s.items[0].text)!, claims = sceneBeats(s).flatMap((b) => b.cues).filter((x) => x.id === 'chance' && x.claim);
  for (const x of claims) { const no = wrongChance(c, x.claim!); if (no) problems.push(`${where}: a program worked the chances out, and ${no}. Correct everything you say about it.`); }
  if (!claims.length) minor.push(`${where}: write the chances you say into a cue, like {chance 6=1/6}, so a program can check them.`);
  if (s.items.some((it) => !it.note)) minor.push(`${where}: every item needs a "note": the word for the throws in the student's language.`);
};

/** Compares what is said about the forces, cue by cue, with their sum. */
const checkForces = (s: LessonScene, where: string, problems: string[], minor: string[]) => {
  const claims = sceneBeats(s).flatMap((b) => b.cues);
  let now = 0;
  for (const c of claims) {
    const at = s.items.findIndex((it) => it.id === c.id);
    if (at >= 0) now = at;
    if (!c.claim || (c.id !== 'net' && c.id !== 'speed')) continue;
    const no = wrongForces(forcesOf(s.items[now].text)!, c.id, c.claim);
    if (no) problems.push(`${where}: a program added the forces up, and ${no}. Correct everything you say about it.`);
  }
  if (!claims.some((c) => c.claim)) minor.push(`${where}: write what you say about the forces into the cues, like {net=40 right} or {speed=steady}, so a program can check it.`);
};

/** Compares what is said about the circuits, cue by cue, with what they really do. */
const checkCircuits = (s: LessonScene, before: Circuit | undefined, where: string, problems: string[], minor: string[]) => {
  const beats = sceneBeats(s), claims = beats.flatMap((b) => b.cues);
  let now = 0;
  for (const c of claims) {
    const at = s.items.findIndex((it) => it.id === c.id);
    if (at >= 0) now = at;
    if (!c.claim || c.do === 'run') continue;
    const no = wrongAbout(circuitOf(s.items[now].text)!, c.id, c.claim, now ? circuitOf(s.items[now - 1].text)! : before);
    if (no) problems.push(`${where}: a program worked the circuit out, and at {${c.id} ${c.claim}} ${no}. Correct everything you say about it.`);
  }
  if (!claims.some((c) => c.claim)) minor.push(`${where}: write what you say about the circuit into the cues, like {amps a=0.5} or {shine c>a}, so a program can check it.`);
};

/** An equation that doesn't fit yet is a good puzzle, but only when the lesson solves it. */
const checkAtoms = (scenes: LessonScene[], problems: string[]) => {
  const all = scenes.flatMap((s, i) => (s.kind === 'atoms' ? s.items.map((it) => ({ where: `Scene ${i + 1}`, text: it.text, e: parseReaction(it.text)! })) : [])).filter((x) => x.e.right.length);
  all.forEach((x, i) => {
    if (isBalanced(x.e) || all.slice(i + 1).some((y) => sameSubstances(x.e, y.e) && isBalanced(y.e))) return;
    problems.push(`${x.where}: "${x.text}" is not balanced: ${imbalance(x.e)}. Correct the numbers in front, or show the balanced equation later in the lesson.`);
  });
};

/** Letters in the name of an axis. */
const AXIS_MOST = 20;
const prepareShapes = (s: LessonScene, before: LessonScene | undefined, where: string, problems: string[], figures?: Map<LessonScene, Solved>, inCountry?: InCountry): LessonScene => {
  const kept = s.keep && before && before.kind === s.kind ? finalShapes(before).map((x) => ({ ...x, kept: true })) : [];
  const range = kept.length && before && (s.kind === 'graph' || s.kind === 'line') ? { xMin: before.xMin, xMax: before.xMax } : { xMin: s.xMin, xMax: s.xMax };
  if (s.kind === 'line' && !(range.xMax > range.xMin)) Object.assign(range, { xMin: 0, xMax: 10 });
  if (s.kind === 'graph' && !(range.xMax > range.xMin)) Object.assign(range, { xMin: -5, xMax: 5 });
  const inRange = (x: number) => x >= range.xMin && x <= range.xMax;

  const used = new Set(kept.map((x) => x.id));
  let shapes: Shape[] = s.shapes.map((sh, i) => {
    let id = slug(sh.id) || `s${i + 1}`;
    // Drawing something again that is still on the board just means "this one".
    if (kept.some((k) => k.id === id)) return null;
    if (used.has(id)) id = `s${i + 1}-${id}`.slice(0, 24);
    used.add(id);
    const icon = sh.shape === 'icon' ? findPicture(sh.icon || sh.id) ?? '' : '';
    return { ...sh, id, label: clean(sh.label), from: slug(sh.from), to: slug(sh.to), icon, shape: sh.shape === 'icon' && !icon ? 'circle' as const : sh.shape };
  }).filter((x) => x !== null);

  if (s.kind === 'board') {
    shapes = shapes.filter((sh) => ['icon', 'circle', 'box', 'text', 'arrow', 'path', 'dots', 'fraction'].includes(sh.shape)).map((sh) => ({ ...sh, ...boardSpot(sh) }))
      .filter((sh) => (sh.shape !== 'text' && sh.shape !== 'box') || sh.label)
      .filter((sh) => sh.shape !== 'fraction' || (sh.of >= 1 && sh.of <= 12 && sh.n >= 0 && sh.n <= sh.of))
      .filter((sh) => sh.shape !== 'dots' || (sh.n >= 1 && sh.n <= 40))
      .filter((sh) => sh.shape !== 'path' || parsePoints(sh.points).length >= 2);
    const nodes = new Set([...kept, ...shapes].filter((x) => x.shape !== 'arrow').map((x) => x.id));
    shapes = shapes.filter((sh) => {
      if (sh.shape !== 'arrow' || !(sh.from || sh.to)) return true;
      if (nodes.has(sh.from) && nodes.has(sh.to) && sh.from !== sh.to) return true;
      problems.push(`${where}: arrow "${sh.id}" points from "${sh.from}" to "${sh.to}", but there is no such shape.`);
      return false;
    });
  } else if (s.kind === 'figure') {
    shapes = shapes.filter((sh) => FIGURE_SHAPES.includes(sh.shape));
    const drawn = kept.length ? figures?.get(before!) : undefined, solved = solveFigure(shapes, drawn);
    for (const k of kept) solved.geo.set(k.id, drawn!.geo.get(k.id)!);
    problems.push(...solved.problems.map((p) => `${where}: ${p}`));
    shapes = shapes.filter((sh) => solved.geo.has(sh.id));
    const out = { ...s, keep: kept.length > 0, shapes: [...kept, ...shapes].slice(0, 24) };
    figures?.set(out, solved);
    return out;
  } else if (s.kind === 'map') {
    shapes = shapes.filter((sh) => ['pin', 'circle', 'text', 'arrow'].includes(sh.shape)).map((sh) => {
      if (sh.shape === 'arrow') return sh;
      if (Math.abs(sh.x) > 180 || Math.abs(sh.y) > 85 || (!sh.x && !sh.y)) { problems.push(`${where}: "${sh.label || sh.id}" has no real place. Give "x" = longitude (-180 to 180) and "y" = latitude (-85 to 85).`); return null; }
      if (sh.given && inCountry?.(sh.given, sh.x, sh.y) === false) { problems.push(`${where}: longitude ${sh.x}, latitude ${sh.y} is not in ${sh.given}, so "${sh.label || sh.id}" would be in the wrong place. "x" is the longitude (west is negative), "y" the latitude (south is negative), "given" the country it is in today.`); return null; }
      return sh.shape === 'circle' ? { ...sh, size: Math.min(6000, Math.max(20, sh.size || 300)) } : sh;
    }).filter((sh) => sh !== null && (sh.shape !== 'text' || sh.label !== '')) as Shape[];
    const pins = new Map([...kept, ...shapes].filter((x) => x.shape === 'pin').map((x) => [x.id, x]));
    shapes = shapes.filter((sh) => {
      if (sh.shape !== 'arrow' || (pins.has(sh.from) && pins.has(sh.to) && sh.from !== sh.to)) return true;
      problems.push(`${where}: arrow "${sh.id}" must go "from" one pin "to" another; there is no "${pins.has(sh.from) ? sh.to : sh.from}".`);
      return false;
    }).map((sh) => {
      // A journey can be longer than the straight way, never shorter.
      const km = sh.shape === 'arrow' ? kmIn(sh.label) : null, least = km === null ? 0 : kmBetween(pins.get(sh.from)!, pins.get(sh.to)!);
      if (km === null || km >= least * 0.9) return sh;
      problems.push(`${where}: "${sh.label}" can't be right: in a straight line it is already about ${Math.round(least / 10) * 10} km from "${sh.from}" to "${sh.to}". Correct it everywhere it is said.`);
      return { ...sh, label: '' };
    });
    // Arrows alone show nothing.
    if (!pins.size && ![...kept, ...shapes].some((x) => x.shape !== 'arrow')) shapes = [];
  } else if (s.kind === 'graph') {
    const curves = [...kept, ...shapes].filter((x) => x.shape === 'curve' && compilePlot(x.fn));
    shapes = shapes.filter((sh) => {
      if (!['curve', 'point', 'tangent', 'area'].includes(sh.shape)) return false;
      if (sh.shape === 'curve') {
        if (compilePlot(sh.fn) && samplePlot(sh.fn, range.xMin, range.xMax).length) return true;
        problems.push(`${where}: "${sh.fn}" can't be drawn. Use plain maths in x, like "x^2 - 2*x".`);
        return false;
      }
      // Heights are always computed, never taken from the AI.
      const f = compilePlot(sh.fn || curves[0]?.fn || '');
      return Boolean(f) && inRange(sh.x) && Number.isFinite(f!.evaluate({ x: sh.x })) && (sh.shape !== 'area' || (inRange(sh.x2) && sh.x2 !== sh.x));
    }).map((sh) => ({ ...sh, fn: sh.fn || curves[0]?.fn || '' }));
  } else {
    shapes = shapes.filter((sh) => ['point', 'jump', 'area'].includes(sh.shape) && inRange(sh.x) && (sh.shape === 'point' || (inRange(sh.x2) && sh.x2 !== sh.x)));
  }
  const all = [...kept, ...shapes].slice(0, 24);
  // The names of a graph's axes: the same picture keeps them, and a long one would lie on the curves.
  const columns = s.kind !== 'graph' ? s.columns : (s.columns.length || !kept.length ? s.columns : before!.columns).map((x) => (x.length > AXIS_MOST ? '' : x));
  return { ...s, ...range, columns, keep: kept.length > 0, shapes: s.kind === 'board' ? layoutBoard(all) : all };
};

/** A scene's shapes as they are left at its end: moved ones where they went, hidden ones gone. */
const finalShapes = (s: LessonScene): Shape[] => {
  const gone = new Set<string>();
  const at = new Map<string, { x: number; y?: number }>();
  for (const c of parseBeats(s.say).flatMap((b) => b.cues)) {
    if (c.do === 'hide') gone.add(c.id); else gone.delete(c.id);
    if (c.do === 'move') at.set(c.id, { x: c.x!, y: c.y });
  }
  return s.shapes.filter((x) => !gone.has(x.id)).map((x) => { const to = at.get(x.id); return !to || s.kind === 'figure' || s.kind === 'map' ? x : s.kind === 'board' ? moveShape(x, to.x, to.y ?? x.y) : { ...x, x: to.x }; });
};

export const parsePoints = (s: string): { x: number; y: number }[] =>
  [...s.matchAll(/(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)/g)].map((m) => ({ x: Math.min(98, Math.max(2, Number(m[1]))), y: Math.min(48, Math.max(2, Number(m[2]))) }));

/** Where the point of a "place" question can go: along this scene's curve, or its number line. */
export const placeOf = (s: LessonScene): Place => ({ check: s.question?.check ?? '', fn: s.shapes.find((x) => x.shape === 'curve')?.fn ?? '', xMin: s.xMin, xMax: s.xMax });

/** A "place" question on the picture of the scene before it, or null when its answer can't be worked out. */
const preparePlace = (s: LessonScene, before: LessonScene | undefined, where: string, problems: string[]): LessonScene | null => {
  const on = s.shapes.some((x) => x.shape === 'curve') ? 'graph' : s.xMax > s.xMin && s.shapes.length ? 'line'
    : before?.kind === 'graph' || before?.kind === 'line' ? before.kind : s.xMax > s.xMin ? 'line' : null;
  if (!on || !s.question) { problems.push(`${where}: a "place" scene needs its "question", and must follow a "graph" or "line" scene.`); return null; }
  const picture = prepareShapes({ ...s, kind: on, keep: !s.shapes.length }, before, where, problems);
  // On a graph the student brings the point; the teacher's own would only be in the way.
  const shapes = on === 'graph' ? picture.shapes.filter((x) => x.shape === 'curve') : picture.shapes;
  const out: LessonScene = { ...picture, kind: 'place', shapes, columns: on === 'graph' && !picture.columns.length && before?.kind === 'graph' ? before.columns : picture.columns };
  const answers = placeAnswers(placeOf(out)), q = s.question;
  if (!answers.some((a) => Math.abs(a - q.x) <= (out.xMax - out.xMin) * 0.02)) {
    problems.push(`${where}: "x": ${q.x} does not solve the check "${q.check}" between ${out.xMin} and ${out.xMax}. Write the check in x, like "slope(x) = 4", "f(x) = 9" or "x = 3/4", and give the x that solves it.`);
    return null;
  }
  if (q.replies.filter((r) => r.trim()).length !== 3) problems.push(`${where}: give three replies: when it is right, when the point is too far left, when it is too far right.`);
  return { ...out, question: { ...q, prompt: clean(q.prompt || s.heading), options: [], correctIndex: 0, replies: [0, 1, 2].map((i) => cleanSay(spoken(q.replies[i] ?? ''))) } };
};

/** A question the viewer can answer, or null when its answer can't be trusted. */
const prepareQuestion = (q: LessonQuestion | null | undefined, where: string, problems: string[], before?: LessonScene, ahead?: { circuit?: Circuit; pushed?: Pushed; cross?: Cross; chance?: Chance; herd?: Herd; traders?: Trader[]; strips?: Strips }): LessonQuestion | null => {
  if (!q) { problems.push(`${where}: a "question" scene needs its "question".`); return null; }
  // About a program: the app runs on from where the lesson stopped, and looks.
  const runs = /^\s*run\b/i.test(q.check);
  if (runs) {
    const real = before?.kind === 'code' ? askedValue(before.code, ranAfter(before), q.check) : null;
    const right = real && q.options.map((o) => isAsked(o, real));
    if (!right || right.filter(Boolean).length !== 1 || !right[q.correctIndex]) {
      problems.push(`${where}: ${real ? `run by a program, "${q.check}" gives ${real[0]}. Exactly that must be the right option, and only one` : `"${q.check}" can't be run. Write it like "run l4 total", for a line that runs after the scene before`}. Fix it.`);
      return null;
    }
    q = { ...q, check: '' };
  }
  // About a circuit: the app solves it, this one or the next one the lesson shows.
  const asks = readCheck(q.check);
  if (asks) {
    const here = before?.kind === 'circuit' ? circuitOf(before.items.at(-1)!.text)! : undefined, c = asks.next ? ahead?.circuit : here;
    const v = c && asks.asks ? askedNumber(c, asks.what, asks.rest) : null, right = v === null ? null : q.options.map((o) => isNumber(o, v));
    const no = !c ? `there is no circuit ${asks.next ? 'after' : 'before'} it` : !asks.asks ? wrongAbout(c, asks.what, asks.rest, asks.next ? here : undefined)
      : v === null ? `"${asks.rest}" is not a part of it` : right!.filter(Boolean).length !== 1 || !right![q.correctIndex] ? `the answer is ${short(v)}, and exactly that must be the right option, and only one` : null;
    if (no) { problems.push(`${where}: "${q.check}" was worked out by a program: ${no}. Fix it.`); return null; }
    q = { ...q, check: '' };
  }
  // About forces: the app adds them up.
  const pushes = readForcesCheck(q.check);
  if (pushes) {
    const p = pushes.next ? ahead?.pushed : before?.kind === 'forces' ? forcesOf(before.items.at(-1)!.text)! : undefined;
    const right = p && !pushes.claim ? q.options.map((o) => isNewtons(o, p)) : null;
    const no = !p ? `there are no forces ${pushes.next ? 'after' : 'before'} it` : pushes.claim ? wrongForces(p, pushes.what, pushes.claim)
      : pushes.what === 'speed' ? 'say what the speed does, like "speed=steady"'
      : right!.filter(Boolean).length !== 1 || !right![q.correctIndex] ? `the answer is ${shortN(Math.hypot(...netOf(p)))} N, and exactly that must be the right option, and only one` : null;
    if (no) { problems.push(`${where}: "${q.check}" was worked out by a program: ${no}. Fix it.`); return null; }
    q = { ...q, check: '' };
  }
  // About a cross: the app fills in the square.
  const genes = readGenesCheck(q.check);
  if (genes) {
    const c = genes.next ? ahead?.cross : before?.kind === 'genes' ? crossOf(before.items.at(-1)!.text)! : undefined;
    const n = c && genes.what ? shareOf(c, genes.what) : null, right = n === null ? null : q.options.map((o) => isShare(o, n));
    const no = !c ? `there is no cross ${genes.next ? 'after' : 'before'} it` : genes.claim ? wrongCross(c, 'ratio', genes.claim)
      : n === null ? `"${genes.what}" is neither a look nor a pair of letters here`
      : right!.filter(Boolean).length !== 1 || !right![q.correctIndex] ? `the answer is ${n}/4, and exactly that must be the right option, and only one` : null;
    if (no) { problems.push(`${where}: "${q.check}" was worked out by a program: ${no}. Fix it.`); return null; }
    q = { ...q, check: '' };
  }
  // About swapping and buying: the app knows who has what.
  const deal = readTradeCheck(q.check);
  if (deal) {
    const people = deal.next ? ahead?.traders : before?.kind === 'trade' ? tradeEnd(before) : undefined, answer = people ? tradeAnswer(people, deal.wants) : null;
    const no = !people ? `there is no "trade" ${deal.next ? 'after' : 'before'} it` : !answer ? 'not exactly one person is the answer'
      : q.options.filter((o) => o.trim() === answer).length !== 1 || q.options[q.correctIndex].trim() !== answer ? `the answer is ${answer}, and exactly that name must be the right option` : null;
    if (no) { problems.push(`${where}: "${q.check}" was worked out by a program: ${no}. Fix it.`); return null; }
    q = { ...q, check: '' };
  }
  // About strips: the app knows every length.
  const strips = readStripsCheck(q.check);
  if (strips) {
    const all = strips.next ? ahead?.strips : before?.kind === 'strips' ? stripsOf(before.items.at(-1)!.text) : undefined, n = all ? stripsAnswer(all, strips.name, !strips.next) : null;
    const right = typeof n === 'number' ? q.options.map((o) => isAmount(o, n)) : null;
    const no = n === null ? `there are no "strips" ${strips.next ? 'after' : 'before'} it` : typeof n === 'object' ? n.error
      : right!.filter(Boolean).length !== 1 || !right![q.correctIndex] ? `the answer is ${n}, and exactly that must be the right option, and only one` : null;
    if (no) { problems.push(`${where}: '${q.check}' was worked out by a program: ${no}. Fix it.`); return null; }
    q = { ...q, check: '' };
  }
  // About a group: the app counts who comes from whom.
  const grown = readHerdCheck(q.check);
  if (grown) {
    const h = grown.next ? ahead?.herd : before?.kind === 'herd' ? herdOf(before.items.at(-1)!.text) : undefined, i = h ? h.looks.findIndex((l) => l.key === grown.key) : -1;
    const right = h && i >= 0 ? q.options.map((o) => isHerdCount(o, countAt(h, 'young')[i], h.size)) : null;
    const no = !h ? `there is no group ${grown.next ? 'after' : 'before'} it` : !right ? `"${grown.key}" is not one of the kinds`
      : !grown.next && stageEnd(before!).has('young') ? 'the answer is already in the picture. Ask before the young come'
      : right.filter(Boolean).length !== 1 || !right[q.correctIndex] ? `the answer is ${countAt(h, 'young')[i]}, and exactly that must be the right option, and only one` : null;
    if (no) { problems.push(`${where}: "${q.check}" was worked out by a program: ${no}. Fix it.`); return null; }
    q = { ...q, check: '' };
  }
  // About chance: the app counts the ways.
  const odds = readChanceCheck(q.check);
  if (odds) {
    const c = odds.next ? ahead?.chance : before?.kind === 'chance' ? chanceOf(before.items.at(-1)!.text)! : undefined;
    const a = c && odds.what ? answerTo(c, odds.what) : null, right = a && q.options.map(a.says);
    const no = !c ? `nothing is thrown ${odds.next ? 'after' : 'before'} it` : odds.claim ? wrongChance(c, odds.claim)
      : !a ? `"${odds.what}" has no single answer here`
      : right!.filter(Boolean).length !== 1 || !right![q.correctIndex] ? `the answer is ${a.answer}, and exactly that must be the right option, and only one` : null;
    if (no) { problems.push(`${where}: "${q.check}" was worked out by a program: ${no}. Fix it.`); return null; }
    q = { ...q, check: '' };
  }
  // About a picture with names: the app knows in which order something passes the parts.
  const after = readPartsCheck(q.check);
  if (after) {
    const sky = before?.kind === 'sky' ? before.items[0].text as SkyView : undefined, coming = sky && stopAfter(sky, after);
    const picture = before?.kind === 'parts' ? before.items.map((it) => it.text as PictureId).find((x) => partOf(x, after)) : undefined;
    const next = picture && partAfter(picture, after), right = coming ? q.options.map((o) => stopNamed(sky, o) === coming.id) : next ? q.options.map((o) => partNamed(picture, o) === next) : null;
    const no = sky && !coming ? `the picture "${sky}" has no "${after}"` : !picture && !sky ? `no picture before it has a part "${after}"` : !next && !coming ? `nothing comes after "${after}" here`
      : right!.filter(Boolean).length !== 1 || !right![q.correctIndex] ? `the next part is the ${coming ? coming.name.en : partOf(picture!, next!)!.name.en}, and exactly that must be the right option, by its usual name, and only one` : null;
    if (no) { problems.push(`${where}: "${q.check}" was looked up by a program: ${no}. Fix it.`); return null; }
    q = { ...q, check: '' };
  }
  // About a walk: the app knows where everybody is, and how fast.
  const walked = readWalkCheck(q.check);
  if (walked) {
    const no = wrongWalk(walked, before?.kind === 'walk' ? before.items.map((it) => ({ id: it.id, name: it.note.trim() || it.id, walk: walkOf(it) })) : [], q.options, q.correctIndex);
    if (no) { problems.push(`${where}: "${q.check}" was worked out by a program: ${no}. Fix it.`); return null; }
    q = { ...q, check: '' };
  }
  // About a market: the app counts who buys and who sells.
  const traded = readMarketCheck(q.check);
  if (traded) {
    const no = wrongMarket(traded, before?.kind === 'market' ? marketOf(before) : null, q.options, q.correctIndex);
    if (no) { problems.push(`${where}: "${q.check}" was worked out by a program: ${no}. Fix it.`); return null; }
    q = { ...q, check: '' };
  }
  // About tones: the app plays them, so it knows which is higher or louder.
  const heard = readSoundCheck(q.check);
  if (heard) {
    const no = wrongSound(heard, before?.kind === 'sound' ? before.items.map((it) => ({ id: it.id, name: it.note || it.id, tone: parseTone(it.text)! })) : [], q.options, q.correctIndex);
    if (no) { problems.push(`${where}: "${q.check}" was worked out by a program: ${no}. Fix it.`); return null; }
    q = { ...q, check: '' };
  }
  const checked = sanitizeQuestion({ kind: 'choice', prompt: q.prompt, options: q.options, correctIndex: q.correctIndex, answer: '', accepted: [], explanation: 'x', hint: '', moreHints: [], check: q.check } as never);
  // The replies were written for the AI's own answer: when the maths says another option is right, they are wrong too.
  if (!checked || checked.correctIndex !== q.correctIndex) {
    problems.push(`${where}: the question has no single right answer${q.check ? `, or "correctIndex" does not match the check "${q.check}"` : ''}. Fix it.`);
    return null;
  }
  if (q.replies.filter((r) => r.trim()).length !== q.options.length) problems.push(`${where}: give one reply for each option.`);
  return { ...q, prompt: clean(q.prompt), options: checked.options, replies: q.options.map((_, i) => cleanSay(spoken(q.replies[i] ?? ''))) };
};

/** The circuit the lesson shows next, when it isn't the one from before the question. */
const nextCircuit = (rest: LessonScript['scenes'], before?: LessonScene): Circuit | undefined => {
  const seen = before?.kind === 'circuit' ? before.items.at(-1)?.text : undefined;
  for (const it of rest.find((s) => s.kind === 'circuit')?.items ?? []) { const c = circuitOf(it.text); if (c && circuitText(c) !== seen) return c; }
  return undefined;
};

/** The same for forces. */
const nextForces = (rest: LessonScript['scenes'], before?: LessonScene): Pushed | undefined => {
  const seen = before?.kind === 'forces' ? before.items.at(-1)?.text : undefined;
  for (const it of rest.find((s) => s.kind === 'forces')?.items ?? []) { const p = forcesOf(it.text); if (p && forcesText(p) !== seen) return p; }
  return undefined;
};

/** The same for a cross. */
const nextCross = (rest: LessonScript['scenes'], before?: LessonScene): Cross | undefined => {
  const seen = before?.kind === 'genes' ? before.items.at(-1)?.text : undefined;
  for (const it of rest.find((s) => s.kind === 'genes')?.items ?? []) { const c = crossOf(it.text); if (c && crossText(c) !== seen) return c; }
  return undefined;
};

/** The next group. */
const nextHerd = (rest: LessonScript['scenes'], before?: LessonScene): Herd | undefined => {
  const it = rest.find((s) => s.kind === 'herd')?.items[0], r = it && parseHerd(it.text, before?.kind === 'herd' ? herdOf(before.items.at(-1)!.text) : undefined);
  return r && 'herd' in r ? r.herd : undefined;
};
/** Who has what when the next scene like it is over. */
const nextTrade = (rest: LessonScript['scenes'], before?: LessonScene): Trader[] | undefined => {
  const next = rest.find((s) => s.kind === 'trade'), items = next && prepareTrade((next.items ?? []) as LessonItem[], before?.kind === 'trade' ? tradeEnd(before) : undefined, '', []);
  return items?.length ? playTrade(items.map((it) => it.text)).at(-1)!.people : undefined;
};
/** What is on a picture when its scene ends. */
const stageEnd = (s: LessonScene): Set<string> => { const beats = sceneBeats(s); return stageAt(s, beats, beats.length - 1, 99).shown; };

/** The same for something thrown. */
const nextChance = (rest: LessonScript['scenes'], before?: LessonScene): Chance | undefined => {
  const seen = before?.kind === 'chance' ? before.items.at(-1)?.text : undefined;
  for (const it of rest.find((s) => s.kind === 'chance')?.items ?? []) { const c = chanceOf(it.text); if (c && chanceText(c) !== seen) return c; }
  return undefined;
};

/** How far a scene's program has run when the scene ends. */
const ranAfter = (s: LessonScene): number => { const beats = parseBeats(s.say); return stageAt(s, beats, beats.length - 1, beats.at(-1)?.cues.length ?? 0).ran; };

/** Runs the program of a "code" scene as its cues say. null: what is said about it isn't true, so it can't be shown. */
const prepareCode = (s: LessonScene, before: LessonScene | undefined, where: string, problems: string[], minor: string[]): LessonScene | null => {
  const goesOn = s.keep && before?.kind === 'code' && (!s.code || s.code === before.code);
  s = { ...s, keep: goesOn, code: goesOn ? before.code : s.code, ran: goesOn ? ranAfter(before) : undefined };
  const { steps, why } = programOf(s.code), cues = parseBeats(s.say).flatMap((b) => b.cues).filter((c) => c.do === 'run');
  if (!cues.length) {
    if (steps && steps.length > 2) minor.push(`${where}: this program can run. Use {run l3 total=6} cues instead of {l3}, so the student sees what changes.`);
    return s;
  }
  if (!steps) { problems.push(`${where}: this can't be run here because of ${why}. Write the program with simpler Python, or use {l3} cues without "run".`); return s; }
  let at = s.ran ?? 0, wrong = false;
  for (const c of cues) {
    const next = runTo(steps, at, c.id), cue = `{run ${c.id}${c.claim ? ` ${c.claim}` : ''}}`;
    if (next === null) { problems.push(`${where}: at ${cue} that line doesn't run any more; ${linesAfter(steps, at)}.`); wrong = true; break; }
    at = next;
    for (const claim of claimsOf(c.claim ?? '')) {
      const no = wrongClaim(steps[at - 1], claim);
      if (no) { problems.push(`${where}: a program ran it, and at ${cue} ${no}. Correct everything you say about it.`); wrong = true; }
    }
  }
  const error = steps[at - 1]?.error;
  if (error && !cues.some((c) => /\berror\s*=/.test(c.claim ?? ''))) { problems.push(`${where}: the program stops in line ${steps[at - 1].line} with "${error.type}: ${error.message}". Fix it, or if the lesson is about this mistake, write {run end error=${error.type}}.`); wrong = true; }
  if (!wrong && cues.length > 2 && !cues.some((c) => c.claim)) minor.push(`${where}: write what you say about the values into the cues, like {run l3 total=6}, so a program can check it.`);
  return wrong ? null : s;
};

/** Openings that say nothing. The first sentence decides whether a student stays. */
const DULL_OPENING = /^(hello|hi\b|hey|welcome|in this (video|lesson)|today,? we|let'?s (talk|learn) about|שלום|היי|ברוכים|בסרטון|בשיעור|היום (נלמד|נדבר|אנחנו)|مرحب|أهلا|أهلًا|في هذا (الفيديو|الدرس)|اليوم (سوف|سن)|سنتعلم اليوم|привет|здравствуй|добро пожаловать|в этом (видео|уроке)|сегодня мы)/iu;

const SCRIPT: Record<string, RegExp> = { he: /[\u0590-\u05ff]/g, ar: /[\u0600-\u06ff]/g, ru: /[\u0400-\u04ff]/g };
/** Is this text mostly in the language it should be in? (Between the four languages, letters are enough.) */
export const inLanguage = (text: string, locale: string): boolean => {
  const letters = text.match(/\p{L}/gu)?.length ?? 0;
  if (letters < 40) return true;
  if (SCRIPT[locale]) return (text.match(SCRIPT[locale])?.length ?? 0) / letters > 0.5;
  return (text.match(/[a-z]/gi)?.length ?? 0) / letters > 0.5;
};

/** Put every figure on its board, as big as fits. When a later scene draws more on it, the player glides from one place to the other. */
const layFigures = (scenes: LessonScene[], figures: Map<LessonScene, Solved>) => {
  scenes.forEach((s, i) => {
    if (s.kind !== 'figure' || s.keep) return;
    const chain = [s];
    let end = i + 1;
    for (; end < scenes.length && (['question', 'place'].includes(scenes[end].kind) || (scenes[end].kind === 'figure' && scenes[end].keep)); end++) if (scenes[end].kind === 'figure') chain.push(scenes[end]);
    // A corner has a name when any of these scenes, or the one after them, speaks of it.
    const text = scenes.slice(i, end + 1).flatMap((x) => [x.heading, spoken(x.say), ...x.shapes.map((y) => y.label), x.question?.prompt ?? '', ...(x.question?.options ?? []), ...(x.question?.replies ?? [])]).join(' ; ');
    for (const x of chain) {
      const { geo } = figures.get(x)!;
      const places = placeFigure(x.shapes.map((y) => ({ s: y, g: geo.get(y.id)! })), text);
      x.shapes = x.shapes.map((y, k) => ({ ...y, lx: undefined, ly: undefined, lw: undefined, lh: undefined, grid: undefined, ...places[k] }));
    }
  });
};

/** Choose the part of the world each map shows. While a map goes on, it only moves when something new wouldn't fit. */
const layMaps = (scenes: LessonScene[]) => {
  let last: number[] | undefined;
  for (const s of scenes) {
    if (s.kind !== 'map') continue;
    if (!s.keep || !last || !holds(last, s.shapes)) {
      const view = viewOf(s.shapes);
      // The short way round, when the map glides over the Pacific.
      if (s.keep && last) view[0] += Math.round((last[0] - view[0]) / 360) * 360;
      last = view;
    }
    s.view = last;
    const names = placeMap(s.shapes, last);
    s.shapes = s.shapes.map((x, i) => ({ ...x, lx: undefined, ly: undefined, lw: undefined, lh: undefined, ...names[i] }));
  }
};

/** Circuits that follow each other are compared, so the same current moves equally fast and the same bulb shines equally in all of them. */
const layCircuits = (scenes: LessonScene[]) => {
  let group: LessonScene[] = [];
  const close = () => {
    const all = group.flatMap((s) => s.items.map((it) => circuitOf(it.text)!)).map((c) => ({ c, s: solve(c) }));
    const most = [Math.max(0, ...all.map((x) => x.s.amps)), Math.max(0, ...all.flatMap(({ c, s }) => partsOf(c.net).filter((p) => p.kind === 'bulb').map((p) => s.parts.get(p.id)!.watts)))];
    for (const s of group) s.most = most;
    group = [];
  };
  for (const s of scenes) if (s.kind === 'circuit') group.push(s); else if (s.kind !== 'question') close();
  close();
};

/** The same for forces: one length for a newton and one film speed, or two arrows or two speeds couldn't be compared. */
/** All markets of a lesson share one scale: a price that rises may not look the same as before. */
const layMarkets = (scenes: LessonScene[]) => {
  const all = scenes.filter((s) => s.kind === 'market'), lists = all.flatMap((s) => s.items.map((it) => parsePrices(it.text) ?? []));
  const named = all.flatMap((s) => parseBeats(s.say).flatMap((b) => b.cues.map((c) => priceIn(c.id) ?? 0)));
  for (const s of all) s.scale = [Math.max(4, ...lists.flat(), ...named) + 1, Math.max(...lists.map((l) => l.length)), 0, 0];
};
const layForces = (scenes: LessonScene[]) => {
  let group: LessonScene[] = [];
  const close = () => {
    if (group.length) { const scale = scaleFor(group.flatMap((s) => s.items.map((it) => forcesOf(it.text)!))); for (const s of group) s.scale = scale; }
    group = [];
  };
  const newtons = (all: LessonScene[]) => all.flatMap((s) => s.items.flatMap((it) => forcesOf(it.text)!.forces.map((f) => f.n)));
  for (const s of scenes) if (s.kind === 'forces') {
    // A box and an aeroplane: nobody compares their arrows, and one of the two would be too small to see.
    const all = newtons([...group, s]);
    if (Math.max(...all) / Math.min(...all) > TOO_FAR / 2) close();
    group.push(s);
  } else if (s.kind !== 'question') close();
  close();
};

/** Is this spot in that country today? null when nobody can tell. Only the server knows (server/places.ts). */
export type InCountry = (country: string, lon: number, lat: number) => boolean | null;

/** Clean a lesson, make every scene drawable, check its maths and say what is wrong. `source` is the lecture it was made from. */
export const prepareLesson = (raw: LessonScript, locale?: string, source?: string, inCountry?: InCountry): Prepared => {
  const lecture = canQuote(source) ? source : undefined;
  const read = lecture ? quoteReader(lecture) : () => '';
  const serious: string[] = [], minor: string[] = [];
  const scenes: LessonScene[] = [];
  const figures = new Map<LessonScene, Solved>();
  raw.scenes.forEach((r, i) => {
    const where = `Scene ${i + 1}`;
    let s: LessonScene = { ...r, question: r.question ?? null, chapter: clean(r.chapter), heading: clean(r.heading), say: cleanSay(r.say), columns: r.columns.map(clean).filter(Boolean), code: r.code.replace(/^\n+|\s+$/g, ''), from: r.from ? read(r.from) : '' };
    if (!spoken(s.say)) { serious.push(`${where}: nothing is said.`); return; }
    s.items = prepareItems(s, where, serious);
    // A question in between doesn't wipe the board: "keep" goes on with the last picture.
    const before = scenes.findLast((x) => x.kind !== 'question' && x.kind !== 'place');
    if (s.kind === 'place') {
      const place = preparePlace(s, before, where, serious);
      if (!place) return;
      s = place;
    } else if (s.kind === 'code') {
      const program = prepareCode({ ...s, shapes: [] }, before, where, serious, minor);
      if (!program) return;
      s = program;
    } else if (s.kind === 'atoms') s = { ...s, items: prepareAtoms(s.items, where, serious), shapes: [], keep: false };
    else if (s.kind === 'circuit') {
      s = { ...s, items: prepareCircuits(s.items, where, serious), shapes: [], keep: false };
      const last = scenes.findLast((x) => x.kind === 'circuit')?.items.at(-1);
      if (s.items.length) checkCircuits(s, last && circuitOf(last.text)!, where, serious, minor);
    } else if (s.kind === 'forces') {
      s = { ...s, items: prepareForces(s.items, where, serious), shapes: [], keep: false };
      if (s.items.length) checkForces(s, where, serious, minor);
    } else if (s.kind === 'genes') {
      s = { ...s, items: prepareGenes(s.items, where, serious), shapes: [], keep: false };
      if (s.items.length) checkGenes(s, where, serious, minor);
    } else if (s.kind === 'herd') {
      const last = scenes.findLast((x) => x.kind === 'herd')?.items.at(-1);
      s = { ...s, items: prepareHerd(s.items, last && herdOf(last.text), where, serious), shapes: [], keep: false };
      if (s.items.length) checkHerd(s, where, serious, minor);
    } else if (s.kind === 'chance') {
      s = { ...s, items: prepareChance(s.items, where, serious), shapes: [], keep: false };
      if (s.items.length) checkChance(s, where, serious, minor);
    } else if (s.kind === 'parts') {
      s = { ...s, items: prepareParts(s.items, where, serious), shapes: [], keep: false, lang: isLocale(locale) ? locale : 'en' };
      if (s.items.length) checkParts(s, where, serious, minor);
    } else if (s.kind === 'sky') {
      s = { ...s, items: prepareSky(s.items, where, serious), shapes: [], keep: false, lang: isLocale(locale) ? locale : 'en' };
      if (s.items.length) checkSky(s, where, serious, minor);
    } else if (s.kind === 'walk') {
      s = { ...s, items: prepareWalk(s.items, where, serious), shapes: [], keep: false, lang: isLocale(locale) ? locale : 'en' };
      if (s.items.length) checkWalk(s, where, serious, minor);
    } else if (s.kind === 'market') {
      s = { ...s, items: prepareMarket(s.items, where, serious), shapes: [], keep: false, lang: isLocale(locale) ? locale : 'en' };
      if (s.items.length) checkMarket(s, where, serious, minor);
    } else if (s.kind === 'trade') {
      const last = scenes.findLast((x) => x.kind === 'trade');
      s = { ...s, items: prepareTrade(s.items, last && tradeEnd(last), where, serious), shapes: [], keep: false };
      if (s.items.length) checkTrade(s, where, serious);
    } else if (s.kind === 'strips') {
      s = { ...s, items: prepareStrips(s.items, where, serious), shapes: [], keep: false, lang: isLocale(locale) ? locale : 'en' };
      if (s.items.length) checkTrade(s, where, serious);
    } else if (s.kind === 'sound') {
      s = { ...s, items: prepareSound(s.items, where, serious), shapes: [], keep: false, lang: isLocale(locale) ? locale : 'en' };
      if (s.items.length) checkSound(s, where, minor);
    } else if (isPicture(s.kind)) s = prepareShapes(s, before, where, serious, figures, inCountry); else s = { ...s, shapes: [], keep: false };
    if (s.kind === 'question') {
      const question = prepareQuestion(s.question, where, serious, scenes.at(-1), { circuit: nextCircuit(raw.scenes.slice(i + 1), scenes.at(-1)), pushed: nextForces(raw.scenes.slice(i + 1), scenes.at(-1)), cross: nextCross(raw.scenes.slice(i + 1), scenes.at(-1)), chance: nextChance(raw.scenes.slice(i + 1), scenes.at(-1)), herd: nextHerd(raw.scenes.slice(i + 1), scenes.at(-1)), traders: nextTrade(raw.scenes.slice(i + 1), scenes.at(-1)), strips: nextStrips(raw.scenes.slice(i + 1)) });
      if (!question) return;
      s.question = question;
      // "keep": the drawing from just before stays in sight. Only when there is one.
      s.keep = r.keep && (isPicture(scenes.at(-1)?.kind ?? 'list') || ['atoms', 'circuit', 'forces', 'genes', 'herd', 'chance', 'parts', 'sky', 'walk', 'market', 'trade', 'strips', 'sound', 'code'].includes(scenes.at(-1)?.kind ?? ''));
    } else if (s.kind !== 'place') s.question = null;
    const empty = (isPicture(s.kind) && s.kind !== 'line' && !s.shapes.length) || (s.kind === 'code' && !s.code) || s.items.length < (NEEDS[s.kind] ?? 0)
      || (s.kind === 'bars' && s.items.some((x) => !(x.value >= 0)));
    if (empty) {
      serious.push(`${where}: "${s.kind}" has nothing to draw.`);
      if (s.items.length) s = { ...s, kind: 'list' };
      else if (s.heading) s = { ...s, kind: 'term' };
      else return;
    }
    // Cues for things that aren't there do nothing; many of them mean a confused script.
    const ids = new Set(sceneIds(s));
    const lost = [...new Set(parseBeats(s.say).flatMap((b) => b.cues).filter((c) => c.do !== 'run' || s.kind !== 'code').map((c) => c.id).filter((id) => !ids.has(id)))];
    if (lost.length && s.kind !== 'parts' && s.kind !== 'sky' && s.kind !== 'walk' && s.kind !== 'market') minor.push(`${where}: the cue ${lost.map((x) => `{${x}}`).join(', ')} has no item or shape with that id.`);
    scenes.push(s);
  });
  layFigures(scenes, figures);
  layMaps(scenes);
  layCircuits(scenes);
  layForces(scenes);
  layMarkets(scenes);
  checkAtoms(scenes, serious);
  if (scenes[0] && !scenes[0].chapter) scenes[0].chapter = scenes[0].heading.slice(0, 60);

  if (lecture) {
    const parts: { name: string; quotes: string[] }[] = [];
    for (const s of raw.scenes) {
      if (s.chapter || !parts.length) parts.push({ name: s.chapter || raw.title, quotes: [] });
      parts[parts.length - 1].quotes.push(s.from ?? '');
    }
    serious.push(...checkQuotes(parts, read));
  }

  const say = scenes.map((s) => spoken(s.say));
  serious.push(...spokenProblems(say, (i) => `Scene ${i + 1}`));
  const first = say[0] ?? '';
  if (DULL_OPENING.test(first)) minor.push('The opening greets or announces. Start with the puzzle itself.');
  if (!scenes.some((s) => s.kind === 'question' || s.kind === 'place')) minor.push('There is no "question" scene in the middle.');
  if (scenes.filter((s) => isVisual(s.kind)).length < scenes.length * 0.4) minor.push('Too many scenes are only words. Show the idea with "board", "figure", "map", "atoms", "circuit", "forces", "genes", "herd", "chance", "parts", "sky", "walk", "market", "trade", "strips", "sound", "graph", "math", "compare", "timeline", "bars", "flow" or "cycle".');
  const silent = scenes.filter((s) => sceneIds(s).length > 1 && !/\{/.test(s.say)).length;
  if (silent > scenes.length * 0.3) minor.push('Most scenes have no {id} cues, so nothing appears in time with the voice.');
  if (say.some((x) => x.split(/[.!?؟]/).some((y) => y.trim().split(/\s+/).length > 38))) minor.push('Some spoken sentences are longer than 38 words. Split them.');
  if (scenes.at(-1) && scenes.at(-1)!.kind !== 'recap') minor.push('The last scene must be the "recap".');
  if (new Set(say).size !== say.length) minor.push('The same words are said twice.');
  if (locale && !inLanguage(say.join(' '), locale)) serious.push('It is written in the wrong language.');
  if (scenes.length < 4) serious.push('Too few scenes can be used.');
  const kept = prepareCards(raw.cards, { clean, isTrue: checkEquation, inLanguage: (x) => !locale || inLanguage(x.replace(/\$[^$]*\$/g, ' '), locale) });
  const problems = [...serious, ...minor];
  return { lesson: { v: 2, title: clean(raw.title), scenes, cards: kept.cards }, problems: problems.length ? [...problems, ...kept.problems] : [] };
};

// ── Saved lessons from before cues ─────────────────────────────────────────

/** The first format: one visual per scene and narration without cues. */
export interface OldScene { kind: string; heading: string; items: string[]; latex: string; fn: string; xMin: number; xMax: number; narration: string }

const OLD_KIND: Record<string, LessonKind> = { title: 'hook', bullets: 'list', equation: 'math', steps: 'math', graph: 'graph', flow: 'flow', summary: 'recap' };
const blankShape: Shape = ShapeSchema.parse({ shape: 'curve' });

export const toVideoLesson = (script: unknown): VideoLesson | null => {
  const s = script as { v?: number; title?: string; scenes?: unknown[] } | null;
  if (!s || !Array.isArray(s.scenes)) return null;
  if (s.v === 2) { const r = VideoLessonSchema.safeParse(s); return r.success ? r.data : null; }
  const scenes = (s.scenes as OldScene[]).map((o): LessonScene => {
    const latex = o.kind === 'equation' ? [`$${o.latex}$`] : [];
    return LessonSceneSchema.parse({
      kind: OLD_KIND[o.kind] ?? 'list', heading: o.heading ?? '', say: o.narration ?? '', xMin: o.xMin, xMax: o.xMax,
      chapter: (o.heading ?? '').slice(0, 60),
      items: [...latex, ...(o.items ?? [])].slice(0, 8).map((text, i) => ({ id: `i${i + 1}`, text: text.slice(0, 220) })),
      shapes: o.kind === 'graph' ? [{ ...blankShape, id: 'c', fn: o.fn, color: 'yellow' }] : [],
    });
  });
  return { v: 2, title: s.title ?? '', scenes };
};

// ── Playing ────────────────────────────────────────────────────────────────

/**
 * The sentences of a scene with every cue in place. Things that are never
 * mentioned come in with their neighbour, or, when nothing is, one after
 * another across the scene, so nothing stays invisible.
 */
export const sceneBeats = (s: LessonScene): Beat[] => {
  const beats = parseBeats(s.say).map((b) => ({ ...b, cues: [...b.cues] }));
  if (!beats.length) return [];
  // Molecules come with their equation; a cue for one of them is a bonus.
  const ids = s.kind === 'atoms' ? atomsIds(s) : s.kind === 'walk' ? [...s.items.map((x) => x.id), GO] : s.kind === 'circuit' || s.kind === 'forces' || s.kind === 'herd' || s.kind === 'parts' || s.kind === 'sky' || s.kind === 'sound' || s.kind === 'market' || s.kind === 'trade' ? s.items.map((x) => x.id) : s.kind === 'genes' ? [s.items[0].id, 'split', 'square', ...s.items.slice(1).map((x) => x.id)] : s.kind === 'chance' ? [s.items[0].id, 'throw', ...s.items.slice(1).map((x) => x.id)] : sceneIds(s).filter((id) => !s.shapes.some((x) => x.id === id && x.kept));
  const cued = new Set(beats.flatMap((b) => b.cues).filter((c) => c.do !== 'hide').map((c) => c.id));
  // A walk that no cue sets going goes by itself.
  if (s.kind === 'walk' && momentsOf(walkOf(s.items[0])).some((id) => cued.has(id))) ids.splice(ids.indexOf(GO), 1);
  const left = ids.filter((id) => !cued.has(id));
  if (!left.length || s.kind === 'code') return beats;
  if (s.kind === 'atoms' && left.includes('go')) { beats[beats.length - 1].cues.push({ id: 'go', do: 'show', at: 0.6 }); left.splice(left.indexOf('go'), 1); ids.splice(ids.indexOf('go'), 1); }
  if (!left.length) return beats;
  if (left.length === ids.length) {
    // No cues at all: one per sentence while there are enough, otherwise spread over the words.
    if (left.length <= beats.length) { left.forEach((id, i) => beats[Math.floor((i * beats.length) / left.length)].cues.push({ id, do: 'show', at: 0 })); return beats; }
    const total = beats.reduce((n, b) => n + b.text.length, 0);
    left.forEach((id, i) => {
      let at = (i / left.length) * total * 0.9;
      const b = beats.find((x) => { if (at <= x.text.length) return true; at -= x.text.length; return false; }) ?? beats[beats.length - 1];
      b.cues.push({ id, do: 'show', at: Math.min(0.95, at / b.text.length) });
    });
  } else {
    for (const id of left) {
      const shape = s.shapes.find((x) => x.id === id);
      // An arrow nobody mentions comes with the later of its two ends; anything else with the one before it.
      const near = shape?.shape === 'arrow' && shape.from ? [shape.from, shape.to] : [ids[ids.indexOf(id) - 1]];
      const spots = near.map((n) => { for (let b = 0; b < beats.length; b++) { const c = beats[b].cues.find((x) => x.id === n && x.do === 'show'); if (c) return { b, at: c.at }; } return { b: 0, at: 0 }; });
      const spot = spots.sort((p, q) => q.b - p.b || q.at - p.at)[0];
      beats[spot.b].cues.push({ id, do: 'show', at: spot.at });
    }
  }
  for (const b of beats) b.cues.sort((p, q) => p.at - q.at);
  return beats;
};

export interface Stage {
  shown: Set<string>;
  /** What the voice is on right now. */
  focus: string | null;
  /** Where moved things went. */
  moved: Map<string, { x: number; y?: number }>;
  /** A program: how many of its steps (codeScene.ts) are done. */
  ran: number;
  /** Something thrown: the chances the voice named last. */
  said?: string;
  /** The picture stands beside a question: nothing on it may say the answer. */
  asked?: boolean;
}

/** What is on the picture after `cue` cues of sentence `beat`. Pure, so jumping anywhere in a lesson is exact. */
export const stageAt = (s: LessonScene, beats: Beat[], beat: number, cue: number): Stage => {
  const shown = new Set(s.shapes.filter((x) => x.kept).map((x) => x.id));
  const moved: Stage['moved'] = new Map();
  let focus: string | null = null, ran = s.ran ?? 0, said: string | undefined;
  const steps = s.kind === 'code' ? programOf(s.code).steps : undefined;
  for (let b = 0; b <= Math.min(beat, beats.length - 1); b++) {
    if (b === beat) focus = null;
    for (const c of b === beat ? beats[b].cues.slice(0, cue) : beats[b].cues) {
      // Without a program to run, the line at least lights up.
      if (c.do === 'run' && steps) { ran = runTo(steps, ran, c.id) ?? ran; focus = null; continue; }
      if (c.do === 'hide') { shown.delete(c.id); if (focus === c.id) focus = null; continue; }
      // A new state of the forces: it stands still until the voice lets it go.
      if (s.kind === 'forces' && s.items.some((it) => it.id === c.id)) for (const id of MOVES) shown.delete(id);
      // Other parents: everything starts again. The same ones: only the family is a new one.
      const come = s.kind === 'genes' ? s.items.findIndex((it) => it.id === c.id) : -1;
      if (come >= 0) for (const id of come && pairText(crossOf(s.items[come].text)!) === pairText(crossOf(s.items[come - 1].text)!) ? ['children'] : CROSSED) shown.delete(id);
      // The next group: nobody has been taken from it yet.
      if (s.kind === 'herd' && s.items.some((it) => it.id === c.id)) for (const id of HERDED) shown.delete(id);
      // There is one price at a time.
      if (s.kind === 'market' && priceIn(c.id) !== null) for (const id of PRICE_CUES) shown.delete(id);
      if (s.kind === 'chance' && c.claim) said = c.claim;
      shown.add(c.id);
      focus = c.id;
      if (c.do === 'move') moved.set(c.id, { x: c.x!, y: c.y });
    }
  }
  return { shown, focus, moved, ran, ...(said && { said }) };
};

/** About how long a lesson takes, in ms. */
export const lessonMs = (l: VideoLesson): number =>
  l.scenes.reduce((n, s) => n + parseBeats(s.say).reduce((m, b) => m + estimateMs(b.text) + 250, 0) + 900, 0);

/** The lesson as text for the tutor, and for the transcript. */
export const sceneText = (s: LessonScene): string => {
  const name = (id: string) => s.shapes.find((x) => x.id === id)?.label ?? '';
  const shapes = s.shapes.map((x) => [
    s.kind === 'figure' && (x.label || x.given) ? [x.shape, namesOf(x.points).join(''), x.given].filter(Boolean).join(' ') : s.kind === 'map' && x.shape === 'arrow' ? `${name(x.from)} → ${name(x.to)}` : '',
    x.label, x.fn && x.shape === 'curve' ? `y = ${x.fn}` : '',
  ].filter(Boolean).join(': ')).filter(Boolean);
  const lang = s.lang ?? 'en';
  const items = s.kind === 'parts' ? s.items.map((x) => { const p = x.text as PictureId; return `${PICTURE_NAMES[lang][p]}: ${PARTS[p].map((y) => y.name[lang]).join(', ')}`; })
    : s.kind === 'walk' ? s.items.map((x) => `${WALK_WORDS[lang].metres}${x.note ? ` (${x.note})` : ''}: ${WALK_WORDS[lang].told(walkOf(x))}`)
    : s.kind === 'herd' ? s.items.map((x) => { const h = herdOf(x.text); return (['start', 'left', 'young'] as const).map((step) => countAt(h, step).map((n, i) => `${h.looks[i].name}: ${n}`).join(', ')).join(' → '); })
    : s.kind === 'trade' ? [playTrade(s.items.map((x) => x.text))[0].people.map((p) => p.name).join(', ')]
    : s.kind === 'strips' ? s.items.map((x) => stripsTold(stripsOf(x.text), lang === 'ru'))
    : s.kind === 'market' ? [MARKET_WORDS[lang].told(marketOf(s))]
    : s.kind === 'sound' ? s.items.map((x) => { const t = parseTone(x.text)!, w = SOUND_WORDS[lang]; return `${x.note ? `${x.note}: ` : ''}${t.hz} ${w.hz}, ${w.loud[t.loud]}`; })
    : s.kind === 'sky' ? s.items.map((x) => `${SKY_WORDS[lang].space}: ${SKY[x.text as SkyView].map((y) => [y.name[lang], SKY_WORDS[lang].seasons[y.id]].filter(Boolean).join(' — ')).join('; ')}`)
    : s.items.map((x) => [x.text, x.note].filter(Boolean).join(' — '));
  const q = s.question ? [s.question.prompt, ...s.question.options] : [];
  return [s.heading, ...items, ...shapes, s.code, ...q, spoken(s.say)].filter(Boolean).join('\n');
};
