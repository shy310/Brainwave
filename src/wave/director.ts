import { Actor, STOPPED, between, type Spot } from './actor';
import { LINES, type Saying } from './lines';
import type { Feeling, Point, WaveMode, WaveNews } from './bus';
import type { Locale } from '@shared/locales';

/** Places a page can offer. The first one that can be seen is used. */
const HOME: Spot[] = [{ name: 'ledge', at: 0.86 }, { name: 'rec', at: 0.8 }, { name: 'ask', at: 0.84 }, { name: 'result', at: 0.8 }, { name: 'card', at: 0.74 }, { name: 'trouble', at: 0.7 }];
/** Something that goes on until something else happens. */
type Scene = 'none' | 'sits' | 'works' | 'records' | 'thinks' | 'listens' | 'ponders' | 'explains' | 'asleep' | 'trouble' | 'offers';
const IDLE_AFTER = 16;
/** News that only means something at one place on the page. */
const NEEDS: Partial<Record<WaveNews['is'], string>> = { question: 'card', right: 'card', wrong: 'card', stuck: 'hint', asking: 'ask', pondering: 'ask', explaining: 'ask', recording: 'rec', hello: 'ledge', back: 'ledge', upload: 'work', ready: 'work' };
/** News for which he comes with something in his hands, and news for which he only shows himself: both need a free place. */
const HOLDS: WaveNews['is'][] = ['upload', 'ready', 'recorded'], SHOWS: WaveNews['is'][] = ['finished', 'bored', 'sleep', 'wake', 'trouble', 'solved', 'feel'];
/** Four parties. All of them come by before one comes back, also on another day. */
export const nextParty = (): number => {
  let left: number[] = []; try { left = [...(localStorage.getItem('bw.wave.parties') ?? '')].map(Number).filter((n) => n < 4); } catch { /* private window */ }
  if (!left.length) left = [0, 1, 2, 3];
  const n = left.splice(Math.floor(Math.random() * left.length), 1)[0]; try { localStorage.setItem('bw.wave.parties', left.join('')); } catch { /* private window */ }
  return n;
};
const w0 = (w: Actor) => w.wait(0.02);

/**
 * Decides what Wave does about the news. Newer news always wins, small idle moves never do. He comes for a reason,
 * does something, and goes again; while a student reads he stays away.
 */
export class Director {
  private scene: Scene = 'none'; private busy = false; private quietFrom = 0; private lastPoke = -1; private pokes = 0; private pokeAt = 0; private lastPlay = -1;
  private said = new Map<Saying, number>(); private saidAt = -99; private raf = 0; private part = 0; private stop = false;
  constructor(private w: Actor, public locale: Locale, public mode: WaveMode) { this.setMode(mode); this.watch(); }
  destroy() { this.stop = true; clearTimeout(this.raf); this.keep(); }

  /** What the page is waiting for him to do. It happens for certain, whatever interrupts him: he may never lose a file. */
  private owed: (() => void) | null = null; private latest = 0;
  private owe(fn: (() => void) | undefined, seconds: number) { this.keep(); if (!fn) return; this.owed = fn; this.latest = window.setTimeout(() => this.keep(), seconds * 1000); }
  private keep() { const fn = this.owed; this.owed = null; clearTimeout(this.latest); fn?.(); }
  setMode(mode: WaveMode) { this.mode = mode; this.w.calm = mode === 'calm'; }

  /** The student did something: a sleeping Wave notices. */
  stirred() { const was = this.quietFrom; this.quietFrom = this.w.t; if (this.scene === 'asleep' && !this.busy && this.w.t - was > 0.6) this.hear({ is: 'wake' }); else if (this.scene === 'sits' && this.bored) this.go(this.sits, 'sits'); }
  private bored = false;
  /** A greeting that has to wait until there is a place for it. */
  private greeting: WaveNews | null = null;
  /** The bottom of the window, or something that floats over the page: what is behind him there can be anything. */
  private floats(s: Spot) { return s.name === 'floor' || !!this.w.el(s.name)?.closest('[data-floats]'); }
  /** May he stand there: is there nothing to read or press behind him? */
  private free(s: Spot, holds = false) { return !this.floats(s) || this.w.fits(s, holds); }
  /** The page can have changed since he was called: where he would hide something he does not even begin to come up. */
  private room(s: Spot, holds = false) { if (this.free(s, holds)) return; this.go(this.leaves, 'none'); throw STOPPED; }
  /** No place for him on this page now. */
  private crowded(holds = false, ...more: Spot[]) { return !this.free(this.spot(...more), holds); }
  private watch = () => {
    if (this.stop) return; this.raf = window.setTimeout(this.watch, 500); const w = this.w;
    if (this.greeting && !this.crowded()) { this.hear(this.greeting); return; }
    // The page moved under him, or a button came up where he stands: he makes room, whatever he was doing.
    if (this.scene !== 'none' && w.here && !w.hidden && !w.flying && w.spot && !this.free(w.spot, w.item.on)) { this.go(this.leaves, 'none'); return; }
    if (this.scene === 'sits' && !this.busy && !this.bored && this.w.t - this.quietFrom > IDLE_AFTER) this.go(this.boredom, 'sits');
  };

  private spot(...more: Spot[]): Spot { return [...more, ...HOME].find((s) => this.w.seen(s) && this.free(s)) ?? { name: 'floor', at: 0.8 }; }
  private say(what: Saying, sure = false) {
    if (this.mode === 'calm' && !sure) return; if (!sure && (this.w.t - this.saidAt < 14 || Math.random() < 0.35)) return;
    const all = LINES[this.locale][what], last = this.said.get(what) ?? Math.floor(Math.random() * all.length), i = (last + 1) % all.length;
    this.said.set(what, i); this.saidAt = this.w.t; this.w.say(all[i]);
  }
  /** Runs one moment. A newer one stops it at its next breath. */
  private go(moment: () => Promise<void>, then?: Scene) {
    const run = this.w.begin(); this.w.say(null); this.busy = true; this.bored = false; if (then) this.scene = then;
    this.w.item.fly = null; this.keep();
    // The page first gets to show what changed: he may need it to stand on.
    w0(this.w).then(() => moment.call(this)).then(() => { if (run !== this.w.run) return; this.busy = false; this.rest(); }, (e) => { if (e !== STOPPED) console.error(e); });
  }
  /** After a moment he goes on with what he was in the middle of. */
  private rest() { const next = { none: null, sits: this.sits, works: this.works, records: this.records, thinks: this.thinks, listens: this.listens, ponders: this.ponders, explains: this.explains, asleep: this.asleep, trouble: this.trouble, offers: this.offers }[this.scene]; if (!next) return; const run = this.w.begin(); this.busy = false; next.call(this).catch((e) => { if (e !== STOPPED) console.error(e); }); void run; }

