import { useEffect, useMemo, useState } from 'react';
import { ReportButton } from '@/ui/ReportButton';
import { useParams } from 'react-router';
import { useI18n } from '@/i18n';
import { Alert } from '@/ui/Alert';
import { Loading } from '@/ui/Wave';
import { Card } from '@/ui/Card';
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
  if (!item) return <div className="mx-auto max-w-2xl space-y-4"><BackLink to={`/groups/${id}`} label={tg.title} /><Alert tone="error">{tg.notFound}</Alert></div>;

  const { share, group } = item;
  const tabs = (['notes', 'cards', 'quiz'] as const).filter((x) => (x === 'notes' ? share.notes : x === 'cards' ? share.flashcards?.cards.length : share.quiz?.questions.length));
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <BackLink to={`/groups/${id}`} label={group.name} />
      <header>
        <h1 className="text-3xl font-bold" dir="auto">{share.title}</h1>
        <p className="text-sm text-muted" dir="auto">{share.sharer_name}</p>
      </header>
      {tabs.length > 1 && <Segmented<Tab> label={share.title} value={tab} onChange={setTab} options={tabs.map((x) => ({ value: x, label: tg.tabs[x] }))} />}
      {tab === 'notes' && share.notes && <div className="space-y-4"><ReadingTools key={shareId} id={`group.${shareId}`} parts={parts}><NotesView notes={share.notes} /></ReadingTools></div>}
      {tab === 'cards' && share.flashcards && <Card className="p-6"><FlashcardDeck deck={share.flashcards} /></Card>}
      {tab === 'quiz' && share.quiz && <QuizRunner questions={share.quiz.questions} />}
      <ReportButton kind="group" text={() => [share.title, JSON.stringify(share.notes ?? share.flashcards ?? share.quiz)].join('\n')} />
    </div>
  );
}
