import type { Dict } from '@/i18n/en';
import type { Tool } from '@/ui/tools';

export interface NavItem { to: string; tool: Tool; label: (t: Dict) => string }

const item = (to: string, tool: Tool, label: NavItem['label']): NavItem => ({ to, tool, label });
const HOME = item('/', 'home', (t) => t.nav.home), LECTURES = item('/lectures', 'lectures', (t) => t.nav.lectures), LEARN = item('/learn', 'learn', (t) => t.nav.learn);
const TUTOR = item('/tutor', 'tutor', (t) => t.tutor.title), REVIEW = item('/lectures/review', 'review', (t) => t.home.quick.review);
const EXAMS = item('/exams', 'exams', (t) => t.lectures.tools.exams), CALENDAR = item('/calendar', 'calendar', (t) => t.lectures.tools.calendar);
const VIDEOS = item('/videos', 'videos', (t) => t.nav.videos), PODCASTS = item('/podcasts', 'podcasts', (t) => t.nav.podcasts), GAMES = item('/play', 'games', (t) => t.lectures.tools.games);

/** The menu, in the order a student needs it: my material, practising it, more ways to take it in, a break. On a phone the first three stand in the bar and "Study tools" has the rest. */
export const NAV: NavItem[][] = [[HOME, LECTURES, LEARN, TUTOR], [REVIEW, EXAMS, CALENDAR], [VIDEOS, PODCASTS, GAMES]];
export const IN_BAR = new Set([HOME, LECTURES, LEARN]);

/** Tools for studying what you already have. */
export const STUDY_NAV: NavItem[] = [
  REVIEW, item('/words', 'words', (t) => t.lectures.tools.words), item('/practice', 'practice', (t) => t.lectures.tools.weak), EXAMS, CALENDAR,
  item('/groups', 'groups', (t) => t.lectures.tools.groups), VIDEOS, PODCASTS, GAMES,
];

/** Help when you're stuck. */
export const HELP_NAV: NavItem[] = [TUTOR, item('/search', 'search', (t) => t.home.quick.search), item('/grader', 'grader', (t) => t.grader.title)];

export const ALL_NAV = [HOME, LEARN, LECTURES, ...STUDY_NAV, ...HELP_NAV];

/** The item a path belongs to: the deepest match, so /lectures/review is Review, not Lectures. */
export const activeItem = (items: NavItem[], pathname: string) => items.reduce<NavItem | null>((best, item) => {
  const match = item.to === '/' ? pathname === '/' : pathname === item.to || pathname.startsWith(`${item.to}/`);
  return match && (!best || item.to.length > best.to.length) ? item : best;
}, null);
