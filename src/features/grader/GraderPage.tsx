import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router';
import { askConfirm } from '@/ui/Confirm';
import { ESSAY_TEXTS } from '@/features/essay/essayTexts';
import { ToolHero } from '@/ui/PageHeader';
import { PenLine } from '@/ui/icons';
import { useI18n } from '@/i18n';
import { callAi } from '@/lib/api';
import { ltr } from '@/ui/ltr';
import { cn } from '@/lib/cn';
import { storage } from '@/lib/storage';
import { useAiError } from '@/lib/useAiError';
import { Alert } from '@/ui/Alert';
import { Button } from '@/ui/Button';
import { Field, Select, Textarea } from '@/ui/Field';
import { Rich } from '@/ui/Rich';
import { MAX_GRADED_ANSWER, type GradeAnswer } from '@shared/grading';
import { useFailed } from '@/lib/useFailed';
import { PartFailed } from '@/ui/NoConnection';
import { MAX_SLIDES_CHARS } from '@shared/lectures';
import { lectureRepo, transcriptOf, type LectureSummary } from '@/features/lectures/repo';
import { lectureTitle } from '@/features/lectures/title';
import { addAttempt, graderRepo, loadTasks, taskId, type Task } from './history';
import { dateLocale } from '@shared/locales';

const DRAFT_KEY = 'bw.grader.draft';
interface Draft { question: string; answer: string; rubric: string; lectureId: string }

const TONE = {
  correct: 'text-emerald-600 dark:text-emerald-400',
  partial: 'text-amber-600 dark:text-amber-400',
  incorrect: 'text-rose-600 dark:text-rose-300',
} as const;