  hear(news: WaveNews): boolean {
    if (this.mode === 'off') return false;
    // A page without a place for this has nothing to show him: he stays away.
    const needs = NEEDS[news.is]; if (needs && !this.w.el(needs)) return false;
    this.greeting = null; if ((news.is === 'hello' || news.is === 'back') && this.crowded()) { this.greeting = news; return false; }
    // Nowhere to stand without hiding something: what the page waits for happens at once, and he stays away.
    const holds = HOLDS.includes(news.is), work: Spot = { name: 'work', at: 0.8 };
    if ((holds || SHOWS.includes(news.is)) && this.crowded(holds, ...(holds ? [work] : []))) {
      this.keep(); if (news.is === 'upload') news.placed?.(); if (news.is === 'ready') news.put?.();
      // His place can be gone from the page already, and he with it: what he held must not stay behind.
      if (this.w.here) this.go(this.leaves, 'none'); else this.w.dropItem(); this.scene = 'none'; return false;
    }
    const w = this.w; if (news.is !== 'voice' && news.is !== 'working') this.quietFrom = w.t;
    if (!['voice', 'working', 'upload', 'ready', 'recording', 'recorded', 'poke'].includes(news.is)) w.dropItem();
    switch (news.is) {
      case 'voice': w.level = news.level; return true;
      case 'working': this.part = news.part; if (news.on && this.scene === 'none' && w.el('work') && this.free(work, true)) this.go(async () => {}, 'works'); return true;
      case 'upload': this.part = 0; this.go(() => this.upload(news), 'works'); this.owe(news.placed, 4); return true;
      case 'ready': this.part = 1; this.go(this.ready, 'sits'); this.owe(news.put, 9); return true;
      case 'recording': this.go(this.startsRecording, 'records'); return true;
      case 'recorded': this.go(this.recorded, 'works'); return true;
      case 'question': this.go(async () => { await this.settleBehind({ name: 'card', at: 0.74 }); }, 'thinks'); return true;
      case 'right': this.go(() => this.right(news.inARow), 'thinks'); return true;
      case 'wrong': this.go(this.wrong, 'none'); return true;
      case 'stuck': this.go(() => this.stuck(news.push), 'offers'); this.owe(() => news.push?.(0), 9); return true;
      case 'hint': this.go(() => (news.wanted ? this.gives(news.push) : this.takesBack(news.push)), 'thinks'); return true;
      case 'asking': if (this.scene !== 'listens') this.go(async () => { await this.up({ name: 'ask', at: 0.78 }); }, 'listens'); return true;
      case 'pondering': this.go(async () => { await this.up({ name: 'ask', at: 0.78 }); }, 'ponders'); return true;
      case 'explaining': this.go(async () => { await this.up({ name: 'ask', at: 0.78 }); }, 'explains'); return true;
      case 'finished': this.go(this.party, 'sits'); return true;
      case 'back': this.go(this.back, 'sits'); return true;
      case 'hello': this.go(this.hello, 'sits'); return true;
      case 'bored': this.go(this.boredom, 'sits'); return true;
      case 'sleep': this.go(this.fallsAsleep, 'asleep'); return true;
      case 'wake': this.go(this.wakes, 'sits'); return true;
      case 'trouble': this.go(this.startsTrouble, 'trouble'); return true;
      case 'solved': this.go(this.solved, 'sits'); return true;
      case 'reading': this.go(this.leaves, 'none'); return true;
      case 'feel': this.go(() => this.shows(news.feeling), 'sits'); return true;
      case 'poke': this.poke(); return true;
    }
  }

  // ---- coming, going, sitting
  /** Makes sure he is up on an edge, in the way that fits where he comes from. */
  private async up(spot: Spot) {
    this.room(spot);
    const w = this.w; if (w.here && !w.hidden && w.spot?.name === spot.name) { if (w.get('d') > 3) { w.sink(0); await w.wait(0.35); } return; }
    if (w.here && !w.hidden && w.seen(spot) && !w.still) { await w.hop(spot); return; }
    // Up over the edge: first the curl, like a periscope, then the eyes, which look around, then the rest.
    if (!w.hidden) await w.hide(0.4);
    w.feel(null); w.place(spot); if (w.still) { w.place(spot, 0); return; }
    w.do({ long: 8 }).sink(94); await w.wait(0.3); w.do({ curl: -24 }); await w.wait(0.16); w.do({ curl: 18 }); await w.wait(0.18); w.let('curl', 'long').sink(48).nudge({ gx: -0.7 }, 0.35); await w.wait(0.42); w.nudge({ gx: 0.6 }, 0.25); await w.wait(0.2);
    w.bump('sq', 2.6).sink(0); await w.wait(0.42); w.bump('sq', -3).bump('wob', 5);
  }
  private async settleBehind(spot: Spot) { const w = this.w; w.dropItem(); w.feel(null); if (w.here && !w.hidden && w.spot?.name === spot.name) return; if (w.here && !w.hidden && w.seen(spot) && !w.still) { await w.hop(spot, { d: 140 }); } else { await w.hide(0.35); w.place(spot); } await w.wait(0.3); }
  private async leaves() { const w = this.w; w.dropItem(); w.do({ phones: 0, cable: 0 }); if (w.hidden) { w.here = false; return; } w.feel(null).nudge({ gx: 0, gy: 0 }, 0.4); await w.hide(); }
  private student = () => null;
  private async hello() { const w = this.w; await w.wait(0.7); await this.up(this.spot()); w.feel('curious'); w.look = this.student; await w.wait(0.35); this.say('hello', true); await this.waves(3); w.feel('happy'); await w.wait(1.6); w.feel(null).say(null); }
  /** Sitting is never one loop: each time something small, at another pace. */
  private async sits() {
    const w = this.w; if (!w.here || w.hidden) return; w.dropItem(); w.feel(null); w.look = () => (w.pointer && this.w.t - this.quietFrom < 4 ? w.pointer : null); if (w.get('d') > 3) w.sink(0);
    if (this.mode === 'calm') return;
    for (;;) { await w.wait(between(1.4, 3.8)); await this.fidget(); }
  }
  private async fidget() {
    const w = this.w, n = Math.floor(Math.random() * 6); if (w.still) return;
    if (n === 0) { w.nudge({ gx: between(-0.8, 0.8), gy: between(-0.6, 0.3) }, between(0.5, 1.2)); }
    else if (n === 1) { w.bump('curl', 190).nudge({ gy: -0.7, gx: 0.3 }, 0.5); }
    else if (n === 2) { w.nudge({ lean: between(-0.3, 0.3) }, 1.3); }
    else if (n === 3) await this.scratch();
    else if (n === 4) { w.bump('sy', -150).bump('sr', 260).nudge({ gx: 0.6, gy: -0.6 }, 0.7); }
    else { w.bump('sq', -3.4); await w.wait(0.2); w.nudge({ sq: 1.1 }, 0.4); }
  }
  /** He greets with his curl. */
  private async waves(n: number) { const w = this.w; w.do({ long: 12 }); for (let i = 0; i < n; i++) { w.do({ curl: -30 }); await w.wait(0.17); w.do({ curl: 34 }); await w.wait(0.17); } w.let('curl', 'long'); }
  /** Something itches: the spark comes down and tickles his side until he laughs. */
  private async scratch() { const w = this.w; w.feel('curious').do({ gx: 0.8 }); w.sends(() => ({ x: w.g.x + (52 + Math.sin(w.t * 30) * 5) * w.k, y: w.g.y - (44 + Math.sin(w.t * 19) * 9) * w.k })); await w.wait(0.6); w.let('gx').nudge({ openA: 0, openB: 0, arc: 1 }, 0.7); for (let i = 0; i < 6; i++) { w.bump('wob', i % 2 ? 4 : -4); await w.wait(0.12); } w.sparkIn().feel(null); await w.wait(0.4); }

