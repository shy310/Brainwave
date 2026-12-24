import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, Check, RotateCcw, Share2 } from '@/ui/icons';
import { useI18n } from '@/i18n';
import { canShare, share } from '@/lib/share';
import { useHideTabBar } from '@/app/chrome';
import { cn } from '@/lib/cn';
import { play } from '@/lib/sound';
import { storage } from '@/lib/storage';
import { Button } from '@/ui/Button';
import { LiveWave } from '@/ui/LiveWave';
import { BackLink } from '@/ui/PageHeader';
import { Segmented } from '@/ui/Segmented';
import { useAuth } from '@/features/auth/AuthProvider';
import { track } from '@/features/stats/activity';
import { localDay } from '@shared/activity';
import { gradeBand } from '@shared/grades';
import { dateLocale } from '@shared/locales';
import { MISSED, PER_DAY, PLACE_LEVELS, cityName, compare, countryName, dailyPlaces, factAbout, morePlaces, placeOf, pointsFor, type PlacesLevel, type Spot } from '@shared/places';
import { PinMap } from './PinMap';

const KEY = 'bw.where';
/** How far off each of the day's places was, in km, and the places to ask again some day. */
interface Saved { day: string; level?: PlacesLevel; done: Partial<Record<PlacesLevel, number[]>>; missed: string[] }
const load = (day: string): Saved => {
  try { const s = JSON.parse(storage.get(KEY) ?? 'null') as Saved | null; if (s) return { day, level: s.level, missed: s.missed ?? [], done: s.day === day ? s.done : {} }; } catch { /* start fresh */ }
  return { day, done: {}, missed: [] };
};

interface Round { kind: 'day' | 'again' | 'more'; ids: string[]; km: number[] }

