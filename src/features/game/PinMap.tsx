import { useEffect, useRef, useState, useSyncExternalStore, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react';
import { Lightbulb, Maximize } from '@/ui/icons';
import { useI18n } from '@/i18n';
import { Button } from '@/ui/Button';
import { HALO, stillMotion } from '@/features/videos/stage/ink';
import { useLand } from '@/features/videos/stage/land/useLand';
import type { MapView } from '@shared/geo';
import { areaView, bothView, cityName, fromBoard, hintView, straightWay, toBoard, turn, worldView, type Place, type Spot } from '@shared/places';

const WIDE = '(min-width: 40rem)';
const useWide = () => useSyncExternalStore((f) => { const m = matchMedia(WIDE); m.addEventListener('change', f); return () => m.removeEventListener('change', f); }, () => matchMedia(WIDE).matches);

const GLIDE_MS = 520;
/** A view that glides to where it should be, or jumps there while a finger is moving it. */
const useView = (start: MapView) => {
  const [view, setView] = useState(start), [resting, setResting] = useState(true);
  const now = useRef(start), frame = useRef(0);
  const put = (v: MapView) => { now.current = v; setView(v); };
  const stop = () => cancelAnimationFrame(frame.current);
  useEffect(() => stop, []);
  const glide = (to: MapView) => {
    stop();
    const from = now.current, lon = from[0] + turn(from[0], to[0]), end = [lon, ...to.slice(1)], t0 = performance.now();
    if (stillMotion()) { put(to); return; }
    setResting(false);
    const step = (t: number) => {
      const k = Math.min(1, Math.max(0, t - t0) / GLIDE_MS), e = 1 - (1 - k) ** 3;
      // Zoom feels even when each moment makes the map the same number of times bigger.
      put(end.map((v, i) => (i < 2 ? from[i] + (v - from[i]) * e : from[i] * (v / from[i]) ** e)));
      if (k < 1) frame.current = requestAnimationFrame(step); else { put(to); setResting(true); }
    };
    frame.current = requestAnimationFrame(step);
  };
  return { view, resting, glide, jump: (v: MapView) => { stop(); setResting(true); put(v); } };
};

/**
 * The world to put a pin on. The first tap comes closer, the next one puts the
 * pin; a drag moves the map. With the keyboard, arrows move a cross and Enter
 * does what a tap does. Afterwards it shows the real place and the way to it.
 */
export const PinMap = ({ place, pin, onPin, found, onHint, children }: { place: Place; pin: Spot | null; onPin: (p: Spot) => void; found: boolean; onHint: () => void; children: ReactNode }) => {
  const { t, locale } = useI18n(), tw = t.game.where;
  const height = useWide() ? 50 : 67;
  const { view, resting, glide, jump } = useView(worldView());
  const [near, setNear] = useState(false), [cross, setCross] = useState<Spot | null>(null);
  const box = useRef<SVGSVGElement>(null), drag = useRef<{ x: number; y: number; view: MapView; moved: boolean } | null>(null);
  const land = useLand(view, resting, height);

  const glideTo = useRef(glide);
  glideTo.current = glide;
  useEffect(() => { if (found && pin) { setCross(null); glideTo.current(bothView(pin, place, height)); } }, [found, pin, place, height]);

  const choose = (p: Spot) => {
    if (found) return;
    if (!near) { setNear(true); glide(areaView(p, height)); } else onPin(p);
  };
  const out = () => { setNear(false); glide(worldView()); };
  const scale = () => 100 / (box.current?.getBoundingClientRect().width || 100);
  const down = (e: PointerEvent) => { if (e.button === 0) { drag.current = { x: e.clientX, y: e.clientY, view, moved: false }; setCross(null); } };
  const move = (e: PointerEvent) => {
    const d = drag.current;
    if (!d || !near || found) return;
    const k = scale(), dx = (e.clientX - d.x) * k, dy = (e.clientY - d.y) * k;
    if (!d.moved && Math.hypot(e.clientX - d.x, e.clientY - d.y) < 8) return;
    if (!d.moved) { d.moved = true; box.current?.setPointerCapture(e.pointerId); }
    jump([d.view[0] - dx / d.view[2], Math.max(-65, Math.min(80, d.view[1] + dy / d.view[3])), d.view[2], d.view[3]]);
  };
  const up = (e: PointerEvent) => {
    const d = drag.current, r = box.current!.getBoundingClientRect(), k = scale();
    drag.current = null;
    if (d && !d.moved && Math.hypot(e.clientX - d.x, e.clientY - d.y) < 8) choose(fromBoard(view, height, { x: (e.clientX - r.left) * k, y: (e.clientY - r.top) * k }));
  };
  const key = (e: KeyboardEvent) => {
    if (found) return;
    const step = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key];
    if (step) {
      e.preventDefault();
      const at = cross ?? { x: view[0], y: view[1] }, by = (near ? 1 : 5) * (e.shiftKey ? 4 : 1);
      const next = { x: turn(0, at.x + step[0] * by), y: Math.max(-58, Math.min(80, at.y + step[1] * by)) }, b = toBoard(view, height, next);
      setCross(next);
      if (near && (b.x < 8 || b.x > 92 || b.y < 8 || b.y > height - 8)) jump(areaView(next, height));
    } else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (cross) choose(cross); } else if (e.key === 'Escape' && near) { e.preventDefault(); out(); }
  };

  const [lon, lat, kx, ky] = view;
  const at = (p: Spot) => toBoard(view, height, p), mine = pin && at(pin), real = at(place), aim = cross && at(cross);
  const way = found && pin ? straightWay(pin, place) : [], x0 = way.length ? at(way[0]).x - way[0].x * kx : 0;
  const path = way.map((p, i) => `${i ? 'L' : 'M'}${(x0 + p.x * kx).toFixed(2)} ${(height / 2 - (p.y - lat) * ky).toFixed(2)}`).join('');
  const above = real.y > 14;
  return (
    <div className="space-y-3">
      <div className="relative mx-auto w-full overflow-hidden rounded-[var(--radius-card)] low:max-w-[max(28rem,calc(200vh-42rem))] bg-[#123a80] shadow-[var(--shadow-soft)]" style={{ aspectRatio: `100 / ${height}` }}>
        <svg ref={box} viewBox={`0 0 100 ${height}`} data-testid="pin-map" data-near={near || undefined}
          tabIndex={found ? -1 : 0} role={found ? 'img' : 'application'} aria-label={found ? tw.mapDone(cityName(place, locale)) : tw.map} aria-describedby="where-keys"
          onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={() => { drag.current = null; }} onKeyDown={key}
          className={`absolute inset-0 size-full select-none outline-none focus-visible:outline-solid focus-visible:outline-3 focus-visible:-outline-offset-4 focus-visible:outline-accent-400 ${found ? '' : 'cursor-crosshair'} ${near && !found ? 'touch-none' : 'touch-pan-y'}`}>
          <g transform={`matrix(${kx} 0 0 ${ky} ${50 - lon * kx} ${height / 2 + lat * ky})`}>
            <path d={land.ground} fill="#3b62a0" />
            <path d={land.coast} fill="none" stroke="#86aee6" strokeWidth={1.1} strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
          </g>
          {path && [-360, 0, 360].map((s) => <path key={s} d={path} transform={`translate(${s * kx} 0)`} fill="none" stroke="#fff" strokeWidth={0.55} strokeDasharray="0.1 1.5" strokeLinecap="round" />)}
          {found && (
            <g data-testid="real-place">
              <circle key={place.id} cx={real.x} cy={real.y} r={2.6} fill="#febf46" opacity={0.35} className="stage-dot" />
              <circle cx={real.x} cy={real.y} r={1.3} fill="#febf46" stroke="#0b2559" strokeWidth={0.35} />
            </g>
          )}
          {/* The pin is a drop, like Wave, with its tip on the spot. */}
          {mine && (
            <g data-testid="my-pin" transform={`translate(${mine.x} ${mine.y})`}>
              <path d="M0 0C-1 -2.4 -2.7 -3.5 -2.7 -5.4A2.7 2.7 0 0 1 2.7 -5.4C2.7 -3.5 1 -2.4 0 0Z" fill="#fff" stroke="#0b2559" strokeWidth={0.35} strokeLinejoin="round" />
              <circle cy={-5.3} r={1.1} fill="#0064e6" />
            </g>
          )}
          {aim && !found && <path d="M-3 0H-1M1 0H3M0 -3V-1M0 1V3" transform={`translate(${aim.x} ${aim.y})`} stroke="#febf46" strokeWidth={0.7} strokeLinecap="round" />}
        </svg>
        {found && resting && (
          <span dir="auto" className={`animate-fade-in pointer-events-none absolute whitespace-nowrap text-sm font-bold text-white sm:text-base ${HALO}`}
            style={{ left: `${Math.min(84, Math.max(16, real.x))}%`, top: `${(real.y / height) * 100}%`, transform: `translate(-50%, ${above ? '-160%' : '70%'})` }}>{cityName(place, locale)}</span>
        )}
      </div>
      {!found && (
        <div className="space-y-2.5">
          <p id="where-keys" className="text-sm text-muted">{!near ? tw.first : pin ? tw.move : tw.second}<span className="sr-only"> {tw.keys}</span></p>
          <div className="flex gap-2">
            {children}
            {near && <Button variant="secondary" icon={<Maximize className="size-4" />} onClick={out}>{tw.world}</Button>}
            {!near && <Button variant="secondary" icon={<Lightbulb className="size-4" />} onClick={() => { setNear(true); glide(hintView(place, height)); onHint(); }}>{tw.hint}</Button>}
          </div>
          <p role="status" className="sr-only">{cross ? tw.at(Math.round(cross.y), Math.round(cross.x)) : ''}</p>
        </div>
      )}
    </div>
  );
};
