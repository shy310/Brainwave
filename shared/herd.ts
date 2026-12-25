/**
 * A group in which some are left and have young, written as a line of text and worked out from it alone:
 *   'N "ordinary" 11, R "resistant" 1; left N 2, R 1'      (the first time)
 *   'left N 2, R 4'                                        (the next time: it starts with the young of the last one)
 * Everybody who is left has the same number of young, exactly like itself, until the group is as big as before.
 * So the app counts what the next group looks like; nobody writes that down.
 */
export interface Herd { looks: { key: string; name: string; n: number; left: number }[]; size: number; /** What one that is left becomes: itself and its young. */ times: number }
export const HERD_MOST = 20, HERD_LEAST = 6;

const counts = (text: string): Map<string, number> | null => {
  const all = new Map<string, number>();
  for (const part of text.split(/[,;]+/).map((x) => x.trim()).filter(Boolean)) {
    const m = /^([A-Z])\s*[=:]?\s*(\d{1,2})$/.exec(part);
    if (!m || all.has(m[1])) return null;
    all.set(m[1], Number(m[2]));
  }
  return all.size ? all : null;
};
/** Reads a group, or says in English what is wrong with it. `last`: the group before, when this line goes on from it. */
export const parseHerd = (text: string, last?: Herd): { herd: Herd } | { error: string } => {
  const m = /^\s*(?:(.*?);)?\s*left\s*:?\s+([^";]+?)\s*$/s.exec(text);
  if (!m) return { error: 'after the group comes who is left, like "; left N 2, R 1"' };
  let start: { key: string; name: string; n: number }[];
  if (m[1]?.trim()) {
    const parts = m[1].split(/,(?=(?:[^"]*"[^"]*")*[^"]*$)/).map((p) => /^\s*([A-Z])\s*"([^"]+)"\s*(\d{1,2})\s*$/.exec(p));
    if (parts.some((p) => !p)) return { error: 'every kind needs a capital letter, a name in quotes and a number, like N "ordinary" 11' };
    start = parts.map((p) => ({ key: p![1], name: p![2].trim(), n: Number(p![3]) }));
  } else if (last) start = last.looks.map((l) => ({ key: l.key, name: l.name, n: l.left * last.times }));
  else return { error: 'the first group has to be written down, like \'N "ordinary" 11, R "resistant" 1; left N 2, R 1\'' };
  if (start.length < 2 || start.length > 3 || new Set(start.map((s) => s.key)).size !== start.length) return { error: 'a group has two or three kinds, each with a letter of its own' };
  if (start.some((s) => s.name.length > 18)) return { error: 'a name has at most 18 letters' };
  const size = start.reduce((a, s) => a + s.n, 0), left = counts(m[2]);
  if (size < HERD_LEAST || size > HERD_MOST) return { error: `a group has ${HERD_LEAST} to ${HERD_MOST} members, not ${size}` };
  if (!left || [...left.keys()].some((k) => !start.some((s) => s.key === k))) return { error: 'who is left is written with the same letters, like "left N 2, R 1"' };
  const looks = start.map((s) => ({ ...s, left: left.get(s.key) ?? 0 })), many = looks.find((l) => l.left > l.n);
  if (many) return { error: `${many.left} ${many.key} can't be left when there were only ${many.n}` };
  const stay = looks.reduce((a, l) => a + l.left, 0);
  if (!stay || stay === size || size % stay) return { error: `${stay} are left of ${size}. Take a number that divides ${size}, so that everybody who is left can have the same number of young: ${Array.from({ length: size / 2 }, (_, i) => i + 1).filter((d) => size % d === 0).join(', ')}` };
  return { herd: { looks, size, times: size / stay } };
};
export const herdOf = (text: string): Herd => { const r = parseHerd(text); if ('error' in r) throw new Error(r.error); return r.herd; };
/** Written in full, so every line can be read without the one before. */
export const herdText = (h: Herd): string => `${h.looks.map((l) => `${l.key} "${l.name}" ${l.n}`).join(', ')}; left ${h.looks.map((l) => `${l.key} ${l.left}`).join(', ')}`;
/** How many there are of each kind, in the order of `looks`. */
export type HerdStep = 'start' | 'left' | 'young';
export const countAt = (h: Herd, step: HerdStep): number[] => h.looks.map((l) => (step === 'start' ? l.n : step === 'left' ? l.left : l.left * h.times));

export interface Member { id: string; look: number; gone: boolean; /** One of the young that just came. */ young: boolean }
/** Everybody by name and place, so the same one stays the same through all the groups of a scene. */
export const membersAt = (herds: readonly Herd[], at: number, step: HerdStep): Member[] => {
  const first = herds[0];
  // Nobody stands sorted: the same mixed order every time.
  let all = first.looks.flatMap((l, look) => Array.from({ length: l.n }, (_, i) => ({ look, i }))).map((m, i) => ({ ...m, order: ((i + 1) * 0.618034) % 1 })).sort((a, b) => a.order - b.order).map((m, i) => ({ id: String(i), look: m.look }));
  for (let g = 0; ; g++) {
    const h = herds[g], room = h.looks.map((l) => l.left);
    if (g === at && step === 'start') return all.map((m) => ({ ...m, gone: false, young: false }));
    const stays = new Set(all.filter((m) => room[m.look]-- > 0).map((m) => m.id));
    if (g === at && step === 'left') return all.map((m) => ({ ...m, gone: !stays.has(m.id), young: false }));
    const next = all.filter((m) => stays.has(m.id)).flatMap((m) => Array.from({ length: h.times }, (_, i) => ({ id: i ? `${m.id}.${g}${i}` : m.id, look: m.look, young: i > 0 })));
    if (g === at) return next.map((m) => ({ ...m, gone: false }));
    all = next;
  }
};

/** What is wrong about "N=2, R=1" at this step, or null. */
export const wrongHerd = (h: Herd, step: 'left' | 'young', claim: string): string | null => {
  const said = counts(claim), real = countAt(h, step);
  if (!said) return `"${claim}" can't be checked. Write it like "N=2, R=1"`;
  for (const [key, n] of said) {
    const i = h.looks.findIndex((l) => l.key === key);
    if (i < 0) return `"${key}" is not one of the kinds`;
    if (real[i] !== n) return `${step === 'left' ? 'after "left"' : 'after "young"'} there are ${real[i]} ${key}, not ${n}`;
  }
  return null;
};
/** The check of a question: "herd R", "next herd R": how many of them there are when the young have come. */
export const readHerdCheck = (check: string) => { const m = /^\s*(next\s+)?herd\s+([A-Z])\s*$/i.exec(check); return m && { next: Boolean(m[1]), key: m[2].toUpperCase() }; };
/** "4", "4 of 12". */
export const isHerdCount = (option: string, n: number, size: number): boolean => { const all = (option.match(/\d+/g) ?? []).map(Number); return all[0] === n && (all.length === 1 || (all.length === 2 && all[1] === size)); };
