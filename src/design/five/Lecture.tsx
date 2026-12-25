import { Fragment, useEffect, useRef, useState, type ReactNode } from 'react';
import { Link } from 'react-router';
import { tellWave } from '@/wave/bus';
import { ArrowRight, Check, Clapperboard, ClipboardCheck, Headphones, Layers, MessageCircle, Pause, Play, X } from '@/ui/icons';
import { forgetting } from '../content';
import { Cards } from './Cards';
import { NOTES, type Notes } from './notes';
import type { Page } from './Five';

const CURVE = forgetting(520, 170);
/** b = 100k / ((log t)^c + k), as the browser's own mathematics. */
const FORMULA = `<math display="block"><mi>b</mi><mo>=</mo><mfrac><mrow><mn>100</mn><mo>·</mo><mi>k</mi></mrow><mrow><msup><mrow><mo>(</mo><mi>log</mi><mspace width=".15em" /><mi>t</mi><mo>)</mo></mrow><mi>c</mi></msup><mo>+</mo><mi>k</mi></mrow></mfrac><mspace width="1.6em" /><mi>k</mi><mo>=</mo><mn>1.84</mn><mspace width=".9em" /><mi>c</mi><mo>=</mo><mn>1.25</mn></math>`;
const at = (min: number) => 520 * (min / (31 * 1440)) ** 0.25;
/** Ebbinghaus's curve, with the steep part shaded: that is the thing to see. */
const Curve = ({ n }: { n: Notes }) => {
  const [title, start, end, marks, most] = n.curve, times = [60, 1440, 44640];
  return (
    <figure className="draw"><figcaption>{title}</figcaption>
      <svg viewBox="0 0 600 254" role="img" aria-label={`${title}. ${n.lead}`}>
        <g transform="translate(46 34)">
          <path className="steep" d={`${CURVE}V170H0Z`} clipPath="url(#steep5)" /><clipPath id="steep5"><rect width={at(540)} height="170" /></clipPath>
          {[0, 50, 100].map((v) => <g key={v}><path className="grid" d={`M0 ${170 - v * 1.7}H520`} /><text x="-10" y={175 - v * 1.7} textAnchor="end">{v}%</text></g>)}
          {times.map((t, i) => <g key={t}><path className="tick" d={`M${at(t)} 170v7`} /><text x={at(t)} y="194" textAnchor={i === 2 ? 'end' : 'middle'}>{marks[i]}</text></g>)}
          <path className="line" d={CURVE} /><circle r="6" /><text className="big" x="-8" y="-14">{start}</text><text className="big" x="520" y="112" textAnchor="end">{end}</text><text className="in" x="22" y="152">{most}</text>
        </g>
      </svg>
    </figure>
  );
};
/** Ten loose digits fall out of four places; three groups fit. */
const Slots = ({ n }: { n: Notes }) => (
  <figure className="draw slots"><figcaption>{n.slots[2]}</figcaption>
    <div><p>{n.slots[0]}</p><ol dir="ltr">{[...'0521379846'].map((d, i) => <li key={i} className={i > 3 ? 'out' : ''}>{d}</li>)}</ol></div>
    <div><p>{n.slots[1]}</p><ol dir="ltr" className="groups">{['052', '137', '9846'].map((d) => <li key={d}>{d}</li>)}<li className="free" /></ol></div>
  </figure>
);

