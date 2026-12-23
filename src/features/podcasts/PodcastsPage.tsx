import { Link } from 'react-router';
import { Headphones, Play } from '@/ui/icons';
import { useT } from '@/i18n';
import { cn } from '@/lib/cn';
import { linkButton } from '@/ui/linkButton';
import { MediaStudio } from '@/features/media/MediaStudio';
import { PODCAST_LENGTHS, PODCAST_STYLES } from '@shared/limits';

export default function PodcastsPage() {
  const t = useT();
  const s = t.podcasts;
  return (
    <MediaStudio kind="podcast" op="podcastScript" strings={s} icon={Headphones} lengths={PODCAST_LENGTHS}
      styles={{ label: s.style, options: PODCAST_STYLES.map((v) => ({ value: v, label: s.styles[v], hint: s.styleHints[v] })) }}
      example={<Link to="/podcasts/example" className={cn(linkButton, 'shrink-0 bg-surface ring-1 ring-inset ring-line hover:bg-surface-2')}>
        <Play className="size-4 rtl:-scale-x-100" aria-hidden="true" />{s.example}
      </Link>} />
  );
}
