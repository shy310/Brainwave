import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { useI18n } from '@/i18n';
import { Actor } from './actor';
import { listenForWave, onWaveMode, waveMode } from './bus';
import { Director } from './director';
import './wave.css';

/**
 * Where Wave lives: one layer over a page, one Wave in it. It never takes a click. Put it once inside the element that
 * holds the page (that element needs `position: relative`), mark places with `data-wave="name"`, and use `tellWave`.
 */
const WaveLayer = ({ size = 1, speed = 1 }: { size?: number; speed?: number }) => {
  const root = useRef<HTMLDivElement>(null), bubble = useRef<HTMLParagraphElement>(null), parts = useRef<{ w: Actor; d: Director } | null>(null);
  const mode = useSyncExternalStore(onWaveMode, waveMode), { locale } = useI18n(), [line, setLine] = useState<string | null>(null);
  const off = mode === 'off';
  useEffect(() => {
    if (off || !root.current) return;
    const w = new Actor(root.current), d = new Director(w, locale, mode); parts.current = { w, d };
    if (import.meta.env.DEV) (window as unknown as { wave?: Actor }).wave = w;
    w.onSay = setLine; w.bubble = bubble.current;
    const less = matchMedia('(prefers-reduced-motion: reduce)'), still = () => { w.still = less.matches; }; still(); less.addEventListener('change', still);
    const move = (e: PointerEvent) => { w.pointer = w.local({ x: e.clientX, y: e.clientY }); d.stirred(); }, stir = () => d.stirred();
    // Touching him counts only where the page has nothing to press or read.
    const press = (e: MouseEvent) => { const p = { x: e.clientX, y: e.clientY }; if ((e.target as Element).closest?.('a,button,input,textarea,select,summary,label,[role=button]') || !w.touches(p)) return; w.pointer = w.local(p); d.hear({ is: 'poke' }); };
    addEventListener('pointermove', move, { passive: true }); addEventListener('click', press); addEventListener('keydown', stir); addEventListener('scroll', stir, { passive: true, capture: true });
    const quit = listenForWave((news) => d.hear(news));
    return () => { quit(); less.removeEventListener('change', still); removeEventListener('pointermove', move); removeEventListener('click', press); removeEventListener('keydown', stir); removeEventListener('scroll', stir, { capture: true }); d.destroy(); w.destroy(); parts.current = null; setLine(null); };
    // The language and calm or lively change without starting him again.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [off]);
  useEffect(() => { const p = parts.current; if (p) { p.d.locale = locale; p.d.setMode(mode); p.w.k = size; p.w.speed = speed; } }, [locale, mode, size, speed, off]);
  if (off) return null;
  return <div className="wave-layer" ref={root}><p ref={bubble} className="wave-says" role="status" hidden={!line}>{line}</p></div>;
};
export default WaveLayer;
