import { useState, type ReactNode } from 'react';
import { Link } from 'react-router';
import { ArrowRight, ChevronRight, Clapperboard, ClipboardCheck, FileText, Headphones, Layers, MessageCircle, Mic, Network, PenLine, Users, type IconType } from '@/ui/icons';
import { useI18n } from '@/i18n';
import { cn } from '@/lib/cn';
import { GUEST_TEXTS } from '@/features/podcasts/guestTexts';
import { FINGER_TEXTS } from '@/features/game/fingerTexts';
import { canPlay } from '@/features/game/fingers';
import { tellWave } from '@/wave/bus';
import { LECTURE_TEXTS } from './lectureTexts';
import type { Lecture } from './repo';

type View = 'notes' | 'transcript' | 'quiz' | 'cards';
interface Props {
  lecture: Lecture;
  view: View;
  onView: (v: View) => void;
  /** Opens the tutor beside the notes; with words, it asks them. */
  onAsk: (from: HTMLElement | null, words?: string) => void;
}

const Row = ({ icon: Icon, name, what, end }: { icon: IconType; name: string; what: string; end?: ReactNode }) => <>
  <Icon className="size-[26px] shrink-0 text-link" weight="fill" aria-hidden="true" />
  <span className="min-w-0 flex-1 text-start"><span className="block font-semibold leading-snug">{name}</span><span className="block text-[14.5px] leading-snug text-muted">{what}</span></span>
  {end ?? <ChevronRight className="size-5 shrink-0 text-muted rtl:-scale-x-100" aria-hidden="true" />}
</>;
const row = 'flex min-h-[4.1rem] w-full items-center gap-3.5 rounded-md py-2.5 hover:text-link';

/**
 * What can be done with a lecture. On a computer it stands beside the notes: ask Wave, then the tools. On a phone the main
 * five are in the bar at the bottom (LectureDock) and only the other ways to study it stand here, under the notes.
 */
