import { useI18n } from '@/i18n';
import { NATIVE_NAME } from '@shared/locales';
import { isDemo } from '@/lib/supabase';
import { useOffline } from '@/lib/connection';
import { CloudOff } from '@/ui/icons';

/** Without internet: says so, and what still works. (Demo lectures live on the device anyway.) */
export const OfflineBar = () => {
  const { t, later } = useI18n();
  const offline = useOffline();
  return (
    <div role="status" className="print:hidden">
      {offline && !isDemo && (
        <p data-wave="trouble" className="mb-4 flex items-start gap-3 rounded-xl bg-surface-2 px-4 py-3 text-[0.9375rem] animate-fade-up">
          <CloudOff className="mt-px size-5 shrink-0 text-link" weight="bold" aria-hidden="true" />
          <span>{t.errors.offlineBar}{later && <> {t.errors.languageLater(NATIVE_NAME[later])}</>}</span>
        </p>
      )}
    </div>
  );
};
