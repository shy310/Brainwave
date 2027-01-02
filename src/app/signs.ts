/**
 * The signs of the whole app answer a click. Whatever is pressed (a button, a link, a tab, a row of the settings), the
 * sign in it plays its own small movement, once. Never under the pointer, never by itself. What each sign does stands in
 * src/styles.css ("the signs of the whole app"); a sign without a movement there simply stays as it is.
 *
 * Every Phosphor icon carries its name in `data-icon` (vite.config.ts), so no page has to do anything for this.
 * The signs of the menu are drawn in parts and have their own file (Sign.tsx).
 */

/** Where a sign is cut for its movement: the parts that move by themselves (1, 2, 3); all the rest is part 0. Only while it plays. */
const LINES = 'M70 84H188V190H70Z';
const CUTS: Record<string, string[]> = {
  Trash: ['M-9-60H265V73H-9Z'],
  FilmSlate: ['M-9-60H265V100H-9Z'],
  Cards: ['M-9 70H206V265H-9Z'],
  Microphone: ['M76-9H180V134A52 52 0 0 1 76 134Z'],
  UploadSimple: ['M76-60H180V190H76Z'],
  DownloadSimple: ['M76-60H180V190H76Z'],
  SpeakerHigh: ['M169-9H300V265H169Z'],
  Bell: ['M60 197H196V265H60Z'],
  BookOpen: ['M128-9H300V265H128Z'],
  BookOpenText: ['M128-9H300V265H128Z'],
  CalendarDots: ['M53 101H203V203H53Z'],
  CalendarStar: ['M53 78H203V203H53Z'],
  CalendarPlus: ['M84 104H172V196H84Z'],
  CalendarBlank: ['M-9-60H265V99H-9Z'],
  FolderPlus: ['M88 96H168V188H88Z'],
  Calculator: ['M64 100H192V200H64Z'],
  Code: ['M-60-9H81V265H-60Z', 'M178-9H320V265H178Z'],
  Exam: ['M50 66H206V172H50Z'],
  PencilLine: ['M118 198H265V234H118Z'],
  UsersThree: ['M76 88H180V200H265V265H-9V200H76Z'],
  Translate: ['M176 78H196L265 230V265H100V232Z'],
  Copy: ['M-9 84H164V265H-9Z'],
  Printer: ['M64 147H192V234H64Z'],
  SlidersHorizontal: ['M-60-9H320V128H-60Z'],
  Camera: ['M78 82H178V184H78Z'],
  ClosedCaptioning: ['M48 74H210V182H48Z'],
  TextAa: ['M157-9H300V265H157Z'],
  ClipboardText: ['M70 102H188V180H70Z'],
  FileText: ['M70 118H188V190H70Z'],
  Notebook: ['M106 88H200V168H106Z'],
  ChatTeardropText: [LINES],
  MonitorPlay: ['M92 72H178V146H92Z'],
  DotsThree: ['M36 90H92V166H36Z', 'M100 90H156V166H100Z', 'M164 90H220V166H164Z'],
  SignOut: ['M86 72H300V184H86Z'],
};

const KEYS = 'a, button, summary, label, [role="button"], [role="tab"], [role="radio"], [role="checkbox"], [role="switch"], [role="menuitem"], [role="option"]';
/** A little longer than the longest movement. */
const LASTS = 1100;
const NS = 'http://www.w3.org/2000/svg';
const stops = new WeakMap<SVGElement, () => void>();
let pressed = -Infinity, cuts = 0, at: { x: number; y: number; when: number } | null = null;

const calm = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const play = (svg: SVGElement) => {
  stops.get(svg)?.();
  const regions = CUTS[svg.dataset.icon ?? ''], whole = svg.querySelector<SVGPathElement>(':scope > path'), parts: SVGElement[] = [];
  if (regions && whole) {
    for (const [i, d] of [`M-400-400H656V656H-400Z${regions.join('')}`, ...regions].entries()) {
      const part = document.createElementNS(NS, 'g'), clip = document.createElementNS(NS, 'clipPath'), edge = document.createElementNS(NS, 'path'), seen = document.createElementNS(NS, 'g');
      clip.id = `cut${++cuts}`;
      edge.setAttribute('d', d);
      edge.setAttribute('clip-rule', 'evenodd');
      seen.setAttribute('clip-path', `url(#${clip.id})`);
      seen.append(whole.cloneNode());
      clip.append(edge);
      part.append(clip, seen);
      part.dataset.cut = String(i);
      parts.push(part);
    }
    svg.append(...parts);
    whole.style.display = 'none';
  } else svg.getBoundingClientRect(); // so that a second click starts it again
  svg.dataset.plays = '';
  const over = window.setTimeout(() => stops.get(svg)?.(), LASTS);
  stops.set(svg, () => {
    clearTimeout(over);
    stops.delete(svg);
    delete svg.dataset.plays;
    for (const part of parts) part.remove();
    whole?.style.removeProperty('display');
  });
};

/** The signs inside `box`, except those of the menu, which play by themselves. */
const playIn = (box: Element) => { for (const svg of box.querySelectorAll<SVGElement>('svg[data-icon]')) if (!svg.closest('[data-sign]')) play(svg); };

/** Once, for the whole app. */
export const watchSigns = () => {
  // First of all, because a page may keep a click to itself.
  document.addEventListener('click', (e) => {
    // A label clicks its box too: that is the same click.
    if (!(e.target instanceof Element) || e.target.matches('input, select, textarea')) return;
    const key = e.target.closest(KEYS);
    if (!key) return;
    const r = key.getBoundingClientRect();
    at = { x: r.left + r.width / 2, y: r.top + r.height / 2, when: performance.now() };
    // A sign of the menu has moved already: one click, one sign.
    pressed = key.querySelector('[data-sign]') || key.matches('[data-sign]') ? -Infinity : performance.now();
    // After the page has answered: "play" has become "pause", and that is the sign that moves.
    if (!calm()) requestAnimationFrame(() => { if (key.isConnected) playIn(key); });
  }, true);
};

/** The page that a click opened: its sign goes on with the movement of the one that was clicked. Not after a reload. */
export const playArrival = (sign: Element | null) => { if (sign && performance.now() - pressed < 3000 && !calm()) playIn(sign); };

/** Where the thing stands that was pressed just now: what it causes can come from there. */
export const pressedAt = () => (at && performance.now() - at.when < 1000 ? at : null);
