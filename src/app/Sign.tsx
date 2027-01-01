import { useEffect, useRef, type ReactNode } from 'react';
import { cn } from '@/lib/cn';
import type { Tool } from '@/ui/tools';

/** The signs of the menu that have a movement of their own (src/styles.css, "sign-"). */
type SignName = Tool | 'new' | 'search' | 'focus' | 'sun' | 'moon' | 'language' | 'drop';

/**
 * A sign of the menu. A click on the link or button around it plays the sign's own short movement, once. It never
 * moves by itself or under the pointer. `still`: shown, but not now the one that moves (a place that is not open).
 */
export const Sign = ({ name, still, children }: { name: SignName; still?: boolean; children: ReactNode }) => {
  const box = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const sign = box.current, key = sign?.closest('a, button');
    if (!sign || !key) return;
    let over = 0;
    // Only a mark is set: if the sign itself were replaced in the middle of a click, the click would be lost with it.
    const play = () => {
      clearTimeout(over);
      delete sign.dataset.plays;
      key.getBoundingClientRect(); // so that a second click starts it again
      sign.dataset.plays = '';
      over = window.setTimeout(() => { delete sign.dataset.plays; }, 1100);
    };
    key.addEventListener('click', play);
    return () => { clearTimeout(over); key.removeEventListener('click', play); };
  }, []);
  return <span ref={box} data-sign={name} data-still={still || undefined} className="contents">{children}</span>;
};

// The same Phosphor signs as everywhere (src/ui/icons.tsx), cut into the parts that move. At rest they look exactly alike.
const Svg = ({ className, children }: { className?: string; children: ReactNode }) => <svg viewBox="0 0 256 256" fill="currentColor" aria-hidden="true" className={cn('overflow-visible', className)}>{children}</svg>;
interface Look { className?: string }

const Home = (p: Look) => <Svg {...p}><g data-part="house"><path d="M224,120v96a8,8,0,0,1-8,8H160a8,8,0,0,1-8-8V164a4,4,0,0,0-4-4H108a4,4,0,0,0-4,4v52a8,8,0,0,1-8,8H40a8,8,0,0,1-8-8V120a16,16,0,0,1,4.69-11.31l80-80a16,16,0,0,1,22.62,0l80,80A16,16,0,0,1,224,120Z" /><path data-part="door" d="M99,156H157V224H99Z" /></g></Svg>;
const Library = (p: Look) => <Svg {...p}><path data-part="stands" d="M104,32H56A16,16,0,0,0,40,48V208a16,16,0,0,0,16,16h48a16,16,0,0,0,16-16V48A16,16,0,0,0,104,32ZM56,48h48V64H56Zm48,160H56V192h48v16Z" /><path data-part="leans" d="M231.65,194.55,198.46,36.75a16,16,0,0,0-19-12.39L132.65,34.42a16.08,16.08,0,0,0-12.3,19l33.19,157.8A16,16,0,0,0,169.16,224a16.25,16.25,0,0,0,3.38-.36l46.81-10.06A16.09,16.09,0,0,0,231.65,194.55ZM136,50.15c0-.06,0-.09,0-.09l46.8-10,3.33,15.87L139.33,66Zm10,47.38-3.35-15.9,46.82-10.06,3.34,15.9Zm70,100.41-46.8,10-3.33-15.87L212.67,182,216,197.85C216,197.91,216,197.94,216,197.94Z" /></Svg>;
const Practice = (p: Look) => <Svg {...p}><g data-part="bar"><path d="M200,64V192a16,16,0,0,1-16,16H168a16,16,0,0,1-16-16V136H104v56a16,16,0,0,1-16,16H72a16,16,0,0,1-16-16V64A16,16,0,0,1,72,48H88a16,16,0,0,1,16,16v56h48V64a16,16,0,0,1,16-16h16A16,16,0,0,1,200,64Z" /><path data-part="left" d="M36,72H32A16,16,0,0,0,16,88v32H8.27A8.18,8.18,0,0,0,0,127.47,8,8,0,0,0,8,136h8v32a16,16,0,0,0,16,16h4a4,4,0,0,0,4-4V76A4,4,0,0,0,36,72Z" /><path data-part="right" d="M256,127.47a8.18,8.18,0,0,0-8.25-7.47H240V88a16,16,0,0,0-16-16h-4a4,4,0,0,0-4,4V180a4,4,0,0,0,4,4h4a16,16,0,0,0,16-16V136h8A8,8,0,0,0,256,127.47Z" /></g></Svg>;
const Ask = (p: Look) => <Svg {...p}><g data-part="bubble"><path d="M128,24A104,104,0,0,0,36.18,176.88L24.83,210.93a16,16,0,0,0,20.24,20.24l34.05-11.35A104,104,0,1,0,128,24ZM84,140a12,12,0,1,1,12-12A12,12,0,0,1,84,140Zm44,0a12,12,0,1,1,12-12A12,12,0,0,1,128,140Zm44,0a12,12,0,1,1,12-12A12,12,0,0,1,172,140Z" />{[84, 128, 172].map((x) => <circle key={x} data-part="dot" cx={x} cy="128" r="17" />)}</g></Svg>;
/** The places with parts that move. They are drawn like this while they are open. */
export const PLACE_SIGNS: Partial<Record<Tool, (p: Look) => ReactNode>> = { home: Home, lectures: Library, study: Practice, tutor: Ask };

