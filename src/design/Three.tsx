import { useEffect, useRef, useState, type CSSProperties, type PointerEvent, type ReactNode } from 'react';
import { Link } from 'react-router';
import '@fontsource-variable/google-sans/wght.css';
import { BookOpen, Gamepad2, House, Mic, MoreHorizontal, Plus } from '@/ui/icons';
import { RichInline } from '@/ui/Rich';
import type { FreeGame } from '@/features/game/shelf';
import type { DesignProps } from './DesignPage';
import { DAILY, SHELVES, forgetting, percents } from './content';
import { Motif } from './Motif';
import { NewWave } from './NewWave';
import './three.css';

/**
 * Design 3, "smooth like an Apple app": a shelf of cloth-bound books. The covers bring all the colour, the rest is
 * quiet; things have weight, follow the finger, and settle softly.
 */
const CLOTH = ['#164a3f', '#a2660c', '#7d2f3d'];
const CURVE = forgetting(120, 74);
const ART: ReactNode[] = [
  <path key="c" fill="#bfe8cf" d={`${CURVE}V74H0z`} transform="translate(0 86)" />,
  <g key="l"><circle cx="88" cy="87" r="17" fill="#ffe9b0" /><path fill="#23412c" d="M0 160V118c30-26 66-24 92-8-14 30-44 46-92 50z" /><path stroke="#a2660c" strokeWidth="2" fill="none" d="M0 146c30-4 58-16 90-35" /></g>,
  <g key="d" fill="#f3d9c9">{[0, 8, 20, 36, 56].map((a, i) => <rect key={a} x={6 + i * 20} y="100" width="8" height="44" transform={`rotate(${a} ${14 + i * 20} 144)`} />)}<path d="M0 146h120v2H0z" /></g>,
];
/** A lecture as a book: its own colour, its own drawing, its title on the cover. */
const Cover = ({ i, title, big }: { i: number; title: string; big?: boolean }) => (
  <span className={`cover ${big ? 'big' : ''}`} style={{ '--cloth': CLOTH[i] } as CSSProperties}>
    <svg viewBox="0 0 120 160" aria-hidden="true" preserveAspectRatio="xMidYMid slice">{ART[i]}</svg>
    <b>{title}</b>
  </span>
);

/** Seven real cards in a pile: tap to turn, or throw one off the pile. */
const Deck = ({ w, cards }: { w: DesignProps['w']; cards: { front: string; back: string; book: number }[] }) => {
  const [at, setAt] = useState(0), [turned, setTurned] = useState(false), [away, setAway] = useState<{ i: number; dir: number } | null>(null);
  const top = useRef<HTMLButtonElement>(null), hold = useRef<{ x: number; y: number; dx: number; t: number; v: number; moved: boolean } | null>(null), dragged = useRef(false);
  const calm = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const next = (dir: number) => { setAway({ i: at, dir }); setAt(at + 1); setTurned(false); window.setTimeout(() => setAway(null), calm ? 0 : 420); };
  const place = (dx: number) => { if (top.current) { top.current.style.translate = `${dx}px ${Math.abs(dx) * 0.06}px`; top.current.style.rotate = `${dx / 24}deg`; } };
  const down = (e: PointerEvent<HTMLButtonElement>) => { dragged.current = false; hold.current = { x: e.clientX, y: e.clientY, dx: 0, t: e.timeStamp, v: 0, moved: false }; e.currentTarget.setPointerCapture(e.pointerId); };
  const move = (e: PointerEvent<HTMLButtonElement>) => {
    const h = hold.current; if (!h) return;
    const dx = e.clientX - h.x; if (Math.abs(dx) < 6 && !h.moved) return;
    h.moved = true; h.v = (dx - h.dx) / Math.max(1, e.timeStamp - h.t); h.dx = dx; h.t = e.timeStamp;
    e.currentTarget.classList.add('held'); place(dx);
  };
  const up = () => {
    const h = hold.current; if (!h) return; hold.current = null; top.current?.classList.remove('held');
    if (!h.moved) return;
    dragged.current = true;
    // Where it would end up if it kept sliding decides, not where the finger let go.
    const end = h.dx + h.v * 180;
    if (Math.abs(end) > 120) next(Math.sign(end)); else place(0);
  };
  if (at >= cards.length) return (
    <div className="deck over"><NewWave eyes="proud" /><h2>{w.allDone}</h2><p>{w.allDoneB}</p><button type="button" className="pill quiet" onClick={() => setAt(0)}>{w.once}</button></div>
  );
  return (
    <div className="deck">
      <div className="pile">
        {cards.map((c, i) => {
          const d = i - at; if (d > 2 || (d < 0 && away?.i !== i)) return null;
          const isTop = d === 0;
          return (
            <button key={i} ref={isTop ? top : undefined} type="button" disabled={!isTop} aria-hidden={isTop ? undefined : true}
              className={`card ${isTop && turned ? 'turned' : ''} ${d < 0 ? 'gone' : ''}`} style={{ '--d': Math.max(0, d), '--dir': away?.dir ?? 1, '--cloth': CLOTH[c.book], zIndex: 10 - d } as CSSProperties}
              onPointerDown={isTop ? down : undefined} onPointerMove={isTop ? move : undefined} onPointerUp={isTop ? up : undefined} onPointerCancel={isTop ? up : undefined}
              onClick={() => { if (!dragged.current) setTurned(!turned); dragged.current = false; }}>
              <span className="face front" aria-hidden={turned}><em>{w.folders[c.book]}</em>{c.front}<small>{w.turn}</small></span>
              <span className="face rear" aria-hidden={!turned}>{c.back}</span>
            </button>
          );
        })}
      </div>
      <div className="ask">
        <button type="button" className="pill quiet" onClick={() => next(-1)}>{w.again}</button>
        <span>{w.oneOf(at + 1)}</span>
        <button type="button" className="pill" onClick={() => next(1)}>{w.got}</button>
      </div>
    </div>
  );
};

