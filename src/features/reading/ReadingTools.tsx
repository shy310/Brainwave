import { useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type MouseEvent, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { Pause, Play, SkipBack, SkipForward, TextAa, Volume2, X } from '@/ui/icons';
import { useI18n } from '@/i18n';
import { cn } from '@/lib/cn';
import { storage } from '@/lib/storage';
import { useHideTabBar } from '@/app/chrome';
import { Button } from '@/ui/Button';
import { Segmented } from '@/ui/Segmented';
import { reducedMotion } from '@/ui/motion';
import { VOICE_PAIRS } from '@shared/tts';
import { LOCALES, type Locale } from '@shared/locales';
import { primeAudio, useCloudVoices } from '@/features/media/cloudVoice';
import { deviceVoice, useVoices, type Voice } from '@/features/media/speech';
import { placeIn } from '@/features/media/place';
import { usePlayback, type Unit } from '@/features/media/usePlayback';
import { useKeepAwake } from '@/features/lectures/useKeepAwake';
import type { ReadPart } from './parts';
import { READ_TEXTS } from './readTexts';

const RATES = [0.75, 1, 1.25, 1.5, 2];
const RATE_KEY = 'bw.readRate';
const LOOK_KEY = 'bw.readLook';
const SIZES = [1, 1.15, 1.3, 1.5];
const place = placeIn('bw.readAt.');

interface Look { size: number; spacing: number }
const savedLook = (): Look => {
  try {
    const x = JSON.parse(storage.get(LOOK_KEY) ?? '{}') as Partial<Look>;
    return { size: SIZES[x.size ?? 0] ? x.size ?? 0 : 0, spacing: [0, 1, 2].includes(x.spacing ?? 0) ? x.spacing ?? 0 : 0 };
  } catch { return { size: 0, spacing: 0 }; }
};

const onScreen = (el: Element) => { const r = el.getBoundingClientRect(); return r.bottom > 128 && r.top < window.innerHeight - (matchMedia('(min-width: 1024px)').matches ? 140 : 210); };

/**
 * A text to read or to listen to: "Read to me" says it part by part with the
 * part lit, and the reading settings change its size and spacing. The device's
 * own voice reads, so it's free and works without the AI. Elements with a
 * `data-read` id inside `children` are the parts (see parts.ts).
 */
export const ReadingTools = ({ parts, id, before, after, onReading, children }: {
  parts: ReadPart[];
  /** Remembers where the student stopped in this text. */
  id: string;
  /** More chips, at either end of the row. */
  before?: ReactNode; after?: ReactNode;
  /** The reading player opened or closed: another bar at the bottom should make room. */
  onReading?: (open: boolean) => void;
  children: ReactNode;
}) => {
  const { locale } = useI18n();
  const tr = READ_TEXTS[locale];
  const root = useRef<HTMLDivElement>(null);
  const opener = useRef<HTMLButtonElement>(null);
  const main = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const [showLook, setShowLook] = useState(false);
  const [look, setLook] = useState(savedLook);
  const [rate, setRate] = useState(() => { const r = Number(storage.get(RATE_KEY)); return RATES.includes(r) ? r : 1; });
  const [stopped, setStopped] = useState(() => place.get(id));

  const lang = parts[0]?.lang ?? locale;
  const voices = useVoices(lang);
  const cloud = useCloudVoices();
  // The device's own voice first: it costs nothing. The natural one only where the device has none.
  const { units, partOf, firstOf } = useMemo(() => {
    const units: Unit[] = [], partOf: number[] = [], firstOf: number[] = [];
    const found = new Map<string, Voice>();
    const voiceOf = (l: string): Voice => {
      if (!found.has(l)) found.set(l, deviceVoice(l) ?? (cloud && (LOCALES as readonly string[]).includes(l) ? { cloud: VOICE_PAIRS[l as Locale][0] } : null));
      return found.get(l)!;
    };
    parts.forEach((p, i) => {
      firstOf.push(units.length);
      p.sentences.forEach((text, j) => { units.push({ text, voice: voiceOf(p.lang), pauseAfter: j === p.sentences.length - 1 ? 450 : 150 }); partOf.push(i); });
    });
    return { units, partOf, firstOf };
    // `voices` is listed because some browsers only find their voices after a moment.
  }, [parts, cloud, voices]);
  const { index, playing, ended, play, pause, seek } = usePlayback(units, rate);
  const at = Math.min(partOf[index] ?? 0, parts.length - 1);
  const silent = open && units[index]?.voice === null;
  // Voices can take a moment to load: only then is it sure that there is none.
  const [checked, setChecked] = useState(false);
  useEffect(() => { if (!silent) { setChecked(false); return; } const timer = setTimeout(() => setChecked(true), 1500); return () => clearTimeout(timer); }, [silent]);

  useKeepAwake(open && playing);
  useHideTabBar(open);
  const tell = useRef(onReading);
  tell.current = onReading;
  useEffect(() => { if (!open) return; tell.current?.(true); return () => tell.current?.(false); }, [open]);
  useEffect(() => { if (open) main.current?.focus({ preventScroll: true }); }, [open]);
  useEffect(() => { if (open) place.set(id, ended ? 0 : at); }, [open, at, ended, id]);

  const lit = () => root.current?.querySelector(`[data-read="${CSS.escape(parts[at]?.id ?? '')}"]`) ?? null;
  // Marks the part on the page itself, so the notes aren't drawn again for every part.
  useLayoutEffect(() => {
    const el = open && !ended ? lit() : null;
    el?.setAttribute('data-lit', '');
    return () => el?.removeAttribute('data-lit');
  });
  const bring = (el: Element | null) => el?.scrollIntoView({ block: el.getBoundingClientRect().height > window.innerHeight * 0.6 ? 'start' : 'center', behavior: reducedMotion() ? 'instant' : 'smooth' });
  // The page follows the voice, but not when the student has scrolled away to look at something else.
  const last = useRef<Element | null>(null);
  const jumped = useRef(false);
  useEffect(() => {
    if (!open) { last.current = null; return; }
    const el = lit();
    if (el && (jumped.current || !last.current?.isConnected || onScreen(last.current)) && !(onScreen(el) && !jumped.current && el.getBoundingClientRect().bottom < window.innerHeight * 0.6)) bring(el);
    jumped.current = false;
    last.current = el;
  }, [open, at]);

  const goTo = (part: number) => { primeAudio(); jumped.current = true; seek(firstOf[Math.max(0, Math.min(part, parts.length - 1))], { play: true }); };
  const start = () => { setShowLook(false); setOpen(true); goTo(stopped < parts.length - 1 ? stopped : 0); };
  const close = () => { pause(); setOpen(false); setStopped(ended ? 0 : at); requestAnimationFrame(() => opener.current?.focus({ preventScroll: true })); };
  const press = () => { if (playing) { pause(); return; } primeAudio(); play(); };

  /** Tapping a part reads it. Links, buttons and selected words keep their own meaning. */
  const onTap = (e: MouseEvent) => {
    if (!open || !window.getSelection()?.isCollapsed) return;
    const el = e.target as Element;
    if (el.closest('a, button')) return;
    const part = parts.findIndex((p) => p.id === el.closest('[data-read]')?.getAttribute('data-read'));
    if (part < 0) return;
    e.stopPropagation(); // not the highlight under it
    goTo(part);
    jumped.current = false; // it's under the finger already
  };

  const change = (next: Partial<Look>) => { const x = { ...look, ...next }; setLook(x); storage.set(LOOK_KEY, JSON.stringify(x)); };
  const chip = 'inline-flex min-h-10 items-center gap-1.5 rounded-xl px-2.5 font-semibold text-link hover:bg-surface-2';

  return (
    <>
      <div className="-mx-2.5 flex flex-wrap items-center justify-between gap-1 print:hidden">
        <div className="flex flex-wrap items-center gap-2">
          {before}
          {parts.length > 0 && (
            <button ref={opener} type="button" onClick={start} disabled={open} className={cn(chip, 'disabled:opacity-50')}>
              <Volume2 className="size-5" aria-hidden="true" />{stopped > 0 && stopped < parts.length - 1 ? tr.goOn : tr.listen}
            </button>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" aria-label={tr.look} title={tr.look} aria-expanded={showLook} onClick={() => setShowLook((x) => !x)} className={cn(chip, 'w-11 justify-center px-0', showLook && 'bg-surface-2')}>
            <TextAa className="size-6" aria-hidden="true" />
          </button>
          {after}
        </div>
      </div>
      {showLook && (
        <div className="animate-rise space-y-4 border-y-[1.5px] border-line py-5 print:hidden">
          <div className="space-y-2">
            <p className="text-sm font-semibold" id="read-size">{tr.size}</p>
            <div role="radiogroup" aria-labelledby="read-size" className="flex gap-2">
              {SIZES.map((s, i) => (
                <button key={s} type="button" role="radio" aria-checked={look.size === i} aria-label={tr.sizes[i]} title={tr.sizes[i]} onClick={() => change({ size: i })}
                  style={{ fontSize: `${s}rem` }}
                  className={cn('flex h-12 flex-1 items-center justify-center rounded-xl font-bold transition-colors', look.size === i ? 'bg-brand-600 text-white' : 'bg-surface-2 hover:bg-brand-100 dark:hover:bg-brand-800')}>
                  <span aria-hidden="true">{{ en: 'Aa', ru: 'Аа', he: 'אב', ar: 'أب' }[locale]}</span>
                </button>
              ))}
            </div>
          </div>
          <div className="space-y-2">
            <p className="text-sm font-semibold">{tr.spacing}</p>
            <Segmented fill label={tr.spacing} value={String(look.spacing)} onChange={(v) => change({ spacing: Number(v) })} options={tr.spacings.map((label, i) => ({ value: String(i), label }))} />
            {lang === 'ar' && <p className="text-sm text-muted">{tr.joined}</p>}
          </div>
        </div>
      )}
      {/* eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions -- the player's buttons do the same from the keyboard */}
      <div ref={root} onClickCapture={onTap} data-spacing={look.spacing || undefined} data-joined={lang === 'ar' || undefined}
        className={cn('reading-look space-y-8', open && !ended && 'is-reading')} style={{ '--read-size': SIZES[look.size] } as CSSProperties}>
        {children}
      </div>
      {open && (
        <>
          <div aria-hidden="true" className="h-44 max-lg:h-52 print:hidden" />
          {/* On the body: inside a part of the page that moves, "fixed" would stay with that part. */}
          {/* On a phone it is above the bar at the bottom, so the study tools stay one tap away. */}
          {createPortal(<div data-ask-room className="pointer-events-none fixed inset-x-0 bottom-0 z-40 px-3 pb-[calc(0.625rem+env(safe-area-inset-bottom))] pt-8 max-lg:bottom-[calc(4.25rem+env(safe-area-inset-bottom))] max-lg:pb-2 print:hidden">
            <section aria-label={tr.player} onKeyDown={(e) => { if (e.key === 'Escape') { e.stopPropagation(); close(); } }}
              className="pointer-events-auto mx-auto max-w-lg space-y-2 rounded-[var(--radius-card)] bg-surface px-4 pb-3 pt-3.5 max-lg:space-y-1.5 max-lg:pb-2.5 max-lg:pt-2.5 shadow-[var(--shadow-float)] ring-1 ring-line/60 animate-rise">
              <div className="flex items-baseline justify-between gap-3 px-1 text-sm">
                <p className="min-w-0 truncate font-semibold" dir="auto">{ended ? tr.done : parts[at].under || tr.player}</p>
                <p className="shrink-0 tabular-nums text-muted">{tr.part(ended ? parts.length : at + 1, parts.length)}</p>
              </div>
              <div aria-hidden="true" className="h-2 overflow-hidden rounded bg-line">
                <div className="h-full origin-left bg-brand-600 transition-transform duration-300 ease-out" style={{ transform: `scaleX(${ended ? 1 : at / parts.length})` }} />
              </div>
              <div className="flex items-center gap-1">
                {/* In every language "play" points to the right, as in the players students know. */}
                <div className="flex items-center gap-1" dir="ltr">
                  <Button variant="ghost" size="icon" aria-label={tr.prev} title={tr.prev} disabled={at === 0 && !ended} onClick={() => goTo(ended ? at : at - 1)}>
                    <SkipBack className="size-5" aria-hidden="true" />
                  </Button>
                  <Button ref={main} size="icon" className="size-12 pointer-coarse:size-12" aria-label={playing ? tr.pause : tr.play} onClick={press}>
                    {playing ? <Pause className="size-6" aria-hidden="true" /> : <Play className="size-6" aria-hidden="true" />}
                  </Button>
                  <Button variant="ghost" size="icon" aria-label={tr.next} title={tr.next} disabled={at >= parts.length - 1} onClick={() => goTo(at + 1)}>
                    <SkipForward className="size-5" aria-hidden="true" />
                  </Button>
                </div>
                <select aria-label={tr.speed} title={tr.speed} value={rate} onChange={(e) => { setRate(Number(e.target.value)); storage.set(RATE_KEY, e.target.value); }}
                  className="ms-auto h-10 rounded-xl border border-line bg-surface px-2.5 text-sm text-fg pointer-coarse:h-11">
                  {RATES.map((r) => <option key={r} value={r}>{r}×</option>)}
                </select>
                <Button variant="ghost" size="icon" aria-label={tr.close} title={tr.close} onClick={close}><X className="size-5" aria-hidden="true" /></Button>
              </div>
              <p className="px-1 text-xs text-muted">{checked && silent ? tr.noVoice : tr.tap}</p>
            </section>
          </div>, document.body)}
        </>
      )}
    </>
  );
};
