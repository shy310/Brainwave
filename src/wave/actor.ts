import { FEELINGS, REST, SPARK, TALL, bend, body, curlTip, eye, hollow, lit, sparkHome, type Pose } from './shape';
import type { Feeling, Point } from './bus';
import { isFree } from './room';

/** A place on the page: an element marked `data-wave="name"`, and the edge he uses. `at` runs along the edge in reading direction. */
export interface Spot { name: string; edge?: 'top' | 'start' | 'end'; at?: number }
type Key = keyof Pose | 'd' | 'auto' | 'level';
class Spring { v: number; s = 0; constructor(v: number, public f: number, public z: number) { this.v = v; } }
/** Thrown inside a moment when something newer happened. */
export const STOPPED = Symbol('stopped');

/** How quick (per second) and how firm each part is. Eyes are quickest, then the face, then the body; the curl and the spark come last. */
const FEEL: Partial<Record<Key, [number, number]>> = {
  gx: [4.6, 0.9], gy: [4.6, 0.9], openA: [8, 0.9], openB: [8, 0.9], half: [5, 0.9], slope: [5, 0.9], arc: [8, 1], eye: [5, 0.6], wide: [5, 0.6],
  sq: [3.3, 0.36], lean: [1.8, 0.58], bow: [2, 0.5], tilt: [2, 0.6], spin: [2.4, 0.8], face: [2.3, 0.8], curl: [2.3, 0.3], long: [2.6, 0.45], wob: [4.2, 0.17],
  sx: [1.9, 0.42], sy: [1.9, 0.42], sr: [1.5, 0.8], ss: [3, 0.5], d: [2, 0.74], auto: [2.2, 0.6],
};
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
export const between = (a: number, b: number) => a + Math.random() * (b - a);

const DROPS = 16;
/** Where the loose end of the cable lies. */
export const SOCKET = [104, -14] as const;
const HTML = (id: string) => `
<svg class="wave-item" style="display:none" viewBox="-30 -38 60 76" focusable="false"><path class="sheet" d="M-24-28a5 5 0 0 1 5-5H10L24-19V28a5 5 0 0 1-5 5H-19a5 5 0 0 1-5-5Z"/><path class="fold" d="M10-33V-23a4 4 0 0 0 4 4H24Z"/>
  <g class="raw"><path d="M-15-20H4M-15-11H14M-15-3H10M-15 5H14M-15 13H6M-15 21H12"/></g><g class="snd"><path d="M-15-2V6M-9-10V14M-3-4V8M3-14V18M9-6V10M15 0V4"/></g><g class="lnk"><path d="M-3 7a6 6 0 0 1 0-9l5-5a6.500 6.500 0 0 1 9 9l-3 3M3-1a6 6 0 0 1 0 9l-5 5a6.500 6.500 0 0 1-9-9l3-3"/></g>
  <g class="done"><path class="h" d="M-15-22H3"/><path class="b" d="M-15-12H14M-15-5H9"/><path class="c" d="M-15 4C-9 20 0 23 15 24"/><path class="ax" d="M-15 2V26H16"/></g></svg>
<svg class="wave-self" style="display:none" viewBox="-160 -240 320 270" focusable="false">
  <clipPath id="${id}e"><rect data-p="edge" x="-3000" y="-600" width="6000" height="1200"/></clipPath>
  <clipPath id="${id}b"><path data-p="bodyClip"/></clipPath>
  <ellipse data-p="shadow" class="wave-shadow" cy="1"/>
  <g data-p="cut"><g data-p="sink">
    <g data-p="wires" fill="none" stroke-linecap="round"><g stroke="#0b2559" stroke-width="9"><path data-p="wireLo"/><path data-p="wireRo"/></g><g stroke="#fff" stroke-width="5"><path data-p="wireL"/><path data-p="wireR"/></g></g>
    <path data-p="body" fill="#003ef0"/><path data-p="lit" fill="#007efd" clip-path="url(#${id}b)"/><path data-p="hollow" fill="#003ef0"/>
    <path data-p="eyeA" fill="#fff"/><path data-p="eyeB" fill="#fff"/>
    <g data-p="phones"><path data-p="band" fill="none" stroke="#dcebff" stroke-width="6.500" stroke-linecap="round"/><rect data-p="cupL" x="-7" y="-14" width="14" height="28" rx="7" fill="#dcebff"/><rect data-p="cupR" x="-7" y="-14" width="14" height="28" rx="7" fill="#dcebff"/><rect data-p="padL" x="-1" y="-10" width="5" height="20" rx="2.500" fill="#4a9bff"/><rect data-p="padR" x="-4" y="-10" width="5" height="20" rx="2.500" fill="#4a9bff"/></g>
    <g data-p="cable" fill="none" stroke-linecap="round" stroke-linejoin="round"><g data-p="plugL"><path d="M8-5h9M8 5h9" stroke="#0b2559" stroke-width="7.500"/><path d="M8-5h9M8 5h9" stroke="#8cc4ff" stroke-width="3.500"/><path d="M-13-7a4 4 0 0 1 4-4H8V11H-9a4 4 0 0 1-4-4Z" fill="#fff" stroke="#0b2559" stroke-width="2.500"/></g><g data-p="plugR"><path d="M13-8a4 4 0 0 0-4-4H-9V12H9a4 4 0 0 0 4-4Z" fill="#fff" stroke="#0b2559" stroke-width="2.500"/><path d="M-8-5h4M-8 5h4" stroke="#0b2559" stroke-width="4"/></g></g>
    <path data-p="spark" fill="#febf46" d="${SPARK}"/>
  </g></g>
</svg>

<svg class="wave-drops" focusable="false">${'<circle fill="#007efd" r="0"/>'.repeat(DROPS)}</svg>`;

