import { useState } from 'react';
import { useT } from '@/i18n';

/** One short study tip at a time. */
export const StudyTip = () => {
  const tb = useT().buddy;
  const [tip, setTip] = useState(() => Math.floor(Math.random() * tb.tips.length));
  return (
    <section aria-labelledby="tip" className="border-t-[1.5px] border-line pt-6">
      <h2 id="tip" className="text-[0.9375rem] font-semibold text-muted">{tb.tipTitle}</h2>
      <p aria-live="polite" className="mt-1 max-w-[40ch] text-xl font-bold leading-snug">{tb.tips[tip]}</p>
      <button type="button" onClick={() => setTip((i) => (i + 1) % tb.tips.length)} className="-mx-2 mt-1 min-h-11 rounded-xl px-2 text-[0.9375rem] font-semibold text-link hover:bg-surface-2">{tb.nextTip}</button>
    </section>
  );
};
