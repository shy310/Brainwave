import { useCallback, useEffect, useImperativeHandle, useLayoutEffect, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode, type Ref } from 'react';
import { useI18n } from '@/i18n';
import { cn } from '@/lib/cn';
import { EASE_DRAWER, isPhone, project, reducedMotion, rubberband, velocityTracker } from '@/ui/motion';
import { DOCK_TEXTS } from './dockTexts';

export type Tone = 'right' | 'wrong' | 'almost';
export interface DockHandle {
  /** The sheet leaves, twice as fast as it came. The page needn't wait: what is seen leaving is only its picture. */
  leave: () => void;
  /** Room for a talk or for worked steps: the same sheet gets tall. */
  grow: () => void;
}

interface Props {
  handle?: Ref<DockHandle>;
  /** What came of the answer; no tone, no sheet. */
  tone?: Tone;
  title?: ReactNode;
  /** The sheet's words. */
  children?: ReactNode;
  /** The one main button. It keeps its place, whatever it says. */
  button: ReactNode;
  /** What stands beside it: a hint, "show the answer". */
  beside?: ReactNode;
  /** Wave comes to stand in the sheet and points at the reason. */
  wave?: boolean;
  /** The question on the page: a tall sheet stops under it. */
  question: () => HTMLElement | null;
}

/** Slow enough to follow, quicker on the way out. Measured from the recordings named in docs/redesign/INSPIRATION.md. */
const COME = 280, GO = 140, GROW = 420;
const TONES: Record<Tone, string> = {
  right: 'bg-emerald-50 dark:bg-emerald-950',
  wrong: 'bg-rose-50 dark:bg-rose-950',
  almost: 'bg-amber-50 dark:bg-amber-950',
};

/**
 * The bottom of the screen while a question is open. The main button stands there and never moves; what came of the
 * answer rises from behind it. Asking for more makes the same sheet taller, up to the question, which stays in sight.
 */
