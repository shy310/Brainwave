import { Link } from 'react-router';
import { Clapperboard, Play } from '@/ui/icons';
import { useT } from '@/i18n';
import { MediaStudio } from '@/features/media/MediaStudio';
import { linkButton } from '@/ui/linkButton';
import { cn } from '@/lib/cn';
import { useAuth } from '@/features/auth/AuthProvider';
import { isYoung } from '@shared/grades';
import { LENGTHS } from '@shared/limits';

export default function VideosPage() {
  const t = useT(), { profile } = useAuth();
  return (
    <MediaStudio kind="video" op="videoScript" strings={t.videos} icon={Clapperboard} lengths={LENGTHS} example={(
      <Link to={isYoung(profile?.grade) ? '/videos/example-night' : '/videos/example'} className={cn(linkButton, 'shrink-0 bg-surface ring-1 ring-inset ring-line hover:bg-surface-2')}>
        <Play className="size-4" aria-hidden="true" />{t.videos.example}
      </Link>
    )} />
  );
}
