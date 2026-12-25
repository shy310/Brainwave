/**
 * Everything a student can open by name: tools, workspaces, games, example
 * lessons and settings. Used by the search page, and by the topics in Learn to
 * offer what can be tried right away. Nothing in here needs the AI.
 */
import { normalize, scorePassage, terms } from '@shared/search';
import { LOCALES, type Locale } from '@shared/locales';
import type { Tool } from '@/ui/tools';
import { FIND_TEXTS } from './findTexts';

export type FindId =
  | 'equations' | 'fractions' | 'order' | 'quadratics' | 'expand' | 'derivatives' | 'code' | 'sheets' | 'ten' | 'moon' | 'line' | 'peas' | 'trip' | 'price' | 'fingers' | 'moths' | 'clock' | 'coins' | 'columns' | 'story' | 'lines' | 'voice' | 'lights' | 'luck' | 'parts' | 'push' | 'sides' | 'numbers' | 'where' | 'when' | 'dive' | 'glide'
  | 'lessonExample' | 'lessonCorner' | 'lessonSummer' | 'lessonFlame' | 'lessonLoop' | 'lessonLights' | 'lessonPush' | 'lessonPeas' | 'lessonSix' | 'lessonHeart' | 'lessonMoon' | 'lessonSeasons' | 'lessonNight' | 'lessonWalk' | 'lessonHum' | 'lessonTickets' | 'lessonPill' | 'lessonHalf' | 'lessonDebt' | 'lessonCoin'
  | 'words' | 'spelling' | 'review' | 'weak' | 'exams' | 'schedule' | 'calendar' | 'groups' | 'tutor' | 'grader' | 'essay' | 'listen' | 'record' | 'upload' | 'youtube' | 'pdf'
  | 'videos' | 'podcasts' | 'episodePump' | 'episodePuddle' | 'episodePositive' | 'episodeSongs' | 'episodeFifteen' | 'guest' | 'ear' | 'quizMe' | 'learn' | 'settings' | 'privacy' | 'deleteAccount';

export interface Find {
  to: string; tool: Tool;
  /** Topics in Learn it belongs to; the text is what the link opens there ("give=fractions"). */
  topics?: Record<string, string>;
  /** Only in these languages (the first example lesson is another one in each). */
  topicsIn?: Partial<Record<Locale, string[]>>;
}
const at = (...ids: string[]) => Object.fromEntries(ids.map((id) => [id, '']));

