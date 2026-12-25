import { Link } from 'react-router';
import { Headphones, Play, Star } from '@/ui/icons';
import { useI18n } from '@/i18n';
import { useAuth } from '@/features/auth/AuthProvider';
import { isSenior, isYoung } from '@shared/grades';
import { cn } from '@/lib/cn';
import { linkButton } from '@/ui/linkButton';
import { MediaStudio } from '@/features/media/MediaStudio';
import { moments } from '@/features/media/place';
import { MOMENT_TEXTS } from './momentTexts';
import { PODCAST_LENGTHS, PODCAST_STYLES } from '@shared/limits';

export default function PodcastsPage() {
  const { t, locale } = useI18n();
  const s = t.podcasts, { profile } = useAuth();
  return (
    <MediaStudio kind="podcast" op="podcastScript" strings={s} icon={Headphones} lengths={PODCAST_LENGTHS}
      styles={{ label: s.style, options: PODCAST_STYLES.map((v) => ({ value: v, label: s.styles[v], hint: s.styleHints[v] })) }}
      example={<Link to={isYoung(profile?.grade) ? '/podcasts/example-puddle' : isSenior(profile?.grade) ? '/podcasts/example-positive' : '/podcasts/example'} className={cn(linkButton, 'shrink-0 bg-surface ring-1 ring-inset ring-line hover:bg-surface-2')}>
        <Play className="size-4" aria-hidden="true" />{s.example}
      </Link>}
      badge={(id) => { const n = moments.get(id).length; return n > 0 && <p className="mt-1 flex items-center gap-1.5 text-sm font-medium"><Star className="size-4 shrink-0 text-accent-500" weight="fill" aria-hidden="true" />{MOMENT_TEXTS[locale].title(n)}</p>; }} />
  );
}
