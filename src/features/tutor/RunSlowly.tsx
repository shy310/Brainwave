import { Link } from 'react-router';
import { useT } from '@/i18n';

/** From a piece of Python to the page that runs it one line at a time. */
export const RunSlowly = ({ code }: { code: string }) => {
  const t = useT();
  return <Link to="/tutor/code" state={{ code }} className="inline-flex min-h-10 items-center rounded-full border border-line px-4 text-sm font-semibold text-brand-700 hover:bg-surface-2 dark:text-brand-200">{t.tutor.code.runSlowly}</Link>;
};
