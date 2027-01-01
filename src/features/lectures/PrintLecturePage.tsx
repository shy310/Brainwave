import { NotThere } from '@/ui/NotThere';
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router';
import { ArrowLeft, Printer } from '@/ui/icons';
import { useI18n } from '@/i18n';
import { printPage } from '@/lib/share';
import { Button } from '@/ui/Button';
import { Spinner } from '@/ui/Spinner';
import { NotesView } from './NotesView';
import { lectureTitle } from './title';
import { useFailed } from '@/lib/useFailed';
import { NoConnection } from '@/ui/NoConnection';
import { lectureRepo, type Lecture } from './repo';
import { dateLocale } from '@shared/locales';

/**
 * A clean page of a lecture's notes for printing or "Save as PDF". The browser
 * does the layout, so math (KaTeX) and Hebrew right-to-left text come out
 * exactly as on screen.
 */
export default function PrintLecturePage() {
  const { id = '' } = useParams();
  const { t, locale } = useI18n();
  const [lecture, setLecture] = useState<Lecture | null | undefined>(undefined);
  const { failed, failOr, attempt, retry } = useFailed();

  useEffect(() => { lectureRepo.get(id).then(setLecture).catch(failOr(() => setLecture(null))); }, [id, attempt, failOr]);

  // Open the print window once the notes and fonts are on screen.
  useEffect(() => {
    if (!lecture?.notes) return;
    let cancelled = false;
    void document.fonts.ready.then(() => setTimeout(() => { if (!cancelled) printPage(); }, 300));
    return () => { cancelled = true; };
  }, [lecture]);

  if (failed) return <NoConnection onRetry={retry} />;
  if (lecture === undefined) return <p className="flex items-center gap-2 p-6 text-muted"><Spinner className="size-5" />{t.common.loading}</p>;
  if (!lecture?.notes) return <NotThere message={t.lectures.notFound} to="/lectures" label={t.lectures.title} />;

  const title = lectureTitle(lecture, t.lectures.untitled, locale);
  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 py-6 print:max-w-none print:p-0">
      <div className="flex flex-wrap items-center gap-2 print:hidden">
        <Link to={`/lectures/${id}`} className="inline-flex h-9 items-center gap-2 rounded-xl px-3 text-sm font-medium hover:bg-surface-2">
          <ArrowLeft className="size-4 rtl:rotate-180" aria-hidden="true" />{t.common.back}
        </Link>
        <Button size="sm" icon={<Printer className="size-4" />} onClick={() => printPage()}>{t.lectures.share.print}</Button>
        <p className="w-full text-sm text-muted">{t.lectures.share.printHint}</p>
      </div>
      <header className="space-y-1">
        <h1 className="text-title font-extrabold tracking-tight" dir="auto">{title}</h1>
        <p className="text-sm text-muted">{new Date(lecture.created_at).toLocaleDateString(dateLocale(locale), { day: 'numeric', month: 'short', year: 'numeric' })} · BrainWave</p>
      </header>
      <NotesView notes={lecture.notes} />
    </div>
  );
}
