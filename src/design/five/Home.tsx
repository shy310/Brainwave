import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties, type DragEvent } from 'react';
import { Link } from 'react-router';
import { tellWave, type Point } from '@/wave/bus';
import { ArrowRight, Check, Mic, Pause, Play, Upload } from '@/ui/icons';
import type { FreeGame } from '@/features/game/shelf';
import { WORDS } from '../content';
import { Cards } from './Cards';
import { Thumb } from './Material';
import { Scene } from './Scenes';
import type { Page } from './Five';
import type { Thing } from './texts';
import { WaveMenu } from './WaveMenu';

const TALK = [1, 1, 1, 0, 0, 1, 1], BREAK: FreeGame[] = ['where', 'moon', 'ten', 'line'];
type Phase = 'empty' | 'recording' | 'making' | 'ready';

const Home = ({ x, doc, lang, names }: Page) => {
  const w = WORDS[lang], [phase, setPhase] = useState<Phase>('empty'), [name, setName] = useState(''), [part, setPart] = useState(0), [put, setPut] = useState(false), [over, setOver] = useState(false), timer = useRef(0);
  const cards = useMemo(() => [0, 1, 2, 3].flatMap((i) => [{ ...doc.flashcards.cards[i], from: w.folders[0] }, ...(w.bio[i] ? [{ front: w.bio[i][0], back: w.bio[i][1], from: w.folders[1] }] : [])]), [doc, w]);
  const [left, setLeft] = useState(cards.length);
  useEffect(() => { const t = window.setTimeout(() => tellWave({ is: 'hello' }), 500); return () => { clearTimeout(t); clearInterval(timer.current); }; }, []);

  const make = useCallback((title: string) => {
    setName(title); setPhase('making'); setPart(0); let p = 0; clearInterval(timer.current);
    // The real app tells the same story with the real steps; here they only pass.
    timer.current = window.setInterval(() => { p = Math.min(1, p + 0.0125 + Math.random() * 0.007); setPart(p); tellWave({ is: 'working', part: p }); if (p >= 1) { clearInterval(timer.current); setPhase('ready'); if (!tellWave({ is: 'ready', put: () => setPut(true) })) setPut(true); } }, 130);
  }, []);
  const take = (title: string, from: Point | undefined, kind: 'page' | 'link' = 'page') => { setPut(false); if (!tellWave({ is: 'upload', from, kind, placed: () => make(title) })) make(title); };
  const from = (el: Element): Point => { const r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top }; };
  const dropped = (e: DragEvent) => { e.preventDefault(); setOver(false); take(e.dataTransfer.files[0]?.name ?? x.sample, { x: e.clientX, y: e.clientY }); };
  const fresh: Thing = { kind: 'document', title: name.replace(/\.\w+$/, ''), about: x.isNew, part: 0, state: x.readyIn };
  return (
    <main className="home" onDragOver={(e) => { e.preventDefault(); setOver(true); }} onDragLeave={(e) => { if (e.currentTarget === e.target) setOver(false); }} onDrop={dropped}>
      <section className={`add on-navy is-${phase}`} aria-labelledby="add5">
        <h1 id="add5">{over ? x.drop : x.title}</h1><p className="lead">{x.lead}</p>
        {phase === 'empty' && (
          <div className="ways" data-wave="ledge">
            <button type="button" className="btn main" onClick={() => { setPhase('recording'); tellWave({ is: 'recording' }); }}><Mic weight="fill" aria-hidden="true" />{x.record}</button>
            <button type="button" className="btn white" onClick={(e) => take(x.sample, from(e.currentTarget))}><Upload weight="bold" aria-hidden="true" />{x.upload}</button>
            <form onSubmit={(e) => { e.preventDefault(); take(x.link, from(e.currentTarget), 'link'); }}><input name="q" aria-label={x.field} placeholder={x.field} autoComplete="off" /><button type="submit" className="go" aria-label={x.go}><ArrowRight weight="bold" className="flip" aria-hidden="true" /></button></form>
          </div>
        )}
        {phase === 'recording' && <Recorder x={x} stop={() => { tellWave({ is: 'recorded' }); make(x.recName); }} />}
        {(phase === 'making' || phase === 'ready') && (
          <div className="making" data-wave="work" aria-live="polite">
            <p>{phase === 'ready' ? <><b>{x.ready}</b><span>{x.readyB}</span></> : <><b>{x.making}</b><span><bdi>{name}</bdi></span></>}</p>
            {phase === 'ready' ? <div className="two"><Link className="btn main" to="/design/5/lecture">{x.open}</Link><button type="button" className="btn ghost" onClick={() => setPhase('empty')}>{x.another}</button></div>
              : <ol className="steps">{x.steps.map((s, i) => { const v = Math.min(1, Math.max(0, part * 4 - i)); return <li key={s} className={v >= 1 ? 'yes' : v > 0 ? 'now' : ''}><i style={{ '--v': v } as CSSProperties} /><span>{v >= 1 && <Check weight="bold" aria-hidden="true" />}{s}</span></li>; })}</ol>}
          </div>
        )}
      </section>

      <div className="under">
        <section className="today" aria-labelledby="today5">
          <h2 id="today5">{x.today}{left > 0 && <span><b>{left}</b> {x.due[left === 1 ? 0 : 1]}</span>}</h2>
          <Cards x={x} cards={cards} onNext={(n) => setLeft(n)} />
          <Link className="goon" to="/design/5/lecture"><Thumb kind="recording" tone="violet" /><span><small>{x.goOn}</small><b>{doc.title}</b><span>{x.stopped}</span></span><em>{x.left}</em></Link>
          <div className="exam"><p><b>{x.exam}</b><span>{x.examWhen}</span></p><Link className="btn soft" to="/design/5/quiz">{x.practise}</Link>
            <ul aria-hidden="true">{x.topics.map((t, i) => <li key={t} title={t} className={i < 5 ? 'yes' : i === 5 ? 'now' : ''} />)}</ul><p className="how"><span>{x.examReady}</span><span>{x.examNext}</span></p></div>
        </section>

        <section className="mine" aria-labelledby="mine5">
          <h2 id="mine5">{x.mine}<Link to="/design/5/lecture">{x.all}</Link></h2>
          {x.groups.map((g, gi) => (
            <div key={g.name} className={`group is-${g.tone}`}><h3>{g.name}</h3>
              <ul>{(gi === 1 && phase === 'ready' ? [fresh, ...g.things] : g.things).map((t) => { const isNew = t === fresh; return (
                <li key={t.title} className={isNew ? (put ? 'new put' : 'new') : ''} data-wave={isNew ? 'row' : undefined}><Link to="/design/5/lecture"><Thumb kind={t.kind} tone={g.tone} /><span className="what"><b>{t.title}</b><span>{x.kinds[t.kind]}<i>{t.about}</i></span></span><span className="how"><span>{t.state}</span><meter min={0} max={1} value={t.part} aria-label={t.state} /></span></Link></li>); })}</ul>
            </div>
          ))}
        </section>
      </div>

      <section className="break"><div><h2>{x.pause5}</h2><p>{x.pause5B}</p></div><ul>{BREAK.map((g) => <li key={g}><Link to="/design/5/home"><Scene game={g} /><b>{names.game(g).name}</b></Link></li>)}</ul></section>
      <div className="on-phone"><WaveMenu x={x} /></div>
    </main>
  );
};
export default Home;

