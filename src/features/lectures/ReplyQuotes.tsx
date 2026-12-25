import { useMemo } from 'react';
import { useT } from '@/i18n';
import { LectureWords } from '@/features/media/LectureWords';
import { findQuotes } from '@shared/lectureQuotes';
import { formatTime } from './audio';
import { isTimed, type Lecture } from './repo';

/** Under an answer of the tutor: the places in the lecture it comes from, each found by code. */
export const ReplyQuotes = ({ quotes, lecture, onGo }: { quotes: string[]; lecture: Lecture; onGo: () => void }) => {
  const t = useT().lectureWords;
  const { found, invented } = useMemo(() => findQuotes(quotes, { segments: lecture.segments, slides: lecture.slides_text }), [quotes, lecture.segments, lecture.slides_text]);
  if (invented) return <p className="mt-3 rounded-xl bg-surface-2 px-3 py-2 text-sm">{t.notFound}</p>;
  if (!found.length) return null;
  return (
    <div className="mt-3 space-y-2">
      {found.map(({ words, start }) => (
        <LectureWords key={words} replace onGo={onGo} quote={{ words, ...(start !== undefined && {
          to: `/lectures/${lecture.id}?t=${start}&say=${encodeURIComponent(words)}`, time: isTimed(lecture) ? formatTime(start) : undefined }) }} />
      ))}
    </div>
  );
};
