import type { ReactNode } from 'react';
import { BookOpenText, Check, Headphones, Layers, Pause, Target } from '@/ui/icons';
import { useT } from '@/i18n';
import { WaveHere } from '@/wave/Here';

/** A cell, with as many chromosomes as `sets` says: two sets before the division, one after meiosis. */
const Cell = ({ x, y, r, sets }: { x: number; y: number; r: number; sets: 1 | 2 }) => (
  <g transform={`translate(${x} ${y})`}>
    <circle r={r} fill="#edf5ff" stroke="#0064e6" strokeWidth="2.5" />
    <path d={`M${-r * 0.3} ${-r * 0.42}q${r * 0.3} ${r * 0.42} 0 ${r * 0.84}`} fill="none" stroke="#0b2559" strokeWidth={r * 0.2} strokeLinecap="round" />
    {sets === 2 && <path d={`M${r * 0.3} ${-r * 0.42}q${-r * 0.3} ${r * 0.42} 0 ${r * 0.84}`} fill="none" stroke="#3d98ff" strokeWidth={r * 0.2} strokeLinecap="round" />}
  </g>
);

const Part = ({ icon: Icon, name, children }: { icon: typeof Layers; name: string; children: ReactNode }) => (
  <div className="min-w-0 border-t-2 border-[#0b2559] pt-2.5">
    <p className="flex items-center gap-1.5 text-sm font-semibold text-[#4a6190]"><Icon className="size-4 text-[#0064e6]" />{name}</p>
    <div className="mt-2">{children}</div>
  </div>
);

/** What comes out of a lecture, as it looks in the app: notes with a drawing, a question, a flashcard, an episode. Decorative: the page says it in words too. */
export const LandingHero = () => {
  const ta = useT().landing.art;
  return (
    <div className="mx-auto w-full max-w-[34rem] rounded-[1.25rem] bg-white p-5 text-[#0b2559] sm:p-7">
      <WaveHere at="ledge" tell="hello" />
      <div aria-hidden="true">
        <p className="flex items-center gap-1.5 text-sm font-semibold text-[#4a6190]"><BookOpenText className="size-4 text-[#0064e6]" />{ta.notes}</p>
        <p className="mt-1 text-[1.75rem] font-extrabold leading-tight tracking-tight">{ta.cell}</p>
        <svg viewBox="0 0 480 132" className="mt-2 w-full" style={{ direction: 'ltr' }}>
          <g fill="none" stroke="#0064e6" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M82 52L150 34M143 29l8 5-5 8M82 80l68 18M146 90l5 8-8 5" /></g>
          <Cell x={46} y={66} r={30} sets={2} />
          <Cell x={186} y={34} r={19} sets={2} /><Cell x={234} y={34} r={19} sets={2} />
          {[0, 1, 2, 3].map((i) => <Cell key={i} x={180 + i * 38} y={100} r={15} sets={1} />)}
          <g fill="#0b2559" fontSize="19" fontWeight="700" dominantBaseline="middle"><text x="268" y="35">{ta.a2} · 2</text><text x="324" y="101">{ta.a1} · 4</text></g>
        </svg>
        <div className="mt-4 grid grid-cols-2 gap-x-5 gap-y-5">
          <Part icon={Target} name={ta.quiz}>
            <p className="font-bold leading-snug">{ta.q}</p>
            <p className="mt-2 flex items-center gap-1.5 rounded-lg border-2 border-[#0b7a4b] bg-[#e9f7ef] px-2.5 py-1.5 text-sm font-semibold"><Check className="size-4 shrink-0 text-[#0b7a4b]" />{ta.a1}</p>
          </Part>
          <Part icon={Layers} name={ta.cards}>
            <p className="font-bold leading-snug">{ta.front}</p>
            <p className="mt-2 text-sm leading-snug"><span className="bg-[linear-gradient(transparent_62%,#febf46_62%,#febf46_92%,transparent_92%)]">{ta.back}</span></p>
          </Part>
        </div>
        <div className="mt-5 flex items-center gap-3 rounded-xl bg-[#0b2559] px-3.5 py-2.5 text-white max-lg:short:hidden">
          <Headphones className="size-5 shrink-0" /><p className="text-sm font-semibold">{ta.podcast}</p>
          <span className="flex h-7 min-w-0 flex-1 items-center justify-between" dir="ltr">
            {[8, 16, 24, 14, 26, 18, 10, 22, 26, 16, 12, 20, 9, 15, 24, 18].map((h, i) => <span key={i} className={i < 7 ? 'w-1 rounded-full bg-[#febf46]' : 'w-1 rounded-full bg-white/40'} style={{ height: h }} />)}
          </span>
          <Pause className="size-5 shrink-0" weight="fill" />
        </div>
      </div>
    </div>
  );
};