  // ---- material goes in, notes come out
  /** Where the spark is while it writes, line after line. */
  private nib(at: number, t: number): Point { const w = this.w; return { x: w.item.x + (-14 + (at % 1) * 28 + Math.sin(t * 34) * 1.6) * w.k, y: w.item.y + (-20 + (Math.floor(at) % 4) * 11 + Math.sin(t * 27) * 2) * w.k }; }
  private beside = () => { const w = this.w; const e = w.spot && w.where(w.spot); return e ? { x: w.g.x + 78 * w.k, y: e.y - 36 * w.k, r: 5, s: 1 } : null; };
  private async upload(o: Extract<WaveNews, { is: 'upload' }>) {
    const w = this.w, from = o.from ? w.local(o.from) : null, ledge = this.spot({ name: 'ledge', at: 0.95 }), start = this.free(ledge, true) ? ledge : this.spot({ name: 'work', at: 0.8 });
    this.room(start, true);
    if (w.hidden) { w.place(start); w.feel('surprised').sink(0).bump('sq', 3); await w.wait(0.3); } else if (w.spot?.name !== start.name) await w.hop(start);
    // He sees it before he moves.
    const src = from ?? { x: w.g.x - 260 * w.k, y: w.g.y + 60 }; w.look = () => ({ x: w.item.x, y: w.item.y });
    w.item.to = () => w.held(); w.item.x = src.x; w.item.y = src.y; w.feel('surprised');
    const T = w.still ? 0.05 : 0.95, flown = w.throwItem(src, o.kind ?? 'page', T, w.still ? 0 : 130);
    await w.wait(T * 0.2); w.feel('curious').do({ tilt: 0, curl: 30 });
    await w.wait(T * 0.18); if (!w.still) void w.hop({ ...start }, { h: 46, ready: 0.14, T: 0.5 }).catch(() => {});
    await flown; await w.wait(0.01);
    // It is heavier than he thought.
    w.look = null; w.feel(null).bump('sq', -7).bump('wob', 5).do({ sq: 0.68, eye: 1.1, curl: 24 }); this.say('caught', true); await w.wait(0.5);
    w.bump('lean', 1.5).do({ sq: 0.96 }).feel('happy'); await w.wait(0.3);
    this.keep(); await w.wait(0.12);
    const work = this.spot({ name: 'work', at: 0.8 }, start);
    if (work.name !== 'work') return;
    // Off he goes with it on his head, a little wobbly.
    w.feel(null).do({ gx: 0.7 }); w.say(null);
    if (w.still) await w.hop(work); else { const near = { ...work, at: 0.91 }; await w.hop(near, { h: 34 }); w.bump('tilt', 60); await w.walk(work, 48); }
    // He tips, and it slides down beside him.
    w.do({ lean: 0.5, gx: 0.8, gy: 0.3 }); await w.wait(0.22); w.item.to = this.beside; w.bump('sq', -3).let('lean', 'curl', 'sq'); await w.wait(0.35);
  }
  /** Working on it: he writes, looks closer, wipes, flips the sheet. The sheet fills as the notes do. */
  private async works() {
    const w = this.w, spot = this.spot({ name: 'work', at: 0.8 }); if (w.hidden || w.spot?.name !== spot.name) await this.up(spot); w.dropItem(); Object.assign(w.item, { kind: w.item.kind === 'notes' ? 'page' : w.item.kind, on: true, to: this.beside }); w.feel(null);
    let last = -1;
    const write = async (s: number) => { w.do({ lean: 0.16, eye: 0.98, ss: 0.8 }); w.look = () => ({ x: w.item.x, y: w.item.y + 6 }); const t0 = w.t; w.sends(() => { const t = w.t - t0; return this.nib(t / 0.62, t); }); const n = Math.ceil(s / 0.2); for (let i = 0; i < n; i++) { w.item.part = Math.max(w.item.part, this.part); await w.wait(0.2); } w.sparkIn().let('lean', 'eye', 'ss'); };
    for (;;) {
      await write(between(1.5, 2.6)); if (w.still) continue;
      let n = Math.floor(Math.random() * 4); if (n === last) n = (n + 1) % 4; last = n;
      if (n === 0) { w.feel('curious'); await w.wait(0.7); w.nudge({ openA: 0, openB: 0, arc: 1 }, 0.4); await w.wait(0.35); }
      else if (n === 1) { w.nudge({ slope: 0.3, half: 0.3 }, 0.8); w.sends(() => ({ x: w.item.x + Math.sin(w.t * 22) * 13 * w.k, y: w.item.y + 8 * w.k })); await w.wait(0.8); w.sparkIn(); }
      else if (n === 2) { w.do({ lean: -0.3 }); await w.wait(0.22); w.let('lean').bump('lean', 4); const y = { v: 0 }; w.item.to = () => { const p = this.beside(); return p && { ...p, y: p.y - y.v, r: y.v * 4.2 }; }; w.look = () => ({ x: w.item.x, y: w.item.y }); for (let i = 0; i <= 10; i++) { y.v = 86 * w.k * Math.sin((i / 10) * Math.PI); await w.wait(0.045); } w.item.to = this.beside; w.bump('sq', -2); await w.wait(0.2); }
      else { w.feel('thinking'); w.look = null; await w.wait(0.9); w.bump('sy', -160).nudge({ eye: 1.2, sq: 1.1 }, 0.35); await w.wait(0.3); }
      w.feel(null);
    }
  }
  private async ready() {
    const w = this.w; if (w.hidden || w.spot?.name !== 'work') await this.up(this.spot({ name: 'work', at: 0.8 })); w.item.on = true; w.item.part = 1; w.item.kind = 'notes'; w.item.to = this.beside;
    w.feel('surprised'); w.look = () => ({ x: w.item.x, y: w.item.y }); await w.wait(0.28);
    // Up with it, for everyone to see.
    w.look = null; w.sparkIn().do({ curl: 30 }); w.item.to = () => w.held(); if (w.still) await w.wait(0.2); else await w.hop({ ...w.spot! }, { h: 40, ready: 0.16 });
    w.feel('proud').do({ sx: -34, sy: -88, ss: 1.5 }).bump('sr', 900); w.burst(8); this.say('ready', true); await w.wait(0.5); for (let i = 0; i < 3 && !w.still; i++) { w.do({ lean: i % 2 ? -0.16 : 0.16 }); await w.wait(0.26); } await w.wait(0.8);
    w.do({ lean: 0, sx: 0, sy: 0, ss: 1 });
    const row: Spot = { name: 'row', at: 0.5 };
    if (w.seen(row) && !w.still) {
      // One look at where it belongs, a swing, and off it goes.
      const there = () => w.mid('row', 0.06, 0.5); w.feel('curious').say(null).do({ tilt: 0 }); w.look = there; await w.wait(0.45); w.nudge({ sq: 0.6, lean: -0.3 }, 0.24); await w.wait(0.24); w.bump('sq', 8); const thrown = w.toss(there, 0.8, 70 * w.k); w.look = () => ({ x: w.item.x, y: w.item.y });
      await w.wait(0.3); w.let('curl'); await thrown; w.item.on = false; this.keep(); await w.wait(0.25); w.look = null; w.feel('cheeky').bump('sq', 3); await w.wait(1.2); w.feel(null);
    }
    else { this.keep(); await w.wait(0.5); w.let('curl').item.on = false; w.feel('cheeky').say(null); await w.wait(0.7); w.feel(null); const home = this.spot(); await this.up(home); }
  }

