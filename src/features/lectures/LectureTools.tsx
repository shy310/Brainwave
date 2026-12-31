import { useState } from 'react';
import { Link } from 'react-router';
import { ArrowRight, Clapperboard, ClipboardCheck, FileText, Headphones, Layers, MessageCircle, Mic, Network, PenLine, Users, type IconType } from '@/ui/icons';
import { useI18n } from '@/i18n';
import { cn } from '@/lib/cn';
import { GUEST_TEXTS } from '@/features/podcasts/guestTexts';
import { FINGER_TEXTS } from '@/features/game/fingerTexts';
import { canPlay } from '@/features/game/fingers';
import { HUES, type Hue } from '@/ui/tools';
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

/** Every tool has its colour here too, so it is found by its look. */
const Sign = ({ icon: Icon, hue, className }: { icon: IconType; hue: Hue; className?: string }) => (
  <span aria-hidden="true" className={cn('flex shrink-0 items-center justify-center text-white', HUES[hue].sign, className)}><Icon className="size-5" weight="fill" /></span>
);
const Row = ({ icon, hue, name, what }: { icon: IconType; hue: Hue; name: string; what: string }) => <>
  <Sign icon={icon} hue={hue} className="size-11 rounded-[0.85rem]" />
  <span className="min-w-0 flex-1 text-start"><span className="block font-bold leading-snug">{name}</span><span className="block text-[0.90625rem] leading-snug text-fg/80">{what}</span></span>
</>;
const row = 'press group flex min-h-16 w-full items-center gap-3 rounded-2xl p-2.5';

/**
 * What can be done with a lecture. On a computer it stands beside the notes: ask Wave, then the tools. On a phone the main
 * five are in the bar at the bottom (LectureDock) and only the other ways to study it stand here, under the notes.
 */
