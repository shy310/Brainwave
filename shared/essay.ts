/**
 * An essay a student plans and writes: the question, their answer in one sentence, points with evidence, and
 * the other side. Everything here is worked out by code. Nothing in the planner writes a sentence for them.
 */
export interface EssayPoint { id: string; text: string; evidence: string; why: string }
export interface Essay {
  id: string;
  /** When it was last changed (ms). The newest version wins between devices. */
  at: number;
  question: string; answer: string;
  points: EssayPoint[];
  /** The best thing someone who disagrees could say, and what the student answers. */
  other: string; reply: string;
  /** The text itself, by part: `opening`, a point's id, `other`, `ending`. */
  draft: Record<string, string>;
  /** The ready-made plan to look at. */
  example?: boolean;
}
export const MOST_POINTS = 10, MOST_FIELD = 800, MOST_PART = 6000;

let made = 0;
const pointId = () => `p${Date.now().toString(36)}${(made++).toString(36)}`;
export const newPoint = (p: Partial<EssayPoint> = {}): EssayPoint => ({ id: pointId(), text: '', evidence: '', why: '', ...p });
export const newEssay = (id: string, e: Partial<Essay> = {}): Essay => ({ id, at: Date.now(), question: '', answer: '', points: [newPoint()], other: '', reply: '', draft: {}, ...e });

/** What came from storage or the server, made whole: a missing or strange part becomes an empty one. */
export const readEssay = (raw: unknown): Essay | null => {
  const r = raw as Partial<Essay> | null, s = (x: unknown) => (typeof x === 'string' ? x : '');
  if (!r || typeof r !== 'object' || typeof r.id !== 'string') return null;
  const points = (Array.isArray(r.points) ? r.points : []).filter((p) => p && typeof p === 'object').map((p) => ({ id: s(p.id) || pointId(), text: s(p.text), evidence: s(p.evidence), why: s(p.why) }));
  const draft = Object.fromEntries(Object.entries(r.draft && typeof r.draft === 'object' ? r.draft : {}).filter(([, v]) => typeof v === 'string'));
  return { id: r.id, at: Number(r.at) || 0, question: s(r.question), answer: s(r.answer), points: points.length ? points : [newPoint()], other: s(r.other), reply: s(r.reply), draft, ...(r.example && { example: true }) };
};

/** What the question's own words ask for. */
export const TASKS = ['extent', 'discuss', 'compare', 'evaluate', 'analyse', 'agree', 'explain', 'describe'] as const;
export type Task = (typeof TASKS)[number];
/** `^` marks words that mean something else in the middle of a sentence ("صف" is also a class). */
const WORDS: Record<Task, string[]> = {
  extent: ['to what extent', 'how far', 'how (?:important|significant|successful|effective|useful)', 'באיזו מידה', 'באיזה מידה', 'עד כמה', 'إلى أي مدى', 'إلى أي حد', 'الى أي مدى', 'в какой степени', 'в какой мере', 'насколько'],
  discuss: ['discuss', 'דונו', 'דון ב\\p{L}+', 'ניתן לדון', 'ناقشي?', 'обсудите', '^рассмотрите'],
  compare: ['compare', 'contrast', 'השוו', 'השווה', 'השווי', 'قارني?', 'сравните', 'сопоставьте'],
  evaluate: ['evaluate', 'assess', 'העריכו', 'הערך את', 'הערכי', 'قيّمي?', '^قيمي?', 'оцените'],
  analyse: ['analy[sz]e', '^examine', 'נתחו', 'נתח את', 'נתחי', 'حلّلي?', '^حللي?', 'проанализируйте'],
  agree: ['do you agree', 'agree or disagree', '^argue', '^should', '^is it right', 'האם', 'חוו דעתכם', 'הביעו עמדה', 'מה דעתכם', '^هل', 'ما رأيك', 'согласны ли', 'нужно ли', 'стоит ли', 'должны ли', 'должен ли', 'должна ли'],
  explain: ['explain', 'why', 'account for', 'הסבירו', 'הסבר את', 'הסבירי', 'מדוע', 'למה', 'اشرحي?', '^فسّ?ري?', '^علّ?لي?', 'لماذا', 'объясните', 'почему', 'раскройте'],
  describe: ['describe', '^outline', 'תארו', 'תאר את', 'תארי', '^صفي?', 'опишите', 'охарактеризуйте'],
};
const PATTERNS = TASKS.flatMap((task) => WORDS[task].map((w) => {
  const start = w.startsWith('^');
  // No look-behind: iPhones before iOS 16.4 can't read it.
  return { task, re: new RegExp(`${start ? '(^|[.!?؟:;,،]\\s*)' : '(^|[^\\p{L}])'}(${start ? w.slice(1) : w})(?=$|[^\\p{L}])`, 'iu') };
}));
/** The first two different things it asks, with the words that say so. "To what extent" is said before "should". */
export const tasksIn = (question: string): { task: Task; words: string }[] => {
  const seen = new Map<Task, string>(), q = question.trim();
  for (const { task, re } of PATTERNS) { const m = seen.has(task) ? null : re.exec(q); if (m) seen.set(task, m[2]); }
  // A question that asks how far already says that it wants an opinion.
  if (seen.size > 1 && (seen.has('extent') || seen.has('discuss') || seen.has('evaluate'))) seen.delete('agree');
  return [...seen].slice(0, 2).map(([task, words]) => ({ task, words }));
};
/** Only a question that wants an opinion needs someone who disagrees. Without a word that says, it might. */
export const wantsOpinion = (question: string) => {
  const t = tasksIn(question).map((x) => x.task);
  return !t.length || t.some((x) => x === 'extent' || x === 'discuss' || x === 'evaluate' || x === 'agree');
};

