import type { Dict } from '@/i18n/en';
import type { Tool } from '@/ui/tools';

export interface NavItem {
  to: string; tool: Tool; label: (t: Dict) => string;
  /** Other paths that belong to this place, so the menu always shows where you are. */
  holds: string[];
}

const item = (to: string, tool: Tool, label: NavItem['label'], holds: string[] = []): NavItem => ({ to, tool, label, holds });

/**
 * The menu: five places, each in one word. What a student has, what makes it stick, someone to ask, something new.
 * Everything else lives inside one of them: a tool is on the page of its place, never in a list of its own.
 */
export const NAV: NavItem[] = [
  item('/', 'home', (t) => t.nav.home),
  item('/lectures', 'lectures', (t) => t.nav.lectures),
  item('/study', 'study', (t) => t.nav.study, ['/practice', '/lectures/review', '/lectures/study', '/lectures/schedule', '/exams', '/calendar', '/words', '/grader', '/essays', '/tutor/math', '/tutor/code', '/groups', '/join']),
  item('/tutor', 'tutor', (t) => t.nav.ask),
  item('/explore', 'explore', (t) => t.nav.explore, ['/learn', '/videos', '/podcasts', '/play']),
];
/** On a phone Wave is asked from the line on top; the bar has the other four around "New". */
export const ASK = NAV[3];

/** The place a path belongs to: the deepest match, so /lectures/review is Practice, not Library. */
export const activeItem = (pathname: string) => {
  let best: NavItem | null = null, deep = 0;
  for (const it of NAV) for (const to of [it.to, ...it.holds]) {
    if ((to === '/' ? pathname === '/' : pathname === to || pathname.startsWith(`${to}/`)) && to.length > deep) { best = it; deep = to.length; }
  }
  return best;
};
