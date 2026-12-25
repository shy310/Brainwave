import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react';
import { Link } from 'react-router';
import { tellWave } from '@/wave/bus';
import { Check, X } from '@/ui/icons';
import type { Page } from './Five';

const STUCK_AFTER = 18000;
/** One question at a time. A wrong one comes back at the end, so everyone finishes with every answer right. */
const Quiz = ({ x, doc }: Page) => {
  const qs = doc.quiz.questions, [line, setLine] = useState<number[]>(() => qs.map((_, i) => i)), [n, setN] = useState(0), [picked, setPicked] = useState<number | null>(null), [row, setRow] = useState(0), [missed, setMissed] = useState<number[]>([]), [hint, setHint] = useState<'no' | 'offer' | 'yes'>('no');
  const slip = useRef<HTMLDivElement>(null), next = useRef<HTMLButtonElement>(null), over = n >= line.length, q = qs[line[Math.min(n, line.length - 1)]], answered = picked !== null, right = picked === q.correctIndex, last = n + 1 >= line.length && (right || !answered);
  const push = useCallback((out: number) => { const el = slip.current; if (!el) return; const r = el.parentElement!.getBoundingClientRect(), rtl = getComputedStyle(el).direction === 'rtl'; el.style.transform = out ? `translateX(${(rtl ? -1 : 1) * out * ((rtl ? r.right : innerWidth - r.left) + 20)}px)` : ''; }, []);
  useEffect(() => { if (!over) { const t = window.setTimeout(() => tellWave({ is: 'question' }), n ? 60 : 500); return () => clearTimeout(t); } }, [n, over]);
  useEffect(() => { if (over || answered || hint !== 'no') return; const t = window.setTimeout(() => setHint('offer'), STUCK_AFTER); return () => clearTimeout(t); }, [n, over, answered, hint]);
  useEffect(() => { if (hint === 'offer') tellWave({ is: 'stuck', push }); }, [hint, push]);
  const pick = (i: number) => {
    if (answered) return; setPicked(i); setHint('no');
    if (i === q.correctIndex) { setRow(row + 1); tellWave({ is: 'right', inARow: row + 1 }); } else { setRow(0); const m = line[n]; if (!missed.includes(m)) setMissed([...missed, m]); setLine([...line, m]); window.setTimeout(() => tellWave({ is: 'wrong' }), 30); }
    window.setTimeout(() => { next.current?.focus({ preventScroll: true }); next.current?.closest('.after')?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'nearest' }); }, 60);
  };
  const go = () => { setPicked(null); setHint('no'); setN(n + 1); if (n + 1 >= line.length) window.setTimeout(() => tellWave({ is: 'finished' }), 60); };
  const again = () => { setLine(qs.map((_, i) => i)); setN(0); setPicked(null); setRow(0); setMissed([]); };
  return (
    <main className="quiz">
      <div className="bar"><Link to="/design/5/lecture" aria-label={x.leave} className="out"><X weight="bold" aria-hidden="true" /></Link>
        <ol aria-label={over ? x.stageDone : x.of(n + 1, line.length)}>{line.map((k, i) => <li key={i} className={i < n || (i === n && right) ? 'yes' : i === n ? 'now' : ''} style={{ '--k': k } as CSSProperties} />)}</ol>
        <p>{row > 1 ? <b>{x.row(row)}</b> : over ? '' : x.of(n + 1, line.length)}</p></div>
      {over ? (
        <section className="paper result" data-wave="result"><h1>{x.result(qs.length - missed.length, qs.length)}</h1><p>{x.resultB}</p>
          <ul>{qs.map((k, i) => <li key={i} className={missed.includes(i) ? 'second' : ''}><i aria-hidden="true"><Check weight="bold" /></i><span><b>{k.prompt}</b><span>{k.options[k.correctIndex]}</span></span><em>{missed.includes(i) ? x.second : x.first}</em></li>)}</ul>
          <p className="tomorrow">{x.tomorrow}</p><div className="two"><Link className="btn main" to="/design/5/home">{x.cards}</Link><button type="button" className="btn soft" onClick={again}>{x.repeat}</button></div></section>
      ) : (
        <section className="paper" data-wave="card" key={n}>
          <h1 id="q5">{q.prompt}</h1>
          <ul className="options" aria-labelledby="q5">{q.options.map((o, i) => { const state = !answered ? '' : i === q.correctIndex ? 'yes' : i === picked ? 'no' : 'rest'; return <li key={o}><button type="button" className={state} aria-disabled={answered} onClick={() => pick(i)}><i aria-hidden="true">{state === 'yes' ? <Check weight="bold" /> : state === 'no' ? <X weight="bold" /> : x.letters[i]}</i><span>{o}</span>{state === 'yes' && <span className="sr-only"> ({x.right})</span>}{state === 'no' && <span className="sr-only"> ({x.wrong})</span>}</button></li>; })}</ul>
          {hint !== 'no' && !answered && <div className="slot"><div className="slip" ref={slip} data-wave="hint">{hint === 'yes' ? <p><b>{x.hint}:</b> {q.hint}</p> : <><p>{x.hintAsk}</p><span className="two"><button type="button" className="btn main" onClick={() => { setHint('yes'); tellWave({ is: 'hint', wanted: true, push }); }}>{x.hintYes}</button><button type="button" className="btn ghost" onClick={() => { if (!tellWave({ is: 'hint', wanted: false, push })) setHint('no'); window.setTimeout(() => setHint((h) => (h === 'offer' ? 'no' : h)), 1700); }}>{x.hintNo}</button></span></>}<i data-wave="shove" className="shove" /></div></div>}
          {answered && <div className={`after ${right ? 'good' : 'bad'}`}><p className="verdict" role="status"><i aria-hidden="true">{right ? <Check weight="bold" /> : <X weight="bold" />}</i><span><b>{right ? x.right : x.wrong}</b>{!right && <span>{x.itIs} {x.letters[q.correctIndex]}.</span>}</span></p>
            <div className="why" data-wave="why"><p data-wave="whytext">{q.explanation}{!right && <small>{x.later}</small>}</p><button type="button" ref={next} className="btn main" onClick={go}>{last ? x.finish : x.next}</button></div></div>}
        </section>
      )}
    </main>
  );
};
export default Quiz;