  // ---- recording
  private async startsRecording() {
    const w = this.w; w.dropItem(); await this.up(this.spot({ name: 'rec', at: 0.84 })); w.feel('curious').do({ tilt: 0, gy: -0.9 }); await w.wait(0.3);
    // They fall on his head from above.
    w.do({ phones: 1 }); await w.wait(0.26); w.let('gy').bump('sq', -6).bump('wob', 6); await w.wait(0.3); w.nudge({ openA: 0, openB: 0, arc: 1 }, 0.5); await w.wait(0.4); w.feel(null);
    Object.assign(w.item, { kind: 'page', on: true, part: 0, s: 0 }); const b = this.beside(); if (b) Object.assign(w.item, b); w.item.to = this.beside; this.part = 0;
  }
  /** He writes while someone speaks, and waits when it is quiet. */
  private async records() {
    const w = this.w; if (w.hidden) await this.up(this.spot({ name: 'rec', at: 0.84 })); w.feel(null).do({ phones: 1 }); w.item.on = true; w.item.to = this.beside; let hush = 0, writing = false, pen = 0;
    w.sparkIn();
    for (;;) {
      if (w.level > 0.14) {
        hush = 0; if (!writing) { writing = true; w.feel(null).say(null); w.nudge({ eye: 1.15, sq: 1.06 }, 0.25); w.do({ lean: 0.16, tilt: 0, ss: 0.8 }); w.look = () => ({ x: w.item.x, y: w.item.y }); w.sends(() => this.nib(pen, w.t)); }
        pen += 0.055 + w.level * 0.08; w.item.part = Math.min(0.9, w.item.part + 0.004); if (Math.random() < 0.3) w.bump('sq', w.level * 1.7).bump('curl', w.level * 60);
      } else {
        hush += 0.09; if (writing && hush > 0.35) { writing = false; w.sparkIn().do({ ss: 1, lean: 0 }); w.look = null; w.feel('curious'); }
        if (!writing) { const b = hush % 6; if (b > 1.6 && b < 1.7) w.nudge({ gx: -0.8 }, 0.7); else if (b > 2.6 && b < 2.7) w.nudge({ gx: 0.8, gy: -0.3 }, 0.7); else if (b > 3.6 && b < 3.7) { w.bump('sy', 90); } else if (b > 4 && b < 4.1) w.bump('sy', 90); else if (hush > 5 && hush < 5.1) this.say('quiet'); }
      }
      await w.wait(0.09);
    }
  }
  private async recorded() { const w = this.w; w.level = 0; w.item.kind = 'sound'; w.sparkIn().do({ phones: 0, ss: 1 }).feel('happy').bump('sq', 3); await w.wait(0.5); w.do({ curl: 30 }); w.item.to = () => w.held(); await w.wait(0.35); const to = this.spot({ name: 'work', at: 0.8 }); if (w.spot?.name !== to.name) await w.hop(to); w.do({ lean: 0.5 }); await w.wait(0.2); w.item.to = this.beside; w.let('lean', 'curl'); await w.wait(0.3); }

