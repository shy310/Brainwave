// "Mark as important" while recording: the student taps when the teacher says
// something that matters ("this will be on the test"). A mark is a time in
// seconds; it covers what was said a little before the tap and just after it.

import type { Jot, Segment } from './lectures.js';

/** Seconds before / after a mark that count as the marked moment. */
export const MARK_BEFORE = 30;
export const MARK_AFTER = 10;
/** Taps closer together than this are the same moment. */
export const MARK_MERGE = 5;
export const MAX_MARKS = 200;

/** Add a mark at `t` seconds (sorted; a tap right after another is ignored). */
export const addMark = (marks: number[], t: number): number[] => {
  const at = Math.max(0, Math.round(t * 10) / 10);
  if (marks.some((m) => Math.abs(m - at) < MARK_MERGE) || marks.length >= MAX_MARKS) return marks;
  return [...marks, at].sort((a, b) => a - b);
};

/** For each segment, whether it falls in a marked moment. A segment lasts until the next one starts. */
export const markedSegments = (segments: Segment[], marks: number[]): boolean[] =>
  segments.map((s, i) => {
    const end = segments[i + 1]?.start ?? s.start + 60;
    return marks.some((m) => s.start <= m + MARK_AFTER && end > m - MARK_BEFORE);
  });

/** What the student typed while recording stands in the transcript for the AI like this, so it can't be taken for the teacher's words. */
export const OWN_NOTE = '✎ Student’s own note:';
export const MAX_JOT = 300;
export const MAX_JOTS = 100;

/** Everything the student typed while recording, in order. */
export const jotsOf = (segments: Segment[]): Jot[] => segments.flatMap((s) => s.jots ?? []).sort((a, b) => a.at - b.at);

/** The transcript with these jots and no others, each at the part that was being said. */
export const withJots = (segments: Segment[], jots: Jot[]): Segment[] => {
  const kept = jots.map((j) => ({ at: Math.max(0, Math.round(j.at * 10) / 10), text: j.text.replace(/\s+/g, ' ').trim().slice(0, MAX_JOT) })).filter((j) => j.text).slice(0, MAX_JOTS);
  const clean = segments.map(({ jots: _, ...s }): Segment => s);
  if (!kept.length) return clean;
  if (!clean.length) return [{ start: 0, text: '', jots: kept }]; // nothing was heard, but the student wrote something
  const at = kept.map((j) => markSegment(clean, j.at));
  return clean.map((s, i) => { const own = kept.filter((_, k) => at[k] === i); return own.length ? { ...s, jots: own } : s; });
};

/** Marks and jots as one list: a tap on the star just before writing is the same moment. */
export const momentsOf = (segments: Segment[], marks: number[]): { at: number; text?: string }[] => {
  const jots = jotsOf(segments);
  return [...jots, ...marks.filter((m) => !jots.some((j) => Math.abs(j.at - m) < MARK_MERGE)).map((at) => ({ at }))].sort((a, b) => a.at - b.at);
};

/** The transcript for the AI, with ⭐ in front of the marked parts, and the student's own notes after what was said. */
export const transcriptWithMarks = (segments: Segment[], marks: number[]): string => {
  const marked = markedSegments(segments, [...marks, ...jotsOf(segments).map((j) => j.at)]);
  return segments.flatMap((s, i) => [s.text.trim() && `${marked[i] ? '⭐ ' : ''}${s.text.trim()}`, ...(s.jots ?? []).map((j) => `${OWN_NOTE} ${j.text}`)]).filter(Boolean).join('\n\n');
};

/** The same text without the student's own notes: what may be quoted as the lecture's words. */
export const withoutOwnNotes = (transcript: string): string => transcript.split('\n\n').filter((p) => !p.startsWith(OWN_NOTE)).join('\n\n');

/** The segment each mark points at: the last one starting at or before it. */
export const markSegment = (segments: Segment[], mark: number): number => {
  let found = 0;
  segments.forEach((s, i) => { if (s.start <= mark) found = i; });
  return found;
};
