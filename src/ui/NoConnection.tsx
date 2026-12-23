import { useT } from '@/i18n';
import { Button } from './Button';
import { Mascot } from './Mascot';

/** Instead of a page that couldn't be loaded because there's no connection. */
export const NoConnection = ({ message, hint, onRetry }: { message?: string; hint?: string; onRetry: () => void }) => {
  const t = useT();
  return (
    <div role="alert" className="mx-auto flex min-h-[60dvh] max-w-md flex-col items-center justify-center gap-4 px-4 text-center">
      <Mascot mood="confused" size={120} />
      <div className="space-y-1">
        <p className="font-display text-xl font-bold">{message ?? t.errors.noConnection}</p>
        <p className="text-sm text-muted">{hint ?? t.errors.noConnectionHint}</p>
      </div>
      <Button onClick={onRetry}>{t.common.tryAgain}</Button>
    </div>
  );
};
