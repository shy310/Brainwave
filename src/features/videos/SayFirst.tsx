import { useI18n } from '@/i18n';
import { LiveWave } from '@/ui/LiveWave';
import { SAY_FIRST_TEXTS } from './sayFirstTexts';

const WIDTHS = ['68%', '84%', '58%', '76%'];

/**
 * The pause before the summary: the student says the main ideas first, with an empty line for each one, and then the
 * summary fills them in. Summing up in a pause helps memory more than the pause alone (docs/nonstop/RESEARCH.md, cycle 81).
 */
export const SayFirst = ({ ask, count, onShow }: { ask: string; count: number; onShow: () => void }) => {
  const { locale } = useI18n();
  return (
    <div data-testid="say-first" className="flex min-h-full flex-col justify-center gap-4 p-[5cqw] @2xl:gap-[2.6cqw]" onClick={(e) => e.stopPropagation()}>
      <p className="font-display text-[clamp(1.125rem,4.2cqw,2.75rem)] font-bold leading-snug" dir="auto">{ask}</p>
      <ol className="w-full max-w-[36em] space-y-2.5 text-[clamp(0.875rem,2.6cqw,1.6rem)] @2xl:space-y-[1.5cqw]" aria-hidden="true">
        {Array.from({ length: Math.min(count, 6) }, (_, i) => (
          <li key={i} className="flex items-center gap-[0.7em]">
            <span className="flex size-[1.7em] shrink-0 items-center justify-center rounded-full bg-accent-400 font-bold tabular-nums text-brand-950">{i + 1}</span>
            <span className="h-[0.18em] rounded-full bg-white/30" style={{ width: WIDTHS[i % WIDTHS.length] }} />
          </li>
        ))}
      </ol>
      <div className="flex items-end justify-between gap-3">
        <button type="button" onClick={onShow} className="pressable h-11 w-fit shrink-0 rounded-full bg-white px-5 font-bold text-brand-950 hover:bg-brand-100">{SAY_FIRST_TEXTS[locale].show}</button>
        <span className="-my-[2cqw] w-[17cqw] shrink-0" aria-hidden="true"><LiveWave expression="thinking" size="100%" /></span>
      </div>
    </div>
  );
};