type ItemKind = 'page' | 'sound' | 'link' | 'notes';
interface Flight { x0: number; y0: number; t: number; T: number; h: number; d1: number; to: Spot; from: Point | null; ok: () => void; no: (r: unknown) => void; run: number }
interface Drop { x: number; y: number; vx: number; vy: number; r: number; t: number }

/**
 * Wave's body on the page. It knows how to stand, hide, jump, look, hold and splash; `moments.ts` decides when.
 * Everything runs on springs, so any moment can be interrupted by the next and he never snaps.
 */
export class Actor {
  t = 0; run = 0; k = 1; speed = 1; calm = false; still = false;
  spot: Spot | null = null; here = false;
  feeling: Partial<Pose> = {}; act: Partial<Pose> = {};
  look: (() => Point | null) | null = null; /** Where his spark is, while it is away from him. */ touch: (() => Point | null) | null = null;
  pointer: Point | null = null; level = 0; onSay: (text: string | null) => void = () => {}; bubble: HTMLElement | null = null; private said: { text: string | null; spot: unknown; side: number; up: number } | null = null;
  item = { kind: 'page' as ItemKind, part: 0, on: false, s: 0, to: null as (() => { x: number; y: number; r?: number; s?: number } | null) | null, x: 0, y: 0, r: 0, vx: 0, vy: 0, vr: 0, fly: null as null | { x0: number; y0: number; t: number; T: number; h: number; run: number; ok: () => void } };
  g: Point = { x: 0, y: 0 }; private v: Point = { x: 0, y: 0 };
  private sp = {} as Record<Key, Spring>; private nudges: { on: Partial<Pose>; until: number }[] = [];
  private timers: { at: number; ok: () => void; no: (r: unknown) => void; run: number }[] = [];
  private flight: Flight | null = null; private drops: Drop[] = []; private blink = 0; private nextBlink = 1.5; private blinkAt = -1;
  private p: Record<string, SVGElement> = {}; private was: Record<string, string> = {}; private root: HTMLElement; private self: SVGSVGElement; private itemEl: SVGSVGElement; private dropEls: SVGCircleElement[]; private raf = 0; private nap = 0; private slept = 0; private last = 0; private slow = 0; private frame = 0; private fade = 1; private els = new Map<string, Element>();
  private box: DOMRect;

  constructor(root: HTMLElement) {
    this.root = root; const id = `w${Math.random().toString(36).slice(2, 7)}`;
    const holder = document.createElement('div'); holder.className = 'wave-parts'; holder.setAttribute('aria-hidden', 'true'); holder.innerHTML = HTML(id); root.prepend(holder);
    this.self = holder.querySelector('.wave-self')!; this.itemEl = holder.querySelector('.wave-item')!; this.dropEls = [...holder.querySelectorAll<SVGCircleElement>('.wave-drops circle')];
    holder.querySelectorAll<SVGElement>('[data-p]').forEach((e) => { this.p[e.dataset.p!] = e; });
    this.p.cut.setAttribute('clip-path', `url(#${id}e)`);
    (Object.keys(REST) as Key[]).concat('d', 'auto', 'level').forEach((key) => { const [f, z] = FEEL[key] ?? [4, 0.72]; this.sp[key] = new Spring(key in REST ? REST[key as keyof Pose] : key === 'd' ? 140 : 0, f, z); });
    this.box = root.getBoundingClientRect();
    this.raf = requestAnimationFrame(this.tick);
  }
  destroy() { cancelAnimationFrame(this.raf); clearTimeout(this.nap); this.run++; this.timers.forEach((x) => x.no(STOPPED)); this.timers = []; this.root.querySelector('.wave-parts')?.remove(); }