const REASON = /(^|[^\p{L}])(because|since|as|so|by|due to|thanks to|therefore|although|even though|כי|מפני|משום|בגלל|מכיוון|כיוון|מאחר|היות|בזכות|אף ש\p{L}*|למרות|[وف]?لأن\p{L}*|بسبب|بفضل|نظر[ًا]*|إذ|حيث|لكن\p{L}*|رغم|потому|так как|поскольку|из-за|ведь|благодаря|поэтому|хотя)(?=$|[^\p{L}])/iu;
const letters = (s: string) => s.toLowerCase().normalize('NFKD').replace(/\p{M}/gu, '').match(/[\p{L}\p{N}]+/gu) ?? [];
/** A tip under the answer: it's still a question, or it has no reason in it yet. Nothing while it's short. */
export const answerTip = (answer: string): 'question' | 'reason' | null => {
  const a = answer.trim();
  if (/[?؟]$/.test(a)) return 'question';
  return letters(a).length >= 4 && !REASON.test(a) ? 'reason' : null;
};

/** Points that say nearly the same: most of the longer words are shared. Their places, from 0. */
export const alike = (points: EssayPoint[]): [number, number] | null => {
  const sets = points.map((p) => new Set(letters(p.text).filter((w) => w.length > 3)));
  for (let i = 0; i < sets.length; i++) for (let j = i + 1; j < sets.length; j++) {
    const a = sets[i], b = sets[j], both = [...a].filter((w) => b.has(w)).length;
    if (Math.min(a.size, b.size) >= 3 && both / (a.size + b.size - both) >= 0.6) return [i, j];
  }
  return null;
};

export type Gap = { kind: 'question' | 'answer' | 'more' | 'other' | 'reply' } | { kind: 'text' | 'evidence' | 'why'; point: number };
/** What the plan still needs, in the order it is best filled in. */
export const gaps = (e: Essay): Gap[] => {
  const no = (s: string) => !s.trim(), out: Gap[] = [];
  if (no(e.question)) out.push({ kind: 'question' });
  if (no(e.answer)) out.push({ kind: 'answer' });
  e.points.forEach((p, point) => (['text', 'evidence', 'why'] as const).forEach((kind) => { if (no(p[kind])) out.push({ kind, point }); }));
  if (e.points.length < 2) out.push({ kind: 'more' });
  if (wantsOpinion(e.question)) { if (no(e.other)) out.push({ kind: 'other' }); if (no(e.reply)) out.push({ kind: 'reply' }); }
  return out;
};

/** The parts of the text, in order. */
export const partsOf = (e: Essay): string[] => ['opening', ...e.points.map((p) => p.id), ...(e.other.trim() || e.draft.other?.trim() ? ['other'] : []), 'ending'];
export const textOf = (e: Essay) => partsOf(e).map((k) => e.draft[k]?.trim()).filter(Boolean).join('\n\n');
export const countWords = (s: string) => s.match(/[\p{L}\p{N}]+(?:['’\-״"][\p{L}\p{N}]+)*/gu)?.length ?? 0;
/** Something the student wrote themselves. */
export const isEmpty = (e: Essay) => ![e.question, e.answer, e.other, e.reply, ...e.points.flatMap((p) => [p.text, p.evidence, p.why]), ...Object.values(e.draft)].some((s) => s.trim());
