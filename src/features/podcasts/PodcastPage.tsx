import { NotThere } from '@/ui/NotThere';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ReportButton } from '@/ui/ReportButton';
import { Link, useNavigate, useParams } from 'react-router';
import { Download, FileAudio, Play, Trash2, X } from '@/ui/icons';
import { Cover } from '@/features/media/Cover';
import { useI18n } from '@/i18n';
import { saveFile } from '@/lib/share';
import { Alert } from '@/ui/Alert';
import { Loading } from '@/ui/WaveLoader';
import { Button } from '@/ui/Button';
import { BackLink } from '@/features/learn/CoursePage';
import { useHideTabBar } from '@/app/chrome';
import { ChatPanel } from '@/features/tutor/ChatPanel';
import { mediaRepo, type Media } from '@/features/media/repo';
import type { PodcastScript } from '@shared/podcast';
import { VOICE_PAIRS } from '@shared/tts';
import { loadSpeech, useCloudVoices } from '@/features/media/cloudVoice';
import { PodcastPlayer } from './PodcastPlayer';
import { GuestInvite } from './GuestInvite';
import { listened, moments, stood, went } from '@/features/media/place';
import { SendLink } from '@/ui/SendLink';
import { linkButton } from '@/ui/linkButton';
import { cn } from '@/lib/cn';
import { ltr } from '@/ui/ltr';
import { KeepCards, RememberButton } from '@/features/media/KeepCards';
import { episodeAsLecture } from '@shared/keep';
import { useLectureQuotes } from '@/features/media/LectureWords';
import { useFailed } from '@/lib/useFailed';
import { NoConnection } from '@/ui/NoConnection';
import { askConfirm } from '@/ui/Confirm';
import { useAuth } from '@/features/auth/AuthProvider';
import { isExample, loadExample } from './examples';