  // ---- questions
  /** Over the edge of the question, only his eyes, following what the student looks at. */
  private async thinks() {
    const w = this.w, spot: Spot = { name: 'card', at: 0.74 }; w.dropItem(); w.feel(null);
    if (w.hidden || w.spot?.name !== 'card') { if (!w.hidden) await w.hide(0.4); w.place(spot); }
    const low = 34; w.sink(low); w.look = () => (w.pointer && w.t - this.quietFrom < 5 ? w.pointer : w.mid('card', 0.4, 0.45));
    if (w.still) return;
    for (;;) { await w.wait(between(2.4, 4.6)); const n = Math.floor(Math.random() * 4); if (n === 0) { w.sink(low + 24); await w.wait(0.7); w.sink(low); } else if (n === 1) { w.nudge({ tilt: between(-9, 9), half: 0.3 }, 1.2); } else if (n === 2) { w.nudge({ gx: 0, gy: 0, eye: 1.08 }, 0.8); } else { w.bump('curl', 200); w.nudge({ gx: 0.4, gy: -0.9 }, 0.9); } }
  }
  private async right(row: number) {
    const w = this.w, spot: Spot = { name: 'card', at: 0.74 }; if (w.spot?.name !== 'card' || w.hidden) { w.place(spot); w.sink(34); await w.wait(0.2); }
    w.feel('surprised'); await w.wait(0.12); w.feel('happy').bump('curl', 420);
    const wild = this.mode === 'calm' ? 1 : row;
    await w.hop(spot, { h: wild > 2 ? 104 : 62 + wild * 12, ready: 0.1 });
    if (wild <= 1) { await w.wait(0.45); w.nudge({ sq: 1.14 }, 0.3); await w.wait(0.75); }
    else if (wild === 2) { w.splash(6, 0.8); await w.hop(spot, { h: 70, ready: 0.08 }); w.bump('curl', -420); await w.wait(0.8); }
    else {
      // The longer it goes, the less he can hold himself.
      this.say('three', true); w.set('spin', 0).tune('spin', 1.25, 1).do({ spin: 360, sx: 0, sy: -40, ss: 1.4 }).bump('sr', 900); await w.hop(spot, { h: 122, ready: 0.12 }); w.set('spin', 0).tune('spin').do({ spin: 0 }); w.splash(10, 1.1);
      if (wild > 3) { await w.walk({ ...spot, at: 0.2 }, 80); w.do({ face: -1 }); await w.walk(spot, 80); w.burst(12); w.let('face'); }
      w.do({ sx: 0, sy: 0, ss: 1 }).feel('proud'); await w.wait(1);
    }
    w.feel(null);
  }
  /** Not a sad moment: he comes over and looks at it with the student. */
  private async wrong() {
    const w = this.w; if (w.hidden) { w.place({ name: 'card', at: 0.74 }); w.sink(34); await w.wait(0.2); }
    w.nudge({ eye: 1.15, wide: 1.25 }, 0.25).bump('curl', -160); await w.wait(0.3); w.feel('thinking').sink(18); await w.wait(0.75);
    const why: Spot = { name: 'why', at: 0.86 }; if (!w.el('why')) { w.feel(null); await w.hide(); return; }
    w.feel(null); if (w.seen(why)) await w.hop(why, { h: 46 }); else await this.up(why);
    w.feel('curious').do({ tilt: 0 }); const rtl = getComputedStyle(w.el('why')!).direction === 'rtl', point = () => w.mid('whytext', 0.5, 0.3) ?? w.mid('why', 0.5, 0.5),
      // The tip stops above the first line: he shows it, he does not cover it.
      along = (u: number) => { const p = w.mid('whytext', 0.04 + u * 0.6, 0), e = w.where(why); return p && e && { x: p.x, y: e.y - 11 * w.k }; };
    // He looks there first, then leans over and points, with his curl as well.
    w.look = point; await w.wait(0.3); w.do({ lean: rtl ? 0.34 : -0.34, face: rtl ? 1 : -1, long: 10 }); await w.wait(0.25);
    // The spark flies to the first word and runs along the line, the way one reads. He follows it with his eyes.
    let u = 0; w.sends(() => along(u)); w.look = () => along(u); await w.wait(0.55); for (let turn = 0; turn < 2; turn++) { u = 0; await w.wait(0.35); while (u < 1) { u = Math.min(1, u + 0.035); await w.wait(0.04); } await w.wait(0.3); }
    w.look = null; w.sparkIn().do({ lean: 0 }).let('face', 'long').feel(null); w.bump('sq', -2.5); await w.wait(0.22); w.bump('sq', 2); await w.wait(0.7); w.say(null);
    if (this.mode !== 'calm') for (;;) { w.look = w.pointer ? () => w.pointer : point; await w.wait(between(1.6, 3)); await this.fidget(); }
  }
  /** He noticed. He goes away, and comes back pushing something. */
  private async stuck(push?: (out: number) => void) {
    const w = this.w; push?.(1); if (!w.hidden) { w.feel('curious').sink(24); w.look = null; await w.wait(0.8); w.nudge({ gy: -0.9, gx: 0.5, eye: 1.2 }, 0.4).bump('sy', -200); await w.wait(0.45); await w.hide(0.4); }
    if (w.still || !w.el('hint')) { push?.(0); if (w.el('hint')) { w.place({ name: 'hint', at: 0.9 }, 0); } return; }
    // The hint slides in because he leans on it. Two shoves, then one last one.
    const rtl = getComputedStyle(w.el('hint')!).direction === 'rtl', dir = rtl ? 1 : -1; let out = 1; const spot: Spot = { name: 'shove', at: 0 }; const has = !!w.el('shove');
    w.feel(null); w.place(has ? spot : { name: 'hint', at: 0.9 }, 0); w.set('d', 0).do({ lean: dir * 0.62, sq: 0.94, half: 0.3, openA: 1, face: -dir }); w.set('lean', dir * 0.4);
    const target = [0.66, 0.3, 0]; for (const to of target) { w.bump('sq', -2.6).bump('lean', dir * 2.4); const from = out; for (let i = 1; i <= 9; i++) { const s = i / 9; out = from + (to - from) * (1 - (1 - s) ** 2); push?.(out); await w.wait(0.034); } if (to) { w.nudge({ lean: dir * 0.1, sq: 1.06 }, 0.24); await w.wait(0.26); } }
    w.do({ lean: 0 }).let('half', 'face', 'openA', 'sq'); w.bump('wob', 6); await w.wait(0.2); w.nudge({ sq: 0.82 }, 0.2); await w.wait(0.3); if (has) await w.hop({ name: 'hint', at: 0.9 }, { h: 34 });
  }
  private async offers() { const w = this.w; w.feel('curious').do({ tilt: 0 }); w.look = null; if (w.still) return; for (;;) { await w.wait(between(1.2, 2.2)); w.nudge({ gx: -0.7, gy: 0.6 }, 0.5); await w.wait(0.7); w.bump('sq', -2); await w.wait(between(1.2, 2.4)); w.bump('curl', 180); } }
  private async gives(push?: (out: number) => void) { const w = this.w; push?.(0); if (w.hidden) return; w.feel('happy').say(null); w.nudge({ sq: 0.75 }, 0.16); await w.wait(0.2); w.bump('sq', 5); await w.wait(1.2); w.feel(null); await w.hide(0.5); }
  private async takesBack(push?: (out: number) => void) { const w = this.w; this.say('fine', true); w.feel('cheeky'); await w.wait(1); w.feel(null); for (let i = 1; i <= 10; i++) { push?.((i / 10) ** 2); await w.wait(0.03); } await w.hide(0.45); }

