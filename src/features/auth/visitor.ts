import { EXAMPLE_IDS as LESSONS } from '@/features/videos/exampleIds';
import { EXAMPLE_IDS as EPISODES } from '@/features/podcasts/exampleIds';

/**
 * Somebody without an account can open what comes with the app: the example lessons and episodes, and the
 * games that need no lectures. None of it asks our server for anything, so it costs nothing and nothing is saved.
 */
export const FREE_GAMES = ['lights', 'push', 'luck', 'ten', 'clock', 'coins', 'columns', 'story', 'lines', 'moon', 'line', 'voice', 'price', 'fingers', 'moths', 'trip', 'peas', 'parts', 'when', 'numbers', 'sides', 'where'] as const;
const PAGES = new Set(['/play', ...FREE_GAMES.map((g) => `/play/${g}`), ...LESSONS.map((id) => `/videos/${id}`), ...EPISODES.map((id) => `/podcasts/${id}`)]);
/** A round with the questions of a lecture or a group needs whoever they belong to. */
const THEIRS = /[?&](lecture|group|share)=/;
export const openToVisitors = (pathname: string, search = '') => !THEIRS.test(search) && PAGES.has(pathname.replace(/\/+$/, '') || '/');

/** Nobody is signed in, for code outside the page tree. Kept by AuthProvider. */
let visiting = false;
/** The visitor has tried something, so a page that needs an account leads to the form and not to the top of the first page. */
let tried = false;
export const isVisitor = () => visiting;
export const setVisitor = (on: boolean) => { visiting = on; if (!on) tried = false; };
export const setTried = () => { tried = true; };
export const hasTried = () => tried;
