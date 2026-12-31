import { useEffect, useState } from 'react';
import { localDay } from '@shared/activity';
import { nextExam, type Exam } from '@shared/exam';
import { examRepo } from '@/features/exams/examRepo';
import { went } from '@/features/media/place';

export interface OpenMedia { kind: 'video' | 'podcast'; id: string; title: string; leftMs: number }

/** A video or podcast that was stopped halfway in the last days; undefined while that isn't known yet. */
export const useOpenMedia = (): OpenMedia | null | undefined => {
  const [open, setOpen] = useState<OpenMedia | null>();
  useEffect(() => {
    const found = went.open()[0];
    if (!found || Date.now() - found.went.when > 5 * 86_400_000) { setOpen(null); return; }
    let on = true;
    import('@/features/media/repo').then(({ mediaRepo }) => mediaRepo.list(found.went.kind)).then((all) => {
      const m = all.find((x) => x.id === found.id);
      if (on) setOpen(m ? { kind: m.kind, id: m.id, title: m.title, leftMs: found.went.leftMs } : null);
    }).catch(() => { if (on) setOpen(null); /* one step less */ });
    return () => { on = false; };
  }, []);
  return open;
};

/** The next exam, when it's at most this many days away; undefined while that isn't known yet. */
export const useNextExam = (within: number): Exam | null | undefined => {
  const [exam, setExam] = useState<Exam | null>();
  useEffect(() => {
    examRepo.list().then((all) => {
      const e = nextExam(all, localDay());
      setExam(e && daysTo(e) <= within ? e : null);
    }).catch(() => setExam(null));
  }, [within]);
  return exam;
};
export const daysTo = (e: Exam) => Math.round((Date.parse(e.date) - Date.parse(localDay())) / 86_400_000);
