import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router';
import { ArrowRight, GraduationCap, Mic, Play, Upload } from '@/ui/icons';
import { useI18n } from '@/i18n';
import { cn } from '@/lib/cn';
import { storage } from '@/lib/storage';
import { linkButton } from '@/ui/linkButton';
import { tellWave } from '@/wave/bus';
import { useWaveMode } from '@/wave/Here';
import { localDay } from '@shared/activity';
import { youtubeId } from '@shared/youtube';
import { HOME_TEXTS } from './homeTexts';
import { YOUNG_TEXTS } from './youngTexts';

const SEEN = 'bw.wave.seen';
/** He greets once a day, and is glad when somebody was away for a few days. */
const greeting = (): 'hello' | 'back' | null => {
  const today = localDay(), last = storage.get(SEEN);
  if (last === today) return null;
  storage.set(SEEN, today);
  return last && Date.parse(today) - Date.parse(last) > 2 * 864e5 ? 'back' : 'hello';
};

/** Good to see you, by name. */
export const Greeting = ({ name }: { name: string }) => {
  const { t } = useI18n(), off = useWaveMode() === 'off';
  useEffect(() => { if (off) return; const id = setTimeout(() => { const is = greeting(); if (is) tellWave({ is }); }, 300); return () => clearTimeout(id); }, [off]);
  return <h1 id="hello" className="pe-28 text-title sm:pe-40" dir="auto">{t.home.greeting(name)}</h1>;
};

/**
 * Material goes in here: record, upload, paste a link or ask. Somebody who has nothing yet gets it as the big blue thing
 * that is next; the youngest, who have no lectures, get a game or a topic there.
 */
export const AddBox = ({ young, first }: { young: boolean; first: boolean }) => {
  const { t, locale } = useI18n();
  const tx = HOME_TEXTS[locale], tq = t.home.quick, ty = YOUNG_TEXTS[locale];
  const navigate = useNavigate();
  const [text, setText] = useState('');
  const go = (e: FormEvent) => {
    e.preventDefault();
    const q = text.trim(); if (!q) return;
    const link = /^(https?:\/\/|www\.)\S+$/i.test(q) || (youtubeId(q) && !/\s/.test(q));
    if (link) void navigate('/lectures/new?tab=youtube', { state: { link: q } });
    else void navigate('/tutor', { state: { ask: q } });
  };
  const big = 'max-[22.4375rem]:px-2 min-h-14 w-full px-4 text-[1.0625rem]';
  const one = cn(linkButton, big, first ? 'bg-white text-brand-950 hover:bg-brand-100' : 'bg-brand-600 text-white hover:bg-brand-700');
  const two = cn(linkButton, big, first ? 'bg-brand-950 text-white hover:bg-brand-900' : 'bg-surface text-fg hover:bg-line');
  return (
    <nav aria-label={tq.title} data-wave={first ? 'ledge' : undefined} className={cn('relative flex min-w-0 flex-col justify-between gap-4 overflow-hidden rounded-[var(--radius-card)] p-4 max-[22.4375rem]:p-3 sm:p-6', first ? 'min-h-56 bg-brand-600 text-white sm:p-8' : 'bg-surface-2')}>
      {first && <svg aria-hidden="true" viewBox="0 0 400 200" preserveAspectRatio="none" className="absolute inset-x-0 bottom-0 h-3/5 w-full text-brand-700 rtl:-scale-x-100"><path fill="currentColor" d="M0 150c60-46 118-46 176-8s112 26 150-34 60-66 74-70v162H0z" /></svg>}
      <div className="relative">
        <h2 className={cn('font-extrabold tracking-tight', first ? 'max-w-[22ch] text-xl leading-[1.12]' : 'text-xl')}>{first ? (young ? ty.first.title : tx.lead) : tx.add}</h2>
        {(!first || young) && <p className={cn('mt-1', first ? 'text-[1.0625rem] font-medium' : 'text-fg/80 max-lg:hidden')}>{first ? ty.first.body : young ? t.home.subtitle : tx.lead}</p>}
      </div>
      <div className="relative grid grid-cols-2 gap-2 big:grid-cols-1">
        {young ? <>
          <Link to={first ? '/play/ten' : '/learn'} className={one}>{first ? <Play className="size-5" aria-hidden="true" /> : <GraduationCap className="size-5" aria-hidden="true" />}{first ? ty.first.go : ty.topics}</Link>
          <Link to={first ? '/learn' : '/lectures/new'} className={two}>{first ? <GraduationCap className="size-5" aria-hidden="true" /> : <Mic className="size-5" aria-hidden="true" />}{first ? ty.topics : tq.record}</Link>
        </> : <>
          <Link to="/lectures/new" className={one}><Mic className="size-5" aria-hidden="true" />{tq.record}</Link>
          <Link to="/lectures/new?tab=upload" className={two}><Upload className="size-5" weight="bold" aria-hidden="true" />{tq.upload}</Link>
        </>}
        <form onSubmit={go} className={cn('col-span-full flex min-w-0 rounded-xl border focus-within:ring-[3px] focus-within:ring-accent-400', first ? 'border-transparent bg-white text-brand-950' : 'border-transparent bg-surface text-fg dark:border-line')}>
          <input value={text} onChange={(e) => setText(e.target.value)} aria-label={tx.field} placeholder={tx.field} autoComplete="off" enterKeyHint="go" dir="auto"
            className={cn('min-h-14 min-w-0 flex-1 rounded-xl bg-transparent px-4 text-[1.0625rem] outline-none placeholder:text-slate-600', !first && 'dark:placeholder:text-muted')} />
          <button type="submit" aria-label={tx.go} title={tx.go} className="m-2 flex size-11 shrink-0 items-center justify-center rounded-[9px] bg-navy text-white hover:bg-brand-600 dark:bg-brand-600 dark:hover:bg-brand-700"><ArrowRight className="size-5 rtl:-scale-x-100" weight="bold" aria-hidden="true" /></button>
        </form>
      </div>
    </nav>
  );
};
