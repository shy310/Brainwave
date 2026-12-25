import { Link, isRouteErrorResponse, useNavigate, useRouteError } from 'react-router';
import { useT } from '@/i18n';
import { Button } from '@/ui/Button';
import { linkButton } from '@/ui/linkButton';
import { cn } from '@/lib/cn';
import { WaveHere } from '@/wave/Here';
import { Wave } from './Wave';
import { isOffline } from '@/lib/connection';
import { NoConnection } from '@/ui/NoConnection';
import { isChunkError } from './chunks';

/** Shown instead of a page that failed: friendly, in the app's language, with a way out. */
export const RouteError = () => {
  const t = useT();
  const err = useRouteError();
  const navigate = useNavigate();
  // The page before this one is on the device (the router counts its pages in the history).
  const cameFrom = Number((window.history.state as { idx?: number } | null)?.idx) > 0;
  const updated = isChunkError(err);
  if (updated && isOffline()) return <NoConnection hint={t.errors.pageNotHere} onRetry={() => window.location.reload()} onBack={cameFrom ? () => void navigate(-1) : undefined} />;
  if (!updated) console.error(err);
  const notFound = isRouteErrorResponse(err) && err.status === 404;
  return (
    <div role="alert" data-route-error className="relative mx-auto min-h-dvh max-w-xl px-4 pt-16">
      <div className="space-y-5 border-t-2 border-fg pt-6">
        <WaveHere at="trouble" tell="trouble" />
        <div>
          <p className="font-display text-3xl leading-tight">{updated ? t.errors.updated : notFound ? t.errors.notFound : t.errors.boundary}</p>
          {updated && <p className="mt-2 text-muted">{t.errors.updatedHint}</p>}
        </div>
        <div className="flex flex-wrap gap-2">
          <Button onClick={() => window.location.reload()}>{t.errors.reload}</Button>
          <Link to="/" className={cn(linkButton, 'bg-surface-2 hover:bg-line')}>{t.errors.home}</Link>
        </div>
      </div>
      <Wave />
    </div>
  );
};