export const LectureTools = ({ lecture, view, onView, onAsk }: Props) => {
  const { t, locale } = useI18n(), x = LECTURE_TEXTS[locale], id = lecture.id;
  const [q, setQ] = useState('');
  const questions = lecture.quiz?.questions.length ?? 0, cards = lecture.flashcards?.cards.length ?? 0, words = Boolean(lecture.flashcards?.words);
  const views = [
    { v: 'quiz' as const, icon: ClipboardCheck, name: t.lectures.tabsView.quiz, what: questions ? `${x.quiz}: ${questions}` : x.quizNew },
    { v: 'cards' as const, icon: Layers, name: t.lectures.tabsView.cards, what: cards ? `${x.cards}: ${cards}` : x.cardsNew },
  ];
  const main = [
    { to: `/podcasts?lecture=${id}`, icon: Headphones, name: t.lectures.podcast, what: x.podcast },
    { to: `/videos?lecture=${id}`, icon: Clapperboard, name: t.lectures.video, what: x.video },
  ];
  const more = [
    { to: words ? `/words/${id}` : `/lectures/${id}/recall`, icon: PenLine, name: words ? t.lectures.tools.practiseWords : t.lectures.recall.open, what: words ? x.words : x.memory, show: Boolean(lecture.notes) },
    { to: `/lectures/${id}/cheatsheet`, icon: FileText, name: t.lectures.cheat.short, what: x.sheet, show: Boolean(lecture.notes) },
    { to: `/lectures/${id}/map`, icon: Network, name: t.lectures.map.title, what: x.map, show: Boolean(lecture.notes) },
    { to: `/podcasts/guest?lecture=${id}`, icon: Mic, name: GUEST_TEXTS[locale].open, what: x.guest, show: Boolean(lecture.notes) },
    { to: `/play/fingers?lecture=${id}`, icon: Users, name: FINGER_TEXTS[locale].link, what: x.fingers, show: canPlay(lecture.quiz?.questions) },
  ].filter((m) => m.show);
  return (
    <aside aria-label={x.tools} className="lec-tools print:hidden lg:sticky lg:top-0 lg:h-dvh lg:overflow-y-auto lg:bg-surface-2">
      <form className="hidden bg-navy px-5 pb-5 pt-28 text-white lg:block"
        onSubmit={(e) => { e.preventDefault(); const said = q.trim(); setQ(''); onAsk((e.nativeEvent as SubmitEvent).submitter, said || undefined); }}>
        <h2 className="mb-3 text-2xl font-extrabold tracking-tight">{x.askWave}</h2>
        <div data-wave="ask" className="flex items-center gap-1.5 rounded-xl bg-white p-1.5 text-brand-950 focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-white">
          <input value={q} onChange={(e) => { setQ(e.target.value); tellWave({ is: 'asking' }); }} onFocus={() => tellWave({ is: 'asking' })} aria-label={t.lectures.askPanel.title} placeholder={x.askField}
            maxLength={2000} autoComplete="off" dir="auto" className="min-h-10 min-w-0 flex-1 bg-transparent px-2.5 text-base outline-none placeholder:text-[#4a6190]" />
          <button type="submit" aria-label={t.lectures.askPanel.open} className="press flex size-10 shrink-0 items-center justify-center rounded-[9px] bg-brand-950 text-white hover:bg-brand-800"><ArrowRight className="size-5 rtl:-scale-x-100" aria-hidden="true" /></button>
        </div>
      </form>
      <div className="mx-auto max-w-[46rem] px-5 pb-32 sm:px-8 lg:px-5 lg:pb-8 lg:pt-6">
        <section className="hidden lg:block">
          <h2 className="text-xl font-extrabold tracking-tight">{x.tools}</h2>
          <div role="radiogroup" aria-label={x.tools} className="mt-1">
            {views.map((m) => (
              <button key={m.v} type="button" role="radio" aria-checked={view === m.v} onClick={() => onView(m.v)}
                className={cn(row, 'border-b-[1.5px] border-line', view === m.v && 'text-link')}><Row icon={m.icon} name={m.name} what={m.what} /></button>
            ))}
          </div>
          {main.map((m) => <Link key={m.to} to={m.to} className={cn(row, 'border-b-[1.5px] border-line')}><Row icon={m.icon} name={m.name} what={m.what} /></Link>)}
        </section>
        {more.length > 0 && (
          <section className="lg:mt-7">
            <h2 className="text-xl font-extrabold tracking-tight lg:text-[17px]">{x.more}</h2>
            <ul className="mt-2 border-t-[1.5px] border-line lg:mt-0 lg:border-t-0">
              {more.map((m) => (
                <li key={m.to} className="border-b-[1.5px] border-line lg:border-b-0">
                  <Link to={m.to} className={cn(row, 'lg:min-h-0 lg:gap-3 lg:py-2 lg:[&>svg:first-child]:size-5 lg:[&>svg:last-child]:hidden')}><Row icon={m.icon} name={m.name} what={m.what} /></Link>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </aside>
  );
};

/** The phone's bar on a lecture: the five tools, always one tap away. */
export const LectureDock = ({ lecture, view, onView, onAsk }: Props) => {
  const { t, locale } = useI18n(), x = LECTURE_TEXTS[locale], id = lecture.id;
  const cell = 'flex min-h-[4.1rem] min-w-0 flex-col items-center justify-center gap-1 px-0.5 text-[12.5px] font-semibold leading-tight', idle = 'text-[#bcd3f8]';
  const icon = (Icon: IconType) => <Icon className="size-6" weight="fill" aria-hidden="true" />;
  return (
    <nav aria-label={x.tools} className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 bg-navy pb-[env(safe-area-inset-bottom)] text-white print:hidden lg:hidden">
      <button type="button" aria-label={t.lectures.askPanel.open} className={cn(cell, idle)} onClick={(e) => onAsk(e.currentTarget)}>{icon(MessageCircle)}{t.lectures.askPanel.open}</button>
      <div role="radiogroup" aria-label={x.tools} className="col-span-2 grid grid-cols-2">
        {(['quiz', 'cards'] as const).map((v) => (
          <button key={v} type="button" role="radio" aria-checked={view === v} onClick={() => onView(v)} className={cn(cell, view === v ? 'bg-white/14 text-white' : idle)}>
            {icon(v === 'quiz' ? ClipboardCheck : Layers)}{t.lectures.tabsView[v]}
          </button>
        ))}
      </div>
      <Link to={`/podcasts?lecture=${id}`} className={cn(cell, idle)}>{icon(Headphones)}{t.lectures.podcast}</Link>
      <Link to={`/videos?lecture=${id}`} className={cn(cell, idle)}>{icon(Clapperboard)}{x.videoShort}</Link>
    </nav>
  );
};
