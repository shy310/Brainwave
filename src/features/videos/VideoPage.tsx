import { NotThere } from '@/ui/NotThere';
import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ReportButton } from '@/ui/ReportButton';
import { PageHeader } from '@/ui/PageHeader';
import { useHideTabBar } from '@/app/chrome';
import { Loading } from '@/ui/WaveLoader';
import { Link, useNavigate, useParams } from 'react-router';
import { Play, Trash2, X } from '@/ui/icons';
import { useI18n } from '@/i18n';
import { Button } from '@/ui/Button';
import { ChatPanel } from '@/features/tutor/ChatPanel';
import { mediaRepo, type Media } from '@/features/media/repo';
import { sceneText, toVideoLesson } from '@shared/videoLesson';
import { SendLink } from '@/ui/SendLink';
import { linkButton } from '@/ui/linkButton';
import { cn } from '@/lib/cn';
import { watched, went } from '@/features/media/place';
import { VideoPlayer } from './VideoPlayer';
import { EXAMPLE_IDS, loadExample } from './examples';
import { KeepCards, RememberButton } from '@/features/media/KeepCards';
import { lessonAsLecture } from '@shared/keep';
import { useLectureQuotes } from '@/features/media/LectureWords';
import { useFailed } from '@/lib/useFailed';
import { NoConnection } from '@/ui/NoConnection';
import { askConfirm } from '@/ui/Confirm';
import { useAuth } from '@/features/auth/AuthProvider';

/** On its own: it knows every tool by name, and that is a lot of text. */
const NowYou = lazy(() => import('./NowYou'));