/** Where is it? Five cities a day to put on the map. Needs no lectures; what went wrong comes back. */
export default function WherePage() {
  const { t, locale } = useI18n();
  const tw = t.game.where;
  const { profile } = useAuth();
  // The map needs the whole screen on a phone.
  useHideTabBar();
  const [day] = useState(() => localDay());
  const [saved, setSaved] = useState(() => load(day));
  const band = profile ? gradeBand(profile.grade) : 'middle';
  const level = saved.level ?? (band === 'early' || band === 'elementary' ? 'easy' : 'medium');
  const save = (s: Saved) => { setSaved(s); storage.set(KEY, JSON.stringify(s)); };
  const today = (l: PlacesLevel): Round => ({ kind: 'day', ids: dailyPlaces(day, l), km: saved.done[l] ?? [] });
  const [round, setRound] = useState<Round>(() => today(level));
  const [pin, setPin] = useState<Spot | null>(null);
  const [found, setFound] = useState(false);
  const [copied, setCopied] = useState(false);
  const top = useRef<HTMLDivElement>(null);

  const at = found ? round.km.length - 1 : round.km.length, over = at >= round.ids.length;
  const place = over ? null : placeOf(round.ids[at])!;
  const result = useMemo(() => (found && place && pin ? compare(pin, place) : null), [found, place, pin]);
  const fact = useMemo(() => (found && place ? factAbout(place) : null), [found, place]);
  const km = (n: number) => new Intl.NumberFormat(dateLocale(locale), { style: 'unit', unit: 'kilometer', maximumFractionDigits: 0 }).format(n >= 100 ? Math.round(n / 10) * 10 : Math.round(n));
  const points = round.km.map((n) => pointsFor(n, level)), sum = points.reduce((a, b) => a + b, 0), far = round.ids.filter((_, i) => points[i] < MISSED);

  // The next question starts at the top, also after a long answer on a small phone.
  useEffect(() => { if (!found) top.current?.scrollIntoView({ block: 'nearest' }); }, [at, found]);

  const start = (r: Round) => { setRound(r); setPin(null); setFound(false); setCopied(false); };
  const pickLevel = (l: PlacesLevel) => { save({ ...saved, level: l }); start(today(l)); };
  const check = () => {
    if (!pin || !place) return;
    const off = Math.round(compare(pin, place).km), p = pointsFor(off, level), next = { ...round, km: [...round.km, off] };
    play(p >= MISSED ? 'right' : 'wrong');
    setRound(next); setFound(true);
    const missed = p < MISSED ? [...new Set([...saved.missed, place.id])] : saved.missed.filter((id) => id !== place.id);
    if (round.kind === 'day') {
      if (next.km.length === next.ids.length) track({ quizzes: 1 });
      save({ ...saved, level, missed, done: { ...saved.done, [level]: next.km } });
    } else save({ ...saved, level, missed });
  };
  const goOn = () => { setPin(null); setFound(false); };
  const shareResult = async () => {
    const s = tw.shareText(new Date().toLocaleDateString(dateLocale(locale), { day: 'numeric', month: 'long' }), t.game.numbers.levels[level], sum, PER_DAY * 100);
    if (canShare()) await share({ text: s }); else await navigator.clipboard.writeText(s).then(() => setCopied(true), () => {});
  };

  return (
    <div ref={top} className="mx-auto max-w-3xl scroll-mt-24 space-y-4">
      <BackLink to="/play" label={t.game.title} />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-2xl font-bold sm:text-3xl">{tw.name}</h1>
        <Segmented label={t.game.numbers.level} value={level} onChange={pickLevel} options={PLACE_LEVELS.map((l) => ({ value: l, label: t.game.numbers.levels[l] }))} />
      </div>

      {place ? (
        <>
          <div className="flex items-end justify-between gap-4">
            <div className="min-w-0">
              <p className="text-sm font-semibold text-muted">{round.kind === 'day' ? tw.today : round.kind === 'again' ? tw.again : tw.more} · {tw.step(at + 1, round.ids.length)}</p>
              <h2 className="font-display text-3xl font-bold leading-tight sm:text-4xl" dir="auto">{cityName(place, locale)}</h2>
              {(level !== 'hard' || found) && <p dir="auto">{countryName(place, locale)}</p>}
            </div>
            <ol className="flex shrink-0 gap-1.5 pb-1.5" aria-hidden="true">
              {round.ids.map((id, i) => <li key={id} className={cn('size-3 rounded-full', i < round.km.length ? (points[i] >= MISSED ? 'bg-emerald-600' : 'bg-accent-400') : i === at ? 'bg-brand-600' : 'bg-line')} />)}
            </ol>
          </div>
          <PinMap key={`${round.kind} ${at} ${place.id}`} place={place} pin={pin} onPin={setPin} found={found} onHint={() => setPin(null)}>
            <Button className="flex-1 sm:flex-none" disabled={!pin} onClick={check} icon={<Check className="size-4" />}>{tw.check}</Button>
          </PinMap>
          {result && (
            <section role="status" className="animate-fade-in flex flex-wrap items-center gap-4 rounded-[var(--radius-card)] bg-surface p-4 shadow-[var(--shadow-soft)] sm:p-5">
              <LiveWave expression={points[at] >= 90 ? 'starry' : points[at] >= MISSED ? 'happy' : 'thinking'} size={64} className="shrink-0" />
              <div className="min-w-0 flex-[1_1_14rem]">
                <h3 className="font-display text-xl font-bold">{points[at] >= 90 ? tw.spotOn : points[at] >= MISSED ? tw.close : tw.nowYouKnow}</h3>
                <p>{result.km < 50 ? tw.exact : tw.off(km(result.km), result.side)}</p>
                {fact && <p className="text-muted">{fact.kind === 'equator' ? tw.equator(cityName(place, locale)) : tw.sameHeight(cityName(place, locale), cityName(fact.other, locale), fact.kind)}</p>}
              </div>
              <Button onClick={goOn} autoFocus icon={<ArrowRight className="size-4 rtl:-scale-x-100" />}>{at + 1 < round.ids.length ? tw.next : tw.finish}</Button>
            </section>
          )}
        </>
      ) : (
        <section className="animate-fade-in space-y-5 rounded-[var(--radius-card)] bg-surface p-5 shadow-[var(--shadow-soft)] sm:p-6">
          <div className="flex flex-wrap items-center gap-5">
            <LiveWave expression={far.length ? 'happy' : 'starry'} size={96} className="shrink-0" />
            <div className="min-w-0 flex-[1_1_14rem]">
              <h2 className="font-display text-xl font-bold">{round.kind === 'day' ? tw.allDone : tw.roundDone}</h2>
              <p>{tw.points(sum, round.ids.length * 100)}</p>
              <p className="text-muted">{far.length ? tw.comesBack : round.kind === 'day' ? tw.tomorrow : ''}</p>
            </div>
          </div>
          <ul className="divide-y divide-line">
            {round.ids.map((id, i) => {
              const p = placeOf(id)!;
              return (
                <li key={id} className="flex items-baseline justify-between gap-4 py-2">
                  <span className="min-w-0" dir="auto"><strong>{cityName(p, locale)}</strong> <span className="text-muted">{countryName(p, locale)}</span></span>
                  <span className="shrink-0 tabular-nums">{round.km[i] < 50 ? tw.exact : tw.away(km(round.km[i]))}</span>
                </li>
              );
            })}
          </ul>
          <div className="flex flex-wrap gap-2">
            {far.length > 0 && <Button icon={<RotateCcw className="size-4" />} onClick={() => start({ kind: 'again', ids: far, km: [] })}>{tw.tryFar}</Button>}
            <Button variant={far.length ? 'secondary' : 'primary'} onClick={() => start({ kind: 'more', ids: morePlaces(level, saved.missed, round.ids), km: [] })}>{tw.playMore}</Button>
            {round.kind === 'day' && <Button variant="secondary" icon={<Share2 className="size-4" />} onClick={() => void shareResult()}>{copied ? t.game.numbers.copied : t.game.numbers.share}</Button>}
          </div>
        </section>
      )}
    </div>
  );
}