  // ---- the tutor
  private caret = (): Point | null => { const el = document.activeElement; if (!(el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement)) return this.w.mid('ask', 0.3, 0.6); const r = el.getBoundingClientRect(), rtl = getComputedStyle(el).direction === 'rtl', far = Math.min(r.width - 20, 14 + el.value.length * 7.6); return this.w.local({ x: rtl ? r.right - far : r.left + far, y: r.top + r.height / 2 }); };
  /** The curl goes up like an ear and his eyes follow the words. */
  private async listens() { const w = this.w; w.feel(null); w.look = this.caret; w.do({ curl: -30, long: 14, lean: -0.18, eye: 1.08 }); if (w.still) return; for (;;) { await w.wait(between(0.5, 1.5)); w.bump('curl', between(-90, 90)); if (Math.random() < 0.4) { w.nudge({ sq: 0.94 }, 0.16); } } }
  private async ponders() { const w = this.w; w.look = null; w.feel('thinking'); if (w.still) return; const t0 = w.t; let i = 0; for (;;) { const a = (w.t - t0) * 3.4; w.do({ sx: Math.cos(a) * 46 - 44, sy: Math.sin(a) * 15 - 18, lean: Math.sin(a * 0.35) * 0.22 }); if (++i % 26 === 0) w.nudge({ gx: -0.5 }, 0.5); await w.wait(0.05); } }
  /** He tells it with his whole body: big, small, this side, that side, and he his spark draws it in the air. */
  private async explains() {
    const w = this.w; w.look = null; w.feel(null).do({ sx: 0, sy: 0, lean: 0 }); w.nudge({ eye: 1.2, sq: 1.15, sy: -40 }, 0.35); await w.wait(0.35); let last = -1; const end = w.t + 9;
    while (w.t < end) {
      let n = Math.floor(Math.random() * 4); if (n === last) n = (n + 1) % 4; last = n;
      const shape = [{ sq: 1.26, long: 10, gy: -0.5 }, { sq: 0.66, curl: 22 }, { lean: -0.42, bow: 0.5, face: -1, gx: -0.7 }, { lean: -0.12, gx: 0.7, gy: -0.4 }][n];
      w.let('gx', 'gy', 'lean', 'sq', 'curl', 'long', 'bow', 'face').do(shape);
      // The spark draws the curve that he is talking about.
      if (n === 3) { let u = 0; w.sends(() => ({ x: w.g.x + (48 + u * 44) * w.k, y: w.g.y - (136 - 92 * (1 - (1 - u) ** 3)) * w.k })); w.look = () => ({ x: w.g.x + (48 + u * 44) * w.k, y: w.g.y - 90 * w.k }); await w.wait(0.35); for (let i = 1; i <= 18; i++) { u = i / 18; await w.wait(0.06); } await w.wait(0.2); w.sparkIn(); w.look = null; }
      else for (let i = 0; i < 5; i++) { w.bump('sq', between(1.6, 3.2) * (i % 2 ? -1 : 1)).bump('sy', between(-90, -30)); if (i === 2) w.nudge({ eye: 1.16 }, 0.2); await w.wait(between(0.15, 0.23)); }
    }
    w.sparkIn().let('gx', 'gy', 'lean', 'sq', 'curl', 'long', 'bow', 'face'); w.feel('happy'); await w.wait(1.1); this.scene = 'none'; await w.hide();
  }

