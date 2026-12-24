import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router';
import { useI18n } from '@/i18n';
import { useFailed } from '@/lib/useFailed';
import { mediaRepo } from '@/features/media/repo';
import { useMediaSource } from '@/features/media/useMediaSource';
import type { MediaOrigin, MediaSource } from '@shared/media';
import type { PodcastScript } from '@shared/podcast';
import { isExample, loadExample } from './examples';

export interface GuestSource { key: string; source: MediaSource; origin: MediaOrigin; title: string; back: string }

/** What the interview is about: `?lecture=`, `?topic=` or `?episode=`. Null: nothing was picked. */
export const useGuestSource = (): { from: GuestSource | null; picked: boolean; loading: boolean; missing: boolean; failed: boolean; retry: () => void } => {
  const { locale } = useI18n();
  const [params] = useSearchParams();
  const episode = params.get('episode'), lecture = params.get('lecture'), topic = params.get('topic');
  const media = useMediaSource();
  const [heard, setHeard] = useState<{ id: string; title: string; text: string } | null | undefined>(undefined);
  const { failed, failOr, attempt, retry } = useFailed();
  useEffect(() => {
    if (!episode) return;
    let alive = true;
    setHeard(undefined);
    const use = (script: PodcastScript | undefined) => { if (alive) setHeard(script ? { id: episode, title: script.title, text: script.lines.map((l) => `${script.hosts[l.speaker]?.name}: ${l.text}`).join('\n').slice(0, 80_000) } : null); };
    if (isExample(episode)) void loadExample(episode, locale).then((e) => use(e.script));
    else mediaRepo.get<PodcastScript>(episode).then((m) => use(m?.script)).catch(failOr(() => { if (alive) setHeard(null); }));
    return () => { alive = false; };
  }, [episode, locale, attempt, failOr]);

  if (episode) return {
    picked: true, loading: heard === undefined && !failed, missing: heard === null, failed, retry,
    from: heard ? { key: `episode.${heard.id}`, title: heard.title, back: `/podcasts/${heard.id}`, source: { lecture: { title: heard.title.slice(0, 200), text: heard.text } }, origin: { type: 'prompt', label: heard.title } } : null,
  };
  const { resolved } = media;
  return {
    picked: Boolean(lecture || topic), loading: media.loading, missing: media.missing || Boolean(topic && !resolved && !lecture && !media.loading), failed: media.failed, retry: media.retry,
    from: resolved ? { key: `${resolved.origin.type}.${resolved.origin.ref}`, title: resolved.origin.label, back: lecture ? `/lectures/${lecture}` : `/learn/topic/${topic}`, source: resolved.source, origin: resolved.origin } : null,
  };
};
