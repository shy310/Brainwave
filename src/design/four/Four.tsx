import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { Link } from 'react-router';
import '@fontsource-variable/rubik/index.css';
import { BookOpen, Gamepad2, Headphones, House, Mic, MoreHorizontal } from '@/ui/icons';
import { RichInline } from '@/ui/Rich';
import type { FreeGame } from '@/features/game/shelf';
import type { DesignProps } from '../DesignPage';
import { DAILY, SHELVES, percents } from '../content';
import { Pi, Spark, Sprout, Wave, useLive, type Mood } from './Cast';
import { Cover, Memory } from './Covers';
import { Scene, World } from './Scenes';
import { TEXTS, type Texts } from './texts';
import './four.css';

/**
 * Design 4: Wave's world (DESIGN.md). The order and the books of design 3, the colour and size of design 2, and the
 * light, the curl and the movement of Wave himself.
 */
type Props = DesignProps & { x: Texts };
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
/** The seam between two places: water or land with a crest that curls over. */
const Shore = ({ className = '' }: { className?: string }) => <svg className={`shore ${className}`} viewBox="0 0 1440 120" preserveAspectRatio="none" aria-hidden="true"><path d="M0 121V84C150 96 270 92 380 70 520 42 640 8 800 6c-40 12-62 34-44 54 26 28 130 26 250 14 170-16 300-34 434-16v63z" /></svg>;

type Card = { front: string; back: string; tone: 'green' | 'clay'; from: string };
/** The pile of cards Wave sits on. He reacts to every answer. */
const Pile = ({ x, cards, at, onAnswer, wave }: { x: Texts; cards: Card[]; at: number; onAnswer: (knew: boolean) => void; wave: ReactNode }) => {
  const [turned, setTurned] = useState(false), [away, setAway] = useState<{ i: number; dir: number } | null>(null);
  const top = useRef<HTMLButtonElement>(null), hold = useRef<{ x: number; dx: number; t: number; v: number; moved: boolean } | null>(null), dragged = useRef(false);
  const answer = (dir: number) => { setAway({ i: at, dir }); setTurned(false); onAnswer(dir > 0); window.setTimeout(() => setAway(null), calm() ? 0 : 460); };
  const place = (dx: number) => { if (top.current) { top.current.style.translate = dx ? `${dx}px 0` : ''; top.current.style.rotate = dx ? `${dx / 30}deg` : ''; } };
  return (
    <div className="pile">
      <div className="sitter">{wave}</div>
      {cards.map((c, i) => {
        const d = i - at; if (d > 2 || (d < 0 && away?.i !== i)) return null;
        const isTop = d === 0;
        return (
          <button key={i} ref={isTop ? top : undefined} type="button" disabled={!isTop} aria-hidden={isTop ? undefined : true}
            className={`flash ${c.tone} ${isTop && turned ? 'turned' : ''} ${d < 0 ? 'gone' : ''}`} style={{ '--d': Math.max(0, d), '--dir': away?.dir ?? 1, zIndex: 10 - d } as CSSProperties}
            onPointerDown={isTop ? (e) => { dragged.current = false; hold.current = { x: e.clientX, dx: 0, t: e.timeStamp, v: 0, moved: false }; e.currentTarget.setPointerCapture(e.pointerId); } : undefined}
            onPointerMove={isTop ? (e) => {
              const h = hold.current; if (!h || !turned) return;
              const dx = e.clientX - h.x; if (Math.abs(dx) < 6 && !h.moved) return;
              h.moved = true; h.v = (dx - h.dx) / Math.max(1, e.timeStamp - h.t); h.dx = dx; h.t = e.timeStamp;
              e.currentTarget.classList.add('held'); place(dx);
            } : undefined}
            onPointerUp={isTop ? () => {
              const h = hold.current; hold.current = null; top.current?.classList.remove('held'); if (!h?.moved) return;
              dragged.current = true; const end = h.dx + h.v * 180; place(0); if (Math.abs(end) > 120) answer(Math.sign(end));
            } : undefined}
            onPointerCancel={isTop ? () => { hold.current = null; top.current?.classList.remove('held'); place(0); } : undefined}
            onClick={() => { if (!dragged.current) setTurned(!turned); dragged.current = false; }}>
            <span className="face front" aria-hidden={turned}><em>{c.from}</em><b>{c.front}</b></span>
            <span className="face rear" aria-hidden={!turned}><em>{c.front}</em><b>{c.back}</b></span>
          </button>
        );
      })}
      <div className="answers">
        {turned ? <><button type="button" className="drop quiet" onClick={() => answer(-1)}>{x.notYet}</button><button type="button" className="drop" onClick={() => answer(1)}>{x.knew}</button></>
          : <button type="button" className="drop" onClick={() => setTurned(true)}>{x.turn}</button>}
      </div>
    </div>
  );
};

