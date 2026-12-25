// The parts of "You're the guest" that the page needs, without the checks of the server (guest.ts).
import type { GuestEnd } from './guest.js';
import type { PodcastScript } from './podcast.js';
import type { Tone } from './tone.js';

/** Questions in one interview, and how many answers make it worth looking at. */
export const MOST_QUESTIONS = 5;
export const LEAST_ANSWERS = 2;
export const MAX_ANSWER = 2500;

export interface GuestSaid { ask: string; react: string; tone: Tone; answer: string }
export interface EpisodeWords { interview: string; after: string; host: string; guest: string; pass: string; mend: (right: string) => string; missing: (point: string) => string }

/** The interview as an episode to keep: the host's closing words put right what was wrong, so nobody learns a mistake from it. */
export const interviewEpisode = (said: GuestSaid[], end: GuestEnd, names: [host: string, guest: string], w: EpisodeWords): PodcastScript => {
  const lines: PodcastScript['lines'] = [];
  const add = (speaker: 0 | 1, line: string, more: Partial<PodcastScript['lines'][number]> = {}) => { if (line) lines.push({ speaker, text: line.slice(0, 1200), chapter: '', ...more }); };
  said.forEach((s, i) => {
    add(0, [s.react, s.ask].filter(Boolean).join(' '), { chapter: i ? '' : w.interview, tone: s.tone });
    add(1, s.answer || w.pass, s.answer ? {} : { tone: 'unsure' });
  });
  add(0, end.goodbye, { chapter: w.after, pace: 'beat' });
  for (const m of end.mend) add(0, w.mend(m.right));
  for (const m of end.missing) add(0, w.missing(m.point));
  return {
    title: end.title,
    hosts: [{ name: names[0], role: w.host }, { name: names[1], role: w.guest }],
    lines,
    takeaways: [...end.mend.map((m) => m.right), ...end.missing.map((m) => m.point), ...end.clear.map((c) => c.said)].slice(0, 4),
    cards: end.cards,
  };
};
