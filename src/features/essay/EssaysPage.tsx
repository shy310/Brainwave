import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { ChevronRight, Plus } from '@/ui/icons';
import { useI18n } from '@/i18n';
import { useFailed } from '@/lib/useFailed';
import { Button } from '@/ui/Button';
import { LiveWave } from '@/ui/LiveWave';
import { NoConnection } from '@/ui/NoConnection';
import { BackLink } from '@/ui/PageHeader';
import { Loading } from '@/ui/Wave';
import { countWords, newEssay, newPoint, textOf, type Essay } from '@shared/essay';
import { ESSAY_TEXTS } from './essayTexts';
import { essays } from './plans';

/** The student's essays, and starting one. */
export default function EssaysPage() {
  const { t, locale } = useI18n();
  const tx = ESSAY_TEXTS[locale];
  const navigate = useNavigate();
  const { failed, fail, attempt, retry } = useFailed();
  const [list, setList] = useState<Essay[] | null>(null);
  useEffect(() => { essays.list().then(setList).catch(fail); }, [attempt, fail]);

  const open = (e: Essay) => { essays.save(e); void navigate(`/essays/${e.id}`); };
  const sample = list?.find((e) => e.example);
  const look = () => {
    if (sample) { void navigate(`/essays/${sample.id}`); return; }
    const { points, ...rest } = tx.sample;
    open(newEssay(crypto.randomUUID(), { ...rest, points: points.map(newPoint), example: true }));
  };

  if (failed) return <NoConnection onRetry={retry} />;
  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <BackLink to="/tutor" label={t.tutor.title} />
      <header className="flex items-center gap-4">
        <LiveWave expression="thinking" size={72} className="shrink-0" />
        <div className="min-w-0"><h1 className="font-display text-2xl font-bold sm:text-3xl">{tx.title}</h1><p className="text-muted">{tx.subtitle}</p></div>
      </header>
      {!list ? <Loading label={t.common.loading} /> : (
        <>
          <div className="flex flex-wrap gap-2">
            <Button size="lg" icon={<Plus className="size-5" />} onClick={() => open(newEssay(crypto.randomUUID()))}>{tx.make}</Button>
            {!sample && <Button size="lg" variant="ghost" onClick={look}>{tx.example}</Button>}
          </div>
          {list.length === 0 ? <p className="text-muted">{tx.empty}</p> : (
            <ul className="space-y-3">
              {list.map((e) => {
                const words = countWords(textOf(e)), points = e.points.filter((p) => p.text.trim()).length;
                return (
                  <li key={e.id}>
                    <Link to={`/essays/${e.id}`} className="group flex items-center gap-4 rounded-[var(--radius-card)] bg-surface p-4 shadow-[var(--shadow-soft)] transition-transform duration-200 active:scale-[0.99] sm:p-5">
                      <span className="min-w-0 flex-1 space-y-1">
                        <bdi className="block font-display text-lg font-bold [overflow-wrap:anywhere] group-hover:text-brand-700 dark:group-hover:text-brand-300">{e.question.trim() || tx.untitled}</bdi>
                        <span className="block text-sm text-muted">{[e.example && tx.exampleTag, tx.points(points), words > 0 && tx.words(words)].filter(Boolean).join(' · ')}</span>
                      </span>
                      <ChevronRight className="size-5 shrink-0 text-muted rtl:-scale-x-100" aria-hidden="true" />
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
          {list.length > 0 && essays.onDevice() && <p className="text-sm text-muted">{tx.onDevice}</p>}
        </>
      )}
    </div>
  );
}
