import { Link } from 'react-router';
import { useI18n } from '@/i18n';
import { TOOL_META } from '@/ui/tools';
import { FIND_TEXTS } from './findTexts';
import { findsFor } from './finds';

/** Under a topic in Learn: what is ready for it, without waiting and without the AI. Nothing at all when there is nothing. */
export const TryNow = ({ topicId }: { topicId: string }) => {
  const { locale } = useI18n(), tf = FIND_TEXTS[locale], list = findsFor(topicId, locale);
  if (!list.length) return null;
  return (
    <section className="space-y-3" aria-labelledby="try-now">
      <div><h2 id="try-now" className="text-xl font-extrabold">{tf.tryNow}</h2><p className="text-muted">{tf.tryBody}</p></div>
      <ul className="border-t-[1.5px] border-line">
        {list.map((x) => {
          const Icon = TOOL_META[x.tool].icon;
          return (
            <li key={x.id} className="border-b-[1.5px] border-line">
              <Link to={x.to} className="group flex min-h-16 items-center gap-3.5 rounded-md py-2.5">
                <Icon className="size-6 shrink-0 text-link" aria-hidden="true" />
                <span className="min-w-0 leading-snug"><span className="block font-semibold group-hover:text-link">{x.title}</span><span className="block text-[0.90625rem] text-muted">{x.body}</span></span>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
};
