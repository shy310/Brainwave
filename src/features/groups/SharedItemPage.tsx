import { NotThere } from '@/ui/NotThere';
import { useEffect, useMemo, useState } from 'react';
import { ReportButton } from '@/ui/ReportButton';
import { Link, useNavigate, useParams } from 'react-router';
import { cn } from '@/lib/cn';
import { Users } from '@/ui/icons';
import { linkButton } from '@/ui/linkButton';
import { FINGER_TEXTS } from '@/features/game/fingerTexts';
import { canPlay } from '@/features/game/fingers';
import { useI18n } from '@/i18n';
import { Loading } from '@/ui/WaveLoader';
import { Segmented } from '@/ui/Segmented';
import { BackLink } from '@/features/learn/CoursePage';
import { QuizRunner } from '@/features/learn/QuizRunner';
import { FlashcardDeck } from '@/features/lectures/Flashcards';
import { NotesView } from '@/features/lectures/NotesView';
import { ReadingTools } from '@/features/reading/ReadingTools';
import { notesParts } from '@/features/reading/parts';
import { useFailed } from '@/lib/useFailed';
import { NoConnection } from '@/ui/NoConnection';
import { groupsRepo, type Group, type Share } from './groupsRepo';

type Tab = 'notes' | 'cards' | 'quiz';

/** Notes, flashcards and a quiz a group member shared. */
export default function SharedItemPage() {
  const { id = '', shareId = '' } = useParams();
  const navigate = useNavigate();
  const { t, locale } = useI18n();
  const tg = t.groups;
  const [item, setItem] = useState<{ group: Group; share: Share } | null | undefined>(undefined);
  const { failed, failOr, attempt, retry } = useFailed();
  const [tab, setTab] = useState<Tab>('notes');

  const notes = item?.share.notes;
  const parts = useMemo(() => (notes ? notesParts(notes, locale) : []), [notes, locale]);

  useEffect(() => {
    groupsRepo.get(id).then((d) => {
      const share = d?.shares.find((s) => s.id === shareId);
      setItem(d && share ? { group: d.group, share } : null);
      if (share && !share.notes) setTab(share.flashcards ? 'cards' : 'quiz');
    }).catch(failOr(() => setItem(null)));
  }, [id, shareId, attempt, failOr]);

  if (failed) return <NoConnection onRetry={retry} />;
  if (item === undefined) return <Loading label={t.common.loading} />;
  if (!item) return <NotThere message={tg.notFound} to={`/groups/${id}`} label={tg.title} />;

  const { share, group } = item;
  const tabs = (['notes', 'cards', 'quiz'] as const).filter((x) => (x === 'notes' ? share.notes : x === 'cards' ? share.flashcards?.cards.length : share.quiz?.questions.length));
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <BackLink to={`/groups/${id}`} label={group.name} />
      <header>
        <h1 className="text-[2rem] font-extrabold leading-[1.08] tracking-tight sm:text-[2.6rem]" dir="auto">{share.title}</h1>
        <p className="text-muted" dir="auto">{share.sharer_name}</p>
      </header>
      {tabs.length > 1 && <Segmented<Tab> label={share.title} value={tab} onChange={setTab} options={tabs.map((x) => ({ value: x, label: tg.tabs[x] }))} />}
      {tab === 'notes' && share.notes && <div className="space-y-4"><ReadingTools key={shareId} id={`group.${shareId}`} parts={parts}><NotesView notes={share.notes} /></ReadingTools></div>}
      {tab === 'cards' && share.flashcards && <FlashcardDeck deck={share.flashcards} />}
      {tab === 'quiz' && share.quiz && <QuizRunner questions={share.quiz.questions} onLeave={() => (tabs[0] === 'quiz' ? void navigate(`/groups/${id}`) : setTab(tabs[0]))} />}
      {/* A quiz begins at once and has the screen for itself; when it is all that was shared, this stays beside it. */}
      {canPlay(share.quiz?.questions) && <Link data-stay={tabs.length === 1 || undefined} to={`/play/fingers?group=${id}&share=${shareId}`} className={cn(linkButton, 'mx-auto flex w-fit press bg-surface-2 text-fg hover:bg-line')}><Users className="size-4" aria-hidden="true" />{FINGER_TEXTS[locale].link}</Link>}
      <ReportButton kind="group" text={() => [share.title, JSON.stringify(share.notes ?? share.flashcards ?? share.quiz)].join('\n')} />
    </div>
  );
}
