import { Link } from 'react-router';
import { ArrowRight, Play } from '@/ui/icons';
import { useI18n } from '@/i18n';
import { cn } from '@/lib/cn';
import { GameArt } from '@/features/game/GameArt';
import { TRY_TEXTS } from './tryTexts';

/** What each lesson and the episode is about, drawn like the games' pictures: the one that is different, day and night, two people talking. */
const ART = {
  pill: <>
    <g fill="#80b8ff"><ellipse cx="48" cy="34" rx="20" ry="12" transform="rotate(-18 48 34)" /><ellipse cx="102" cy="26" rx="20" ry="12" transform="rotate(12 102 26)" /><ellipse cx="40" cy="84" rx="20" ry="12" transform="rotate(14 40 84)" /><ellipse cx="108" cy="92" rx="20" ry="12" transform="rotate(-10 108 92)" /></g>
    <ellipse cx="80" cy="59" rx="22" ry="13.5" fill="#febf46" /><g fill="#0b2559"><circle cx="73" cy="57" r="2.6" /><circle cx="87" cy="57" r="2.6" /></g><path d="M75 64q5 4 10 0" fill="none" stroke="#0b2559" strokeWidth="2.4" strokeLinecap="round" />
    <g transform="rotate(-32 218 60)"><path d="M218 36h32a24 24 0 0 1 0 48h-32z" fill="#fff" /><path d="M218 36h-32a24 24 0 0 0 0 48h32z" fill="#0064e6" /><path d="M184 46h28" stroke="#fff" strokeOpacity={0.55} strokeWidth="5" strokeLinecap="round" /></g>
  </>,
  night: <>
    <circle cx="62" cy="60" r="21" fill="#febf46" /><path d="M62 27V18M62 93V102M29 60H20M39 37L32 30M39 83L32 90M85 37L92 30M85 83L92 90" stroke="#febf46" strokeWidth="5" strokeLinecap="round" />
    <circle cx="206" cy="60" r="42" fill="#3d98ff" /><path d="M206 18a42 42 0 0 1 0 84a30 42 0 0 0 0-84z" fill="#05183f" /><path d="M176 48q12-14 22-4q8 8-4 14q-14 8-18-10zM184 80q8-10 18-4q4 8-6 12q-8 0-12-8z" fill="#dbeaff" />
    <path d="M108 60H150" stroke="#febf46" strokeWidth="4" strokeLinecap="round" strokeDasharray="1 11" /><g fill="#fff"><circle cx="274" cy="28" r="2.5" /><circle cx="292" cy="62" r="3" /><circle cx="270" cy="94" r="2" /></g>
  </>,
  pump: <>
    <path d="M96 26h72a14 14 0 0 1 14 14v22a14 14 0 0 1-14 14h-44l-16 14v-14h-12a14 14 0 0 1-14-14V40a14 14 0 0 1 14-14z" fill="#0064e6" /><path d="M104 44v14M116 38v26M128 46v10M140 36v30M152 42v18" stroke="#fff" strokeWidth="6" strokeLinecap="round" />
    <path d="M206 48h26a13 13 0 0 1 13 13v18a13 13 0 0 1-13 13h-3v13l-15-13h-18a13 13 0 0 1-13-13" fill="none" stroke="#febf46" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" /><path d="M208 64v12M220 60v20M196 68v6" stroke="#febf46" strokeWidth="5" strokeLinecap="round" />
  </>,
};
const Art = ({ of }: { of: keyof typeof ART }) => (
  <span className="relative block h-24 w-full bg-[#0b2559] sm:h-32" aria-hidden="true">
    <svg viewBox="0 0 320 120" className="size-full">{ART[of]}</svg>
    <span className="absolute bottom-2 end-2 flex size-8 items-center justify-center rounded-full bg-white text-brand-700"><Play className="size-4" weight="fill" /></span>
  </span>
);

const GAMES = ['where', 'moths', 'clock'] as const;

/** On the first page: real things that open without an account. The two lessons and the last game suit different ages. */
export default function TryNow() {
  const { t, locale } = useI18n();
  const tx = TRY_TEXTS[locale];
  const card = 'pressable lift group flex flex-col overflow-hidden rounded-[var(--radius-card)] bg-surface shadow-[var(--shadow-soft)] ring-1 ring-line/70';
  const words = (kind: string, title: string, young?: boolean) => (
    <span className="flex-1 p-3 sm:p-4">
      <span className="block text-sm text-muted">{kind}{young && ` · ${tx.young}`}</span>
      <span className="mt-0.5 block font-display text-lg font-bold leading-snug group-hover:text-brand-700 dark:group-hover:text-brand-300">{title}</span>
    </span>
  );
  return (
    <>
      <ul className="grid grid-cols-2 gap-3 max-[339px]:grid-cols-1 sm:gap-4 lg:grid-cols-3">
        {([['pill', tx.pill], ['night', tx.night, true]] as const).map(([id, title, young]) => (
          <li key={id} className="flex"><Link to={`/videos/example-${id}`} className={cn(card, 'w-full')}><Art of={id} />{words(tx.kinds.video, title, young)}</Link></li>
        ))}
        <li className="flex"><Link to="/podcasts/example-pump" className={cn(card, 'w-full')}><Art of="pump" />{words(tx.kinds.podcast, tx.pump)}</Link></li>
        {GAMES.map((g) => (
          <li key={g} className="flex"><Link to={`/play/${g}`} className={cn(card, 'w-full')}><GameArt game={g} className="h-24 w-full bg-[#0b2559] sm:h-32" />{words(tx.kinds.game, t.game[g].name, g === 'clock')}</Link></li>
        ))}
      </ul>
      <p className="mt-4"><Link to="/play" className="inline-flex min-h-11 items-center gap-2 font-semibold text-brand-700 hover:underline dark:text-brand-300">{tx.all}<ArrowRight className="size-4 rtl:-scale-x-100" aria-hidden="true" /></Link></p>
    </>
  );
}
