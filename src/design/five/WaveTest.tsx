import { useEffect, useRef, useState } from 'react';
import { tellWave, type Feeling, type WaveNews } from '@/wave/bus';
import { Check } from '@/ui/icons';
import type { Page } from './Five';
import { Thumb } from './Material';
import { WaveMenu } from './WaveMenu';

type Moment = keyof Page['x']['momentList'];
type Set = 'add' | 'rec' | 'making' | 'quiz' | 'ask' | 'result' | 'trouble';
const SETS: Partial<Record<Moment, Set>> = { recording: 'rec', silence: 'rec', ready: 'making', question: 'quiz', right: 'quiz', right2: 'quiz', right4: 'quiz', wrong: 'quiz', stuck: 'quiz', yes: 'quiz', no: 'quiz', asking: 'ask', pondering: 'ask', explaining: 'ask', finished: 'result', trouble: 'trouble', solved: 'trouble' };

/** A button for every moment and every feeling. The stage holds the real things he touches in the app. */
const WaveTest = ({ x, slow, setSlow }: Page & { slow: boolean; setSlow: (v: boolean) => void }) => {
  const [set, setSet] = useState<Set>('add'), [why, setWhy] = useState(false), [hint, setHint] = useState(false), [on, setOn] = useState<string>(''), [part, setPart] = useState(0), [put, setPut] = useState(false), timer = useRef(0), slip = useRef<HTMLDivElement>(null);
  useEffect(() => { const t = window.setTimeout(() => tellWave({ is: 'hello' }), 500); return () => { clearTimeout(t); clearInterval(timer.current); }; }, []);
  const push = (out: number) => { const el = slip.current; if (!el) return; const r = el.parentElement!.getBoundingClientRect(), rtl = getComputedStyle(el).direction === 'rtl'; el.style.transform = out ? `translateX(${(rtl ? -1 : 1) * out * ((rtl ? r.right : innerWidth - r.left) + 20)}px)` : ''; };
  const work = (then?: () => void) => { setSet('making'); let p = 0; timer.current = window.setInterval(() => { p = Math.min(1, p + 0.018); setPart(p); tellWave({ is: 'working', part: p }); if (p >= 1) { clearInterval(timer.current); then?.(); } }, 120); };
  const ready = () => { setPart(1); tellWave({ is: 'ready', put: () => setPut(true) }); };
  const show = (m: Moment, el: HTMLElement) => {
    clearInterval(timer.current); setOn(m); setWhy(m === 'wrong'); setHint(['stuck', 'yes', 'no'].includes(m)); setPut(false); const next = SETS[m] ?? 'add'; if (m !== 'upload') setSet(next); else setSet('add');
    const r = el.getBoundingClientRect(), tell = (n: WaveNews) => window.setTimeout(() => tellWave(n), 60);
    if (m === 'upload') { tell({ is: 'upload', from: { x: r.left + r.width / 2, y: r.top }, placed: () => work(ready) }); return; }
    if (m === 'recording' || m === 'silence') { tell({ is: 'recording' }); let t = 0; timer.current = window.setInterval(() => { t += 0.09; const level = m === 'silence' && t > 2 ? 0 : 0.3 + 0.7 * Math.abs(Math.sin(t * 7.3) * Math.sin(t * 3.1 + 1)); slipLevel(level); tellWave({ is: 'voice', level }); }, 90); return; }
    if (m === 'ready') { setTimeout(ready, 60); return; }
    if (m === 'right' || m === 'right2' || m === 'right4') { tell({ is: 'right', inARow: m === 'right' ? 1 : m === 'right2' ? 2 : 4 }); return; }
    if (m === 'stuck') { tell({ is: 'stuck', push }); return; } if (m === 'yes' || m === 'no') { tell({ is: 'hint', wanted: m === 'yes', push }); return; }
    tell({ is: m } as WaveNews);
  };
  const bars = useRef<HTMLDivElement>(null), slipLevel = (v: number) => bars.current?.querySelectorAll('i').forEach((b, i) => b.style.setProperty('--h', Math.max(0.08, v * Math.abs(Math.sin(i * 1.3 + v * 9))).toFixed(2)));
  const feel = (f: Feeling) => { clearInterval(timer.current); setOn(f); setSet('add'); setWhy(false); setHint(false); window.setTimeout(() => tellWave({ is: 'feel', feeling: f }), 30); };
  return (
    <main className="wavetest">
      <header><h1>{x.waveT}</h1><p>{x.waveB}</p></header>
      <section className={`stage ${set === 'add' || set === 'rec' || set === 'making' || set === 'trouble' ? 'on-navy' : ''}`} aria-label={x.stage}>
        <div className="prop" key={set}>
          {set === 'add' && <div className="field" data-wave="ledge"><span>{x.stageField}</span></div>}
          {set === 'trouble' && <div className="field" data-wave="trouble"><span>{on === 'solved' ? x.momentList.solved : x.momentList.trouble}</span></div>}
          {set === 'rec' && <div className="rec" data-wave="rec"><p className="clock"><span className="dot" data-on />{x.recNow}</p><div className="bars" ref={bars} aria-hidden="true">{Array.from({ length: 40 }, (_, i) => <i key={i} />)}</div></div>}
          {set === 'making' && <><div className="making" data-wave="work"><p><b>{part >= 1 ? x.ready : x.making}</b><span>{x.sample}</span></p><meter min={0} max={1} value={part} aria-label={x.making} /></div><div className={`rowbox ${put ? 'put' : ''}`} data-wave="row"><Thumb kind="document" tone="sky" /><b>{x.stageRow}</b></div></>}
          {set === 'quiz' && <div className="paper" data-wave="card"><h2>{x.stageQ}</h2><p className="opt"><i>A</i>{x.stageA}</p>{hint && <div className="slot"><div className="slip" ref={slip} data-wave="hint"><p><b>{x.hint}:</b> {x.stageHint}</p><i data-wave="shove" className="shove" /></div></div>}{why && <div className="after bad"><p className="verdict"><i aria-hidden="true"><Check weight="bold" /></i><span><b>{x.wrong}</b></span></p><div className="why" data-wave="why"><p data-wave="whytext">{x.stageWhy}</p></div></div>}</div>}
          {set === 'ask' && <div className="field" data-wave="ask"><span>{x.asks[0]}</span></div>}
          {set === 'result' && <div className="paper" data-wave="result"><h2>{x.stageDone}</h2></div>}
        </div>
      </section>
      <div className="panel">
        <h2>{x.moments}</h2><ul>{(Object.keys(x.momentList) as Moment[]).map((m) => <li key={m}><button type="button" aria-pressed={on === m} data-moment={m} onClick={(e) => show(m, e.currentTarget)}>{x.momentList[m]}</button></li>)}</ul>
        <h2>{x.feelings}</h2><ul>{(Object.keys(x.feelingList) as Feeling[]).map((f) => <li key={f}><button type="button" aria-pressed={on === f} data-feel={f} onClick={() => feel(f)}>{x.feelingList[f]}</button></li>)}</ul>
        <div className="set"><WaveMenu x={x} /><label className="slow"><input type="checkbox" checked={slow} onChange={(e) => setSlow(e.target.checked)} />{x.slow}</label></div>
      </div>
    </main>
  );
};
export default WaveTest;
