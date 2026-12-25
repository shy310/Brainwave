import { useMemo } from 'react';
import { Link } from 'react-router';
import { useI18n } from '@/i18n';
import { ChevronRight } from '@/ui/icons';
import { ToolArt } from '@/ui/ToolArt';
import type { VideoLesson } from '@shared/videoLesson';
import { useAuth } from '@/features/auth/AuthProvider';
import { openToVisitors } from '@/features/auth/visitor';
import { handsOn } from './handsOn';
import { HANDS_TEXTS } from './handsTexts';

/** Under a lesson: its own circuit or program to take apart, or a game about the same thing. Nothing when nothing fits. */
export const NowYou = ({ lesson, topicId, example }: { lesson: VideoLesson; topicId?: string; example?: string }) => {
  const { locale } = useI18n();
  const tx = HANDS_TEXTS[locale];
  const next = useMemo(() => handsOn(lesson, { topicId, example }, locale), [lesson, topicId, example, locale]);
  const { user } = useAuth();
  if (!next) return null;
  const to = next.kind === 'find' ? next.found.to : next.kind === 'code' ? '/tutor/code' : '/play/lights';
  if (!user && !openToVisitors(to.split('?')[0])) return null;
  const [title, body] = next.kind === 'find' ? [next.found.title, next.found.body] : tx[next.kind];
  return (
    <section aria-labelledby="now-you" className="space-y-2">
      <h2 id="now-you" className="font-display text-xl font-bold">{tx.title}</h2>
      <Link to={to}
        state={next.kind === 'code' ? { code: next.code, name: lesson.title } : next.kind === 'circuit' ? { circuit: next.text } : undefined}
        className="group flex items-center gap-4 rounded-[var(--radius-card)] bg-surface p-4 shadow-[var(--shadow-soft)] transition-shadow hover:shadow-[var(--shadow-lift)]">
        <ToolArt tool={next.kind === 'find' ? next.found.tool : next.kind === 'code' ? 'tutor' : 'games'} size={56} />
        <span className="min-w-0 flex-1"><span className="block font-bold">{title}</span><span className="block text-sm text-muted">{body}</span></span>
        <ChevronRight className="size-5 shrink-0 text-muted transition-transform group-hover:translate-x-0.5 rtl:-scale-x-100 rtl:group-hover:-translate-x-0.5" aria-hidden="true" />
      </Link>
    </section>
  );
};
export default NowYou;
