import { Link } from 'react-router';
import { useI18n } from '@/i18n';
import { ToolArt } from '@/ui/ToolArt';
import { FIND_TEXTS } from './findTexts';
import { findsFor } from './finds';

/** Under a topic in Learn: what is ready for it, without waiting and without the AI. Nothing at all when there is nothing. */
export const TryNow = ({ topicId }: { topicId: string }) => {
  const { locale } = useI18n(), tf = FIND_TEXTS[locale], list = findsFor(topicId, locale);
  if (!list.length) return null;
  return (
    <section className="space-y-3" aria-labelledby="try-now">
      <div><h2 id="try-now" className="font-display text-xl font-bold">{tf.tryNow}</h2><p className="text-sm text-muted">{tf.tryBody}</p></div>
      <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {list.map((x) => (
          <li key={x.id}>
            <Link to={x.to} className="pressable flex h-full items-center gap-3 rounded-[var(--radius-card)] bg-surface p-4 shadow-[var(--shadow-soft)] ring-1 ring-line/70 transition-colors hover:bg-surface-2">
              <ToolArt tool={x.tool} size={52} />
              <span className="min-w-0"><span className="block font-semibold leading-tight">{x.title}</span><span className="mt-0.5 block text-sm text-muted">{x.body}</span></span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
};
