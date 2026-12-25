import { useT } from '@/i18n';
import { Button } from './Button';
import { WaveHere } from '@/wave/Here';

/** The same, for one part of a page that otherwise works. */
export const PartFailed = ({ onRetry }: { onRetry: () => void }) => {
  const t = useT();
  return (
    <div role="alert" className="flex flex-wrap items-center gap-3">
      <p className="text-muted">{t.errors.noConnection}</p>
      <Button variant="secondary" size="sm" onClick={onRetry}>{t.common.tryAgain}</Button>
    </div>
  );
};

/** Instead of a page that couldn't be loaded because there's no connection. `onBack`: when the menu isn't there either. */
export const NoConnection = ({ message, hint, onRetry, onBack }: { message?: string; hint?: string; onRetry: () => void; onBack?: () => void }) => {
  const t = useT();
  return (
    <div role="alert" className="mx-auto max-w-xl px-4 pt-16">
      <div className="space-y-5 border-t-2 border-fg pt-6">
        <WaveHere at="trouble" tell="trouble" />
        <div>
          <p className="font-display text-3xl leading-tight">{message ?? t.errors.noConnection}</p>
          <p className="mt-2 text-muted">{hint ?? t.errors.noConnectionHint}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button onClick={onRetry}>{t.common.tryAgain}</Button>
          {onBack && <Button variant="secondary" onClick={onBack}>{t.common.back}</Button>}
        </div>
      </div>
    </div>
  );
};