export const LectureTools = ({ lecture, view, onView, onAsk }: Props) => {
  const { t, locale } = useI18n(), x = LECTURE_TEXTS[locale], id = lecture.id;
  const [q, setQ] = useState('');
  const questions = lecture.quiz?.questions.length ?? 0, cards = lecture.flashcards?.cards.length ?? 0, words = Boolean(lecture.flashcards?.words);
  const views = [
    { v: 'quiz' as const, icon: ClipboardCheck, hue: 'grape' as Hue, name: t.lectures.tabsView.quiz, what: questions ? `${x.quiz}: ${questions}` : x.quizNew },
    { v: 'cards' as const, icon: Layers, hue: 'blue' as Hue, name: t.lectures.tabsView.cards, what: cards ? `${x.cards}: ${cards}` : x.cardsNew },
  ];
  const main = [
    { to: `/podcasts?lecture=${id}`, icon: Headphones, hue: 'mint' as Hue, name: t.lectures.podcast, what: x.podcast },
    { to: `/videos?lecture=${id}`, icon: Clapperboard, hue: 'rose' as Hue, name: t.lectures.video, what: x.video },
  ];
  const more = [
    { to: words ? `/words/${id}` : `/lectures/${id}/recall`, icon: PenLine, hue: 'blue' as Hue, name: words ? t.lectures.tools.practiseWords : t.lectures.recall.open, what: words ? x.words : x.memory, show: Boolean(lecture.notes) },
    { to: `/lectures/${id}/cheatsheet`, icon: FileText, hue: 'mint' as Hue, name: t.lectures.cheat.short, what: x.sheet, show: Boolean(lecture.notes) },
    { to: `/lectures/${id}/map`, icon: Network, hue: 'teal' as Hue, name: t.lectures.map.title, what: x.map, show: Boolean(lecture.notes) },
    { to: `/podcasts/guest?lecture=${id}`, icon: Mic, hue: 'grape' as Hue, name: GUEST_TEXTS[locale].open, what: x.guest, show: Boolean(lecture.notes) },
    { to: `/play/fingers?lecture=${id}`, icon: Users, hue: 'rose' as Hue, name: FINGER_TEXTS[locale].link, what: x.fingers, show: canPlay(lecture.quiz?.questions) },
  ].filter((m) => m.show);
  return (
    <aside aria-label={x.tools} className="lec-tools print:hidden lg:sticky lg:top-0 lg:max-h-dvh lg:self-start lg:overflow-y-auto lg:p-4 lg:pb-6">
      <form className="hidden rounded-[1.5rem] bg-brand-600 p-4 pt-20 text-white lg:block"
        onSubmit={(e) => { e.preventDefault(); const said = q.trim(); setQ(''); onAsk((e.nativeEvent as SubmitEvent).submitter, said || undefined); }}>
        <h2 className="mb-2.5 text-[1.35rem] font-extrabold tracking-tight">{x.askWave}</h2>
        <div data-wave="ask" className="flex items-center gap-1.5 rounded-xl bg-white p-1.5 text-brand-950 focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-white">
          <input value={q} onChange={(e) => { setQ(e.target.value); tellWave({ is: 'asking' }); }} onFocus={() => tellWave({ is: 'asking' })} aria-label={t.lectures.askPanel.title} placeholder={x.askField}
            maxLength={2000} autoComplete="off" dir="auto" className="min-h-10 min-w-0 flex-1 bg-transparent px-2.5 text-base outline-none placeholder:text-[#4a6190]" />
          <button type="submit" aria-label={t.lectures.askPanel.open} className="press flex size-10 shrink-0 items-center justify-center rounded-[9px] bg-navy text-white hover:bg-brand-800"><ArrowRight className="size-5 rtl:-scale-x-100" aria-hidden="true" /></button>
        </div>
      </form>
      <div className="mx-auto max-w-[46rem] px-5 pb-32 sm:px-8 lg:px-0 lg:pb-0 lg:pt-5">
        <section className="hidden lg:block">
          <h2 className="text-xl font-extrabold tracking-tight">{x.tools}</h2>
          <div role="radiogroup" aria-label={x.tools} className="mt-2.5 space-y-2">
            {views.map((m) => (
              <button key={m.v} type="button" role="radio" aria-checked={view === m.v} onClick={() => onView(m.v)}
                className={cn(row, HUES[m.hue].field, view === m.v && 'ring-[3px] ring-inset ring-brand-600 dark:ring-brand-300')}><Row icon={m.icon} hue={m.hue} name={m.name} what={m.what} /></button>
            ))}
          </div>
          <div className="mt-2 space-y-2">{main.map((m) => <Link key={m.to} to={m.to} className={cn(row, HUES[m.hue].field)}><Row icon={m.icon} hue={m.hue} name={m.name} what={m.what} /></Link>)}</div>
        </section>
        {more.length > 0 && (
          <section className="lg:mt-6">
            <h2 className="text-xl font-extrabold tracking-tight">{x.more}</h2>
            <ul className="mt-2.5 grid gap-2 sm:grid-cols-2 lg:grid-cols-1 lg:gap-0">
              {more.map((m) => (
                <li key={m.to}>
                  <Link to={m.to} className={cn(row, 'max-lg:bg-surface-2 hover:bg-surface-2 lg:-mx-1 lg:min-h-0 lg:p-1.5')}><Row icon={m.icon} hue={m.hue} name={m.name} what={m.what} /></Link>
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
  const cell = 'group flex min-h-[4.25rem] min-w-0 flex-col items-center justify-center gap-1 px-0.5 text-[min(0.78125rem,3.5vw)] font-semibold leading-tight';
  const icon = (Icon: IconType, hue: Hue) => <Sign icon={Icon} hue={hue} className="h-8 w-11 rounded-xl" />;
  return (
    <nav aria-label={x.tools} className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t-[1.5px] border-line bg-surface pb-[env(safe-area-inset-bottom)] print:hidden lg:hidden">
      <button type="button" aria-label={t.lectures.askPanel.open} className={cell} onClick={(e) => onAsk(e.currentTarget)}>{icon(MessageCircle, 'teal')}{t.lectures.askPanel.open}</button>
      <div role="radiogroup" aria-label={x.tools} className="col-span-2 grid grid-cols-2">
        {(['quiz', 'cards'] as const).map((v) => (
          <button key={v} type="button" role="radio" aria-checked={view === v} onClick={() => onView(v)} className={cn(cell, view === v && 'bg-surface-2 text-link')}>
            {icon(v === 'quiz' ? ClipboardCheck : Layers, v === 'quiz' ? 'grape' : 'blue')}{t.lectures.tabsView[v]}
          </button>
        ))}
      </div>
      <Link to={`/podcasts?lecture=${id}`} className={cell}>{icon(Headphones, 'mint')}{t.lectures.podcast}</Link>
      <Link to={`/videos?lecture=${id}`} className={cell}>{icon(Clapperboard, 'rose')}{x.videoShort}</Link>
    </nav>
  );
};
