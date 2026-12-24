import { callAi } from '@/lib/api';
import { runJob } from '@/lib/jobs';
import { MAX_SLIDES_CHARS, MAX_TRANSCRIPT_CHARS, withEmoji, type Flashcards, type Notes, type SummaryMode } from '@shared/lectures';
import type { Quiz } from '@shared/learn';
import { transcriptWithMarks } from '@shared/marks';
import { withNewNotes } from './notesVersions';
import { saveChange } from './unsaved';
import { transcriptOf, type Lecture, type LecturePatch } from './repo';

export type LectureJob = 'notes' | 'quiz' | 'cards';

/** What the AI reads. Marked moments go with a ⭐ in front, so the notes, quiz and cards weigh them more. */
export const lectureTranscript = (l: Lecture) => (l.marks?.length ? transcriptWithMarks(l.segments, l.marks) : transcriptOf(l));

/**
 * Make notes, a quiz or flashcards for a lecture and save them, as a job: it
 * goes on (and saves) when the student leaves the page, and the side panel
 * shows it. For notes, `mode` picks the style; `fresh` means the transcript
 * changed, so notes saved in other styles are dropped.
 */
export const startLectureJob = (lecture: Lecture, kind: LectureJob, o: { mode?: SummaryMode; fresh?: boolean; untitled: string }) => {
  const input = {
    transcript: lectureTranscript(lecture).slice(0, MAX_TRANSCRIPT_CHARS),
    slides: lecture.slides_text?.slice(0, MAX_SLIDES_CHARS) || undefined,
    title: lecture.title || undefined,
  };
  const work = async (): Promise<LecturePatch> => {
    let p: LecturePatch;
    if (kind === 'notes') {
      const current = lecture.notes ?? null;
      const notes = await callAi<Notes>('lectureNotes', { ...input, mode: o.mode ?? current?.mode ?? 'detailed' });
      // Titles get the notes' emoji too (🧬 Cell division), so lectures are easy to tell apart.
      p = { notes: withNewNotes(current, notes, !o.fresh), title: lecture.title ? withEmoji(lecture.title, notes.title) : notes.title.slice(0, 200) };
    } else if (kind === 'quiz') {
      p = { quiz: await callAi<Quiz>('lectureQuiz', { ...input, count: 6 }) };
    } else {
      const made = await callAi<Flashcards>('flashcards', { ...input, count: 15 });
      // A word list stays one.
      p = { flashcards: lecture.flashcards?.words ? { ...made, words: lecture.flashcards.words } : made };
    }
    await saveChange(lecture.id, p); // refused: it is kept, and the page says so
    return p;
  };
  return runJob(`${lecture.id}:${kind}`, { kind, title: lecture.title || o.untitled, href: `/lectures/${lecture.id}` }, work);
};