  // ---- what a moment can ask of him
  /** Ends what he was doing; his body goes on from where it is. */
  begin() { if (this.nap) this.next(); this.run++; const old = this.timers; this.timers = []; old.forEach((x) => x.no(STOPPED)); (Object.keys(FEEL) as Key[]).forEach((key) => this.tune(key)); this.act = {}; this.nudges = []; this.look = this.touch = null; return this.run; }
  wait(s: number) { const run = this.run; return new Promise<void>((ok, no) => this.timers.push({ at: this.t + s, ok, no, run })); }
  feel(name: Feeling | null) { this.feeling = name ? FEELINGS[name] : {}; return this; }
  do(act: Partial<Pose>) { Object.assign(this.act, act); return this; }
  let(...keys: (keyof Pose)[]) { keys.forEach((key) => delete this.act[key]); return this; }
  /** The spark works: quick and exact. */
  sends(at: () => Point | null) { this.tune('sx', 4.2, 0.85); this.tune('sy', 4.2, 0.85); this.touch = at; return this; }
  sparkIn() { this.touch = null; this.tune('sx'); this.tune('sy'); return this.do({ sx: 0, sy: 0 }); }
  nudge(on: Partial<Pose>, s: number) { this.nudges.push({ on, until: this.t + s }); return this; }
  /** A push from outside or inside: the spring does the rest. */
  bump(key: Key, by: number) { if (!this.still) this.sp[key].s += by; return this; }
  set(key: Key, v: number) { this.sp[key].v = v; this.sp[key].s = 0; return this; }
  get(key: Key) { return this.sp[key].v; }
  tune(key: Key, f?: number, z?: number) { const [a, b] = FEEL[key] ?? [4, 0.72]; this.sp[key].f = f ?? a; this.sp[key].z = z ?? b; return this; }
  private hush = 0;
  say(text: string | null) { this.hush = text ? this.t + 2 + text.length * 0.05 : 0; this.onSay(text); return this; }
  blinkNow() { this.blinkAt = this.t; }
  get flying() { return !!this.flight; }
  /** How long his place has been gone. The page often swaps one thing for another, so he hangs on for a moment. */
  private lost = 0;
  /** The last edge he was at. While his place is gone it still hides what was behind it. */
  private brink: (Point & { side: number }) | null = null;
  /** His place is gone: does what one sees of him lie on words or buttons that came instead? */
  private covers() { const k = this.k, x = this.g.x + this.box.left, y = this.box.top, t = this.g.y - 128 * k + y, b = Math.min(this.g.y, this.brink && !this.brink.side ? this.brink.y : Infinity) + y - 5; return b > t && !isFree({ l: x - 54 * k, t, r: x + 54 * k, b }, this.root); }
  private depth = 140;
  /** How far he is behind the edge: 0 stands on it, 60 shows his eyes, 140 is hidden. */
  sink(d: number) { this.depth = d; return this; }
  get hidden() { return !this.here || (!this.flight && this.sp.d.v > 122); }

  el(name: string): Element | null {
    const old = this.els.get(name); if (old?.isConnected) return old;
    const el = [...document.querySelectorAll(`[data-wave~="${name}"]`)].find((e) => (e as HTMLElement).offsetParent !== null || e.getClientRects().length) ?? null;
    if (el) this.els.set(name, el); else this.els.delete(name);
    return el;
  }
  /** The thing he stood on made way for another one in the same place: he stays, on the new one. */
  private adopt() {
    const y = this.g.y + this.box.top - this.sp.d.v * this.k, x = this.g.x + this.box.left;
    for (const el of document.querySelectorAll<HTMLElement>('[data-wave]')) {
      const r = el.getBoundingClientRect(); if (r.height < 20 || Math.abs(r.top - y) > 14 || x < r.left || x > r.right) continue;
      const at = (x - r.left) / r.width; this.spot = { name: el.dataset.wave!.split(' ')[0], at: getComputedStyle(el).direction === 'rtl' ? 1 - at : at }; return true;
    }
    return false;
  }
  /** The point on the page, measured from the layer Wave lives in. */
  where(spot: Spot): (Point & { side: number }) | null {
    if (spot.name === 'floor') { const y = window.innerHeight - this.box.top, w = window.innerWidth; const at = document.documentElement.dir === 'rtl' ? 1 - (spot.at ?? 0.5) : spot.at ?? 0.5; return { x: w * at - this.box.left, y, side: 0 }; }
    const el = this.el(spot.name); if (!el) return null;
    const r = el.getBoundingClientRect(); if (!r.width) return null;
    const rtl = getComputedStyle(el).direction === 'rtl', x = r.left - this.box.left, y = r.top - this.box.top;
    if (!spot.edge || spot.edge === 'top') { const at = spot.at ?? 0.5; return { x: x + (rtl ? 1 - at : at) * r.width, y, side: 0 }; }
    const right = (spot.edge === 'end') !== rtl;
    return { x: right ? x + r.width : x, y: y + (spot.at ?? 1) * r.height, side: right ? 1 : -1 };
  }
  mid(name: string, ax = 0.5, ay = 0.5): Point | null { const el = this.el(name); if (!el) return null; const r = el.getBoundingClientRect(), rtl = getComputedStyle(el).direction === 'rtl'; return { x: r.left - this.box.left + (rtl ? 1 - ax : ax) * r.width, y: r.top - this.box.top + ay * r.height }; }
  /** From the window to the layer. */
  local(p: Point): Point { return { x: p.x - this.box.left, y: p.y - this.box.top }; }
  seen(spot: Spot) { const p = this.where(spot); if (!p) return false; const y = p.y + this.box.top, x = p.x + this.box.left; return y > 90 * this.k && y < window.innerHeight + 4 && x > 0 && x < window.innerWidth; }

