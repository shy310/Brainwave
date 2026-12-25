import { Link } from 'react-router';
import { ChevronRight } from '@/ui/icons';
import { useI18n } from '@/i18n';
import { GUEST_TEXTS } from './guestTexts';
import { HostFace } from './HostFace';

/** After an episode: now the student explains it to the host. */
export const GuestInvite = ({ episode }: { episode: string }) => {
  const { locale } = useI18n();
  const tx = GUEST_TEXTS[locale];
  return (
    <Link to={`/podcasts/guest?episode=${episode}`} className="group flex items-center gap-4 rounded-[var(--radius-card)] bg-surface p-4 shadow-[var(--shadow-soft)] transition-transform duration-150 active:scale-[0.99] sm:p-5">
      <HostFace host={0} tone="doubt" talks speaking={false} className="size-16 shrink-0" />
      <span className="min-w-0 flex-1">
        <span className="block font-display text-lg font-bold group-hover:text-brand-700 dark:group-hover:text-brand-300">{tx.title}</span>
        <span className="block text-muted">{tx.openBody}</span>
      </span>
      <ChevronRight className="size-5 shrink-0 text-muted rtl:-scale-x-100" aria-hidden="true" />
    </Link>
  );
};