export const AnswerDock = ({ handle, tone, title, children, button, beside, wave, question }: Props) => {
  const { locale } = useI18n(), tx = DOCK_TEXTS[locale];
  const sheet = useRef<HTMLElement>(null), bar = useRef<HTMLDivElement>(null), room = useRef<HTMLDivElement>(null), more = useRef<HTMLButtonElement>(null);
  const [tall, setTall] = useState(false);
  // With large text what stands beside the button gets a line of its own, so the bar is higher: the sheet must know.
  useLayoutEffect(() => {
    const b = bar.current; if (!b || typeof ResizeObserver === 'undefined') return;
    const watch = new ResizeObserver(() => b.parentElement?.style.setProperty('--bar', `${b.offsetHeight}px`)); watch.observe(b);
    return () => watch.disconnect();
  }, []);
  const [top, setTop] = useState(0);
  /** Where the sheet's upper edge was before it changed, so it goes on from there. */
  const from = useRef<number | null>(null);

  const size = useCallback((next: boolean) => {
    const s = sheet.current; if (!s) return;
    from.current = s.getBoundingClientRect().top;
    if (next) {
      const q = question()?.getBoundingClientRect(), h = window.innerHeight;
      // Under the question, when that is in sight and leaves room to read; else nearly the whole screen.
      setTop(q && q.bottom > 40 && q.bottom < h * 0.42 ? q.bottom + 14 : Math.min(64, h * 0.08));
    }
    setTall(next);
  }, [question]);

  useLayoutEffect(() => {
    const s = sheet.current, was = from.current; from.current = null;
    if (!s || was === null) return;
    s.style.transform = '';
    s.getAnimations?.().forEach((a) => a.cancel());
    const by = was - s.getBoundingClientRect().top;
    if (!s.animate || Math.abs(by) < 2) return;
    s.animate(reducedMotion() ? [{ opacity: 0.4 }, { opacity: 1 }] : [{ transform: `translateY(${by}px)` }, { transform: 'none' }], { duration: tall ? GROW : COME, easing: EASE_DRAWER });
  }, [tall, top]);

  // It rises once for each answer, from behind the button.
  useLayoutEffect(() => {
    const s = sheet.current; if (!tone || !s?.animate) return;
    s.animate(reducedMotion() ? [{ opacity: 0 }, { opacity: 1 }] : [{ transform: 'translateY(100%)' }, { transform: 'none' }], { duration: COME, easing: 'cubic-bezier(0.23, 1, 0.32, 1)' });
  }, [tone]);
  useEffect(() => { if (!tone) setTall(false); }, [tone]);

  // The page keeps as much room below as the sheet takes, so the question can always be scrolled into sight.
  useLayoutEffect(() => {
    const el = room.current, s = tone ? sheet.current : bar.current; if (!el || !s || tall) return;
    const set = () => { el.style.height = `${Math.ceil(s.offsetHeight + 20)}px`; document.documentElement.style.setProperty('--dock', `${s.offsetHeight}px`); };
    set();
    const watch = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(set); watch?.observe(s);
    return () => watch?.disconnect();
  }, [tone, tall]);
  useEffect(() => () => { document.documentElement.style.removeProperty('--dock'); }, []);

  useImperativeHandle(handle, () => ({
    grow: () => { if (!tall) size(true); },
    leave: () => {
      const s = sheet.current, b = bar.current; if (!s?.animate || !b) return;
      const at = s.getBoundingClientRect(), now = getComputedStyle(s).transform, frame = document.createElement('div'), ghost = s.cloneNode(true) as HTMLElement;
      // It goes down behind the button, as it came.
      frame.className = 'pointer-events-none fixed inset-x-0 top-0 z-20 overflow-hidden print:hidden';
      frame.style.height = `${b.getBoundingClientRect().top}px`;
      frame.setAttribute('aria-hidden', 'true'); frame.inert = true;
      ghost.querySelectorAll('[id],[data-wave]').forEach((e) => { e.removeAttribute('id'); e.removeAttribute('data-wave'); });
      ghost.removeAttribute('aria-label'); ghost.querySelectorAll('[aria-live]').forEach((e) => e.removeAttribute('aria-live'));
      Object.assign(ghost.style, { top: `${at.top - (now === 'none' ? 0 : new DOMMatrix(now).m42)}px`, bottom: 'auto', height: `${at.height}px`, maxHeight: 'none' });
      frame.append(ghost); document.body.append(frame);
      const done = () => frame.remove();
      ghost.animate(reducedMotion() ? [{ opacity: 1 }, { opacity: 0 }] : [{ transform: now === 'none' ? 'translateY(0)' : now }, { transform: `translateY(${at.height}px)` }], { duration: GO, easing: 'cubic-bezier(0.4, 0, 1, 1)', fill: 'forwards' }).finished.then(done, done);
    },
  }), [tall, size]);

  // On a phone the sheet follows the finger: up for more, down for less.
  const drag = useRef<{ y: number; dy: number; v: ReturnType<typeof velocityTracker> } | null>(null);
  const down = (e: PointerEvent) => {
    if (!isPhone() || (e.target as HTMLElement).closest('button,a')) return;
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    drag.current = { y: e.clientY, dy: 0, v: velocityTracker() }; drag.current.v.add(e.clientY);
  };
  const move = (e: PointerEvent) => {
    const d = drag.current, s = sheet.current; if (!d || !s) return;
    d.dy = e.clientY - d.y; d.v.add(e.clientY);
    s.style.transform = `translateY(${tall && d.dy > 0 ? d.dy : rubberband(d.dy, 260)}px)`;
  };
  const up = () => {
    const d = drag.current, s = sheet.current; drag.current = null; if (!d || !s) return;
    const v = d.v.velocity(), to = d.dy + project(v, 0.99);
    if (tall ? to > 90 : to < -60) { size(!tall); return; }
    const was = s.style.transform; s.style.transform = '';
    if (was) s.animate?.([{ transform: was }, { transform: 'none' }], { duration: GROW, easing: EASE_DRAWER });
  };
  const key = (e: KeyboardEvent) => { if (e.key === 'Escape' && tall) { e.stopPropagation(); size(false); more.current?.focus({ preventScroll: true }); } };

  const inner = 'mx-auto w-full max-w-[47.5rem] px-4 sm:px-6';
  return (
    <>
      <div ref={room} aria-hidden="true" className="print:hidden" style={{ height: '6rem' }} />
      <div data-ask-room className="answer-dock fixed inset-x-0 bottom-0 z-20 print:hidden" onKeyDown={key}>
        <div aria-hidden="true" className="absolute inset-0 border-t-[1.5px] border-line bg-surface" />
        {tone && (
          <section ref={sheet} aria-label={tx.name} data-tall={tall || undefined} className={cn('absolute inset-x-0 bottom-0 flex flex-col rounded-t-[1.5rem]', TONES[tone])}
            style={tall ? { height: `calc(100dvh - ${top}px)` } : { maxHeight: 'min(62dvh, 34rem)' }}>
            <div className={cn(inner, 'shrink-0 max-sm:touch-none')} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
              {/* The handle: pull it, press it, or use it from the keyboard. */}
              <button ref={more} type="button" aria-expanded={tall} onClick={() => size(!tall)} aria-label={tall ? tx.less : tx.more} title={tall ? tx.less : tx.more}
                className="group relative mx-auto flex h-6 w-24 items-center justify-center after:absolute after:-inset-x-2 after:-bottom-3 after:-top-2">
                <span aria-hidden="true" className="h-[5px] w-11 rounded-full bg-fg/25 transition-colors group-hover:bg-fg/50" />
              </button>
              <div className={cn('pb-3', wave ? 'flex min-h-[4.25rem] items-end pe-24 sm:min-h-[5.5rem]' : 'pt-1')}>{title}</div>
              <div data-wave={wave ? 'why' : undefined} className="h-0.5 rounded bg-fg/15" />
            </div>
            <div aria-live="polite" className={cn('min-h-0 flex-1 overflow-y-auto overscroll-contain')}><div className={cn(inner, 'space-y-4 pb-5 pt-3.5')}>{children}</div></div>
            <div aria-hidden="true" className="shrink-0" style={{ height: 'var(--bar, 5rem)' }} />
          </section>
        )}
        <div ref={bar} className="relative pb-[env(safe-area-inset-bottom)]">
          <div className={cn(inner, 'flex min-h-20 flex-wrap items-center gap-2 py-2 short:min-h-[4.5rem]')}>
            {/* Takes the room the button leaves. Too narrow for its longest word, it stands above the button. */}
            <div className="flex min-w-min flex-[1000_1_0] items-center gap-2">{beside}</div>
            {button}
          </div>
        </div>
      </div>
    </>
  );
};
