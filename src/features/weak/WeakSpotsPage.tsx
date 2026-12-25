import { useMemo, useState } from 'react';
import { NoConnection } from '@/ui/NoConnection';
import { ToolHero } from '@/ui/PageHeader';
import { Loading } from '@/ui/Wave';
import { Link } from 'react-router';
import { Target } from '@/ui/icons';
import { useI18n } from '@/i18n';
import { cn } from '@/lib/cn';
import { Button } from '@/ui/Button';
import { Card } from '@/ui/Card';
import { EmptyState } from '@/ui/EmptyState';
import { Mascot } from '@/ui/Mascot';
import { InLectureById } from '@/features/lectures/InLecture';
import { QuizRunner } from '@/features/learn/QuizRunner';
import { linkButton } from '@/ui/linkButton';
import { rate } from '@/features/lectures/reviews';
import type { GameQuestion } from '@/features/game/game';
import { weakSession, type Mistake } from '@shared/mistakes';
import type { Question } from '@shared/learn';
import { recordQuizAnswer } from './mistakeRepo';
import { useWeakSpots } from './useWeakSpots';
import { ThenAndNow } from './ThenAndNow';
import { WhatGotAway } from './WhatGotAway';
import { WEAK_TEXTS } from './weakTexts';

type Item = { kind: 'mistake'; m: Mistake; q: Question } | { kind: 'card'; g: GameQuestion; q: Question };

const cardQuestion = (g: GameQuestion, from: (t: string) => string): Question => ({
  kind: 'choice', prompt: g.prompt, options: g.options, correctIndex: g.correct, answer: g.options[g.correct] ?? '',
  accepted: [], check: '', hint: '', explanation: from(g.from),
});

export default function WeakSpotsPage() {
  const { t, locale } = useI18n();
  const tw = t.weak, tx = WEAK_TEXTS[locale];
  const { data, failed, retry } = useWeakSpots();
  const [round, setRound] = useState<Item[] | null>(null);
  const [n, setN] = useState(0);

  const start = () => {
    if (!data) return;
    const items: Item[] = weakSession<Item, Item>(
      data.mistakes.map((m) => ({ kind: 'mistake', m, q: m.question })),
      data.cards.map((g) => ({ kind: 'card', g, q: cardQuestion(g, t.game.from) })),
    );
    setRound(items);
    setN((x) => x + 1);
  };
  const byQuestion = useMemo(() => new Map(round?.map((it) => [it.q, it]) ?? []), [round]);
  const answered = (q: Question, ok: boolean, given: string) => {
    const it = byQuestion.get(q);
    if (!it || !data) return;
    if (it.kind === 'mistake') void recordQuizAnswer(q, it.m.lectureId, ok, given);
    else if (it.g.card) void rate(data.states, it.g.card, ok ? 'good' : 'again');
  };

  if (failed && !data) return <NoConnection onRetry={retry} />;
  if (!data) return <Loading label={t.common.loading} />;
  const total = data.mistakes.length + data.cards.length, resting = data.resting.mistakes.length + data.resting.cards.length;

  return (
    <div className="stagger mx-auto max-w-2xl space-y-6">
      <ToolHero tool="practice" back={{ to: '/lectures', label: t.lectures.title }} title={tw.title} subtitle={tw.subtitle} />

      {round ? (
        <QuizRunner key={n} questions={round.map((it) => it.q)} onQuestion={answered}
          source={(q) => {
            const from = round.find((it) => it.q.prompt === q.prompt);
            return from?.kind === 'mistake' && from.m.lectureId ? <InLectureById question={q} id={from.m.lectureId} /> : null;
          }}
          resultActions={(_, left) => <>
            <Button variant={left ? 'secondary' : 'primary'} onClick={() => { setRound(null); window.dispatchEvent(new Event('bw-mistakes')); }}>{tw.again}</Button>
            <Link to="/lectures" className={cn(linkButton, 'border border-line bg-surface hover:bg-surface-2')}>{tw.done}</Link>
          </>} />
      ) : total === 0 && resting > 0 ? (
        <Card className="flex flex-col items-center gap-2 p-6 text-center">
          <Mascot mood="happy" size={104} />
          <p className="font-display text-2xl font-bold">{tx.enough}</p>
          <p className="max-w-md text-balance text-muted">{tx.why}</p>
        </Card>
      ) : total === 0 ? (
        <EmptyState icon={Target} body={tw.empty} />
      ) : (
        <Card className="flex flex-col items-center gap-4 p-6 text-center short:gap-2 short:p-4">
          <span className="flex short:hidden size-14 items-center justify-center rounded-2xl bg-rose-500/12 text-rose-600 dark:text-rose-300"><Target className="size-7" aria-hidden="true" /></span>
          <div className="space-y-1">
            <p className="text-2xl font-semibold short:text-xl">{tw.count(total)}</p>
            <ul className="text-sm text-muted">
              {data.mistakes.length > 0 && <li>{tw.missed(data.mistakes.length)}</li>}
              {data.cards.length > 0 && <li>{tw.cards(data.cards.length)}</li>}
            </ul>
          </div>
          <Button size="lg" onClick={start}>{tw.start}</Button>
        </Card>
      )}
      {!round && <WhatGotAway data={data} />}
      {!round && <ThenAndNow fixed={data.fixed} />}
    </div>
  );
}
