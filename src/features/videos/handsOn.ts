import { FINDS, findsFor, found, type Found } from '@/features/search/finds';
import type { Locale } from '@shared/locales';
import { circuitText, parseCircuit, partsOf, solve } from '@shared/circuit';
import { programOf } from '@shared/codeScene';
import { parseReaction } from '@shared/chem';
import type { VideoLesson } from '@shared/videoLesson';

/** What a student can do right after a lesson: the lesson's own circuit or program, or a tool about the same thing. */
export type HandsOn = { kind: 'circuit'; text: string } | { kind: 'code'; code: string } | { kind: 'find'; found: Found };

const CELL = 1.5, MOST_CELLS = 6;
/** The bench is powered by batteries of 1.5 V. */
export const fitsBench = (volts: number) => { const cells = volts / CELL; return Number.isInteger(cells) && cells >= 1 && cells <= MOST_CELLS; };

/** One thing at most, and only what really belongs to the lesson; null when there is nothing. */
export const handsOn = (lesson: VideoLesson, about: { topicId?: string; example?: string }, locale: Locale): HandsOn | null => {
  const circuits = lesson.scenes.filter((s) => s.kind === 'circuit').flatMap((s) => s.items).flatMap((it) => {
    const r = parseCircuit(it.text);
    return 'circuit' in r && fitsBench(r.circuit.volts) && !solve(r.circuit).short ? [r.circuit] : [];
  });
  // The last one that works: a circuit with a burnt-out bulb is no fun to start with.
  const whole = circuits.filter((c) => partsOf(c.net).every((p) => !p.open)).at(-1) ?? circuits.at(-1);
  if (whole) return { kind: 'circuit', text: circuitText(whole) };
  if (lesson.scenes.some((s) => s.kind === 'circuit')) return { kind: 'find', found: found('lights', locale) };

  // The first one: a later one often shows what goes wrong.
  const code = lesson.scenes.find((s) => s.kind === 'code' && s.code.trim().includes('\n') && (programOf(s.code).steps?.length ?? 0) > 1)?.code;
  if (code) return { kind: 'code', code };
  if (lesson.scenes.some((s) => s.kind === 'chance')) return { kind: 'find', found: found('luck', locale) };
  if (lesson.scenes.some((s) => s.kind === 'genes')) return { kind: 'find', found: found('peas', locale) };
  if (lesson.scenes.some((s) => s.kind === 'herd')) return { kind: 'find', found: found('moths', locale) };
  // The same picture, now without the names.
  const picture = lesson.scenes.find((s) => s.kind === 'parts')?.items[0]?.text;
  if (picture) return { kind: 'find', found: found('parts', locale, `/play/parts?show=${picture}`) };
  if (lesson.scenes.some((s) => s.kind === 'sound')) return { kind: 'find', found: found('voice', locale) };
  if (lesson.scenes.some((s) => s.kind === 'trade')) return { kind: 'find', found: found('coins', locale) };
  if (lesson.scenes.some((s) => s.kind === 'market')) return { kind: 'find', found: found('price', locale) };
  if (lesson.scenes.some((s) => s.kind === 'walk')) return { kind: 'find', found: found('trip', locale) };
  if (lesson.scenes.some((s) => s.kind === 'sky' && s.items[0].text === 'moon')) return { kind: 'find', found: found('moon', locale) };
  // Day and night: the lesson itself ends with something to try, and the Moon's phases are for later.
  if (lesson.scenes.some((s) => s.kind === 'sky' && s.items[0].text === 'day')) return null;
  if (lesson.scenes.some((s) => s.kind === 'forces')) return { kind: 'find', found: found('push', locale) };
  if (lesson.scenes.some((s) => s.kind === 'atoms' && s.items.some((it) => parseReaction(it.text)?.right.length))) return { kind: 'find', found: found('sides', locale) };

  // Numbers between the whole ones: the same line, with the kind of numbers the lesson was about.
  const between = lesson.scenes.filter((s) => s.kind === 'line').flatMap((s) => s.shapes.filter((x) => x.shape === 'point' && !Number.isInteger(x.x)));
  if (between.length) {
    const part = between.some((x) => x.x < 0) ? 'below' : between.some((x) => x.x > 1) ? 'above' : between.some((x) => /frac|\d\/\d/.test(x.label)) ? 'fractions' : 'names';
    return { kind: 'find', found: found('line', locale, `/play/line?what=${part}`) };
  }

  // Otherwise by topic: a game or a workspace, not another film or an episode.
  const find = about.example ? Object.values(FINDS).find((f) => f.to === `/videos/${about.example}`) : undefined;
  const topics = about.topicId ? [about.topicId] : [...Object.keys(find?.topics ?? {}), ...(find?.topicsIn?.[locale] ?? [])];
  const best = topics.flatMap((x) => findsFor(x, locale)).find((f) => f.tool !== 'videos' && f.tool !== 'podcasts');
  return best ? { kind: 'find', found: best } : null;
};
