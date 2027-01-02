import { useEffect, useState, type ReactNode } from 'react';
import { Link } from 'react-router';
import { cn } from '@/lib/cn';
import { useI18n } from '@/i18n';
import { useAuth } from '@/features/auth/AuthProvider';
import { daysTo, useNextExam } from '@/features/home/goOn';
import { folderRepo, type Folder } from '@/features/lectures/folders';
import { folderTone } from '@/features/lectures/LectureThumb';
import { useDueCount } from '@/features/lectures/reviews';
import { useWeakSpots } from '@/features/weak/useWeakSpots';
import { ESSAY_TEXTS } from '@/features/essay/essayTexts';
import { Gamepad2 } from '@/ui/icons';
import { ToolHero } from '@/ui/PageHeader';
import { HUB_TEXTS } from './hubTexts';
import { StudyTip } from './StudyTip';
import { Tile } from './Tile';

/** As many in a line as there are, so a line is always full: three, four, or the only one. On a phone two, and the third has its own line. */
const Part = ({ id, title, of = 3, children }: { id: string; title: string; of?: 1 | 3 | 4; children: ReactNode }) => (
  <section aria-labelledby={id}>
    <h2 id={id} className="text-xl font-extrabold tracking-tight">{title}</h2>
    <div className={cn('mt-3 grid gap-3 sm:gap-4', of > 1 && 'grid-cols-2 max-[21.1875rem]:grid-cols-1', of === 3 && 'max-md:[&>:last-child]:col-span-full md:grid-cols-3', of === 4 && 'lg:grid-cols-4')}>{children}</div>
  </section>
);

/** Everything that makes it stick: what is waiting now stands on the tool itself. */
export default function PracticePage() {
  const { t, locale } = useI18n(), { child } = useAuth();
  const tx = HUB_TEXTS[locale], tt = t.lectures.tools, tp = tx.practice;
  const due = useDueCount() ?? 0, weak = useWeakSpots().data, exam = useNextExam(60);
  const spots = weak ? weak.mistakes.length + weak.cards.length : 0;
  const [folders, setFolders] = useState<Folder[]>([]);
  useEffect(() => { folderRepo.list().then(setFolders).catch(() => { /* the tools are there without them */ }); }, []);
  const chip = 'press inline-flex min-h-11 max-w-full items-center gap-2 rounded-full bg-surface-2 px-4 font-semibold hover:bg-line';
  return (
    <div className="space-y-8">
      <ToolHero tool="study" title={tp.title} subtitle={tp.body} />
      <nav aria-labelledby="test-on">
        <h2 id="test-on" className="text-xl font-extrabold tracking-tight">{tp.test}</h2>
        <ul className="mt-3 flex flex-wrap gap-2">
          <li className="max-w-full"><Link to="/lectures/study?folder=all" className={chip}>{tp.all}</Link></li>
          {folders.map((f) => <li key={f.id} className="max-w-full"><Link to={`/lectures/study?folder=${f.id}`} className={chip}><i aria-hidden="true" className="size-3 shrink-0 rounded-full" style={{ background: folderTone(folders, f.id)[0] }} /><span className="line-clamp-2 [overflow-wrap:anywhere]" dir="auto">{f.name}</span></Link></li>)}
        </ul>
      </nav>
      <Part id="remember" title={tp.remember}>
        <Tile to="/lectures/review" tool="review" title={tt.review} body={due ? t.lectures.review.due(due) : tt.reviewBody} now={due > 0} />
        <Tile to="/practice" tool="practice" title={tt.weak} body={spots ? tx.weak(spots) : tt.weakBody} now={spots > 0} />
        <Tile to="/words" tool="words" wide="phone" title={tt.words} body={tt.wordsBody} />
      </Part>
      <Part id="ready" title={tp.ready}>
        <Tile to="/exams" tool="exams" title={tt.exams} body={exam ? tx.exam(exam.title, t.exams.inDays(daysTo(exam))) : tt.examsBody} now={!!exam} />
        <Tile to="/calendar" tool="calendar" title={tt.calendar} body={tt.calendarBody} />
        <Tile to="/lectures/schedule" tool="schedule" wide="phone" title={tt.schedule} body={tx.schedule} />
      </Part>
      <Part id="write" of={4} title={tp.write}>
        <Tile to="/grader" tool="grader" title={t.grader.title} body={tx.grader} />
        <Tile to="/essays" tool="essays" title={ESSAY_TEXTS[locale].title} body={ESSAY_TEXTS[locale].subtitle} />
        <Tile to="/tutor/math" tool="math" title={t.tutor.board.open} body={t.tutor.board.openHint} />
        <Tile to="/tutor/code" tool="code" title={t.tutor.code.open} body={t.tutor.code.openHint} />
      </Part>
      {!child && <Part id="together" of={1} title={tp.together}><Tile to="/groups" tool="groups" wide title={tt.groups} body={tt.groupsBody} /></Part>}
      <StudyTip />
      {/* A break, small and last: games never lead. */}
      <Link to="/play" className="inline-flex min-h-11 items-center gap-2 font-semibold text-link hover:underline"><Gamepad2 className="size-5" aria-hidden="true" />{tp.games}</Link>
    </div>
  );
}
