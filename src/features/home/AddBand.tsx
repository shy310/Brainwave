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

/** The first thing on Home: material goes in here. Record, upload, paste a link or ask. For the youngest, who have no lectures: a topic or a lesson. */
export const AddBand = ({ name, young, first }: { name: string; young: boolean; first: boolean }) => {
  const { t, locale } = useI18n();
  const tx = HOME_TEXTS[locale], tq = t.home.quick, ty = YOUNG_TEXTS[locale];
  const navigate = useNavigate();
  const [text, setText] = useState(''), off = useWaveMode() === 'off';
  useEffect(() => { if (off) return; const id = setTimeout(() => { const is = greeting(); if (is) tellWave({ is }); }, 300); return () => clearTimeout(id); }, [off]);
  const go = (e: FormEvent) => {
    e.preventDefault();
    const q = text.trim(); if (!q) return;
    const link = /^(https?:\/\/|www\.)\S+$/i.test(q) || (youtubeId(q) && !/\s/.test(q));
    if (link) void navigate('/lectures/new?tab=youtube', { state: { link: q } });
    else void navigate('/tutor', { state: { ask: q } });
  };
  const big = 'max-[359px]:px-2 min-h-14 px-5 text-[17px] sm:px-6';
  return (
    <section aria-labelledby="hello" className="bg-navy px-4 pb-6 pt-6 text-white sm:px-8 sm:pb-8 lg:px-11 lg:pt-9 print:hidden">
      <h1 id="hello" className="text-[1.75rem] leading-[1.1] sm:text-[2.35rem] pe-28 sm:pe-40" dir="auto">{t.home.greeting(name)}</h1>
      <p className="mt-1.5 text-[17px] font-medium text-on-navy pe-28 sm:pe-40 sm:text-xl">{young ? t.home.subtitle : tx.lead}</p>
      <nav aria-label={tq.title} data-wave="ledge" className="mt-5 grid grid-cols-2 gap-2.5 sm:mt-7 lg:grid-cols-[auto_auto_minmax(0,1fr)]">
        {young ? <>
          <Link to={first ? '/play/ten' : '/learn'} className={cn(linkButton, big, 'bg-brand-600 text-white hover:bg-brand-500')}>{first ? <Play className="size-5" weight="fill" aria-hidden="true" /> : <GraduationCap className="size-5" aria-hidden="true" />}{first ? ty.first.go : ty.topics}</Link>
          <Link to={first ? '/learn' : '/lectures/new'} className={cn(linkButton, big, 'bg-white text-brand-950 hover:bg-brand-100')}>{first ? <GraduationCap className="size-5" aria-hidden="true" /> : <Mic className="size-5" weight="fill" aria-hidden="true" />}{first ? ty.topics : tq.record}</Link>
        </> : <>
          <Link to="/lectures/new" className={cn(linkButton, big, 'bg-brand-600 text-white hover:bg-brand-500')}><Mic className="size-5" weight="fill" aria-hidden="true" />{tq.record}</Link>
          <Link to="/lectures/new?tab=upload" className={cn(linkButton, big, 'bg-white text-brand-950 hover:bg-brand-100')}><Upload className="size-5" weight="bold" aria-hidden="true" />{tq.upload}</Link>
        </>}
        <form onSubmit={go} className="col-span-2 flex min-w-0 rounded-xl bg-white focus-within:ring-[3px] focus-within:ring-accent-400 lg:col-span-1">
          <input value={text} onChange={(e) => setText(e.target.value)} aria-label={tx.field} placeholder={tx.field} autoComplete="off" enterKeyHint="go" dir="auto"
            className="min-h-14 min-w-0 flex-1 rounded-xl bg-transparent px-4 text-[17px] text-brand-950 outline-none placeholder:text-slate-600" />
          <button type="submit" aria-label={tx.go} title={tx.go} className="m-1.5 flex size-11 shrink-0 items-center justify-center rounded-[9px] bg-navy text-white hover:bg-brand-600"><ArrowRight className="size-5 rtl:-scale-x-100" weight="bold" aria-hidden="true" /></button>
        </form>
      </nav>
    </section>
  );
};
