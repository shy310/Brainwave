import { useMemo } from 'react';
import { Calculator } from '@/ui/icons';
import { useI18n } from '@/i18n';
import { RichInline } from '@/ui/Rich';
import { claimTex, wrongClaims } from '@shared/math/claims';
import { CHECK_TEXTS } from './checkTexts';

/**
 * Sums in a text written by AI are worked out here, and a wrong one is put right under it. Few students notice such
 * a mistake themselves (docs/nonstop/RESEARCH.md, cycle 79). Nothing is shown when all is well.
 * `student`: what the student wrote, because a wrong sum of theirs is for them to find.
 */
export const SumCheck = ({ text, student }: { text: string; student?: string[] }) => {
  const { locale } = useI18n();
  const asked = student?.join('\n') ?? '';
  const wrong = useMemo(() => wrongClaims(text, [asked]).slice(0, 3), [text, asked]);
  if (!wrong.length) return null;
  const tx = CHECK_TEXTS[locale];
  return (
    <div role="note" data-testid="sum-check" className="mt-3 flex gap-2.5 rounded-xl bg-accent-200/50 px-3 py-2 text-sm text-fg dark:bg-accent-500/15">
      <Calculator className="mt-0.5 size-[18px] shrink-0" weight="duotone" aria-hidden="true" />
      <div className="min-w-0 flex-1">
        <p className="font-medium">{tx.title}</p>
        <ul>
          {wrong.map((c, i) => {
            const { right, said } = claimTex(c, locale === 'ru');
            return <li key={i}><RichInline text={tx.line(`$${right}$`, `$${said}$`)} /></li>;
          })}
        </ul>
      </div>
    </div>
  );
};