export default function VideoPage() {
  // Picture and controls fit a phone together.
  useHideTabBar();
  const { id = '' } = useParams();
  const { t, locale } = useI18n();
  const navigate = useNavigate();
  /** Without an account: no questions to Wave, no cards to keep, no reports. */
  const visitor = !useAuth().user;
  const [video, setVideo] = useState<Media | null | undefined>(undefined);
  const [others, setOthers] = useState<{ to: string; title: string }[]>([]);
  const [askScene, setAskScene] = useState<number | null>(null);
  const askRef = useRef<HTMLDivElement>(null);

  const example = EXAMPLE_IDS.includes(id);
  const { failed, failOr, attempt, retry } = useFailed();
  useEffect(() => {
    if (!example) { mediaRepo.get(id).then(setVideo).catch(failOr(() => setVideo(null))); return; }
    let alive = true;
    void loadExample(id, locale).then(({ lesson: script, others: more }) => {
      if (!alive) return;
      setOthers(more);
      setVideo({ id, kind: 'video', title: script.title, origin: { type: 'prompt', label: t.videos.exampleLabel }, locale, script, created_at: '' });
    }).catch(failOr(() => setVideo(null)));
    return () => { alive = false; };
  }, [id, example, locale, t, attempt, failOr]);
  const lesson = useMemo(() => toVideoLesson(video?.script), [video]);

  const sources = useLectureQuotes(video?.origin, useMemo(() => lesson?.scenes.map((s) => s.from) ?? [], [lesson]));

  const context = useCallback(() => {
    const scenes = lesson?.scenes ?? [];
    const s = scenes[askScene ?? 0];
    return {
      mode: 'explain' as const,
      material: {
        kind: 'video' as const,
        title: video?.title ?? '',
        focus: s ? sceneText(s) : '',
        text: scenes.map((sc, i) => `Scene ${i + 1}: ${sceneText(sc)}`).join('\n'),
      },
    };
  }, [video, lesson, askScene]);

  if (failed) return <NoConnection onRetry={retry} />;
  if (video === undefined) return <Loading label={t.common.loading} />;
  if (video === null || !lesson) return <NotThere message={t.videos.notFound} to="/videos" label={t.videos.title} />;

  const remove = async () => {
    if (!(await askConfirm({ message: t.videos.confirmDelete, action: 'delete' }))) return;
    await mediaRepo.remove(id);
    watched.set(id, 0);
    went.remove(id);
    navigate('/videos', { replace: true });
  };

  const cards = lesson.cards ?? [];
  // One main thing to do at the end: remembering comes first, the rest is under the cards.
  const link = cn(linkButton, cards.length ? 'bg-surface text-fg ring-1 ring-inset ring-line hover:bg-surface-2' : 'bg-brand-600 text-white hover:bg-brand-700');
  const { type, ref } = video.origin;
  const next = visitor ? null : example ? <Link to="/videos" className={link}>{t.videos.makeOwn}</Link>
    : type === 'topic' && ref ? <Link to={`/learn/topic/${ref}/quiz`} className={link}>{t.videos.quizTopic}</Link>
    : type === 'lecture' && ref ? <Link to={`/lectures/${ref}`} className={link}>{t.videos.openLecture}</Link> : null;

  return (
    <div className="mx-auto max-w-4xl space-y-5 low:max-w-[max(32rem,calc(177vh-31.5rem))] low:space-y-3">
      <PageHeader compact tool="videos" back={{ to: '/videos', label: t.videos.title }} title={video.title} titleClassName="text-2xl sm:text-3xl"
        subtitle={<span className="text-sm" dir="auto">{video.origin.label}</span>}
        actions={<>
          {example && <SendLink path={`/videos/${id}`} title={video.title} />}
          {!visitor && <ReportButton kind="video" iconOnly text={() => [video.title, ...lesson.scenes.map(sceneText)].join('\n')} />}
          {!example && <Button variant="ghost" size="icon" aria-label={t.videos.delete} onClick={remove}><Trash2 className="size-4" aria-hidden="true" /></Button>}
        </>} />

      <VideoPlayer key={`${id}${video.locale}`} id={example ? `${id}.${video.locale}` : id} lesson={lesson} locale={video.locale} sources={sources} after={cards.length && !visitor ? <RememberButton /> : next}
        onAsk={visitor ? undefined : (i) => { setAskScene(i); requestAnimationFrame(() => askRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })); }} />

      <Suspense fallback={null}><NowYou lesson={lesson} topicId={type === 'topic' ? ref : undefined} example={example ? id : undefined} /></Suspense>

      {cards.length > 0 && !visitor && <KeepCards key={`keep${id}${video.locale}`} cards={cards} from={type === 'lecture' ? ref : undefined} lecture={() => lessonAsLecture(lesson)} locale={video.locale}>{next}</KeepCards>}

      {example && others.length > 0 && (
        <section className="border-t-[1.5px] border-line pt-5">
          <h2 className="mb-2 text-[1.6rem] font-extrabold leading-tight tracking-tight">{t.videos.otherExamples}</h2>
          <div className="grid grid-cols-1 gap-x-8 sm:grid-cols-2">
            {others.map((o) => (
              <Link key={o.to} to={o.to} className="press flex min-h-16 items-center gap-4 rounded-lg border-b-[1.5px] border-line py-3 hover:bg-surface-2">
                <Play className="size-5 shrink-0 text-link" aria-hidden="true" />
                <span className="min-w-0 flex-1 font-semibold" dir="auto">{o.title}</span>
              </Link>
            ))}
          </div>
        </section>
      )}

      {askScene !== null && (
        <section ref={askRef} className="scroll-mt-20 space-y-3 border-t-[1.5px] border-line pt-5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-xl font-extrabold tracking-tight">
              {t.videos.askTitle}: <span className="font-normal text-muted" dir="auto">{lesson.scenes[askScene]?.heading}</span>
            </h2>
            <Button variant="ghost" size="icon" aria-label={t.common.close} onClick={() => setAskScene(null)}>
              <X className="size-4" aria-hidden="true" />
            </Button>
          </div>
          <ChatPanel quick={t.tutor.quick.explain} sessionKey={`bw.videoChat.${id}.${askScene}`} context={context} emptyTitle={t.videos.askEmpty} starters={t.videos.askStarters} />
        </section>
      )}
    </div>
  );
}