export const FINDS: Record<FindId, Find> = {
  equations: { to: '/tutor/math?give=linear', tool: 'tutor', topics: at('math-mid-t3') },
  fractions: { to: '/tutor/math?give=fractions', tool: 'tutor', topics: at('math-elem-t4') },
  order: { to: '/tutor/math?give=order', tool: 'tutor', topics: at('math-elem-t3') },
  quadratics: { to: '/tutor/math?give=quadratic', tool: 'tutor', topics: at('math-h1-t1') },
  expand: { to: '/tutor/math?give=expand', tool: 'tutor', topics: at('math-mid-t2', 'math-h1-t2') },
  derivatives: { to: '/tutor/math?give=derivative', tool: 'tutor', topics: { 'math-h2-t3': '', 'math-col-t2': 'give=chain' } },
  code: { to: '/tutor/code', tool: 'tutor', topics: { 'code-e46-t2': 'give=swap', 'code-e46-t3': 'give=adding', 'code-mid-t1': 'give=swap', 'code-mid-t2': 'give=adding', 'code-mid-t3': 'give=giveBack', 'code-mid-t4': 'give=twoNames', 'code-mid-t5': '', 'code-mid-t6': 'give=typed', 'code-h1-t3': 'give=downToOne', 'code-h2-t2': 'give=itself' } },
  sheets: { to: '/lectures', tool: 'cheatSheet' },
  lights: { to: '/play/lights', tool: 'games', topics: at('sci-h2-t3') },
  luck: { to: '/play/luck', tool: 'games', topics: at('math-mid-t7', 'math-h2-t5') },
  ten: { to: '/play/ten', tool: 'games', topics: { ...at('math-k-t1', 'math-k-t3', 'math-e13-t1'), 'math-e13-t2': 'part=take' } },
  trip: { to: '/play/trip', tool: 'games', topics: at('sci-mid-t5', 'sci-h2-t1', 'math-h1-t4') },
  columns: { to: '/play/columns', tool: 'games', topics: { 'math-e13-t1': 'part=add', 'math-e13-t2': 'part=take', 'math-elem-t1': 'part=times', 'math-elem-t2': 'part=divide' } },
  story: { to: '/play/story', tool: 'games', topics: { 'math-e13-t3': 'part=join' } },
  lines: { to: '/play/lines', tool: 'games', topics: { 'code-e13-t2': 'part=repeat', 'code-e46-t2': 'part=order', 'code-e46-t3': 'part=repeat', 'code-mid-t1': 'part=order', 'code-mid-t2': 'part=choose', 'code-mid-t3': 'part=make', 'code-h1-t3': 'part=choose', 'code-h2-t2': 'part=make' } },
  coins: { to: '/play/coins', tool: 'games', topics: at('econ-k-t2') },
  clock: { to: '/play/clock', tool: 'games', topics: at('math-e13-t5') },
  moths: { to: '/play/moths', tool: 'games', topics: at('sci-mid-t3', 'sci-e13-t2', 'sci-col-t4') },
  fingers: { to: '/play/fingers', tool: 'games' },
  price: { to: '/play/price', tool: 'games', topics: at('econ-h-t1', 'econ-e46-t2') },
  voice: { to: '/play/voice', tool: 'games', topics: at('sci-mid-t6') },
  peas: { to: '/play/peas', tool: 'games', topics: at('sci-mid-t2') },
  line: { to: '/play/line', tool: 'games', topics: at('math-elem-t4', 'math-elem-t5', 'math-elem-t6', 'math-mid-t1') },
  moon: { to: '/play/moon', tool: 'games', topics: at('sci-elem-t4') },
  parts: { to: '/play/parts', tool: 'games', topics: at('sci-elem-t2', 'sci-mid-t1', 'sci-h-t1', 'sci-e13-t1') },
  push: { to: '/play/push', tool: 'games', topics: at('sci-h2-t1', 'sci-mid-t5') },
  sides: { to: '/play/sides', tool: 'games', topics: at('sci-h-t5', 'sci-h-t6') },
  numbers: { to: '/play/numbers', tool: 'games', topics: at('math-e13-t4', 'math-elem-t1', 'math-elem-t3') },
  where: { to: '/play/where', tool: 'games', topics: at('geo-e13-t2', 'geo-e46-t2', 'geo-e46-t3', 'geo-h1-t1', 'geo-h1-t2', 'geo-col-t2', 'hist-e13-t3', 'hist-mid-t4') },
  when: { to: '/play/when', tool: 'games', topics: at('hist-mid-t1', 'hist-mid-t2', 'hist-mid-t3', 'hist-h-t1', 'hist-h-t2', 'hist-col-t1', 'hist-col-t2') },
  dive: { to: '/play/dive', tool: 'games' },
  glide: { to: '/play', tool: 'games' },
  lessonExample: { to: '/videos/example', tool: 'videos', topicsIn: { en: ['math-h2-t3', 'math-col-t2'], he: ['sci-h-t3'], ar: ['math-elem-t4'], ru: ['hist-h-t3'] } },
  lessonCorner: { to: '/videos/example-corner', tool: 'videos', topics: at('math-mid-t5', 'math-h1-t5') },
  lessonDebt: { to: '/videos/example-debt', tool: 'videos', topics: at('econ-mid-t3', 'econ-mid-t4', 'math-h1-t3') },
  lessonHalf: { to: '/videos/example-half', tool: 'videos', topics: at('math-elem-t6', 'math-mid-t4') },
  lessonSummer: { to: '/videos/example-summer', tool: 'videos', topics: at('sci-elem-t3', 'geo-mid-t2') },
  lessonFlame: { to: '/videos/example-flame', tool: 'videos', topics: at('sci-h-t5', 'sci-h-t6') },
  lessonLoop: { to: '/videos/example-loop', tool: 'videos', topics: at('code-e46-t3', 'code-mid-t2') },
  lessonLights: { to: '/videos/example-lights', tool: 'videos', topics: at('sci-h2-t3') },
  lessonPush: { to: '/videos/example-push', tool: 'videos', topics: at('sci-h2-t1', 'sci-mid-t5') },
  lessonPeas: { to: '/videos/example-peas', tool: 'videos', topics: at('sci-mid-t2', 'sci-h-t2') },
  lessonHeart: { to: '/videos/example-heart', tool: 'videos', topics: {} },
  lessonMoon: { to: '/videos/example-moon', tool: 'videos', topics: at('sci-elem-t4') },
  lessonWalk: { to: '/videos/example-walk', tool: 'videos', topics: at('sci-mid-t5', 'sci-h2-t1') },
  lessonHum: { to: '/videos/example-hum', tool: 'videos', topics: at('sci-mid-t6') },
  lessonCoin: { to: '/videos/example-coin', tool: 'videos', topics: at('econ-e13-t2') },
  lessonPill: { to: '/videos/example-pill', tool: 'videos', topics: at('sci-mid-t3', 'sci-col-t4') },
  lessonTickets: { to: '/videos/example-tickets', tool: 'videos', topics: at('econ-h-t1', 'econ-e46-t2') },
  lessonNight: { to: '/videos/example-night', tool: 'videos', topics: at('sci-k-t3', 'sci-elem-t4') },
  lessonSeasons: { to: '/videos/example-seasons', tool: 'videos', topics: at('sci-k-t3', 'geo-k-t3', 'geo-e46-t1', 'geo-mid-t2') },
  lessonSix: { to: '/videos/example-six', tool: 'videos', topics: at('math-mid-t7', 'math-h2-t5') },
  words: { to: '/words', tool: 'words' },
  spelling: { to: '/words?new=1', tool: 'words' },
  review: { to: '/lectures/review', tool: 'review' },
  weak: { to: '/practice', tool: 'practice' },
  exams: { to: '/exams', tool: 'exams' },
  schedule: { to: '/lectures/schedule', tool: 'schedule' },
  calendar: { to: '/calendar', tool: 'calendar' },
  groups: { to: '/groups', tool: 'groups' },
  tutor: { to: '/tutor', tool: 'tutor' },
  grader: { to: '/grader', tool: 'grader' },
  essay: { to: '/essays', tool: 'grader' },
  listen: { to: '/lectures', tool: 'lectures' },
  record: { to: '/lectures/new', tool: 'lectures' },
  upload: { to: '/lectures/new?tab=upload', tool: 'lectures' },
  youtube: { to: '/lectures/new?tab=youtube', tool: 'lectures' },
  pdf: { to: '/lectures/new?tab=pdf', tool: 'lectures' },
  videos: { to: '/videos', tool: 'videos' },
  podcasts: { to: '/podcasts', tool: 'podcasts' },
  episodePump: { to: '/podcasts/example-pump', tool: 'podcasts', topics: at('hist-h-t2') },
  episodeSongs: { to: '/podcasts/example-songs', tool: 'podcasts' },
  episodeFifteen: { to: '/podcasts/example-fifteen', tool: 'podcasts', topics: at('econ-mid-t4', 'econ-e46-t3') },
  episodePositive: { to: '/podcasts/example-positive', tool: 'podcasts', topics: at('math-h2-t5') },
  episodePuddle: { to: '/podcasts/example-puddle', tool: 'podcasts', topics: at('sci-k-t3', 'sci-e13-t5') },
  guest: { to: '/podcasts/guest', tool: 'podcasts' },
  ear: { to: '/lectures/review?ear', tool: 'review' },
  quizMe: { to: '/lectures/review?ask', tool: 'review' },
  learn: { to: '/learn', tool: 'learn' },
  settings: { to: '/settings', tool: 'settings' },
  privacy: { to: '/privacy', tool: 'settings' },
  deleteAccount: { to: '/delete-account', tool: 'settings' },
};
export const FIND_IDS = Object.keys(FINDS) as FindId[];