/** Paste any answer or essay and get a score, criteria, feedback and an improved version. */
export default function GraderPage() {
  const { t, locale } = useI18n();
  const tg = t.grader;
  const toMessage = useAiError();
  const saved = useMemo(() => { try { return JSON.parse(storage.get(DRAFT_KEY) ?? 'null') as Draft | null; } catch { return null; } }, []);
  const [question, setQuestion] = useState(saved?.question ?? '');
  const [answer, setAnswer] = useState(saved?.answer ?? '');
  const [rubric, setRubric] = useState(saved?.rubric ?? '');
  const [lectureId, setLectureId] = useState(saved?.lectureId ?? '');
  const [lectures, setLectures] = useState<LectureSummary[]>([]);
  const [result, setResult] = useState<GradeAnswer | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [showImproved, setShowImproved] = useState(false);
  const [tasks, setTasks] = useState<Task[]>(loadTasks);
  const answerRef = useRef<HTMLTextAreaElement>(null);

  const { failed, fail, attempt, retry } = useFailed();
  useEffect(() => { lectureRepo.list().then((l) => setLectures(l.filter((x) => x.status === 'ready'))).catch(fail); }, [attempt, fail]);
  // History from every device (this browser's copy shows first).
  useEffect(() => { graderRepo.list().then(setTasks).catch((err) => console.warn('Only the attempts on this device are shown', err)); }, [attempt]);

  // Keep the draft on this device, so nothing is lost if the page closes.
  useEffect(() => {
    const id = setTimeout(() => storage.set(DRAFT_KEY, JSON.stringify({ question, answer, rubric, lectureId } satisfies Draft)), 400);
    return () => clearTimeout(id);
  }, [question, answer, rubric, lectureId]);

  // An essay that was planned and written in BrainWave. A text that is still here is never thrown away without asking.
  const sent = useLocation().state as { question?: string; answer?: string } | null, navigate = useNavigate();
  const asked = useRef(false);
  useEffect(() => {
    if (!sent?.answer || asked.current) return;
    asked.current = true;
    const { question: q = '', answer: a } = sent;
    const last = loadTasks().find((x) => x.id === taskId(question))?.attempts.at(-1)?.answer;
    const own = answer.trim() && answer.trim() !== a && answer.trim() !== last;
    void Promise.resolve(!own || askConfirm({ message: ESSAY_TEXTS[locale].replaceDraft, action: 'replace' })).then((yes) => {
      if (yes) { if (q !== question) setRubric(''); setQuestion(q); setAnswer(a); setResult(null); }
      void navigate('.', { replace: true, state: null });
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once, when it arrives
  }, [sent]);

  const task = tasks.find((x) => x.id === taskId(question));

  const grade = async (e: FormEvent) => {
    e.preventDefault();
    if (question.trim().length < 3 || !answer.trim()) return;
    setBusy(true);
    setError('');
    try {
      let context: string | undefined;
      if (lectureId) {
        const l = await lectureRepo.get(lectureId);
        if (l) context = [transcriptOf(l), l.slides_text?.slice(0, MAX_SLIDES_CHARS)].filter(Boolean).join('\n\n').slice(0, 20_000);
      }
      const g = await callAi<GradeAnswer>('gradeAnswer', {
        question: question.trim(), answer: answer.trim(), rubric: rubric.trim() || undefined, context, kind: 'essay',
      });
      setResult(g);
      setShowImproved(false);
      const next = addAttempt(tasks, question.trim(), rubric.trim(), { at: Date.now(), answer: answer.trim(), grade: g });
      setTasks(next);
      void graderRepo.save(next[0], next);
      requestAnimationFrame(() => document.getElementById('grade-result')?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
    } catch (err) {
      setError(toMessage(err) || t.auth.errors.generic);
    } finally {
      setBusy(false);
    }
  };

  const reopen = (x: Task) => {
    const last = x.attempts.at(-1);
    setQuestion(x.question);
    setRubric(x.rubric);
    setAnswer(last?.answer ?? '');
    setResult(last?.grade ?? null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const fresh = () => { setQuestion(''); setAnswer(''); setRubric(''); setLectureId(''); setResult(null); setError(''); };
  const date = (ms: number) => new Date(ms).toLocaleString(dateLocale(locale), { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <ToolHero tool="grader" back={{ to: '/study', label: t.nav.study }} title={tg.title} subtitle={tg.subtitle} />

      <section>
        <form onSubmit={grade} className="space-y-4">
          <Field label={tg.question}>
            {(id) => <Textarea id={id} rows={3} maxLength={4000} value={question} placeholder={tg.questionPlaceholder} dir="auto" onChange={(e) => setQuestion(e.target.value)} />}
          </Field>
          <Field label={tg.answer} hint={tg.chars(answer.length, MAX_GRADED_ANSWER)}>
            {(id) => <Textarea ref={answerRef} id={id} rows={8} maxLength={MAX_GRADED_ANSWER} value={answer} placeholder={tg.answerPlaceholder} dir="auto" onChange={(e) => setAnswer(e.target.value)} />}
          </Field>
          <Field label={tg.rubric}>
            {(id) => <Textarea id={id} rows={2} maxLength={3000} value={rubric} placeholder={tg.rubricPlaceholder} dir="auto" onChange={(e) => setRubric(e.target.value)} />}
          </Field>
          {lectures.length > 0 && (
            <Field label={tg.lecture}>
              {(id) => (
                <Select id={id} value={lectureId} onChange={(e) => setLectureId(e.target.value)}>
                  <option value="">{tg.noLecture}</option>
                  {lectures.map((l) => <option key={l.id} value={l.id}>{lectureTitle(l, t.lectures.untitled, locale)}</option>)}
                </Select>
              )}
            </Field>
          )}
          {failed && !lectures.length && <PartFailed onRetry={retry} />}
          {error && <Alert tone="error">{error}</Alert>}
          <div className="flex flex-wrap items-center gap-2">
            <Button type="submit" size="lg" loading={busy} disabled={question.trim().length < 3 || !answer.trim()}>
              {busy ? tg.grading : tg.grade}
            </Button>
            {(question || answer) && <Button variant="ghost" onClick={fresh}>{tg.newTask}</Button>}
          </div>
          <p className="text-xs text-muted">{tg.draftSaved}</p>
          {!answer && <Link to="/essays" className="inline-flex min-h-10 items-center font-semibold text-link underline-offset-4 hover:underline ">{ESSAY_TEXTS[locale].planFirst}</Link>}
        </form>
      </section>

      {result && (
        <section id="grade-result" className="space-y-8 scroll-mt-20" aria-live="polite">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 border-t-2 border-fg pt-5">
            <p className={cn('text-[4rem] font-extrabold leading-none tracking-tight tabular-nums', TONE[result.verdict])}>{result.score}<span className="text-xl text-muted">/100</span></p>
            <div className="min-w-0 flex-1 basis-64">
              <p className={cn('text-xl font-extrabold tracking-tight', TONE[result.verdict])}>{tg.verdicts[result.verdict]}</p>
              <p className="text-[17px]" dir="auto">{ltr(result.feedback)}</p>
            </div>
          </div>

          <ul className="grid grid-cols-1 gap-x-8 gap-y-5 sm:grid-cols-2" aria-label={t.grader.feedback}>
            {result.criteria.map((c, i) => (
              <li key={i}>
                <div className="h-full space-y-2 border-t-[1.5px] border-line pt-3">
                  <div className="flex items-baseline justify-between gap-2">
                    <p className="text-lg font-bold" dir="auto">{c.name}</p>
                    <p className="tabular-nums font-semibold">{c.score}/10</p>
                  </div>
                  <div className="h-2.5 overflow-hidden rounded bg-line" aria-hidden="true">
                    <div className={cn('h-full', c.score >= 7 ? 'bg-emerald-600' : c.score >= 4 ? 'bg-brand-600' : 'bg-rose-600')} style={{ width: `${c.score * 10}%` }} />
                  </div>
                  <p className="text-muted" dir="auto">{c.comment}</p>
                </div>
              </li>
            ))}
          </ul>

          {(result.strengths.length > 0 || result.improvements.length > 0) && (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {result.strengths.length > 0 && (
                <section>
                  <h2 className="mb-2 text-xl font-extrabold tracking-tight">{tg.strengths}</h2>
                  <ul className="list-disc space-y-1.5 ps-5 text-[17px]">{result.strengths.map((s, i) => <li key={i} dir="auto">{s}</li>)}</ul>
                </section>
              )}
              {result.improvements.length > 0 && (
                <section>
                  <h2 className="mb-2 text-xl font-extrabold tracking-tight">{tg.improvements}</h2>
                  <ul className="list-disc space-y-1.5 ps-5 text-[17px]">{result.improvements.map((s, i) => <li key={i} dir="auto">{s}</li>)}</ul>
                </section>
              )}
            </div>
          )}

          {result.improved && (
            <section className="space-y-3">
              <Button variant="secondary" size="sm" aria-expanded={showImproved} onClick={() => setShowImproved((v) => !v)}>
                {showImproved ? tg.hideImproved : tg.showImproved}
              </Button>
              {showImproved && <div><h2 className="mb-2 text-xl font-extrabold tracking-tight">{tg.improved}</h2><Rich text={result.improved} /></div>}
            </section>
          )}

          <Button icon={<PenLine className="size-4" />} onClick={() => { answerRef.current?.focus(); answerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' }); }}>
            {tg.tryAgain}
          </Button>
        </section>
      )}

      {task && task.attempts.length > 1 && (
        <section>
          <h2 className="mb-3 border-b-2 border-fg pb-2 text-xl font-extrabold tracking-tight">{tg.attempts}</h2>
          <ol className="space-y-1.5">
            {task.attempts.map((a, i) => {
              const delta = i > 0 ? a.grade.score - task.attempts[i - 1].grade.score : 0;
              return (
                <li key={a.at} className="flex items-center gap-3">
                  <span className="w-20 text-muted">{tg.attempt(i + 1)}</span>
                  <span className="font-semibold tabular-nums">{a.grade.score}</span>
                  {delta > 0 && <span className="text-xs font-medium text-emerald-600">{tg.better(delta)}</span>}
                  <span className="ms-auto text-xs text-muted">{date(a.at)}</span>
                </li>
              );
            })}
          </ol>
        </section>
      )}

      {tasks.filter((x) => x.id !== task?.id).length > 0 && (
        <section>
          <h2 className="mb-3 border-b-2 border-fg pb-2 text-xl font-extrabold tracking-tight">{tg.pastTasks}</h2>
          <ul className="divide-y divide-line">
            {tasks.filter((x) => x.id !== task?.id).slice(0, 8).map((x) => (
              <li key={x.id} className="flex items-center gap-3 py-3">
                <span className="min-w-0 flex-1 truncate" dir="auto">{ltr(x.question)}</span>
                <span className="font-semibold tabular-nums">{x.attempts.at(-1)?.grade.score}</span>
                <Button size="sm" variant="ghost" onClick={() => reopen(x)}>{tg.reopen}</Button>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