  // ---- big and small feelings
  private async party() {
    const w = this.w, at = this.spot({ name: 'result', at: 0.8 }); this.room(at); w.dropItem(); if (w.hidden) { w.place(at); } else if (w.spot?.name !== at.name) await w.hop(at);
    const n = nextParty();
    if (this.mode === 'calm' || w.still) { await this.up(at); w.feel('proud').do({ ss: 1.5, sy: -20 }); this.say('done', true); await w.wait(3); w.let('ss', 'sy').feel(null); return; }
    if (n === 0) { // out like a fountain
      w.sink(60); await w.wait(0.5); w.do({ sq: 0.5 }); await w.wait(0.25); w.let('sq').feel('happy').bump('curl', 500); void w.hop(at, { h: 180, ready: 0.05, T: 0.95 }).catch(() => {}); await w.wait(0.5); w.burst(16); w.do({ ss: 2 }).bump('sr', 1400); await w.wait(0.62); w.do({ sq: 0.42 }); await w.wait(0.32); w.let('sq').bump('sq', 5); }
    else if (n === 1) { // up out of sight, and down with a splash
      await this.up(at); w.feel('cheeky'); await w.wait(0.6); w.feel(null).do({ gy: -0.9 }); await w.wait(0.35); void w.hop(at, { h: 620 / w.k, ready: 0.28, T: 1.5 }).catch(() => {}); await w.wait(1.82); w.splash(16, 1.5); w.do({ sq: 0.32, eye: 0.9 }); await w.wait(0.45); w.do({ gx: -0.8 }); await w.wait(0.28); w.do({ gx: 0.8 }); await w.wait(0.28); w.let('sq', 'gx', 'gy', 'eye').bump('sq', 6); }
    else if (n === 2) { // a dance: his curl swings from side to side
      await this.up(at); w.feel('happy'); for (let i = 0; i < 8; i++) { const s = i % 2 ? 1 : -1; w.do({ lean: s * 0.42, bow: -s * 0.5, face: s, long: 12, curl: s * -20, sq: 1.12 }).bump('sr', s * 300); await w.wait(0.17); w.do({ sq: 0.9 }); await w.wait(0.15); if (i === 3 || i === 7) { w.do({ lean: 0, bow: 0 }); await w.hop(at, { h: 74, ready: 0.06 }); w.splash(6, 0.8); } } w.let('lean', 'bow', 'sq', 'face', 'long', 'curl'); }
    else { // he throws his spark as high as he can, and waits for it
      await this.up(at); w.feel('curious').do({ tilt: 0, curl: 26, sx: -10, sy: -14 }); await w.wait(0.35); w.nudge({ sq: 0.7, curl: 60 }, 0.18); await w.wait(0.18); w.tune('sy', 1, 1).do({ sy: -190, ss: 1.7, gy: -0.95, curl: -14 }).bump('sr', 1800).bump('sq', 4); await w.wait(0.75); w.do({ gx: -0.4, lean: -0.2 }); await w.wait(0.3); w.do({ gx: 0.5, lean: 0.2, long: 14 }); await w.wait(0.35); w.tune('sy', 1.7, 0.8).do({ sy: -14, gy: -0.3 }); await w.wait(0.34); w.tune('sy'); w.burst(14); w.bump('sq', -6).feel('happy').do({ lean: 0 }); await w.wait(0.35); }
    w.sparkIn().do({ ss: 1.25 }).let('gx', 'gy', 'curl', 'long'); w.feel('proud'); this.say('done', true); await w.wait(1.9); w.do({ ss: 1 }).feel(null);
  }
  private async back() {
    const w = this.w, at = this.spot(); this.room(at); w.dropItem(); if (!w.hidden) await w.hide(0.4); w.feel(null).do({ eye: 1.15 }); await w.dropIn(at, 0.62); w.do({ sq: 0.46 }); await w.wait(0.22); w.do({ sq: 1, gx: -0.7 }); await w.wait(0.3); w.do({ gx: 0.6 }); await w.wait(0.28); w.let('gx', 'sq');
    // He sees who it is.
    w.feel('surprised'); await w.wait(0.45); w.feel('happy').bump('curl', 420); this.say('back', true); await w.hop(at, { h: 66, ready: 0.12 }); await w.hop(at, { h: 34, ready: 0.06 }); if (!w.still) await this.waves(3); await w.wait(1.2); w.feel(null).say(null);
  }
  /** Nothing happens. He plays with his spark, sighs, plays something else, and nods off. */
  private async boredom() {
    const w = this.w; await this.up(this.spot()); this.bored = true; w.look = null;
    if (this.mode !== 'calm' && !w.still) for (let i = 0; i < 3; i++) {
      let n = Math.floor(Math.random() * 3); if (n === this.lastPlay) n = (n + 1) % 3; this.lastPlay = n; w.feel(null);
      if (n === 0) { w.tune('sy', 2.6, 0.75).do({ curl: 34, sx: -54, sy: -20 }); await w.wait(0.35); for (let j = 0; j < 6; j++) { w.bump('sq', -3).do({ sy: -74, sx: -54 + between(-9, 9), gy: -0.95 }); await w.wait(0.27); w.do({ sy: -18, gy: -0.6 }).bump('sr', 420); await w.wait(0.24); } w.let('curl', 'gy').do({ sx: 0, sy: 0 }); w.tune('sy'); }
      else if (n === 1) { w.do({ long: 20 }); for (let j = 0; j < 14; j++) { const a = j * 0.9; w.do({ curl: Math.sin(a) * 34, sx: Math.cos(a) * 34 - 14, sy: Math.sin(a) * 26 - 10, gx: Math.cos(a) * 0.6, gy: Math.sin(a) * 0.4 - 0.4 }); await w.wait(0.12); } w.let('curl', 'long', 'gx', 'gy').do({ sx: 0, sy: 0 }); }
      else { w.do({ sq: 0.5, gx: -0.6 }); await w.wait(0.8); w.do({ gx: 0.6 }); await w.wait(0.8); w.let('sq', 'gx').bump('sq', 3); await w.wait(0.3); }
      w.nudge({ sq: 1.1 }, 0.4); await w.wait(0.4); w.nudge({ sq: 0.84, half: 0.35, gy: 0.4 }, 0.8); await w.wait(between(0.9, 1.4));
    }
    this.scene = 'asleep'; await this.fallsAsleep();
  }
  private async fallsAsleep() {
    const w = this.w; await this.up(this.spot()); w.look = null; w.feel('sleepy'); await w.wait(1);
    // A yawn, a nod, a start, and then he lets go.
    w.do({ openA: 0, openB: 0, sq: 1.24, curl: -34, long: 16, tilt: -5 }); await w.wait(0.95); w.let('sq', 'curl', 'long', 'tilt').do({ openA: 0.6, openB: 0.6 }); await w.wait(0.8); w.do({ openA: 0, openB: 0, lean: 0.4 }); await w.wait(0.9); if (!w.still) { w.do({ openA: 1, openB: 1, lean: 0 }).nudge({ eye: 1.1, half: 0 }, 0.2); await w.wait(0.6); } w.do({ openA: 0.5, openB: 0.5 }); await w.wait(0.7); w.tune('sq', 0.7, 0.9).do({ openA: 0, openB: 0, sq: 0.7, lean: 0.22, curl: 34, sx: -4, sy: 34, ss: 0.8 }); await w.wait(1.6); w.tune('sq');
  }
  private async asleep() { const w = this.w; w.feel('sleepy').do({ openA: 0, openB: 0, sq: 0.7, lean: 0.22, curl: 34, sx: -4, sy: 34, ss: 0.8 }); if (w.still) return; for (;;) { await w.wait(between(3, 6)); const n = Math.random(); if (n < 0.4) w.nudge({ lean: 0.05 }, 1.6); else if (n < 0.7) w.nudge({ sq: 0.78 }, 0.9); else w.bump('curl', 110); } }
  private async wakes() { const w = this.w; if (w.hidden) await this.up(this.spot()); w.feel('surprised').bump('sq', 6).bump('curl', -260).bump('sy', -200); await w.wait(0.5); w.feel(null).do({ gx: -0.8 }); await w.wait(0.28); w.do({ gx: 0.8 }); await w.wait(0.28); w.let('gx'); for (let i = 0; i < 4 && !w.still; i++) { w.bump('lean', i % 2 ? 5 : -5).bump('wob', 4); await w.wait(0.08); } w.splash(5, 0.6); await w.wait(0.35); w.feel('cheeky'); this.say('wake', true); await w.wait(1.9); w.feel(null).say(null); }
  private async shows(feeling: Feeling) { const w = this.w; await this.up(this.spot()); if (feeling === 'surprised' && !w.still) { w.feel(feeling); await w.hop({ ...w.spot! }, { h: 24, ready: 0.05 }); } else { w.bump('sq', -2.5); w.feel(feeling); } if (feeling === 'proud') w.bump('sr', 500); if (feeling === 'cheeky') { await w.wait(0.7); w.bump('curl', 200); } if (feeling === 'worried' && !w.still) { for (let i = 0; i < 5; i++) { w.do({ gx: i % 2 ? 0.5 : -0.5 }); await w.wait(0.35); } w.let('gx'); } if (feeling === 'curious') { await w.wait(0.7); w.do({ lean: -0.32, tilt: -5 }); await w.wait(0.7); w.let('lean', 'tilt'); } if (feeling === 'sleepy') { await w.wait(0.7); w.nudge({ openA: 0, openB: 0, sq: 0.78 }, 0.8); await w.wait(1); } await w.wait(2.4); w.feel(null); }
  /** Touched: another answer each time, and after many touches he hides. */
  private poke() {
    const w = this.w; if (w.hidden) return; this.quietFrom = w.t; this.pokes = w.t - this.pokeAt < 4 ? this.pokes + 1 : 1; this.pokeAt = w.t;
    if (this.scene === 'asleep') { this.go(this.wakes, 'sits'); return; }
    // In the middle of work he only wobbles.
    w.bump('sq', -5).bump('wob', 7).bump('curl', 220); if (this.busy || !['sits', 'thinks'].includes(this.scene)) { w.nudge({ openA: 0, openB: 0, arc: 1 }, 0.4); return; }
    let n = Math.floor(Math.random() * 4); if (n === this.lastPoke) n = (n + 1) % 4; if (this.pokes > 4) n = 4; this.lastPoke = n;
    this.go(async () => {
      this.say('poke'); if (w.get('d') > 5 && n !== 4) { w.sink(0); await w.wait(0.2); }
      if (n === 0) { w.feel('happy'); for (let i = 0; i < 6; i++) { w.bump('wob', i % 2 ? 6 : -6).bump('sq', 1.6); await w.wait(0.09); } await w.wait(0.6); }
      else if (n === 1) { w.feel('surprised'); await w.hop({ ...w.spot! }, { h: 48, ready: 0.03 }); w.splash(6, 0.8); await w.wait(0.4); w.feel('cheeky'); await w.wait(0.9); }
      else if (n === 2) { w.do({ sq: 0.34 }); await w.wait(0.5); w.nudge({ gx: -0.7 }, 0.3); await w.wait(0.35); w.let('sq').bump('sq', 6).feel('cheeky'); await w.wait(1); }
      else if (n === 3) { w.feel('curious').do({ tilt: 0 }); await w.wait(0.3); const p = w.pointer; if (p) { w.sends(() => p); await w.wait(0.45); w.feel('happy').splash(4, 0.5); w.sparkIn(); } await w.wait(0.7); }
      else { this.pokes = 0; w.feel(null); w.sink(140); await w.wait(1.3); w.sink(62); w.do({ gx: -0.6 }); await w.wait(0.8); w.do({ gx: 0.6 }); await w.wait(0.7); w.do({ gx: 0 }).feel('cheeky').sink(0); await w.wait(1.2); }
      w.feel(null).say(null);
    });
  }