export interface Found { id: FindId; to: string; tool: Tool; title: string; body: string }
export const found = (id: FindId, locale: Locale, to = FINDS[id].to): Found => { const [title, body] = FIND_TEXTS[locale].finds[id]; return { id, to, tool: FINDS[id].tool, title, body }; };

/** How well a name fits what was typed: the name itself first, then its other words. Every word that was typed has to be somewhere. */
export const fit = (query: string, name: string, more: string): number => {
  const words = terms(query), phrase = normalize(query).trim();
  if (!words.length) return 0;
  if (words.some((w) => !scorePassage(`${name} ${more}`, [w], ''))) return 0;
  const inName = words.every((w) => scorePassage(name, [w], ''));
  return scorePassage(name, words, phrase) * 2 + (inName ? 13 : scorePassage(more, words, phrase)) + (normalize(name).startsWith(phrase) ? 8 : 0);
};

/** How many letters have to change to get from one word to the other; anything above `most` counts as too many. */
const apart = (a: string, b: string, most: number): number => {
  if (Math.abs(a.length - b.length) > most) return most + 1;
  let row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++) next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    row = next;
  }
  return row[b.length];
};
/** The query with mistyped words put right ("derivitives"), from the words that exist; null when there is nothing to put right. */
export const repaired = (query: string, texts: string[]): string | null => {
  const known = [...new Set(texts.flatMap((x) => terms(x)))];
  let changed = false;
  const out = terms(query).map((w) => {
    const most = w.length >= 8 ? 2 : w.length >= 5 ? 1 : 0;
    if (!most || known.some((k) => k.startsWith(w))) return w;
    const best = known.map((k) => ({ k, d: apart(w, k, most) })).filter((x) => x.d <= most).sort((a, b) => a.d - b.d)[0];
    if (best) changed = true;
    return best?.k ?? w;
  });
  return changed ? out.join(' ') : null;
};

