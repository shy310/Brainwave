import { useT } from '@/i18n';
import { Button } from './Button';
import { Mascot } from './Mascot';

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
    <div role="alert" className="mx-auto flex min-h-[60dvh] max-w-md flex-col items-center justify-center gap-4 px-4 text-center">
      <Mascot mood="confused" size={120} />
      <div className="space-y-1">
        <p className="font-display text-xl font-bold">{message ?? t.errors.noConnection}</p>
        <p className="text-sm text-muted">{hint ?? t.errors.noConnectionHint}</p>
      </div>
      <div className="flex flex-wrap justify-center gap-2">
        <Button onClick={onRetry}>{t.common.tryAgain}</Button>
        {onBack && <Button variant="secondary" onClick={onBack}>{t.common.back}</Button>}
      </div>
    </div>
  );
};