const TILE: Partial<Record<FreeGame, string>> = { where: '#1f4e79', numbers: '#a3472b', sides: '#164a3f', clock: '#7d2f3d', line: '#1f4e79', luck: '#333a45', story: '#a2660c', columns: '#4d3a63', coins: '#8a5a12', ten: '#a3472b', lights: '#333a45', voice: '#7d2f3d', moon: '#27335c', push: '#a3472b', moths: '#5b5340', trip: '#164a3f', peas: '#4b6b2a', parts: '#8c3b52', lines: '#4d3a63', when: '#8a5a12', price: '#164a3f', fingers: '#1f4e79' };
const Tile = ({ g }: { g: FreeGame }) => <span className="tile" style={{ '--cloth': TILE[g] } as CSSProperties}><Motif game={g} /></span>;

const Home = ({ w, doc, names, to }: DesignProps) => (
  <div className="home">
    <header className="big"><p>{w.date}</p><h1>{w.todayT}</h1></header>
    <section className="now"><h2>{w.due}</h2><Deck w={w} cards={[0, 1, 2, 3].flatMap((i) => [{ ...doc.flashcards.cards[i], book: 0 }, ...(w.bio[i] ? [{ front: w.bio[i][0], back: w.bio[i][1], book: 1 }] : [])])} /></section>
    <div className="rest">
      <section>
        <h2>{w.keep}</h2>
        <ul className="shelf">
          {[doc.title, ...w.others].map((title, i) => <li key={title}><Link to={to('lecture')} viewTransition><Cover i={i} title={title} /><span>{i ? w.folders[i] : w.minutes}</span></Link></li>)}
        </ul>
      </section>
      <section className="soon">
        <h2>{w.soon}</h2>
        <Link to={to('home')}><time><b>30</b>{w.day}</time><span><strong>{w.exam}</strong>{w.inDays}</span></Link>
      </section>
      <section className="tiles">
        <h2>{w.every}</h2>
        <ul>{DAILY.map((g, i) => <li key={g}><Link to={to('games')}><Tile g={g} /><strong>{names.game(g).name}</strong><span>{[w.cities, w.puzzles, w.molecules][i]}</span></Link></li>)}</ul>
      </section>
    </div>
  </div>
);

/** The table as something to try: change the time, and the bars change places. */
const Later = ({ rows, title, label }: { rows: string[][]; title: string; label: string }) => {
  const [j, setJ] = useState(0), p = percents(rows);
  if (!p) return null;
  return (
    <figure className="later">
      <figcaption>{title}</figcaption>
      <div className="seg" role="group" aria-label={title} style={{ '--at': j, '--n': p.heads.length } as CSSProperties}>{p.heads.map((h, k) => <button key={h} type="button" aria-pressed={k === j} onClick={() => setJ(k)}>{h}</button>)}</div>
      <div className="cols" aria-live="polite">{p.body.map((r, k) => <div key={r.name} className={k ? 'yes' : ''}><b>{r.values[j]}%</b><i style={{ height: `${r.values[j] * 1.9}px` }} /><span>{r.name}</span><span className="sr-only">{label}</span></div>)}</div>
    </figure>
  );
};