const Lecture = ({ x, doc, lang }: Page) => {
  const n = NOTES[lang], secs = doc.notes.sections.map((s) => s.heading), table = doc.notes.sections[2].visual!.rows, title = doc.title;
  const [now, setNow] = useState(0), [read, setRead] = useState(1), [term, setTerm] = useState<string | null>(null), [open, setOpen] = useState<number | null>(null), [play, setPlay] = useState(false), parts = useRef<(HTMLElement | null)[]>([]);
  useEffect(() => { tellWave({ is: 'reading' }); }, []);
  // The part he is reading, and how far he came.
  useEffect(() => { const f = () => { let i = 0; parts.current.forEach((p, k) => { if (p && p.getBoundingClientRect().top < innerHeight * 0.4) i = k; }); setNow(i); setRead((r) => Math.max(r, i)); }; addEventListener('scroll', f, { passive: true }); return () => removeEventListener('scroll', f); }, []);
  /** Words in [brackets] are key terms; pressing one opens its meaning under the paragraph. */
  const Text = ({ children: s }: { children: string }) => { const bits = s.split(/\[(.+?)\]/), mine = bits.find((b, i) => i % 2 && b === term); return <><p>{bits.map((b, i): ReactNode => (i % 2 ? <button key={i} type="button" className="term" aria-expanded={term === b} onClick={() => setTerm(term === b ? null : b)}>{b}</button> : <Fragment key={i}>{b}</Fragment>))}</p>{mine && <p className="means" role="note"><b>{mine}</b> {n.terms[mine]}</p>}</>; };
  const sec = (i: number, body: ReactNode) => <section key={i} id={`p${i}`} ref={(e) => { parts.current[i] = e; }}><h2><i aria-hidden="true">{i + 1}</i>{secs[i]}</h2>{body}</section>;
  const jump = (i: number) => parts.current[i]?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
  const icons = [ClipboardCheck, Layers, Headphones, Clapperboard];
  return (
    <main className="lecture">
      <aside className="toc" aria-label={x.contents}><h2>{x.contents}</h2>
        <ol>{secs.map((s, i) => <li key={s} className={i < read ? 'yes' : ''}><button type="button" aria-current={i === now ? 'true' : undefined} onClick={() => jump(i)}><i aria-hidden="true">{i < read ? <Check weight="bold" /> : i + 1}</i>{s}{i < read && <span className="sr-only"> ({x.done})</span>}</button></li>)}</ol>
        <h2>{x.terms}</h2><ul>{Object.keys(n.terms).map((t) => <li key={t}>{t}</li>)}</ul>
      </aside>

      <article className="notes" data-wave="notes">
        <header><p className="from">{x.from}</p><h1>{title}</h1><p className="meta">{x.meta}</p>
          <button type="button" className="listen" aria-pressed={play} onClick={() => setPlay(!play)}>{play ? <Pause weight="fill" aria-hidden="true" /> : <Play weight="fill" aria-hidden="true" />}{x.listen}<i aria-hidden="true">{Array.from({ length: 34 }, (_, i) => <b key={i} style={{ height: `${22 + 70 * Math.abs(Math.sin(i * 1.7) * Math.cos(i * 0.6))}%` }} />)}</i><span>5:12</span></button>
        </header>
        <p className="lead">{n.lead}</p>
        {sec(0, <><Text>{n.one[0]}</Text><Curve n={n} /><Text>{n.one[1]}</Text>
          <div className="formula"><p>{n.formula[0]}</p><div className="math" tabIndex={0} role="group" aria-label={n.formula[0]} dangerouslySetInnerHTML={{ __html: FORMULA }} /><p>{n.formula[1]}</p></div></>)}
        {sec(1, <><Text>{n.two[0]}</Text><Slots n={n} /><Text>{n.two[1]}</Text></>)}
        {sec(2, <><Text>{n.three}</Text><table><caption>{doc.notes.sections[2].visual!.title}</caption><thead><tr>{table[0].map((h, i) => <th key={i} scope="col">{h}</th>)}</tr></thead><tbody>{table.slice(1).map((r, i) => <tr key={i}><th scope="row">{r[0]}</th>{r.slice(1).map((c, j) => <td key={j} className={i === j ? 'best' : ''}>{c}</td>)}</tr>)}</tbody></table></>)}
        {sec(3, <ol className="do">{n.four.map(([a, b]) => <li key={a}><div><b>{a}</b><Text>{b}</Text></div></li>)}</ol>)}
        <footer><div><b>{x.endOf}</b><span>{x.testB}</span></div><Link className="btn main" to="/design/5/quiz">{x.test}<ArrowRight weight="bold" className="flip" aria-hidden="true" /></Link></footer>
      </article>

      <aside className="tools" data-open={open !== null} aria-label={x.tools}>
        <div className="sheet">
          <button type="button" className="shut" aria-label={x.close} onClick={() => { setOpen(null); tellWave({ is: 'reading' }); }}><X weight="bold" aria-hidden="true" /></button>
          <div className={`askbox ${open === 0 ? 'on' : ''}`}><Ask x={x} from={secs} /></div>
          <h2>{x.tools}</h2>
          <ul className="list">{x.toolList.map(([name, what], i) => { const Icon = icons[i], k = i + 1, on = open === k, inside = <><Icon weight="fill" aria-hidden="true" /><span><b>{name}</b><span>{what}</span></span></>; return (
            <li key={name} className={on ? 'on' : ''}>{i === 0 ? <Link to="/design/5/quiz">{inside}<ArrowRight weight="bold" className="flip" aria-hidden="true" /></Link> : <button type="button" aria-expanded={on} onClick={() => setOpen(on ? null : k)}>{inside}<i className="plus" aria-hidden="true" /></button>}
              {on && (i === 1 ? <Cards x={x} cards={doc.flashcards.cards.map((c) => ({ ...c, from: x.from }))} /> : <div className={`player is-${i === 2 ? 'sound' : 'film'}`}><button type="button" className="btn main" aria-pressed={play} onClick={() => setPlay(!play)}>{play ? <Pause weight="fill" aria-hidden="true" /> : <Play weight="fill" aria-hidden="true" />}{play ? x.playing : x.play}</button><ol>{secs.map((s) => <li key={s}>{s}</li>)}</ol></div>)}</li>); })}</ul>
        </div>
        <nav className="dock" aria-label={x.tools}>{[[x.ask, MessageCircle] as const, ...x.toolList.map(([name], i) => [name, icons[i]] as const)].map(([name, Icon], i) => i === 1 ? <Link key={name} to="/design/5/quiz"><Icon weight="fill" aria-hidden="true" />{name}</Link> : <button key={name} type="button" aria-expanded={open === i} onClick={() => setOpen(open === i ? null : i)}><Icon weight="fill" aria-hidden="true" />{i ? name : 'Wave'}</button>)}</nav>
      </aside>
    </main>
  );
};
export default Lecture;

