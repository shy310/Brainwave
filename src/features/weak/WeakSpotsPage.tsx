import { WaveHere } from '@/wave/Here';
import { useMemo, useState } from 'react';
import { NoConnection } from '@/ui/NoConnection';
import { ToolHero } from '@/ui/PageHeader';
import { Loading } from '@/ui/WaveLoader';
import { Link } from 'react-router';
import { useI18n } from '@/i18n';
import { cn } from '@/lib/cn';
import { Button } from '@/ui/Button';
import { EmptyState } from '@/ui/EmptyState';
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
      <ToolHero tool="practice" back={{ to: '/study', label: t.nav.study }} title={tw.title} subtitle={tw.subtitle} />

      {round ? (
        <QuizRunner key={n} inPage onLeave={() => setRound(null)} questions={round.map((it) => it.q)} onQuestion={answered}
          source={(q) => {
            const from = round.find((it) => it.q.prompt === q.prompt);
            return from?.kind === 'mistake' && from.m.lectureId ? <InLectureById question={q} id={from.m.lectureId} /> : null;
          }}
          resultActions={(_, left) => <>
            <Button variant={left ? 'secondary' : 'primary'} onClick={() => { setRound(null); window.dispatchEvent(new Event('bw-mistakes')); }}>{tw.again}</Button>
            <Link to="/lectures" className={cn(linkButton, 'press bg-surface-2 hover:bg-line')}>{tw.done}</Link>
          </>} />
      ) : total === 0 && resting > 0 ? (
        <div className="rounded-[1.25rem] border-2 border-line p-5 sm:p-7">
          <WaveHere />
          <p className="text-2xl font-extrabold tracking-tight">{tx.enough}</p>
          <p className="mt-1.5 text-[1.0625rem] text-muted">{tx.why}</p>
        </div>
      ) : total === 0 ? (
        <EmptyState body={tw.empty} />
      ) : (
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-[1.5rem] bg-surface-2 p-5 short:py-3">
          <div className="space-y-1">
            <p className="text-2xl font-extrabold tracking-tight">{tw.count(total)}</p>
            <ul className="text-muted">
              {data.mistakes.length > 0 && <li>{tw.missed(data.mistakes.length)}</li>}
              {data.cards.length > 0 && <li>{tw.cards(data.cards.length)}</li>}
            </ul>
          </div>
          <Button size="lg" onClick={start}>{tw.start}</Button>
        </div>
      )}
      {!round && <WhatGotAway data={data} />}
      {!round && <ThenAndNow fixed={data.fixed} />}
    </div>
  );
}
