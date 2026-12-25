import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router';
import { ArrowRight } from '@/ui/icons';
import { useT } from '@/i18n';
import { ltr } from '@/ui/ltr';
import { cn } from '@/lib/cn';
import { formatTime } from '@/features/lectures/audio';
import { isTimed, lectureRepo, type Lecture } from '@/features/lectures/repo';
import type { MediaOrigin } from '@shared/media';
import { placesInLecture } from '@shared/quotes';

export interface LectureQuote { words: string; /** Where the lecture says it; missing when it can't be opened. */ to?: string; time?: string }

/** For each line or scene: the lecture's own words, and the place to open. */
export const useLectureQuotes = (origin: MediaOrigin | undefined, quotes: string[]): (LectureQuote | null)[] => {
  const id = origin?.type === 'lecture' ? origin.ref : undefined;
  const any = quotes.some(Boolean);
  const [lecture, setLecture] = useState<Lecture | null>(null);
  useEffect(() => {
    if (!id || !any) return;
    let alive = true;
    // Without the lecture (deleted, no internet) the words are still shown, only not as a link.
    lectureRepo.get(id).then((l) => { if (alive) setLecture(l); }).catch(() => {});
    return () => { alive = false; };
  }, [id, any]);
  return useMemo(() => {
    const places = lecture ? placesInLecture(lecture.segments, quotes) : [];
    return quotes.map((words, i) => {
      if (!words) return null;
      const at = places[i];
      if (!lecture || !at) return { words };
      return { words, to: `/lectures/${lecture.id}?t=${at.start}&say=${encodeURIComponent(words)}`, time: isTimed(lecture) ? formatTime(at.start) : undefined };
    });
  }, [lecture, quotes]);
};

/** "In your lecture at 12:40: …" A tap opens the lecture there. */
export const LectureWords = ({ quote, className, replace, onGo }: { quote: LectureQuote; className?: string; replace?: boolean; onGo?: () => void }) => {
  const t = useT().lectureWords;
  const body = (
    <>
      <span className="min-w-0 flex-1">
        <span className={cn('block font-semibold', quote.to && 'text-brand-700 dark:text-brand-300')}>{quote.time ? t.at(quote.time) : t.title}</span>
        <q className="line-clamp-2 text-muted" dir="auto">{ltr(quote.words)}</q>
      </span>
      {quote.to && <ArrowRight className="size-4 shrink-0 text-brand-700 transition-transform group-hover/said:translate-x-0.5 dark:text-brand-300 rtl:rotate-180 rtl:group-hover/said:-translate-x-0.5" aria-hidden="true" />}
    </>
  );
  const look = cn('group/said flex min-h-11 items-center gap-3 rounded-xl bg-surface-2 px-3 py-2 text-start text-sm leading-snug', className);
  return quote.to ? <Link to={quote.to} replace={replace} onClick={onGo} className={cn(look, 'transition-colors hover:bg-brand-500/10')}>{body}</Link> : <div className={look}>{body}</div>;
};