/** The recording bar. In the design nobody is recorded: the start of the example lecture comes in, with silences. */
const Recorder = ({ x, stop }: { x: Page['x']; stop: () => void }) => {
  const [t, setT] = useState(0), [on, setOn] = useState(true), bars = useRef<HTMLDivElement>(null), at = useRef(0);
  useEffect(() => {
    if (!on) { tellWave({ is: 'voice', level: 0 }); bars.current?.querySelectorAll('i').forEach((b) => b.style.setProperty('--h', '0.08')); return; }
    const all: number[] = Array(48).fill(0.08);
    const id = window.setInterval(() => {
      at.current += 0.09; const s = at.current, talk = TALK[Math.floor(s / 2.1) % TALK.length], level = talk ? 0.3 + 0.7 * Math.abs(Math.sin(s * 7.3) * Math.sin(s * 3.1 + 1)) : 0.05;
      all.shift(); all.push(level); bars.current?.querySelectorAll('i').forEach((b, i) => b.style.setProperty('--h', all[i].toFixed(2))); tellWave({ is: 'voice', level: talk ? level : 0 }); setT(Math.floor(s));
    }, 90);
    return () => clearInterval(id);
  }, [on]);
  const said = Math.floor((at.current || t) / 2.1), quiet = !TALK[said % TALK.length], words = x.recSaid.filter((v) => v !== '…');
  return (
    <div className="rec" data-wave="rec">
      <p className="clock"><span className="dot" data-on={on} />{x.recNow}<b>{`${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`}</b></p>
      <div className="bars" ref={bars} aria-hidden="true">{Array.from({ length: 48 }, (_, i) => <i key={i} />)}</div>
      <p className="live">{quiet ? <em>{x.recWait}</em> : words[Math.min(words.length - 1, said - (said > 3 ? 2 : 0))]}</p>
      <div className="two"><button type="button" className="btn ghost" onClick={() => setOn(!on)}>{on ? <Pause weight="fill" aria-hidden="true" /> : <Play weight="fill" aria-hidden="true" />}{on ? x.pause : x.resume}</button><button type="button" className="btn white" onClick={stop}>{x.stop}</button></div>
    </div>
  );
};