  // ---- something is broken
  private async startsTrouble() { const w = this.w; w.dropItem(); await this.up(this.spot({ name: 'trouble', at: 0.56 })); w.feel('surprised'); await w.wait(0.35); w.feel('worried'); this.say('trouble', true); await w.wait(0.4); w.do({ cable: 1 }); await w.wait(0.5); }
  private async trouble() {
    const w = this.w; w.feel('worried').do({ cable: 1 }); if (w.still) return; let n = 0;
    for (;;) { // looks at it, takes a run, pushes with his whole side, and it jumps out again
      w.do({ gx: 0.9, gy: 0.7 }); await w.wait(0.5); w.do({ half: 0.4, slope: 0.3, lean: -0.34, sq: 1.1 }); await w.wait(0.38); w.do({ lean: 0.3, sq: 0.62 }); await w.wait(0.3); w.bump('sq', -2); await w.wait(0.16); w.bump('sq', -2); await w.wait(0.2);
      w.bump('sq', 6).nudge({ eye: 1.2, half: 0, wide: 1.3 }, 0.35).do({ sq: 1, lean: -0.2 }); w.splash(3, 0.5); await w.wait(0.5); w.let('half', 'slope', 'lean', 'gx', 'gy', 'sq'); await w.wait(0.5);
      if (++n % 2 === 0) await this.lookAround();
    }
  }
  private async lookAround() { const w = this.w; w.nudge({ gx: 0, gy: 0 }, 0.7); await w.wait(0.8); w.bump('sq', -2); await w.wait(0.4); }
  private async solved() { const w = this.w; if (w.hidden) return; w.feel(null).do({ cable: 1, half: 0.35, lean: -0.34, sq: 1.1, gx: 0.8, gy: 0.7 }); await w.wait(0.4); w.do({ lean: 0.3, sq: 0.6, half: 0 }); await w.wait(0.4); w.burst(8); w.let('gx', 'gy', 'lean', 'half', 'sq').feel('surprised').bump('sr', 900).bump('sq', 5); await w.wait(0.4); w.do({ cable: 0 }).feel('proud'); this.say('solved', true); await w.wait(1.9); w.let('cable').feel(null).say(null); }
}