/** Asking Wave. The answers here are written beforehand; no AI is called. */
const Ask = ({ x, from }: { x: Page['x']; from: string[] }) => {
  const [q, setQ] = useState(''), [talk, setTalk] = useState<{ q: string; i: number } | null>(null), [said, setSaid] = useState(0), timer = useRef(0);
  useEffect(() => () => clearInterval(timer.current), []);
  const answer = talk ? (talk.i < 0 ? x.noAnswer : x.answers[talk.i]) : '';
  const ask = (text: string) => {
    const i = x.asks.indexOf(text), full = i < 0 ? x.noAnswer : x.answers[i], less = matchMedia('(prefers-reduced-motion: reduce)').matches; setTalk({ q: text, i }); setQ(''); setSaid(0); clearInterval(timer.current); tellWave({ is: 'pondering' });
    timer.current = window.setTimeout(() => { tellWave({ is: 'explaining' }); if (less) { setSaid(full.length); return; } let k = 0; timer.current = window.setInterval(() => { k += 3; setSaid(k); if (k >= full.length) clearInterval(timer.current); }, 45); }, 2200);
  };
  return (
    <section className="ask"><h2>{x.ask}</h2>
      <form data-wave="ask" onSubmit={(e) => { e.preventDefault(); if (q.trim()) ask(q.trim()); }}><input value={q} aria-label={x.askField} placeholder={x.askField} autoComplete="off" onFocus={() => { if (!talk || said) tellWave({ is: 'asking' }); }} onChange={(e) => { setQ(e.target.value); tellWave({ is: 'asking' }); }} /><button type="submit" className="go" aria-label={x.send}><ArrowRight weight="bold" className="flip" aria-hidden="true" /></button></form>
      {talk && <div className="talk"><p className="q">{talk.q}</p>{said ? <p className="a"><span aria-hidden="true">{answer.slice(0, said)}</span><span className="sr-only" role="status">{answer}</span></p> : <p className="wait" role="status">{x.thinking}<i /><i /><i /></p>}{talk.i >= 0 && said >= answer.length && <p className="src">{x.where}: <button type="button" onClick={() => document.getElementById(`p${[0, 2, 3][talk.i]}`)?.scrollIntoView({ behavior: 'smooth' })}>{from[[0, 2, 3][talk.i]]}</button></p>}</div>}
      <ul className="asks">{x.asks.filter((a) => a !== talk?.q).map((a) => <li key={a}><button type="button" onClick={() => ask(a)}>{a}</button></li>)}</ul>
    </section>
  );
};