  /** Puts him somewhere while nobody sees him. */
  /** Would he hide words or buttons there? */
  fits(spot: Spot, holds = false) { const p = this.where(spot); if (!p) return false; const x = p.x + this.box.left, y = p.y + this.box.top, k = this.k; return isFree({ l: x - 54 * k, t: y - 128 * k, r: x + (holds ? 112 : 54) * k, b: y - 5 }, this.root); }
  place(spot: Spot, d = 140) { this.spot = spot; this.flight = null; this.here = true; this.lost = 0; this.brink = this.where(spot); this.depth = d; this.set('d', d); const p = this.at(); if (p) { this.g = p; } this.v = { x: 0, y: 0 }; return this; }
  /** Goes behind the edge he is at, then comes up at another one. */
  async hide(s = 0.55) { if (this.hidden) { this.here = false; return; } this.sparkIn(); if (this.still) { await this.cross(() => { this.here = false; }); return; } if (this.flight) await this.landed(); this.sink(140); this.tune('d', 1.9, 1); await this.wait(s); this.tune('d'); this.here = false; }
  async peek(spot: Spot, d = 0, s = 0.55) {
    if (this.still) { await this.cross(() => { this.place(spot, d); }); return; }
    if (!this.hidden) await this.hide();
    this.place(spot, 140); await this.wait(0.05); this.sink(d); await this.wait(s);
  }
  /** Students who prefer less movement see him change places without a journey. */
  private async cross(change: () => void) { this.fading = -1; await this.wait(0.14); change(); this.fading = 1; await this.wait(0.14); }
  private fading = 1;
  private landed() { const run = this.run; return new Promise<void>((ok, no) => { const look = () => { if (run !== this.run) no(STOPPED); else if (!this.flight) ok(); else this.timers.push({ at: this.t + 0.02, ok: look, no, run }); }; look(); }); }
  /** A jump: eyes first, then he crouches, leaves, stretches in the air and lands with his whole weight. */
  async hop(spot: Spot, o: { h?: number; d?: number; ready?: number; T?: number } = {}) {
    const to = this.where(spot); if (!to) return;
    if (this.still) { await this.cross(() => this.place(spot, o.d ?? 0)); return; }
    if (this.flight) await this.landed();
    if (!this.here) { await this.peek(spot, o.d ?? 0); return; }
    const far = Math.hypot(to.x - this.g.x, to.y - this.g.y), h = (o.h ?? clamp(26 + far * 0.24, 26, 120)) * (this.calm ? 0.6 : 1) * this.k;
    if (Math.abs(to.x - this.g.x) > 30) { this.nudge({ gx: clamp((to.x - this.g.x) / 120, -0.9, 0.9), lean: clamp((to.x - this.g.x) / 260, -0.5, 0.5) }, 0.3); }
    this.nudge({ sq: 0.72 }, o.ready ?? 0.17); await this.wait(o.ready ?? 0.17);
    const from = this.at(); this.bump('sq', 5);
    const rise = Math.max(0, this.g.y - to.y);
    await new Promise<void>((ok, no) => { this.flight = { x0: this.g.x, y0: this.g.y, t: 0, T: o.T ?? clamp(0.34 + Math.sqrt(h + rise) / 34 + far / 2600, 0.4, 0.95), h: h + Math.max(0, rise * 0.15), d1: o.d ?? 0, to: spot, from: from && this.sp.d.v > 2 ? this.edge() : null, ok, no, run: this.run }; });
  }
  /** Falls in from above the window. */
  async dropIn(spot: Spot, T = 0.55) { const to = this.where(spot); if (!to) return; if (this.still) { await this.peek(spot); return; } this.here = true; this.set('d', 0); this.depth = 0; const top = -this.box.top - 40; await new Promise<void>((ok, no) => { this.spot = spot; this.g = { x: to.x, y: top }; this.flight = { x0: to.x, y0: top, t: 0, T, h: 0, d1: 0, to: spot, from: null, ok, no, run: this.run }; }); }
  /** Many small hops along the way, the way water would walk. */
  async walk(spot: Spot, step = 62) { const from = this.spot; if (!from || from.name !== spot.name || this.still) { await this.hop(spot); return; } const a = from.at ?? 0.5, b = spot.at ?? 0.5, w = this.el(spot.name)?.getBoundingClientRect().width ?? 1, n = Math.max(1, Math.round((Math.abs(b - a) * w) / (step * this.k))); for (let i = 1; i <= n; i++) await this.hop({ ...spot, at: mix(a, b, i / n) }, { h: 15, ready: 0.07, T: 0.24 }); }
  splash(n = 9, power = 1) { if (this.still || this.calm) return; for (let i = 0; i < n; i++) this.drops.push({ x: this.g.x + between(-30, 30) * this.k, y: this.g.y - between(2, 12) * this.k, vx: between(-210, 210) * power * this.k, vy: between(-330, -130) * power * this.k, r: between(2, 5.5) * this.k, t: 0 }); while (this.drops.length > DROPS) this.drops.shift(); }
  burst(n = 12) { if (this.still || this.calm) return; for (let i = 0; i < n; i++) { const a = (i / n) * 6.28 + between(-0.2, 0.2), v = between(120, 250) * this.k; this.drops.push({ x: this.g.x, y: this.g.y - 56 * this.k, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60, r: between(2.5, 5.5) * this.k, t: 0 }); } while (this.drops.length > DROPS) this.drops.shift(); }
  /** Sends the sheet of paper on its way; it is caught where `to` is. */
  throwItem(from: Point, kind: ItemKind, T: number, h: number) { const it = this.item; Object.assign(it, { kind, on: true, x: from.x, y: from.y, r: -14, s: 0.4, part: 0 }); return new Promise<void>((ok) => { it.fly = { x0: from.x, y0: from.y, t: 0, T, h, run: this.run, ok }; }); }
  /** Throws what he holds to another place. */
  toss(to: () => Point | null, T: number, h: number) { const it = this.item; it.to = to; return new Promise<void>((ok) => { it.fly = { x0: it.x, y0: it.y, t: 0, T, h, run: this.run, ok }; }); }
  dropItem() { this.item.on = false; this.item.fly = null; this.item.to = null; }
  head(): Point { return { x: this.g.x, y: this.g.y - TALL * this.sp.sq.v * this.k }; }
  /** On top of his head, where he carries things. */
  held = () => { const q = this.pose(), [x, y] = bend({ ...q, curl: 0, long: 0 }, [-4, -106]); return { x: this.g.x + x * this.k, y: this.g.y + (y - 29) * this.k, r: this.sp.lean.v * 16 + this.sp.wob.v * 5, s: 1 }; };
  /** Is this point of the window on him? */
  touches(p: Point) { if (this.hidden) return false; const q = this.local(p), dx = (q.x - this.g.x) / this.k, dy = (q.y - this.g.y) / this.k + 54; const e = this.edge(); if (e && !this.flight && this.spot?.edge !== 'start' && this.spot?.edge !== 'end' && q.y > e.y) return false; return Math.hypot(dx, dy) < 58; }