const Lecture = ({ w, doc, names, to }: DesignProps) => {
  const { t } = names, { notes } = doc;
  return (
    <article className="doc" style={{ '--cloth': CLOTH[0] } as CSSProperties}>
      <header>
        <Cover i={0} title={doc.title} big />
        <div><h1>{doc.title}</h1><p>{w.folders[0]} · {w.talk}</p>
          <p className="do"><a className="pill" href="#test">{w.test}</a><Link className="pill quiet" to={to('lecture')}>{w.listen}</Link><Link className="pill quiet" to={to('lecture')}>{w.ask}</Link></p></div>
      </header>
      <div className="sheet" id="notes">
        <nav className="seg" style={{ '--at': 0, '--n': 4 } as CSSProperties}><a aria-current="page" href="#notes">{t.lectures.tabsView.notes}</a><a href="#notes">{w.transcript}</a><a href="#test">{t.lectures.tabsView.quiz}</a><a href="#test">{w.cards}</a></nav>
        <div className="text">
          <p className="lead">{notes.summary}</p>
          {notes.sections.map((s, i) => (
            <section key={i}>
              <h2>{s.heading}</h2>
              {s.points.map((x, j) => <p key={j}><RichInline text={x} /></p>)}
              {s.visual?.kind === 'flow' && <ol className="path">{s.visual.items.map((x) => <li key={x}>{x}</li>)}</ol>}
              {s.visual?.kind === 'table' && <Later rows={s.visual.rows} title={s.visual.title} label={w.remembered} />}
            </section>
          ))}
          <section className="terms"><h2>{t.lectures.keyTerms}</h2><dl>{notes.keyTerms.map((k) => <div key={k.term}><dt>{k.term}</dt><dd>{k.definition}</dd></div>)}</dl></section>
          <section className="end" id="test"><h2>{w.closeBook}</h2><a className="pill" href="#test">{w.four}</a></section>
        </div>
      </div>
    </article>
  );
};

const Games = ({ w, names, to }: DesignProps) => (
  <div className="games">
    <header className="big"><h1>{w.games}</h1></header>
    <ul className="feature">{DAILY.map((g, i) => <li key={g}><Link to={to('games')}><p>{w.every}</p><strong>{names.game(g).name}</strong><span>{[w.cities, w.puzzles, w.molecules][i]}</span><Tile g={g} /></Link></li>)}</ul>
    {SHELVES.map(({ shelf, games }) => (
      <section key={shelf}>
        <h2>{names.shelf[shelf]}</h2>
        <ul className="list">{games.filter((g) => !DAILY.includes(g)).map((g) => <li key={g}><Link to={to('games')}><Tile g={g} /><span><strong>{names.game(g).name}</strong>{names.game(g).body}</span></Link></li>)}</ul>
      </section>
    ))}
  </div>
);

const Three = (p: DesignProps) => {
  const { page, w, names: { t }, to } = p;
  const [far, setFar] = useState(false);
  useEffect(() => { const on = () => setFar(window.scrollY > 64); on(); window.addEventListener('scroll', on, { passive: true }); return () => window.removeEventListener('scroll', on); }, []);
  const items = [[t.nav.home, 'home', House], [t.nav.learn, '', BookOpen], [t.nav.lectures, 'lecture', Mic], [w.games, 'games', Gamepad2], [w.more, '', MoreHorizontal]] as const;
  const title = { home: w.todayT, lecture: p.doc.title, games: w.games }[page];
  return (
    <div className={`d3 is-${page} ${far ? 'far' : ''}`}>
      <div className="bar"><strong aria-hidden="true">{title}</strong><Link className="add" to={to(page)} aria-label={w.add}><Plus weight="bold" /></Link></div>
      <nav className="menu" aria-label={t.nav.main}>
        <b className="logo">BrainWave</b>
        {items.map(([name, p2, Icon]) => <Link key={name} to={p2 ? to(p2) : to(page)} aria-current={p2 === page ? 'page' : undefined}><Icon weight={p2 === page ? 'fill' : 'bold'} aria-hidden="true" /><span>{name}</span></Link>)}
      </nav>
      <main key={page}>{page === 'home' ? <Home {...p} /> : page === 'lecture' ? <Lecture {...p} /> : <Games {...p} />}</main>
    </div>
  );
};
export default Three;
