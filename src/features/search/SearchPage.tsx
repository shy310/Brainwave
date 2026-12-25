import { Fragment, useDeferredValue, useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { useFailed } from '@/lib/useFailed';
import { NoConnection, PartFailed } from '@/ui/NoConnection';
import { ToolHero } from '@/ui/PageHeader';
import { Loading } from '@/ui/WaveLoader';
import { Link, useSearchParams } from 'react-router';
import { FileText, Search, Sparkles } from '@/ui/icons';
import { ltr } from '@/ui/ltr';
import { otherKeyboards } from '@shared/keyboard';
import { useI18n } from '@/i18n';
import { useAuth } from '@/features/auth/AuthProvider';
import { mediaRepo, type Media } from '@/features/media/repo';
import { TOOL_META, type Tool } from '@/ui/tools';
import { linkButton } from '@/ui/linkButton';
import { FIND_TEXTS } from './findTexts';
import { easyToMiss, findTools, fit } from './finds';
import type { TopicHit } from './topics';
import { ExampleLectureButton } from '@/features/lectures/ExampleLecture';
import { callAi } from '@/lib/api';
import { useAiError } from '@/lib/useAiError';
import { Alert } from '@/ui/Alert';
import { Button } from '@/ui/Button';
import { Card } from '@/ui/Card';
import { Input } from '@/ui/Field';
import { Shimmer } from '@/ui/Feedback';
import { lectureRepo } from '@/features/lectures/repo';
import { formatTime } from '@/features/lectures/audio';
import { highlights, search, type AskLecturesOutput, type Hit, type SearchableLecture } from '@shared/search';

const ASK_PASSAGES = 8;

const Marked = ({ text, query }: { text: string; query: string }) => {
  const ranges = highlights(text, query);
  if (!ranges.length) return <>{text}</>;
  let last = 0;
  return (
    <>
      {ranges.map(([a, b], i) => {
        const before = text.slice(last, a);
        last = b;
        return <Fragment key={i}>{before}<mark className="rounded bg-accent-300/60 px-0.5 text-inherit dark:bg-accent-500/40">{text.slice(a, b)}</mark></Fragment>;
      })}
      {text.slice(last)}
    </>
  );
};

/** One thing that can be opened: a tool, a topic, something the student made. */
const Row = ({ to, tool, title, body }: { to: string; tool: Tool; title: string; body: string }) => {
  const Icon = TOOL_META[tool].icon;
  return (
    <li className="border-b-[1.5px] border-line">
      <Link to={to} className="group flex min-h-16 items-center gap-3.5 rounded-md py-2.5 text-start">
        <Icon className="size-6 shrink-0 text-link" aria-hidden="true" />
        <span className="min-w-0 leading-snug"><span className="block font-semibold group-hover:text-link" dir="auto">{title}</span><span className="block text-[14.5px] text-muted" dir="auto">{body}</span></span>
      </Link>
    </li>
  );
};
const Rows = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <section>
    <h2 className="text-xl font-extrabold">{title}</h2>
    <ul className="mt-2 border-t-[1.5px] border-line">{children}</ul>
  </section>
);
/** Rows of one kind: fewer when the lectures have something too, so that stays near. */
const MOST = 4, FEW = 2;

const hitLink = (h: Hit) => `/lectures/${h.lectureId}${h.kind === 'transcript' && h.start !== undefined ? `?t=${Math.floor(h.start)}` : ''}`;