/** Minutes of study in the last seven days; a quiet day is calm water, not a gap. */
const WEEK = [18, 0, 34, 26, 0, 41, 6];
const FINISHED = [false, false, true, true, false, false, false];
const Sea = ({ extra, done, lang, label }: { extra: number; done: boolean; lang: string; label: string }) => {
  const ref = useRef<HTMLDivElement>(null); useLive(ref);
  const days = WEEK.map((m, i) => ({ m: i === 6 ? m + extra : m, day: new Date(2026, 11, 19 + i), spark: i === 6 ? done : FINISHED[i] }));
  return (
    <div className="sea" ref={ref}>
      <div className="days">
        {days.map(({ m, day, spark }, i) => (
          <div key={i} className={i === 6 ? 'now' : ''} style={{ '--h': m / 46, '--i': i } as CSSProperties}>
            {m > 0 && <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path fill="#1482ff" d="M-40 101C10 98 14 14 74 0c-16 20-20 38-6 56 14 18 28 40 74 45z" /><path fill="#0a48df" d="M74 0c-16 20-20 38-6 56 14 18 28 40 74 45H70C44 80 36 24 74 0z" /><path fill="#6db6ff" d="M-40 101C10 98 14 14 74 0 26 20 24 92-20 101z" /></svg>}
            {spark && <Spark className="lands" />}
            <span>{m > 0 && <b>{m}<i className="sr-only"> {label}</i></b>}{day.toLocaleDateString(lang, { weekday: 'short' })}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

const Home = ({ w, x, doc, names, to, lang }: Props) => {
  const cards: Card[] = [0, 1, 2, 3].flatMap((i) => [{ ...doc.flashcards.cards[i], tone: 'green' as const, from: w.folders[0] }, ...(w.bio[i] ? [{ front: w.bio[i][0], back: w.bio[i][1], tone: 'clay' as const, from: w.folders[1] }] : [])]);
  const [at, setAt] = useState(0), [mood, setMood] = useState<Mood>('look'), [note, setNote] = useState(''), [recording, setRecording] = useState(false);
  const timer = useRef(0), left = cards.length - at, over = left === 0;
  useEffect(() => () => clearTimeout(timer.current), []);
  const answer = (knew: boolean) => {
    const last = at + 1 >= cards.length;
    setAt(at + 1); setMood(knew || last ? 'cheer' : 'near'); setNote(knew ? x.well : x.soft);
    clearTimeout(timer.current); if (!last) timer.current = window.setTimeout(() => setMood('look'), 1500);
  };
  return (
    <div className="home4">
      <section className={`sky ${over ? 'over' : ''}`}>
        <Coast />
        <div className="say">
          <p>{w.date}</p>
          {over ? <h1><span>{x.all}</span></h1> : <h1><strong key={left}>{left}</strong><span>{x.ready[left === 1 ? 0 : 1]} {x.readyB}</span></h1>}
          <p className="hint" aria-live="polite">{over ? x.allB : note || x.about}</p>
          <p className="do">{over ? <><Link className="drop" to={to('games')} viewTransition>{x.toGames}</Link><button type="button" className="drop quiet" onClick={() => { setAt(0); setMood('look'); setNote(''); }}>{x.again}</button></>
            : <button type="button" className="drop quiet" onClick={() => setRecording(true)}><Mic weight="fill" aria-hidden="true" />{x.record}</button>}</p>
        </div>
        {over ? <div className="alone">{!recording && <Wave mood="cheer" />}</div> : <Pile x={x} cards={cards} at={at} onAnswer={answer} wave={!recording && <Wave mood={mood} />} />}
      </section>

      <div className="ground">
        <section className="going">
          <h2>{x.going}</h2>
          <ul>{[doc.title, ...w.others].map((title, i) => <li key={title}><Link to={to('lecture')} viewTransition><Cover i={i} title={title} part={[0.5, 0.2, 1][i]} /><span className="under">{x.states[i]}</span></Link></li>)}</ul>
        </section>
        <section className="challenge">
          <h2>{x.today}</h2>
          <Link to={to('games')} viewTransition><span className="curlbox"><Scene game="where" /></span><strong>{names.game('where').name}</strong><span>{x.five}</span></Link>
        </section>
      </div>

      <section className="week">
        <Shore />
        <div className="head"><h2>{x.week}</h2><p>{x.weekB(WEEK.reduce((a, b) => a + b) + at, 89 + at)}</p></div>
        <Sea extra={at} done={over} lang={lang} label={x.min} />
      </section>

      <div className="deep">
        <section>
          <h2>{x.done}</h2>
          <ul className="lately">{x.lately.map(([name, what, when]) => <li key={name}><Spark /><span><strong>{name}</strong>{what}</span><time>{when}</time></li>)}</ul>
        </section>
        <section>
          <h2>{x.soon}</h2>
          <p className="exam"><strong>{w.exam}</strong> {x.examIn}</p>
          <ol className="way">{x.plan.map((p, i) => <li key={i} className={i === 0 ? 'now' : ''}><b>{x.dayNames[i]}</b><span>{p}</span></li>)}<li className="goal"><b>{x.examDay}</b><span>{w.exam}</span></li></ol>
        </section>
      </div>
      {recording && <Recording x={x} close={() => setRecording(false)} />}
    </div>
  );
};

/** The coast behind Home: one great crest, drawn with the curl of Wave's own head. */
const Coast = () => (
  <svg className="coast" viewBox="0 0 1440 700" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
    <path className="c1" d="M-10 420C200 400 330 300 560 292c-50 24-60 60-10 84 130 60 420 20 640-60 100-36 190-52 270-50v440H-10z" />
    <g className="crest"><path className="c2" d="M380 640C760 600 900 210 1290 128c-90 62-122 140-66 210 50 62 150 84 236 92 240 24 560-40 900 20v240H380z" />
    <path className="c3" d="M1290 128c-90 62-122 140-66 210 50 62 150 84 236 92c-190 40-330 10-362-70-28-92 50-186 192-232z" />
    <path className="c4" d="M380 640C760 600 900 210 1290 128 1010 232 900 560 640 640z" /></g>
    <path className="c5" d="M-10 520c190 46 420 60 640 20 240-44 520-60 830 8v160H-10z" />
    <path className="c6" d="M-10 610c260-44 520 30 800 24 200-4 420-60 670-28v104H-10z" />
  </svg>
);

/** Wave listens while a lecture is being recorded. In the design nothing is recorded. */
const Recording = ({ x, close }: { x: Texts; close: () => void }) => {
  const ref = useRef<HTMLDialogElement>(null), [s, setS] = useState(0);
  useEffect(() => { ref.current?.showModal(); const t = window.setInterval(() => setS((n) => n + 1), 1000); return () => clearInterval(t); }, []);
  return (
    <dialog className="recording" ref={ref} onClose={close} aria-labelledby="rec4">
      <h2 id="rec4">{x.recT}</h2><p className="clock">{`${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`}</p>
      <div className="ear"><Wave mood="listen" /><svg className="sound" viewBox="0 0 1200 200" preserveAspectRatio="none" aria-hidden="true">{[0, 1, 2].map((i) => <path key={i} style={{ '--i': i } as CSSProperties} d={`M-600 ${40 + i * 30}q75-${50 - i * 8} 150 0t150 0 150 0 150 0 150 0 150 0 150 0 150 0 150 0 150 0 150 0 150 0V210H-600z`} />)}</svg></div>
      <p>{x.recB}</p><button type="button" className="drop" onClick={() => ref.current?.close()}>{x.stop}</button>
    </dialog>
  );
};

/** The table as something to try: change the time, and the pillars change places. */
const Later = ({ rows, title }: { rows: string[][]; title: string }) => {
  const [j, setJ] = useState(0), p = percents(rows);
  if (!p) return null;
  return (
    <figure className="later4">
      <figcaption>{title}</figcaption>
      <div className="when" role="group" aria-label={title}>{p.heads.map((h, k) => <button key={h} type="button" aria-pressed={k === j} onClick={() => setJ(k)}>{h}</button>)}</div>
      <div className="pillars" aria-live="polite">{p.body.map((r, k) => <div key={r.name}><b>{r.values[j]}%</b><i className={k ? 'yes' : ''} style={{ '--v': r.values[j] / 100 } as CSSProperties} /><span>{r.name}</span></div>)}</div>
    </figure>
  );
};

/** Four questions on the closed notes. Wave thinks along, comes closer after a mistake, and is glad with you at the end. */
const Recall = ({ x, doc, w, onDone }: Props & { onDone: () => void }) => {
  const qs = doc.quiz.questions;
  const [n, setN] = useState(0), [picked, setPicked] = useState<number[]>([]);
  const over = n >= qs.length, q = qs[Math.min(n, qs.length - 1)];
  const right = picked.includes(q.correctIndex), wrong = picked.length > 0 && !right, mood: Mood = over || right ? 'cheer' : wrong ? 'near' : 'think';
  const next = () => { setN(n + 1); setPicked([]); if (n + 1 >= qs.length) onDone(); };
  return (
    <section className={`recall is-${mood}`} id="recall">
      <Shore />
      <div className="in">
        <div className="book"><Wave mood={mood} /><svg viewBox="0 0 400 90" aria-hidden="true"><path fill="#cf2f3a" d="M14 12h360c14 0 14 66 0 66H14C-4 78-4 12 14 12z" /><path fill="#fff1ea" d="M30 24h344c6 0 6 42 0 42H30c-12-8-12-34 0-42z" /><path fill="#f0bfa8" d="M30 52h347c0 8-1 14-3 14H30c-5-3-8-8-9-14z" /><path fill="#ff5a47" d="M14 6h366c8 0 8 14 0 14H14c-6 0-6-14 0-14z" /><path fill="#961c33" d="M14 70h366c8 0 8 14 0 14H14c-6 0-6-14 0-14z" /></svg></div>
        <div className="quiz">
          {over ? <><h2>{x.whole}</h2><p>{x.wholeB}</p><button type="button" className="drop quiet" onClick={() => { setN(0); setPicked([]); }}>{x.over}</button></> : <>
            <h2>{x.close}</h2><p>{n || picked.length ? x.q(n + 1) : x.closeB}</p>
            <h3 key={n}>{q.prompt}</h3>
            <ul>{q.options.map((o, i) => <li key={o}><button type="button" disabled={right || picked.includes(i)} className={right && i === q.correctIndex ? 'yes' : picked.includes(i) ? 'no' : ''} onClick={() => setPicked([...picked, i])}>{o}{right && i === q.correctIndex && <Spark />}</button></li>)}</ul>
            <div className="reply" aria-live="polite">{right ? <><p><b>{x.right}</b> {q.explanation}</p><button type="button" className="drop" onClick={next}>{n + 1 < qs.length ? x.nextQ : x.stop}</button></> : wrong && <p><b>{x.near}</b> {q.hint}</p>}</div>
          </>}
        </div>
      </div>
      <span className="sr-only">{w.name}</span>
    </section>
  );
};

const Lecture = (p: Props) => {
  const { w, x, doc, names: { t } } = p, { notes } = doc;
  const [here, setHere] = useState(0), [done, setDone] = useState(false);
  useEffect(() => {
    const parts = [...document.querySelectorAll('[data-part]')];
    const on = () => setHere(Math.max(0, parts.findLastIndex((e) => e.getBoundingClientRect().top < innerHeight * 0.45)));
    on(); window.addEventListener('scroll', on, { passive: true }); return () => window.removeEventListener('scroll', on);
  }, []);
  return (
    <article className="lecture4">
      <header style={{ viewTransitionName: 'lecture' }}>
        <Memory friend={p.lang === 'he' ? 'start' : 'end'} />
        <div className="over">
          <p>{x.subjects[0]}<span>{x.by}</span><span>{x.states[0]}</span></p>
          <h1>{doc.title}{done && <Spark className="lands" />}</h1>
          <p className="do"><a className="drop" href="#part1">{x.next}</a><Link className="drop quiet" to={p.to('lecture')}><Headphones weight="fill" aria-hidden="true" />{x.listen}</Link><Link className="drop quiet" to={p.to('lecture')}>{x.ask}</Link></p>
        </div>
      </header>
      <div className="paper">
        <nav className="parts" aria-label={w.sections}><p>{x.parts}</p><ol>{notes.sections.map((s, i) => <li key={i}><a href={`#part${i}`} aria-current={i === here ? 'true' : undefined} className={i < here ? 'past' : ''}>{s.heading}</a></li>)}</ol></nav>
        <div className="read">
          <p className="lead">{notes.summary}</p>
          {notes.sections.map((s, i) => (
            <section key={i} id={`part${i}`} data-part={i}>
              <h2>{s.heading}</h2>
              {s.points.map((y, j) => <p key={j}><RichInline text={y} /></p>)}
              {s.visual?.kind === 'flow' && <ol className="stones">{s.visual.items.map((y) => <li key={y}>{y}</li>)}</ol>}
              {s.visual?.kind === 'table' && <Later rows={s.visual.rows} title={s.visual.title} />}
            </section>
          ))}
          <section className="words"><h2>{t.lectures.keyTerms}</h2><dl>{notes.keyTerms.map((k) => <div key={k.term}><dt>{k.term}</dt><dd>{k.definition}</dd></div>)}</dl></section>
        </div>
      </div>
      <Recall {...p} onDone={() => setDone(true)} />
    </article>
  );
};

const FRIENDS = [<Pi key="p" />, <Sprout key="s" />, null];
/** These get a wide picture, so that every row is full. */
const WIDE: FreeGame[] = ['clock', 'lights', 'trip', 'lines', 'when', 'numbers', 'sides'];
const DONE: FreeGame[] = ['sides', 'when'];
const GameTile = ({ g, names, to, x }: { g: FreeGame; names: Props['names']; to: Props['to']; x: Texts }) => (
  <Link to={to('games')} className="game"><span className="curlbox"><Scene game={g} wide={WIDE.includes(g)} />{DONE.includes(g) && <Spark />}</span><strong>{names.game(g).name}</strong><span>{names.game(g).body}</span>{DONE.includes(g) && <span className="sr-only">{x.doneToday}</span>}</Link>
);
const Games = ({ names, to, x, w }: Props) => (
  <div className="games4">
    <header>
      <div className="say"><h1>{x.games}</h1><p>{x.gamesB}</p><p className="new"><strong>{names.game('where').name}</strong>{x.five}</p><p className="do"><Link className="drop" to={to('games')}>{x.play}</Link></p></div>
      <div className="earth"><Wave /><World /></div>
    </header>
    <section className="also"><Shore /><h2>{x.alsoToday}</h2><ul>{DAILY.slice(1).map((g, i) => <li key={g}><GameTile {...{ g, names, to, x }} /><em>{[w.puzzles, w.molecules][i]}</em></li>)}</ul></section>
    {SHELVES.map(({ shelf, games }, i) => (
      <section key={shelf} className={`land4 l${i}`}>
        <Shore />
        <div className="top"><h2>{names.shelf[shelf]}</h2>{FRIENDS[i] && <div className="friend">{FRIENDS[i]}</div>}</div>
        <ul>{games.filter((g) => !DAILY.includes(g)).map((g) => <li key={g} className={WIDE.includes(g) ? 'wide' : ''}><GameTile {...{ g, names, to, x }} /></li>)}</ul>
      </section>
    ))}
  </div>
);

const Four = (d: DesignProps) => {
  const { page, w, names: { t }, to } = d, x = TEXTS[d.lang], p = { ...d, x };
  const items = [[t.nav.home, 'home', House], [t.nav.learn, '', BookOpen], [t.nav.lectures, 'lecture', Mic], [x.games, 'games', Gamepad2], [w.more, '', MoreHorizontal]] as const;
  return (
    <div className={`d4 is-${page}`}>
      <nav className="menu4" aria-label={t.nav.main}>
        <b>BrainWave</b>
        {items.map(([name, p2, Icon]) => <Link key={name} to={p2 ? to(p2) : to(page)} viewTransition aria-current={p2 === page ? 'page' : undefined}><i><Icon weight={p2 === page ? 'fill' : 'bold'} aria-hidden="true" /></i><span>{name}</span></Link>)}
      </nav>
      <main key={page}>{page === 'home' ? <Home {...p} /> : page === 'lecture' ? <Lecture {...p} /> : <Games {...p} />}</main>
    </div>
  );
};
export default Four;
