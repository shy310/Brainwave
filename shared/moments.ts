import type { PodcastLine } from './podcast.js';

/** A tap comes a little late: this soon after a line began, the listener means the one before. */
export const LATE_MS = 1800;

/** The line a listener means when they mark a moment. */
export const lineMeant = (index: number, sinceStartMs: number) => (sinceStartMs < LATE_MS && index > 0 ? index - 1 : index);

/** What to play again for a marked line: the line before it too, and the answer if it was a question. Never across a chapter. */
export const passage = (lines: Pick<PodcastLine, 'chapter' | 'pace'>[], i: number): number[] => {
  const from = i > 0 && !lines[i].chapter ? i - 1 : i;
  const to = lines[i + 1]?.pace === 'think' ? i + 1 : i;
  return Array.from({ length: to - from + 1 }, (_, n) => from + n);
};