/** One place to find anything: tools, topics, what the student made, and every word in their lectures. A question can be answered from those, with sources. */
export default function SearchPage() {
  const { t, locale } = useI18n();
  const ts = t.search, tf = FIND_TEXTS[locale];
  const { profile } = useAuth();
  const toMessage = useAiError();
  const [params, setParams] = useSearchParams();
  const [query, setQuery] = useState(params.get('q') ?? '');
  const deferred = useDeferredValue(query);
  const [lectures, setLectures] = useState<SearchableLecture[] | null>(null);
  const [answer, setAnswer] = useState<{ q: string; out: AskLecturesOutput; sources: Hit[] } | null>(null);
  const [asking, setAsking] = useState(false);
  const [error, setError] = useState('');
  const input = useRef<HTMLInputElement>(null);

  const { failed, fail, attempt, retry } = useFailed();
  useEffect(() => { lectureRepo.searchable().then(setLectures).catch(fail); }, [attempt, fail]);
  // Topics and saved media come when they come: the tools can be found at once, also without internet.
  const [findTopics, setFindTopics] = useState<((q: string) => TopicHit[]) | null>(null);
  const [media, setMedia] = useState<Omit<Media, 'script'>[]>([]);
  const grade = profile?.grade;
  useEffect(() => { void import('./topics').then((m) => setFindTopics(() => (q: string) => m.searchTopics(q, locale, grade, MOST))).catch(() => {}); }, [locale, grade]);
  const saved = useFailed();
  const { fail: mediaFailed, attempt: mediaAttempt } = saved;
  useEffect(() => { for (const kind of ['video', 'podcast'] as const) mediaRepo.list(kind).then((l) => setMedia((m) => [...m.filter((x) => x.kind !== kind), ...l])).catch(mediaFailed); }, [mediaAttempt, mediaFailed]);
  // Keep the query in the address, so Back returns to the same results.
  // This page stays on screen while the next one downloads. By then the address belongs to that page:
  // writing the query into it would throw away the moment (?t=95) the student just opened.
  const home = useRef(window.location.pathname);
  useEffect(() => {
    const id = setTimeout(() => {
      const q = deferred.trim();
      if (window.location.pathname !== home.current || (new URLSearchParams(window.location.search).get('q') ?? '') === q) return;
      setParams(q ? { q } : {}, { replace: true });
    }, 300);
    return () => clearTimeout(id);
  }, [deferred, setParams]);

  const typed = deferred.trim();
  /** Everything found for some words. */
  const { asked, hits, tools, topics, mine } = useMemo(() => {
    const look = (q: string) => {
      const hits = lectures && q ? search(lectures, q) : [], most = hits.length ? FEW : MOST;
      /** What the student made, by its name. */
      const mine = q ? [
        ...(lectures ?? []).map((l) => ({ to: `/lectures/${l.id}`, tool: 'lectures' as Tool, title: l.title, body: tf.kind.lecture })),
        ...media.map((m) => ({ to: `/${m.kind}s/${m.id}`, tool: `${m.kind}s` as Tool, title: m.title, body: tf.kind[m.kind] })),
      ].map((x) => ({ ...x, score: x.title ? fit(q, x.title, '') : 0 })).filter((x) => x.score).sort((a, b) => b.score - a.score).slice(0, MOST) : [];
      return { asked: q, hits, tools: q ? findTools(q, locale, most) : [], topics: q && findTopics ? findTopics(q).slice(0, most) : [], mine };
    };
    const any = (r: ReturnType<typeof look>) => r.hits.length + r.tools.length + r.topics.length + r.mine.length > 0;
    const first = look(typed);
    if (any(first)) return first;
    // Nothing at all: the keyboard may still have been in the other language.
    for (const q of otherKeyboards(typed, locale)) { const r = look(q); if (any(r)) return r; }
    return first;
  }, [typed, lectures, media, findTopics, locale, tf]);
  const others = tools.length + topics.length + mine.length;
  const titles = useMemo(() => new Map(lectures?.map((l) => [l.id, l.title || t.lectures.untitled]) ?? []), [lectures, t]);

  const ask = async (e?: FormEvent) => {
    e?.preventDefault();
    const q = asked !== typed ? asked : query.trim();
    if (!q || !hits.length) return;
    const sources = hits.slice(0, ASK_PASSAGES);
    setAsking(true);
    setError('');
    try {
      const out = await callAi<AskLecturesOutput>('askLectures', {
        question: q.slice(0, 500),
        passages: sources.map((h, i) => ({ n: i + 1, lecture: (titles.get(h.lectureId) ?? '').slice(0, 200), text: h.text.slice(0, 1500) })),
      });
      setAnswer({ q, out, sources });
    } catch (err) {
      setError(toMessage(err) || t.auth.errors.generic);
    } finally { setAsking(false); }
  };

  // [2] in the answer becomes a link to that passage.
  const withCitations = (text: string, sources: Hit[]) => text.split(/(\[\d+\])/g).map((part, i) => {
    const n = /^\[(\d+)\]$/.exec(part)?.[1];
    const h = n ? sources[Number(n) - 1] : undefined;
    return h ? (
      <Link key={i} to={hitLink(h)} className="mx-0.5 inline-flex h-5 min-w-5 items-center justify-center rounded-md bg-brand-500/12 px-1 align-[0.1em] text-xs font-semibold text-brand-700 hover:bg-brand-500/20 dark:text-brand-300"
        aria-label={`${t.search.sources} ${n}: ${titles.get(h.lectureId)}`}>{n}</Link>
    ) : <Fragment key={i}>{ltr(part)}</Fragment>;
  });

  // Opening a result before the address caught up (it waits 300ms after typing) would lose the query
  // on Back: write it into this history entry first. Kept out of the router so the new page's
  // navigation isn't interrupted.
  const keepQuery = (e: React.MouseEvent) => {
    const q = query.trim();
    if (!q || params.get('q') === q || !(e.target as Element).closest('a')) return;
    const url = new URL(window.location.href);
    url.searchParams.set('q', q);
    window.history.replaceState(window.history.state, '', url);
  };

  return (
    <div className="mx-auto max-w-2xl space-y-5" onClickCapture={keepQuery}>
      <ToolHero tool="search" back={{ to: '/', label: t.nav.home }} title={ts.title} subtitle={ts.subtitle} />

      <form onSubmit={ask} role="search" className="space-y-2">
        <div className="relative">
          <Search className="pointer-events-none absolute start-3.5 top-1/2 size-5 -translate-y-1/2 text-muted" aria-hidden="true" />
          <Input ref={input} type="search" autoFocus data-first-field aria-label={ts.title} placeholder={ts.placeholder} value={query} dir="auto"
            onChange={(e) => { setQuery(e.target.value); setAnswer(null); }} className="h-13 ps-11 text-base" />
        </div>
        {!query.trim() && <p className="px-1 text-sm text-muted">{tf.hint}</p>}
        {hits.length > 0 && (
          <Button type="submit" loading={asking} icon={<Sparkles className="size-4" />}>{ts.ask}</Button>
        )}
      </form>

      {error && <Alert tone="error">{error}</Alert>}
      {asking && <Card className="p-5 text-muted"><Shimmer text={ts.asking} /></Card>}
      {answer && !asking && (
        <Card className="space-y-3 border-brand-200 p-5 animate-pop-in dark:border-brand-800" aria-live="polite">
          <h2 className="flex items-center gap-2 font-semibold"><Sparkles className="size-4 text-brand-700 dark:text-brand-300" aria-hidden="true" />{ts.answer}</h2>
          {!answer.out.found && <p className="text-sm font-medium text-muted">{ts.notFound}</p>}
          <p className="whitespace-pre-wrap leading-relaxed" dir="auto">{withCitations(answer.out.answer, answer.sources)}</p>
          {answer.out.cited.length > 0 && (
            <div className="space-y-1.5 border-t border-line pt-3">
              <p className="text-sm font-semibold text-muted">{ts.sources}</p>
              <ol className="space-y-1 text-sm">
                {answer.out.cited.map((n) => {
                  const h = answer.sources[n - 1];
                  return h && (
                    <li key={n}>
                      <Link to={hitLink(h)} className="flex gap-2 rounded-lg px-1 py-0.5 hover:bg-surface-2">
                        <span className="font-semibold text-brand-700 dark:text-brand-300">{n}</span>
                        <span className="min-w-0 truncate" dir="auto">{titles.get(h.lectureId)}{h.start !== undefined ? ` · ${formatTime(h.start)}` : ` · ${ts.inNotes}`}</span>
                      </Link>
                    </li>
                  );
                })}
              </ol>
            </div>
          )}
        </Card>
      )}

      <p role="status" className="sr-only">{asked ? `${asked !== typed ? `${tf.keyboard(asked)} ` : ''}${ts.results(others + hits.length)}` : ''}</p>
      {asked !== typed && <p className="rounded-2xl bg-surface-2 px-4 py-3 text-sm font-medium">{tf.keyboard(asked)}</p>}
      {!query.trim() && <Rows title={tf.missed}>{easyToMiss(locale).map((x) => <Row key={x.id} {...x} />)}</Rows>}
      {mine.length > 0 && <Rows title={tf.mine}>{mine.map((x) => <Row key={x.to} {...x} />)}</Rows>}
      {tools.length > 0 && <Rows title={tf.tools}>{tools.map((x) => <Row key={x.id} {...x} />)}</Rows>}
      {topics.length > 0 && <Rows title={tf.topics}>{topics.map((x) => <Row key={x.id} to={`/learn/topic/${x.id}`} tool="learn" title={x.title} body={`${t.subjects[x.subject]} · ${t.bands[x.band]}`} />)}</Rows>}
      {asked && saved.failed && !failed && <PartFailed onRetry={saved.retry} />}
      {asked && lectures && !saved.failed && !others && !hits.length && (
        <div className="space-y-3 rounded-2xl bg-surface-2 p-4">
          <p className="font-semibold">{tf.nothing(asked)}</p>
          <Link to="/tutor" className={`${linkButton} border border-line bg-surface hover:bg-surface-2`}>{tf.tryTutor}</Link>
        </div>
      )}

      {failed && !lectures && <NoConnection onRetry={retry} />}
      {!lectures && !failed && <Loading label={t.common.loading} />}
      {lectures?.length === 0 && !others && (
        <Alert>
          <p>{ts.empty}</p>
          <div className="mt-3"><ExampleLectureButton onAdded={() => { retry(); input.current?.focus(); }} /></div>
        </Alert>
      )}

      {asked && lectures && lectures.length > 0 && (hits.length > 0 || others > 0) && (
        <section className="space-y-2">
          <h2 className="px-1 font-display text-lg font-bold">{tf.lectures}</h2>
          <p className="px-1 text-sm text-muted">{hits.length ? ts.results(hits.length) : ts.none(asked)}</p>
          <ul className="space-y-2">
            {hits.map((h, i) => (
              <li key={`${h.lectureId}-${h.kind}-${h.start ?? i}-${i}`}>
                <Link to={hitLink(h)} className="pressable lift block rounded-[var(--radius-card)] border border-line bg-surface p-4 shadow-[var(--shadow-soft)]">
                  <span className="flex items-center gap-2 text-xs font-medium text-muted">
                    <span className="truncate font-semibold text-fg" dir="auto">{titles.get(h.lectureId)}</span>
                    <span aria-hidden="true">·</span>
                    {h.kind === 'transcript' && h.start !== undefined
                      ? <span className="shrink-0 tabular-nums text-brand-700 dark:text-brand-300">{ts.at(formatTime(h.start))}</span>
                      : <span className="flex shrink-0 items-center gap-1"><FileText className="size-3" aria-hidden="true" />{ts.inNotes}</span>}
                  </span>
                  <span className="mt-1 line-clamp-3 block text-sm leading-relaxed" dir="auto"><Marked text={h.text} query={asked} /></span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