const scriptText = (p: PodcastScript) =>
  p.lines.map((l) => `${l.chapter ? `\n## ${l.chapter}\n` : ''}${p.hosts[l.speaker]?.name}: ${l.text}`).join('\n').trim();

export default function PodcastPage() {
  // Play is in sight on a phone.
  useHideTabBar();
  const { id = '' } = useParams();
  const { t, locale } = useI18n();
  const navigate = useNavigate();
  const { profile, user } = useAuth();
  /** Without an account: no questions to the hosts, no cards to keep, no reports. */
  const visitor = !user;
  const [episode, setEpisode] = useState<Media<PodcastScript> | null | undefined>(undefined);
  const [others, setOthers] = useState<{ to: string; title: string }[]>([]);
  const [askLine, setAskLine] = useState<number | null>(null);
  const askRef = useRef<HTMLDivElement>(null);
  const cloud = useCloudVoices();
  const [mp3, setMp3] = useState<{ done: number; total: number } | null>(null);
  const [mp3Error, setMp3Error] = useState(false);

  // An "example…" is an episode that comes with the app, so a new student can hear one before making one.
  const example = isExample(id);
  const { failed, failOr, attempt, retry } = useFailed();
  useEffect(() => {
    if (!example) { mediaRepo.get<PodcastScript>(id).then(setEpisode).catch(failOr(() => setEpisode(null))); return; }
    let alive = true;
    void loadExample(id, locale).then(({ script, others: more }) => {
      if (!alive) return;
      setOthers(more);
      setEpisode({ id, kind: 'podcast', title: script.title, origin: { type: 'prompt', label: t.podcasts.exampleLabel }, locale, script, created_at: '' });
    });
    return () => { alive = false; };
  }, [id, example, locale, t, attempt, failOr]);

  const sources = useLectureQuotes(episode?.origin, useMemo(() => episode?.script.lines.map((l) => l.from ?? '') ?? [], [episode]));

  const context = useCallback(() => {
    const p = episode?.script;
    const i = askLine ?? 0;
    const name = (s: number) => p?.hosts[s]?.name ?? '';
    return {
      mode: 'explain' as const,
      material: {
        kind: 'podcast' as const,
        title: episode?.title ?? '',
        focus: (p?.lines.slice(Math.max(0, i - 2), i + 1) ?? []).map((l) => `${name(l.speaker)}: ${l.text}`).join('\n'),
        text: p ? scriptText(p).slice(0, 80_000) : '',
      },
    };
  }, [episode, askLine]);

  if (failed) return <NoConnection onRetry={retry} />;
  if (episode === undefined) return <Loading label={t.common.loading} />;
  if (episode === null) return <NotThere message={t.podcasts.notFound} to="/podcasts" label={t.podcasts.title} />;

  const remove = async () => {
    if (!(await askConfirm({ message: t.podcasts.confirmDelete, action: 'delete' }))) return;
    await mediaRepo.remove(id);
    listened.set(id, 0);
    went.remove(id);
    moments.set(id, []);
    stood.remove(id);
    navigate('/podcasts', { replace: true });
  };

  const download = () => void saveFile(`${episode.title}.txt`, new Blob([`# ${episode.title}\n\n${scriptText(episode.script)}\n`], { type: 'text/plain;charset=utf-8' }));

  // Natural-voice MP3s concatenate cleanly, so the episode is just every line joined.
  const downloadMp3 = async () => {
    const { lines } = episode.script;
    const pair = VOICE_PAIRS[episode.locale];
    setMp3Error(false);
    setMp3({ done: 0, total: lines.length });
    try {
      const parts: Blob[] = [];
      for (let i = 0; i < lines.length; i++) {
        parts.push(await loadSpeech(lines[i].text, pair[lines[i].speaker], lines[i].tone));
        setMp3({ done: i + 1, total: lines.length });
      }
      await saveFile(`${episode.title}.mp3`, new Blob(parts, { type: 'audio/mpeg' }));
    } catch {
      setMp3Error(true);
    } finally {
      setMp3(null);
    }
  };

  const cards = episode.script.cards ?? [];
  // One main thing to do at the end: remembering comes first, the rest is under the cards.
  const link = cn(linkButton, cards.length ? 'press bg-surface-2 text-fg hover:bg-line' : 'bg-brand-600 text-white hover:bg-brand-700');
  const { type, ref } = episode.origin;
  const next = visitor ? null : example ? <Link to="/podcasts" className={link}>{t.podcasts.makeOwn}</Link>
    : type === 'topic' && ref ? <Link to={`/learn/topic/${ref}/quiz`} className={link}>{t.podcasts.quizTopic}</Link>
    : type === 'lecture' && ref ? <Link to={`/lectures/${ref}`} className={link}>{t.podcasts.openLecture}</Link> : null;

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <BackLink to="/podcasts" label={t.podcasts.title} />
      {/* The episode's cover beside its title, the way a podcast app opens one. */}
      <header className="flex items-center gap-4 sm:gap-5">
        <Cover kind="podcast" seed={episode.id} className="w-16 shrink-0 short:hidden rounded-xl sm:w-28 low:w-14" />
        <div className="min-w-0 flex-1 space-y-1 sm:pt-1">
          <h1 className="text-[1.75rem] font-extrabold leading-[1.1] tracking-tight short:text-xl sm:text-[2.2rem]" dir="auto">{episode.title}</h1>
          <p className="text-muted" dir="auto">{episode.origin.label}</p>
        </div>
        {example && <SendLink path={`/podcasts/${id}`} title={episode.title} />}
      </header>

      {mp3Error && <Alert tone="error">{t.podcasts.mp3Failed}</Alert>}

      {askLine !== null && (
        <section ref={askRef} className="scroll-mt-20 space-y-3 border-t-[1.5px] border-line pt-5">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <h2 className="text-xl font-extrabold tracking-tight">{t.podcasts.askTitle}</h2>
              <p className="line-clamp-2 text-sm text-muted" dir="auto">{ltr(episode.script.lines[askLine]?.text ?? '')}</p>
            </div>
            <Button variant="ghost" size="icon" aria-label={t.common.close} onClick={() => setAskLine(null)}>
              <X className="size-4" aria-hidden="true" />
            </Button>
          </div>
          <ChatPanel quick={t.tutor.quick.explain} sessionKey={`bw.podcastChat.${id}.${askLine}`} context={context} emptyTitle={t.podcasts.askEmpty} starters={t.podcasts.askStarters} />
        </section>
      )}

      <PodcastPlayer key={`${id}${episode.locale}`} id={example ? `${id}.${episode.locale}` : id} after={cards.length && !visitor ? <RememberButton /> : next} script={episode.script} locale={episode.locale} title={episode.title} listener={profile?.display_name?.split(' ')[0]} sources={sources}
        onAsk={visitor ? undefined : (i) => { setAskLine(i); requestAnimationFrame(() => askRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })); }} />

      {cards.length > 0 && !visitor && <KeepCards key={`keep${id}${episode.locale}`} cards={cards} from={type === 'lecture' ? ref : undefined} lecture={() => episodeAsLecture(episode.script, episode.locale)} locale={episode.locale}>{next}</KeepCards>}

      {example && others.length > 0 && (
        <section className="border-t-[1.5px] border-line pt-5">
          <h2 className="mb-2 text-[1.6rem] font-extrabold leading-tight tracking-tight">{t.videos.otherExamples}</h2>
          {others.map((o) => (
            <Link key={o.to} to={o.to} className="press flex min-h-16 items-center gap-4 rounded-lg border-b-[1.5px] border-line py-3 hover:bg-surface-2">
              <Play className="size-5 shrink-0 text-link" aria-hidden="true" />
              <span className="min-w-0 flex-1 font-semibold" dir="auto">{o.title}</span>
            </Link>
          ))}
        </section>
      )}

      {!visitor && <GuestInvite episode={id} />}

      <div className="flex flex-wrap items-center gap-1">
        {cloud && (
          <Button variant="secondary" size="sm" icon={<FileAudio className="size-4" />} loading={mp3 !== null} onClick={downloadMp3}>
            {mp3 ? t.podcasts.preparingMp3(mp3.done, mp3.total) : t.podcasts.downloadMp3}
          </Button>
        )}
        <Button variant="ghost" size="icon" aria-label={t.podcasts.downloadScript} title={t.podcasts.downloadScript} onClick={download}>
          <Download className="size-4" aria-hidden="true" />
        </Button>
        {!visitor && <ReportButton kind="podcast" iconOnly text={() => `${episode.title}\n${scriptText(episode.script)}`} />}
        {!example && (
          <Button variant="ghost" size="icon" aria-label={t.podcasts.delete} onClick={remove}>
            <Trash2 className="size-4" aria-hidden="true" />
          </Button>
        )}
      </div>
    </div>
  );
}