  // ---- the clockwork
  private edge(): Point | null { return this.spot ? this.where(this.spot) : null; }
  /** Where his ground is now: on the edge, or behind it. */
  private at(): Point | null { const e = this.spot && this.where(this.spot); if (!e) return null; const d = this.sp.d.v; return e.side ? { x: e.x + e.side * (56 - d) * this.k, y: e.y } : { x: e.x, y: e.y + d * this.k }; }
  private pose(): Pose { const q = {} as Pose; (Object.keys(REST) as (keyof Pose)[]).forEach((key) => { q[key] = this.sp[key].v; }); return q; }
  /** The next picture. Away he costs almost nothing, and asleep he breathes in slow steps: a phone's battery counts too. */
  private next(ms = 0) { cancelAnimationFrame(this.raf); clearTimeout(this.nap); this.nap = 0; if (ms) this.nap = window.setTimeout(() => this.tick(performance.now()), ms); else this.raf = requestAnimationFrame(this.tick); }
  private get gone() { return !this.here && !this.flight && !this.timers.length && !this.drops.length && !this.item.on && this.item.s < 0.02; }
  private tick = (now: number) => {
    // Nobody has touched anything for a good while: he sleeps so deep that he hardly moves.
    const asleep = this.feeling === FEELINGS.sleepy && !this.flight && this.fade === 1 && this.sp.openA.v < 0.05; this.slept = asleep ? this.slept + 1 : 0;
    this.next(this.gone ? 250 : asleep ? (this.slept > 600 ? 1000 : 66) : 0);
    const real = Math.min(0.05, (now - (this.last || now)) / 1000); this.last = now;
    // A weak phone: draw every second frame, keep the timing.
    this.slow = this.slow * 0.96 + (real > 0.026 ? 0.04 : 0); this.frame++;
    const dt = real * this.speed; if (dt <= 0) return;
    this.box = this.root.getBoundingClientRect();
    this.move(dt);
    if (this.slow > 0.5 && this.frame % 2) return;
    this.draw();
  };
  private move(dt: number) {
    this.t += dt; if (this.hush && (this.t > this.hush || this.hidden)) this.say(null);
    if (this.timers.length) { const due = this.timers.filter((x) => x.at <= this.t); if (due.length) { this.timers = this.timers.filter((x) => x.at > this.t); due.forEach((x) => (x.run === this.run ? x.ok() : x.no(STOPPED))); } }
    this.fade = clamp(this.fade + this.fading * dt * 9, 0, 1);
    // Blinking, never at the same moment and now and then twice.
    if (this.blinkAt < 0 && this.t > this.nextBlink) this.blinkAt = this.t;
    if (this.blinkAt >= 0) { const b = this.t - this.blinkAt; this.blink = b < 0.07 ? b / 0.07 : b < 0.1 ? 1 : Math.max(0, 1 - (b - 0.1) / 0.11); if (b > 0.21) { this.blinkAt = -1; this.nextBlink = this.t + (Math.random() < 0.18 ? 0.12 : between(1.8, 5)); } }
    // Where he is.
    const old = { ...this.g }, f = this.flight;
    if (f) {
      f.t += dt; const s = Math.min(1, f.t / f.T), to = this.where(f.to) ?? { x: f.x0, y: f.y0, side: 0 }, y1 = to.y + (to.side ? 0 : f.d1 * this.k), fall = f.h ? s : s * s;
      this.g = { x: mix(f.x0, to.x + to.side * (56 - f.d1) * this.k, s), y: mix(f.y0, y1, fall) - f.h * 4 * s * (1 - s) };
      if (s >= 1) { this.flight = null; this.spot = f.to; this.depth = f.d1; this.set('d', f.d1); const hit = Math.min(1100, Math.abs(this.v.y)) / this.k; if (f.d1 < 100) { this.bump('sq', -hit / 75).bump('curl', hit * 0.9 * (Math.random() < 0.5 ? 1 : -1)).bump('wob', hit / 90); this.bump('sy', hit / 3); if (hit > 520) this.splash(Math.round(hit / 110), hit / 900); } if (f.run === this.run) f.ok(); else f.no(STOPPED); }
    } else if (this.here) { const p = this.at(); if (p) { this.g = p; this.lost = 0; this.brink = this.spot && this.where(this.spot); } else if (this.adopt()) this.lost = 0; else if ((this.lost += dt) > 0.4 || this.covers()) this.here = false; }
    const vx = (this.g.x - old.x) / dt, vy = (this.g.y - old.y) / dt; this.v = { x: vx, y: vy };
    // Looking and reaching follow things that move.
    const eyes = { x: this.g.x, y: this.g.y - 63 * this.k }, aim = this.look?.();
    const want: Record<string, number> = { ...REST, ...this.feeling };
    if (aim) { want.gx = clamp((aim.x - eyes.x) / (190 * this.k), -0.95, 0.95); want.gy = clamp((aim.y - eyes.y) / (170 * this.k), -0.95, 0.95); }
    Object.assign(want, this.act);
    this.nudges = this.nudges.filter((x) => x.until > this.t); this.nudges.forEach((x) => Object.assign(want, x.on));
    const away = this.touch?.(); if (away) { const [hx, hy] = sparkHome(this.pose()); want.sx = (away.x - this.g.x) / this.k - hx; want.sy = (away.y - this.g.y) / this.k - hy; }
    want.d = this.depth; want.auto = clamp(want.gx, -1, 1) * 0.16; want.level = this.level;
    if (!this.still) {
      // In the air he is pulled long; when he moves aside his curl and spark stay behind.
      if (this.flight) want.sq += clamp(Math.abs(vy) / this.k / 2600, 0, 0.32);
      want.lean += clamp(vx / this.k / 1500, -0.35, 0.35); want.curl -= clamp(vx / this.k / 14, -40, 40) * (this.sp.face.v < 0 ? -1 : 1); want.sx -= clamp(vx / this.k / 16, -34, 34); want.sy -= clamp(vy / this.k / 22, -30, 30);
    }
    const steps = Math.ceil(dt / 0.009), h = dt / steps;
    for (const key in this.sp) { const s = this.sp[key as Key], w = 6.2832 * s.f * (this.still ? 1.6 : 1), z = this.still ? 1 : s.z, to = want[key]; for (let i = 0; i < steps; i++) { s.s += (w * w * (to - s.v) - 2 * z * w * s.s) * h; s.v += s.s * h; } }
    this.sp.sq.v = clamp(this.sp.sq.v, 0.24, 1.6);
    this.moveItem(dt);
    this.drops = this.drops.filter((d) => { d.t += dt; d.vy += 1150 * this.k * dt; d.x += d.vx * dt; d.y += d.vy * dt; return d.t < 0.75; });
  }
  private moveItem(dt: number) {
    const it = this.item, shown = it.on && (this.here || !!it.fly); it.s += ((shown ? 1 : 0) - it.s) * Math.min(1, dt * (shown ? 12 : 16));
    const aim = it.to?.();
    if (it.fly && aim) { const f = it.fly; f.t += dt; const s = Math.min(1, f.t / f.T); it.x = mix(f.x0, aim.x, s); it.y = mix(f.y0, aim.y, s) - f.h * 4 * s * (1 - s); it.r = mix(-20, 0, s) + Math.sin(s * 9) * 12 * (1 - s); if (s >= 1) { it.fly = null; it.vx = it.vy = it.vr = 0; f.ok(); } return; }
    if (!aim) return;
    const w = 34, z = 0.72, pull = (v: number, s: number, to: number) => s + (w * w * (to - v) - 2 * z * w * s) * dt;
    if (dt > 0.03) { it.x = aim.x; it.y = aim.y; it.r = aim.r ?? 0; it.vx = it.vy = it.vr = 0; return; }
    it.vx = pull(it.x, it.vx, aim.x); it.vy = pull(it.y, it.vy, aim.y); it.vr = pull(it.r, it.vr, aim.r ?? 0); it.x += it.vx * dt; it.y += it.vy * dt; it.r += it.vr * dt;
  }
  private put(name: string, attr: string, value: string) { const id = name + attr; if (this.was[id] === value) return; this.was[id] = value; this.p[name].setAttribute(attr, value); }
  private draw() {
    const k = this.k, show = this.here && (!!this.flight || this.sp.d.v < 126 || !!this.spot?.edge) && this.fade > 0.01, off = this.self.style;
    if ((off.display === 'none') === show) off.display = show ? '' : 'none';
    if (show) {
      off.transform = `translate(${(this.g.x - 160 * k).toFixed(1)}px,${(this.g.y - 240 * k).toFixed(1)}px)`; if (off.width !== `${320 * k}px`) off.width = `${320 * k}px`; off.opacity = this.fade < 1 ? this.fade.toFixed(2) : '';
      const q = this.pose(), asleep = this.feeling === FEELINGS.sleepy;
      if (!this.still) { q.sq += Math.sin(this.t * (asleep ? 1.5 : 2.1)) * (asleep ? 0.035 : 0.011); q.curl += Math.sin(this.t * 1.3) * 2.2; q.lean += this.sp.auto.v; q.sy += Math.sin(this.t * 1.7) * 2.2; q.sx += Math.sin(this.t * 1.1) * 1.4; }
      // The edge he is behind. In the air it only counts for as long as part of him is still below it.
      const f = this.flight, e = f ? (f.from && f.t / f.T < 0.55 ? f.from : f.d1 > 2 ? this.where(f.to) : null) : this.lost ? this.brink : this.spot && this.sp.d.v > 0.8 ? this.where(this.spot) : null, side = e && !f ? (e as Point & { side: number }).side : 0;
      if (!e) { this.put('edge', 'x', '-3000'); this.put('edge', 'y', '-600'); this.put('edge', 'width', '6000'); this.put('edge', 'height', '1200'); }
      else if (side) { const x = (e.x - this.g.x) / k; this.put('edge', 'x', (side > 0 ? x : x - 6000).toFixed(1)); this.put('edge', 'height', '1200'); }
      else { this.put('edge', 'x', '-3000'); this.put('edge', 'height', Math.max(0, 600 + (e.y - this.g.y) / k).toFixed(1)); }
      const b = body(q); this.put('body', 'd', b); this.put('bodyClip', 'd', b); this.put('lit', 'd', lit(q)); this.put('hollow', 'd', hollow(q));
      this.put('eyeA', 'd', eye(q, 0, this.blink)); this.put('eyeB', 'd', eye(q, 1, this.blink));
      const [sx, sy] = sparkHome(q); this.put('spark', 'transform', `translate(${(sx + q.sx).toFixed(1)} ${(sy + q.sy).toFixed(1)}) rotate(${q.sr.toFixed(0)}) scale(${Math.max(0, q.ss).toFixed(2)})`);
      this.props(q);
      const high = f ? clamp(((this.where(f.to)?.y ?? this.g.y) - this.g.y) / (90 * k), 0, 1) : 0, on = !e && (!f || high < 0.9) ? 1 - high : 0;
      this.put('shadow', 'opacity', (on * 0.9).toFixed(2)); if (on) { this.put('shadow', 'rx', (40 * q.sq ** -0.6 * (1 - high * 0.4)).toFixed(1)); this.put('shadow', 'ry', '3.2'); }
    }
    const it = this.item, io = this.itemEl.style, seen = it.s > 0.02; if ((io.display === 'none') === seen) io.display = seen ? '' : 'none';
    if (seen) { const s = k * it.s; io.transform = `translate(${(it.x - 30).toFixed(1)}px,${(it.y - 38).toFixed(1)}px) rotate(${it.r.toFixed(1)}deg) scale(${s.toFixed(3)})`; if (this.itemEl.dataset.kind !== it.kind) this.itemEl.dataset.kind = it.kind; const part = it.part.toFixed(2); if (this.was.part !== part) { this.was.part = part; io.setProperty('--part', part); } }
    this.dropEls.forEach((c, i) => { const d = this.drops[i]; const r = d ? (d.r * Math.min(1, (0.75 - d.t) * 5)).toFixed(1) : '0'; if (this.was[`d${i}`] !== r || d) { this.was[`d${i}`] = r; c.setAttribute('r', r); if (d) { c.setAttribute('cx', d.x.toFixed(1)); c.setAttribute('cy', d.y.toFixed(1)); } } });
    this.speech();
  }
  /** His bubble: beside him, a bit higher, or over his head, the first place that hides no words and no buttons. No such place: he keeps it to himself. */
  private speech() {
    const b = this.bubble; if (!b || b.hidden) { this.said = null; return; }
    const w = b.offsetWidth, h = b.offsetHeight, k = this.k, e = this.spot && this.where(this.spot), rtl = document.documentElement.dir === 'rtl', room = 62 * k, base = (e?.y ?? this.g.y) - h - 14 * k;
    const x = (side: number) => (side ? (side > 0 ? this.g.x + room : this.g.x - room - w) : clamp(this.g.x - w / 2, 12 - this.box.left, window.innerWidth - w - 12 - this.box.left));
    if (!this.said || this.said.text !== b.textContent || this.said.spot !== this.spot) {
      const first = rtl && !this.item.on ? 1 : -1, over = base - Math.min(this.curlAt().y, this.g.y - 100 * k) + h + 5 * k;
      const place = [[first, 0], [-first, 0], [first, 40 * k], [-first, 40 * k], [0, over], [first, 80 * k], [-first, 80 * k]].find(([side, up]) => { const l = x(side) + this.box.left, t = base - up + this.box.top; return isFree({ l: l - 3, t: t - 4, r: l + w + 3, b: t + h + 4 }, this.root); });
      this.said = { text: b.textContent, spot: this.spot, side: place?.[0] ?? 0, up: place?.[1] ?? 0 }; b.style.opacity = place ? '' : '0'; b.dataset.from = this.said.side < 0 ? 'left' : this.said.side ? 'right' : 'over';
    }
    b.style.transform = `translate(${x(this.said.side).toFixed(0)}px,${(base - this.said.up).toFixed(0)}px)`;
  }
  private props(q: Pose) {
    const on = q.phones, w = 49 * q.sq ** -0.55;
    this.put('phones', 'display', on > 0.03 ? 'inline' : 'none');
    if (on > 0.03) { const y = -56 * q.sq - (1 - on) * 90, x = q.lean * 14, top = -101 * q.sq - (1 - on) * 90; this.put('phones', 'opacity', clamp(on * 1.6, 0, 1).toFixed(2)); this.put('band', 'd', `M${(x - w).toFixed(1)} ${y.toFixed(1)}C${(x - w - 2).toFixed(1)} ${(top - 14).toFixed(1)} ${(x + w + 2 + q.lean * 8).toFixed(1)} ${(top - 14).toFixed(1)} ${(x + w).toFixed(1)} ${y.toFixed(1)}`); this.put('cupL', 'transform', `translate(${(x - w).toFixed(1)} ${y.toFixed(1)})`); this.put('cupR', 'transform', `translate(${(x + w).toFixed(1)} ${y.toFixed(1)})`); this.put('padL', 'transform', `translate(${(x - w).toFixed(1)} ${y.toFixed(1)})`); this.put('padR', 'transform', `translate(${(x + w).toFixed(1)} ${y.toFixed(1)})`); }
    const wired = q.cable > 0.05 ? 'inline' : 'none'; this.put('cable', 'display', wired); this.put('wires', 'display', wired);
    if (q.cable > 0.05) {
      // The loose end lies against his side, so he can only push it by getting wide. The other end waits on the ground.
      const at = clamp(q.cable, 0, 1.1).toFixed(2), X = SOCKET[0], Y = SOCKET[1], x = Math.min(X - 17, bend(q, [45, -14])[0] + 15);
      this.put('plugL', 'transform', `translate(${x.toFixed(1)} ${Y}) scale(${at})`); this.put('plugR', 'transform', `translate(${X} ${Y}) scale(${at})`);
      this.put('wireL', 'd', `M${(x - 10).toFixed(1)} ${Y}C${(x - 60).toFixed(1)} ${Y} -20 -4 -96 -4`); this.put('wireLo', 'd', this.was.wireLd); this.put('wireR', 'd', `M${X + 10} ${Y}C${X + 26} ${Y} ${X + 20} -4 ${X + 44} -4`); this.put('wireRo', 'd', this.was.wireRd);
    }
  }
  curlAt(): Point { const [x, y] = curlTip(this.pose()); return { x: this.g.x + x * this.k, y: this.g.y + y * this.k }; }
}
