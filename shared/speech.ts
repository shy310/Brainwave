// Spoken text: sentences, and stage cues inside narration. Used by the players
// (what to say, when to show something) and by the server (checking scripts).

/** Words that end in a full stop without ending the sentence. */
const ABBREVIATION = /(?:^|[\s("'«„“])(?:dr|mr|mrs|ms|prof|st|vs|etc|e\.g|i\.e|no|fig|approx|jr|sr|т\.\s?е|т\.\s?к|т\.\s?д|т\.\s?п|др|пр|см|рис|им|гг?|вв?|тыс|млн|млрд|руб|д|ص|م|ق\.م|د)\.$/i;
/** A single letter before the stop: "J. Watson", "А. С. Пушкин". */
const INITIAL = /(?:^|[\s("'«„“.])\p{Lu}\.$/u;

/**
 * Split narration into sentences, so long texts aren't cut off and pausing is
 * precise. Keeps "3.5", "Dr. Smith" and "wait… what" in one piece.
 */
export const splitSentences = (text: string): string[] => {
  const s = text.replace(/\s+/g, ' ').trim();
  const out: string[] = [];
  let from = 0;
  for (const m of s.matchAll(/[.!?…؟।]+["'”’»“)\]]*(?=\s|$)/g)) {
    const end = m.index + m[0].length;
    const piece = s.slice(from, end);
    const next = s.slice(end).trimStart();
    if (next) {
      if (/^[.]["'”’»)\]]*$/.test(m[0]) && (ABBREVIATION.test(piece) || INITIAL.test(piece))) continue;
      if (/^[a-zа-яё]/.test(next) && /^[.…]/.test(m[0])) continue; // "wait… what"
    }
    if (/[\p{L}\p{N}]/u.test(piece)) { out.push(piece.trim()); from = end; }
  }
  const rest = s.slice(from).trim();
  if (rest) { if (/[\p{L}\p{N}]/u.test(rest) || !out.length) out.push(rest); else out[out.length - 1] += rest; }
  return out;
};

/**
 * A stage direction inside narration, in braces:
 *   {sun}         the thing with id "sun" appears, or lights up if it is already there
 *   {ball>80,20}  it moves (on a graph or number line: {p>3} slides to x = 3)
 *   {-cloud}      it goes away
 *   {run l3}      a program runs until its line 3 has just run ({run end}: to its end);
 *                 {run l3 total=6} also says what must be true then
 *   {amps a=0.5}  the numbers of a circuit appear; what the script says about them is
 *                 checked (also {volts …} and {shine c>a}, for how bright bulbs are)
 *   {ratio r=1}  how often each look comes among the children of a cross, and is checked
 *   {left N=2, R=1}  who of a group is left; {young N=8, R=4} what it is when they have had young; both are checked
 *   {net=40 right}  all forces together appear as one arrow, and are checked
 *   {speed=steady}  the thing starts to move, and what is said about it is checked
 */
export interface Cue { id: string; do: 'show' | 'move' | 'hide' | 'run'; x?: number; y?: number; /** What the script says is true now: run "total=6", amps "a=0.5". */ claim?: string }
/** One spoken sentence and what happens during it; `at` is 0–1, how far into the sentence. */
export interface Beat { text: string; cues: (Cue & { at: number })[] }

const CUE = /\{\s*(?:run\s+(?:line\s*|l)?(\d{1,2}|end)\b[\s:,]*([^{}]*)|(amps|volts|shine|ratio|children|chance|left|young)\s+([^{}]*[<>=][^{}]*)|(net|speed)\s*=\s*([^{}]+)|(-?)\s*([\p{L}\p{N}_-]{1,24})\s*(?:>\s*(-?\d+(?:\.\d+)?)\s*(?:,\s*(-?\d+(?:\.\d+)?))?)?\s*)\}/giu;
// A stand-in for a cue while the text is split: one private character per cue.
const MARK = '\uE000';

/** Narration without its stage directions. */
export const spoken = (say: string): string =>
  say.replace(CUE, '').replace(/[{}]/g, '').replace(/\s+/g, ' ').replace(/ ([.,!?…:;؟،])/g, '$1').trim();

/** Split narration with cues into sentences, each with the moments things happen. */
export const parseBeats = (say: string): Beat[] => {
  const cues: Cue[] = [];
  const marked = say.replace(CUE, (_m, run: string | undefined, claim: string | undefined, about: string | undefined, said: string | undefined, force: string | undefined, means: string | undefined, minus: string, id: string, x?: string, y?: string) => {
    if (run) { cues.push({ id: /end/i.test(run) ? 'end' : `l${Number(run)}`, do: 'run', ...(claim?.trim() && { claim: claim.trim() }) }); return ` ${MARK} `; }
    if (about) { cues.push({ id: about.toLowerCase(), do: 'show', claim: said!.trim() }); return ` ${MARK} `; }
    if (force) { cues.push({ id: force.toLowerCase(), do: 'show', claim: means!.trim() }); return ` ${MARK} `; }
    cues.push({ id: id.toLowerCase(), do: minus ? 'hide' : x !== undefined ? 'move' : 'show', ...(x !== undefined && { x: Number(x) }), ...(y !== undefined && { y: Number(y) }) });
    return ` ${MARK} `;
  }).replace(/[{}]/g, '');
  // A cue written after the full stop ("It fell. {ball}") belongs to the next sentence, except at the very end.
  let n = 0;
  const beats: Beat[] = [];
  const pending: Cue[] = [];
  for (const piece of splitSentences(marked)) {
    const text = piece.replaceAll(MARK, '').replace(/\s+/g, ' ').replace(/ ([.,!?…:;؟،])/g, '$1').trim();
    const own: (Cue & { at: number })[] = pending.splice(0).map((c) => ({ ...c, at: 0 }));
    let seen = 0;
    for (const part of piece.split(MARK).slice(0, -1)) {
      seen += part.replace(/\s+/g, ' ').trim().length + (part.trim() ? 1 : 0);
      own.push({ ...cues[n++], at: text ? Math.min(0.98, Math.max(0, seen / (text.length + 1))) : 0 });
    }
    if (!text) { pending.push(...own.map(({ at: _at, ...c }) => c)); continue; }
    beats.push({ text, cues: own });
  }
  if (pending.length && beats.length) beats[beats.length - 1].cues.push(...pending.map((c) => ({ ...c, at: 0.98 })));
  return beats;
};

/** How long a sentence takes to say, for timing when there is no voice. */
export const estimateMs = (text: string, rate = 1) => Math.max(1200, (text.split(/\s+/).length * 380) / rate + 250);
