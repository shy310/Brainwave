import { useEffect, useState } from 'react';
import { useT } from '@/i18n';
import { ltr } from '@/ui/ltr';
import { Button } from '@/ui/Button';
import { Play } from '@/ui/icons';
import type { Question } from '@shared/learn';
import { findQuotes } from '@shared/lectureQuotes';
import { placeInLecture } from '@shared/quotes';
import { formatTime } from './audio';
import { isTimed, lectureRepo, type Lecture } from './repo';

/**
 * Under a question that went wrong: where the lecture says it. It opens in place, because going to the transcript would end the quiz.
 * The words are looked up again each time: the transcript may have been edited since the quiz was made.
 */
export const InLecture = ({ question, lecture, onPlay }: { question: Question; lecture: Lecture; onPlay?: (start: number) => void }) => {
  const t = useT();
  const { found: [said] } = findQuotes([question.from ?? ''], { segments: lecture.segments, slides: lecture.slides_text });
  if (!said) return null;
  const at = said.start === undefined ? null : placeInLecture(lecture.segments, said.words);
  const text = at ? lecture.segments.find((s) => s.start === at.start)?.text ?? '' : '';
  // The paragraph around the words: a pasted text can be one long part.
  const begin = at ? text.lastIndexOf('\n\n', at.from) + 1 : 0, stop = at ? text.indexOf('\n\n', at.to) : -1, end = stop < 0 ? text.length : stop;
  const time = at && isTimed(lecture) ? formatTime(at.start) : '';
  return (
    <div className="space-y-2 rounded-xl bg-surface px-3 py-2.5 text-sm leading-snug text-fg">
      <p className="font-semibold">{time ? t.lectureWords.at(time) : t.lectureWords.title}</p>
      <q className="block" dir="auto">{ltr(said.words)}</q>
      {at && text.slice(begin, end).trim().length > said.words.length + 20 && (
        <details>
          <summary className="w-fit cursor-pointer rounded py-1.5 font-semibold text-brand-700 dark:text-brand-300">{t.lectureWords.around}</summary>
          <p className="mt-1 whitespace-pre-wrap" dir="auto">{ltr(text.slice(begin, at.from).trimStart())}<mark className="rounded bg-amber-200 px-0.5 text-inherit dark:bg-amber-700/60">{ltr(text.slice(at.from, at.to))}</mark>{ltr(text.slice(at.to, end))}</p>
        </details>
      )}
      {at && time && onPlay && <Button size="sm" variant="secondary" icon={<Play className="size-4" weight="fill" />} onClick={() => onPlay(at.start)}>{t.lectures.transcriptTools.playFrom(time)}</Button>}
    </div>
  );
};

/** The same away from the lecture's page (weak spots, an exam): the lecture is fetched once a question went wrong. */
export const InLectureById = ({ question, id }: { question: Question; id: string }) => {
  const [lecture, setLecture] = useState<Lecture | null>(null);
  useEffect(() => {
    let alive = true;
    // Deleted, or no internet: the explanation above stands by itself.
    if (question.from) lectureRepo.get(id).then((l) => { if (alive) setLecture(l); }).catch(() => {});
    return () => { alive = false; };
  }, [id, question.from]);
  return lecture && <InLecture question={question} lecture={lecture} />;
};