export const TimerSign = (p: Look) => <Svg {...p}><path d="M128,44a96,96,0,1,0,96,96A96.11,96.11,0,0,0,128,44Zm0,168a72,72,0,1,1,72-72A72.08,72.08,0,0,1,128,212Z" /><path data-part="hand" d="M164.49,99.51a12,12,0,0,1,0,17l-28,28a12,12,0,0,1-17-17l28-28A12,12,0,0,1,164.49,99.51Z" /><path data-part="button" d="M92,16A12,12,0,0,1,104,4h48a12,12,0,0,1,0,24H104A12,12,0,0,1,92,16Z" /></Svg>;
export const SunSign = (p: Look) => <Svg {...p}><path data-part="core" d="M196,128a68,68,0,1,1-68-68A68.07,68.07,0,0,1,196,128Zm-24,0a44,44,0,1,0-44,44A44.05,44.05,0,0,0,172,128Z" /><path data-part="rays" d="M116,36V20a12,12,0,0,1,24,0V36a12,12,0,0,1-24,0ZM51.51,68.49a12,12,0,1,0,17-17l-12-12a12,12,0,0,0-17,17Zm0,119-12,12a12,12,0,0,0,17,17l12-12a12,12,0,1,0-17-17ZM196,72a12,12,0,0,0,8.49-3.51l12-12a12,12,0,0,0-17-17l-12,12A12,12,0,0,0,196,72Zm8.49,115.51a12,12,0,0,0-17,17l12,12a12,12,0,0,0,17-17ZM48,128a12,12,0,0,0-12-12H20a12,12,0,0,0,0,24H36A12,12,0,0,0,48,128Zm80,80a12,12,0,0,0-12,12v16a12,12,0,0,0,24,0V220A12,12,0,0,0,128,208Zm108-92H220a12,12,0,0,0,0,24h16a12,12,0,0,0,0-24Z" /></Svg>;
export const MoonSign = (p: Look) => <Svg {...p}><path data-part="moon" d="M236.37,139.4a12,12,0,0,0-12-3A84.07,84.07,0,0,1,119.6,31.59a12,12,0,0,0-15-15A108.86,108.86,0,0,0,49.69,55.07,108,108,0,0,0,136,228a107.09,107.09,0,0,0,64.93-21.69,108.86,108.86,0,0,0,38.44-54.94A12,12,0,0,0,236.37,139.4Zm-49.88,47.74A84,84,0,0,1,68.86,69.51,84.93,84.93,0,0,1,92.27,48.29Q92,52.13,92,56A108.12,108.12,0,0,0,200,164q3.87,0,7.71-.27A84.79,84.79,0,0,1,186.49,187.14Z" />{[[176, 62, 26], [222, 104, 17]].map(([x, y, r]) => <path key={x} data-part="star" style={{ transformOrigin: `${x}px ${y}px` }} d={`M${x},${y - r}Q${x},${y},${x + r},${y}Q${x},${y},${x},${y + r}Q${x},${y},${x - r},${y}Q${x},${y},${x},${y - r}Z`} />)}</Svg>;
export const LanguageSign = (p: Look) => <Svg {...p}><g fill="none" stroke="currentColor" strokeWidth="24" strokeLinecap="round" strokeLinejoin="round"><path data-part="one" d="M32,56H160M96,32V56M128,56a96,96,0,0,1-96,96M72.7,96A96,96,0,0,0,147,151" /><path data-part="two" d="M240,216,184,104,128,216M147,184H221" /></g></Svg>;
