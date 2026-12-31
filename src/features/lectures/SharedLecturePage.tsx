import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router';
import { Printer } from '@/ui/icons';
import { useI18n } from '@/i18n';
import { printPage } from '@/lib/share';
import { Alert } from '@/ui/Alert';
import { Loading } from '@/ui/WaveLoader';
import { Button } from '@/ui/Button';
import { Logo } from '@/ui/Logo';
import { LanguageToggle } from '@/app/LanguageToggle';
import { FlashcardDeck } from './Flashcards';
import { NotesView } from './NotesView';
import { ReadingTools } from '@/features/reading/ReadingTools';
import { notesParts } from '@/features/reading/parts';
import { lectureTitle } from './title';
import { useFailed } from '@/lib/useFailed';
import { NoConnection } from '@/ui/NoConnection';
import { lectureRepo, type SharedLecture } from './repo';

/** Notes someone shared with a link. Anyone can open it; no sign-in. */
export default function SharedLecturePage() {
  const { token = '' } = useParams();
  const { t, locale } = useI18n();
  const [lecture, setLecture] = useState<SharedLecture | null | undefined>(undefined);
  const { failed, failOr, attempt, retry } = useFailed();

  const parts = useMemo(() => (lecture?.notes ? notesParts(lecture.notes, locale) : []), [lecture?.notes, locale]);

  useEffect(() => { lectureRepo.getShared(token).then(setLecture).catch(failOr(() => setLecture(null))); }, [token, attempt, failOr]);

  return (
    <div className="min-h-dvh bg-ground pb-6 print:bg-white print:pb-0">
      {/* For whoever got the link, not for a search engine. The same is said in vercel.json, for engines that run no code. */}
      <meta name="robots" content="noindex" />
      <header className="bg-bg/80 print:hidden">
        <div className="mx-auto flex h-16 max-w-3xl items-center gap-3 px-4">
          <Link to="/" aria-label="BrainWave"><Logo /></Link>
          <div className="ms-auto"><LanguageToggle /></div>
        </div>
      </header>
      <main id="main" className="mx-auto max-w-3xl rounded-[1.75rem] bg-surface p-5 sm:p-9 space-y-6 print:p-0 max-sm:mx-3">
        {failed && <NoConnection onRetry={retry} hint={t.errors.noConnectionShared} />}
        {!failed && lecture === undefined && <Loading label={t.common.loading} />}
        {lecture === null && <Alert tone="error">{t.lectures.share.notFound}</Alert>}
        {lecture && (
          <>
            <header className="space-y-1">
              <p className="text-sm font-medium text-link">{t.lectures.share.madeWith}</p>
              <h1 className="text-3xl font-extrabold tracking-tight" dir="auto">{lectureTitle(lecture, t.lectures.untitled, locale)}</h1>
            </header>
            <ReadingTools id={`shared.${token}`} parts={parts}><NotesView notes={lecture.notes} /></ReadingTools>
            {lecture.flashcards && lecture.flashcards.cards.length > 0 && (
              <section className="space-y-4 border-t-[1.5px] border-line pt-5 print:hidden">
                <h2 className="text-xl font-extrabold tracking-tight">{t.lectures.tabsView.cards}</h2>
                <FlashcardDeck deck={lecture.flashcards} />
              </section>
            )}
            <div className="flex flex-wrap gap-2 print:hidden">
              <Button variant="secondary" icon={<Printer className="size-4" />} onClick={() => printPage()}>{t.lectures.share.print}</Button>
              <Link to="/signin" className="inline-flex h-11 items-center rounded-xl bg-brand-600 px-4 text-sm font-medium text-white hover:bg-brand-700">{t.lectures.share.tryIt}</Link>
            </div>
          </>
        )}
      </main>
    </div>
  );
}
