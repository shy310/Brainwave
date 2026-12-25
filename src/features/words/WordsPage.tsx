import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router';
import { ChevronRight, Plus } from '@/ui/icons';
import { useI18n } from '@/i18n';
import { useFailed } from '@/lib/useFailed';
import { NoConnection } from '@/ui/NoConnection';
import { heroAction, ToolHero } from '@/ui/PageHeader';
import { Loading } from '@/ui/WaveLoader';
import { lectureRepo, type StudyLecture } from '@/features/lectures/repo';
import { reviewRepo } from '@/features/lectures/reviews';
import type { CardState } from '@shared/srs';
import { knownCount, languageName, listAsLecture, wordsOf } from './lists';
import { ListEditor } from './ListEditor';
import { WORD_TEXTS } from './wordTexts';

/** The student's word lists, and making a new one. */
export default function WordsPage() {
  const { t, locale } = useI18n();
  const tx = WORD_TEXTS[locale];
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const { failed, fail, attempt, retry } = useFailed();
  const [lists, setLists] = useState<StudyLecture[] | null>(null);
  const [states, setStates] = useState<Map<string, CardState>>(new Map());
  const [making, setMaking] = useState(() => params.get('new') === '1');
  useEffect(() => {
    Promise.all([lectureRepo.studyMaterial('all'), reviewRepo.list()]).then(([all, st]) => {
      setStates(st);
      setLists(all.filter((l) => l.flashcards?.words).sort((a, b) => b.created_at.localeCompare(a.created_at)));
    }).catch(fail);
  }, [attempt, fail]);

  if (failed) return <NoConnection onRetry={retry} />;
  const open = making || lists?.length === 0;
  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <ToolHero tool="words" title={tx.title} subtitle={tx.subtitle}
        actions={!open && lists && <button type="button" onClick={() => setMaking(true)} className={heroAction('words')}><Plus className="size-4" aria-hidden="true" />{tx.make}</button>} />
      {!lists && <Loading label={t.common.loading} />}
      {open && (
        <ListEditor tx={tx} onCancel={lists?.length ? () => setMaking(false) : undefined} onSave={async ({ name, lang, pairs }) => {
          const made = await lectureRepo.create({ ...listAsLecture({ name, info: { lang }, pairs, tx, locale }), source: 'text', language: 'auto', status: 'ready' }, { counts: false });
          void navigate(`/words/${made.id}?go=1`);
        }} />
      )}
      {lists && lists.length > 0 && (
        <ul className="space-y-3">
          {lists.map((l) => {
            const pairs = wordsOf(l.flashcards), n = knownCount(l.id, pairs, states);
            return (
              <li key={l.id}>
                <Link to={`/words/${l.id}`} className="group flex items-center gap-4 rounded-[var(--radius-card)] bg-surface p-4 shadow-[var(--shadow-soft)] transition-transform duration-200 active:scale-[0.99] sm:p-5">
                  <span className="min-w-0 flex-1 space-y-2">
                    <span className="block font-display text-lg font-bold [overflow-wrap:anywhere] group-hover:text-brand-700 dark:group-hover:text-brand-300" dir="auto">{l.title}</span>
                    <span className="block text-sm text-muted">{l.flashcards?.words?.spell?.length ? tx.spelling : languageName(l.flashcards!.words!.lang, locale)} · {n === pairs.length ? tx.allKnown : n ? tx.known(n, pairs.length) : tx.count(pairs.length)}</span>
                    <span aria-hidden="true" className="block h-1.5 overflow-hidden rounded-full bg-line"><span className="block h-full rounded-full bg-brand-600 dark:bg-brand-300" style={{ width: `${(100 * n) / Math.max(1, pairs.length)}%` }} /></span>
                  </span>
                  <ChevronRight className="size-5 shrink-0 text-muted rtl:-scale-x-100" aria-hidden="true" />
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
