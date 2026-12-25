import { lazy, Suspense, useCallback, useState } from 'react';
import { useI18n } from '@/i18n';
import { Button } from '@/ui/Button';
import { MessageCircle, X } from '@/ui/icons';
import { WaveLoader } from '@/ui/WaveLoader';
import type { Question } from '@shared/learn';
import { STUCK_TEXTS } from './stuckTexts';

const ChatPanel = lazy(() => import('@/features/tutor/ChatPanel').then((m) => ({ default: m.ChatPanel })));

/** Ask the tutor about the question on screen, before answering it. It helps with the thinking and doesn't give the answer away. */
export const Stuck = ({ question: q, topicId, hints }: { question: Question; topicId?: string; hints: string[] }) => {
  const { t, locale } = useI18n();
  const ts = STUCK_TEXTS[locale];
  const [open, setOpen] = useState(false);
  const context = useCallback(() => ({
    mode: 'tutor' as const, topicId,
    exercise: {
      // Quizzes saved long ago can be longer than the server allows today.
      question: q.prompt.slice(0, 1200), options: q.kind === 'choice' ? q.options.slice(0, 6).map((o) => o.slice(0, 300)) : undefined, hints: hints.slice(0, 3).map((h) => h.slice(0, 600)),
      answer: (q.kind === 'choice' ? q.options[q.correctIndex] ?? q.answer : q.answer).slice(0, 300), explanation: (q.explanation ?? '').slice(0, 2000),
    },
  }), [q, topicId, hints.length]);

  if (!open) return <Button variant="ghost" className="rounded-full" icon={<MessageCircle className="size-4" />} onClick={() => setOpen(true)}>{ts.ask}</Button>;
  return (
    <section aria-label={ts.title} className="w-full rounded-[var(--radius-card)] border border-line p-3 animate-fade-up sm:p-4">
      <div className="-mb-2 flex justify-end"><Button variant="ghost" size="icon" aria-label={t.common.close} onClick={() => setOpen(false)}><X className="size-4" aria-hidden="true" /></Button></div>
      <Suspense fallback={<WaveLoader className="mx-auto my-6" label={t.common.loading} />}>
        <ChatPanel inline inPanel quick={ts.quick} sessionKey={`bw.stuck.${q.prompt.slice(0, 200)}`} context={context} emptyTitle={ts.title} starters={ts.starters} />
      </Suspense>
    </section>
  );
};
