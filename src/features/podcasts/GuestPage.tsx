import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { ChevronRight, Plus } from '@/ui/icons';
import { useI18n } from '@/i18n';
import { useFailed } from '@/lib/useFailed';
import { cn } from '@/lib/cn';
import { linkButton } from '@/ui/linkButton';
import { NoConnection } from '@/ui/NoConnection';
import { NotThere } from '@/ui/NotThere';
import { BackLink } from '@/ui/PageHeader';
import { Loading } from '@/ui/WaveLoader';
import { lectureRepo, type LectureSummary } from '@/features/lectures/repo';
import { lectureTitle } from '@/features/lectures/title';
import { GUEST_TEXTS } from './guestTexts';
import { HostFace } from './HostFace';
import { Interview } from './Interview';
import { useGuestSource } from './useGuestSource';

/** "You're the guest": a host who knows nothing about it interviews the student. */
export default function GuestPage() {
  const { t, locale } = useI18n();
  const tx = GUEST_TEXTS[locale];
  const { from, picked, loading, missing, failed, retry } = useGuestSource();
  if (failed) return <NoConnection onRetry={retry} />;
  if (loading) return <Loading label={t.common.loading} />;
  if (picked && (missing || !from)) return <NotThere message={t.lectures.notFound} to="/podcasts/guest" label={tx.title} />;
  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <BackLink to={from?.back ?? '/podcasts'} label={from?.title ?? t.podcasts.title} />
      {from ? <Interview key={`${from.key}.${locale}`} from={from} /> : <Pick />}
    </div>
  );
}

/** Nothing was picked yet: the student's lectures. */
const Pick = () => {
  const { t, locale } = useI18n();
  const tx = GUEST_TEXTS[locale];
  const [list, setList] = useState<LectureSummary[] | null>(null);
  const { failed, fail, attempt, retry } = useFailed();
  useEffect(() => { lectureRepo.list().then((all) => setList(all.filter((l) => l.status === 'ready'))).catch(fail); }, [attempt, fail]);
  if (failed) return <NoConnection onRetry={retry} />;
  const example = <Link to="/podcasts/guest?episode=example" className={cn(linkButton, list?.length ? 'text-brand-700 hover:bg-surface-2 dark:text-brand-300' : 'bg-surface text-fg ring-1 ring-inset ring-line hover:bg-surface-2')}>{tx.tryExample}</Link>;
  return (
    <>
      <header className="flex items-center gap-4">
        <HostFace host={0} talks speaking={false} className="size-20 shrink-0" />
        <div className="min-w-0"><h1 className="font-display text-2xl font-bold sm:text-3xl">{tx.title}</h1><p className="text-muted">{tx.openBody}</p></div>
      </header>
      {!list ? <Loading label={t.common.loading} /> : list.length ? (
        <section className="space-y-3">
          <div><h2 className="font-display text-xl font-bold">{tx.pick}</h2><p className="text-muted">{tx.pickBody}</p></div>
          <ul className="space-y-2">
            {list.slice(0, 30).map((l) => (
              <li key={l.id}>
                <Link to={`/podcasts/guest?lecture=${l.id}`} className="group flex min-h-14 items-center gap-3 rounded-2xl bg-surface px-4 py-3 shadow-[var(--shadow-soft)] transition-transform duration-150 active:scale-[0.99]">
                  <bdi className="min-w-0 flex-1 font-semibold [overflow-wrap:anywhere] group-hover:text-brand-700 dark:group-hover:text-brand-300">{lectureTitle(l, t.lectures.untitled, locale)}</bdi>
                  <ChevronRight className="size-5 shrink-0 text-muted rtl:-scale-x-100" aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
          {example}
        </section>
      ) : (
        <section className="space-y-3">
          <p>{tx.none}</p>
          <div className="flex flex-wrap gap-2">
            <Link to="/lectures/new" className={cn(linkButton, 'bg-brand-600 text-white hover:bg-brand-700')}><Plus className="size-4" aria-hidden="true" />{tx.add}</Link>
            {example}
          </div>
        </section>
      )}
    </>
  );
};