/** A Hebrew app doesn't stop a student from typing "derivative": the names in the other languages count too, a little less. */
const elsewhere = (id: FindId, locale: Locale) => LOCALES.filter((l) => l !== locale).map((l) => `${FIND_TEXTS[l].finds[id][0]} ${FIND_TEXTS[l].finds[id][2]}`).join(' ');

const toolsFor = (query: string, locale: Locale, most: number): Found[] => FIND_IDS
  .map((id) => { const [name, body, more] = FIND_TEXTS[locale].finds[id]; return { id, score: fit(query, name, `${more} ${body}`) || fit(query, '', elsewhere(id, locale)) }; })
  .filter((x) => x.score > 0).sort((a, b) => b.score - a.score).slice(0, most).map((x) => found(x.id, locale));

export const findTools = (query: string, locale: Locale, most = 4): Found[] => {
  const list = toolsFor(query, locale, most);
  if (list.length) return list;
  const better = repaired(query, Object.values(FIND_TEXTS[locale].finds).map((x) => x.join(' ')));
  return better ? toolsFor(better, locale, most) : [];
};

/** What a student can try right away for a topic in Learn: playing and working first, then watching. */
export const findsFor = (topicId: string, locale: Locale): Found[] => FIND_IDS.flatMap((id) => {
  const f = FINDS[id], opens = f.topics?.[topicId];
  if (opens !== undefined) return [found(id, locale, opens ? `${f.to.split('?')[0]}?${opens}` : f.to)];
  return f.topicsIn?.[locale]?.includes(topicId) ? [found(id, locale)] : [];
});

/** Tools that are easy to miss, shown before anything is typed. */
export const EASY_TO_MISS: FindId[] = ['equations', 'code', 'words', 'lights', 'where', 'essay'];
export const easyToMiss = (locale: Locale): Found[] => EASY_TO_MISS.map((id) => found(id, locale));
