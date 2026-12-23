import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { Download, FileAudio, Trash2, X } from '@/ui/icons';
import { Cover } from '@/features/media/Cover';
import { useI18n } from '@/i18n';
import { Alert } from '@/ui/Alert';
import { Loading } from '@/ui/Wave';
import { Button } from '@/ui/Button';
import { Card } from '@/ui/Card';
import { BackLink } from '@/features/learn/CoursePage';
import { ChatPanel } from '@/features/tutor/ChatPanel';
import { mediaRepo, type Media } from '@/features/media/repo';
import type { PodcastScript } from '@shared/podcast';
import { VOICE_PAIRS } from '@shared/tts';
import { loadSpeech, useCloudVoices } from '@/features/media/cloudVoice';
import { PodcastPlayer } from './PodcastPlayer';
import { listened } from '@/features/media/place';
import { linkButton } from '@/ui/linkButton';
import { cn } from '@/lib/cn';
import { askConfirm } from '@/ui/Confirm';
import { useAuth } from '@/features/auth/AuthProvider';

const scriptText = (p: PodcastScript) =>
  p.lines.map((l) => `${l.chapter ? `\n## ${l.chapter}\n` : ''}${p.hosts[l.speaker]?.name}: ${l.text}`).join('\n').trim();

export default function PodcastPage() {
  const { id = '' } = useParams();
  const { t, locale } = useI18n();
  const navigate = useNavigate();
  const { profile } = useAuth();
  const [episode, setEpisode] = useState<Media<PodcastScript> | null | undefined>(undefined);
  const [askLine, setAskLine] = useState<number | null>(null);
  const askRef = useRef<HTMLDivElement>(null);
  const cloud = useCloudVoices();
  const [mp3, setMp3] = useState<{ done: number; total: number } | null>(null);
  const [mp3Error, setMp3Error] = useState(false);

  // "example" is an episode that comes with the app, so a new student can hear one before making one.
  const example = id === 'example';
  useEffect(() => {
    if (!example) { mediaRepo.get<PodcastScript>(id).then(setEpisode).catch(() => setEpisode(null)); return; }
    let alive = true;
    void import('@shared/examples/podcasts').then(({ PODCAST_EXAMPLES }) => {
      const script = PODCAST_EXAMPLES[locale];
      if (alive) setEpisode({ id, kind: 'podcast', title: script.title, origin: { type: 'prompt', label: t.podcasts.exampleLabel }, locale, script, created_at: '' });
    });
    return () => { alive = false; };
  }, [id, example, locale, t]);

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

  if (episode === undefined) return <Loading label={t.common.loading} />;
  if (episode === null) return <Alert tone="error">{t.podcasts.notFound}</Alert>;

  const remove = async () => {
    if (!(await askConfirm({ message: t.podcasts.confirmDelete, action: 'delete' }))) return;
    await mediaRepo.remove(id);
    listened.set(id, 0);
    navigate('/podcasts', { replace: true });
  };

  const download = () => {
    const url = URL.createObjectURL(new Blob([`# ${episode.title}\n\n${scriptText(episode.script)}\n`], { type: 'text/plain;charset=utf-8' }));
    const a = Object.assign(document.createElement('a'), { href: url, download: `${episode.title}.txt` });
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  // Natural-voice MP3s concatenate cleanly, so the episode is just every line joined.
  const downloadMp3 = async () => {
    const { lines } = episode.script;
    const pair = VOICE_PAIRS[episode.locale];
    setMp3Error(false);
    setMp3({ done: 0, total: lines.length });
    try {
      const parts: Blob[] = [];
      for (let i = 0; i < lines.length; i++) {
        parts.push(await loadSpeech(lines[i].text, pair[lines[i].speaker]));
        setMp3({ done: i + 1, total: lines.length });
      }
      const url = URL.createObjectURL(new Blob(parts, { type: 'audio/mpeg' }));
      const a = Object.assign(document.createElement('a'), { href: url, download: `${episode.title}.mp3` });
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 5000);
    } catch {
      setMp3Error(true);
    } finally {
      setMp3(null);
    }
  };

  const link = cn(linkButton, 'bg-brand-600 text-white hover:bg-brand-700');
  const { type, ref } = episode.origin;
  const after = example ? <Link to="/podcasts" className={link}>{t.podcasts.makeOwn}</Link>
    : type === 'topic' && ref ? <Link to={`/learn/topic/${ref}/quiz`} className={link}>{t.podcasts.quizTopic}</Link>
    : type === 'lecture' && ref ? <Link to={`/lectures/${ref}`} className={link}>{t.podcasts.openLecture}</Link> : null;

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <BackLink to="/podcasts" label={t.podcasts.title} />
      {/* The episode's cover beside its title, the way a podcast app opens one. */}
      <header className="flex items-center gap-4 sm:gap-5">
        <Cover kind="podcast" seed={episode.id} className="w-16 shrink-0 rounded-2xl shadow-[var(--shadow-lift)] sm:w-24" />
        <div className="min-w-0 flex-1 space-y-1 sm:pt-1">
          <h1 className="text-2xl font-bold leading-tight sm:text-3xl" dir="auto">{episode.title}</h1>
          <p className="text-sm text-muted" dir="auto">{episode.origin.label}</p>
        </div>
      </header>

      {mp3Error && <Alert tone="error">{t.podcasts.mp3Failed}</Alert>}

      {askLine !== null && (
        <Card ref={askRef} className="space-y-3 p-4 sm:p-6">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <h2 className="font-semibold">{t.podcasts.askTitle}</h2>
              <p className="line-clamp-2 text-sm text-muted" dir="auto">{episode.script.lines[askLine]?.text}</p>
            </div>
            <Button variant="ghost" size="icon" aria-label={t.common.close} onClick={() => setAskLine(null)}>
              <X className="size-4" aria-hidden="true" />
            </Button>
          </div>
          <ChatPanel sessionKey={`bw.podcastChat.${id}.${askLine}`} context={context} emptyTitle={t.podcasts.askEmpty} starters={t.podcasts.askStarters} />
        </Card>
      )}

      <PodcastPlayer key={`${id}${episode.locale}`} id={example ? `example.${episode.locale}` : id} after={after} script={episode.script} locale={episode.locale} title={episode.title} listener={profile?.display_name?.split(' ')[0]}
        onAsk={(i) => { setAskLine(i); requestAnimationFrame(() => askRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })); }} />

      <div className="flex flex-wrap items-center gap-1">
        {cloud && (
          <Button variant="secondary" size="sm" icon={<FileAudio className="size-4" />} loading={mp3 !== null} onClick={downloadMp3}>
            {mp3 ? t.podcasts.preparingMp3(mp3.done, mp3.total) : t.podcasts.downloadMp3}
          </Button>
        )}
        <Button variant="ghost" size="icon" aria-label={t.podcasts.downloadScript} title={t.podcasts.downloadScript} onClick={download}>
          <Download className="size-4" aria-hidden="true" />
        </Button>
        {!example && (
          <Button variant="ghost" size="icon" aria-label={t.podcasts.delete} onClick={remove}>
            <Trash2 className="size-4" aria-hidden="true" />
          </Button>
        )}
      </div>
    </div>
  );
}
