import { createBrowserRouter } from 'react-router';
import { Frame } from './Frame';
import { PageTop } from './PageTop';
import { From13, RequireAuth, RequireGuest, RequireUser } from '@/features/auth/guards';
import { RouteError } from './RouteError';
import { BootScreen } from './BootScreen';
import { startAtSignIn } from '@/features/auth/returnTo';
import { isOffline } from '@/lib/connection';
import { isChunkError, reloadOnce } from './chunks';

// Pages are code-split: each loads only when visited. If the code file is gone
// because the app was updated since this tab opened, reload once to get the new version.
const page = (load: () => Promise<{ default: React.ComponentType }>) => async () => {
  try {
    return { Component: (await load()).default };
  } catch (err) {
    const to = router.state.navigation.location;
    if (isChunkError(err) && !isOffline() && reloadOnce(to ? `${to.pathname}${to.search}${to.hash}` : undefined)) return new Promise<never>(() => {}); // loading the new version
    throw err;
  }
};

if (typeof window !== 'undefined') startAtSignIn();

export const router = createBrowserRouter([{
  element: <PageTop />,
  // While the first page's code is on its way.
  hydrateFallbackElement: <BootScreen />,
  // Any page that fails shows a friendly screen (with Reload) instead of the router's developer message.
  errorElement: <RouteError />,
  children: [
  {
    element: <RequireGuest />,
    children: [{ path: '/signin', lazy: page(() => import('@/features/auth/SignInPage')) }],
  },
  {
    element: <RequireUser />,
    children: [{ path: '/onboarding', lazy: page(() => import('@/features/auth/OnboardingPage')) }],
  },
  // How to delete an account: public, for the Google Play listing.
  { path: '/privacy', lazy: page(() => import('@/features/settings/PrivacyPage')) },
  // Where the link in our email to a parent leads. No sign-in: the secret is in the link.
  { path: '/parent', lazy: page(() => import('@/features/parent/ParentPage')) },
  { path: '/delete-account', lazy: page(() => import('@/features/settings/DeleteAccountInfoPage')) },
  // Notes shared by link: open to anyone, no sign-in.
  { path: '/s/:token', lazy: page(() => import('@/features/lectures/SharedLecturePage')) },
  {
    element: <RequireAuth />,
    children: [{
      // A clean page for printing or saving notes as PDF (no app header or menus).
      path: '/lectures/:id/print', lazy: page(() => import('@/features/lectures/PrintLecturePage')),
    }, {
      element: <Frame />,
      children: [
        { index: true, lazy: page(() => import('@/features/home/HomePage')) },
        { path: 'study', lazy: page(() => import('@/features/hub/PracticePage')) },
        { path: 'explore', lazy: page(() => import('@/features/hub/ExplorePage')) },
        { path: 'learn', lazy: page(() => import('@/features/learn/LearnPage')) },
        { path: 'learn/course/:courseId', lazy: page(() => import('@/features/learn/CoursePage')) },
        { path: 'learn/topic/:topicId', lazy: page(() => import('@/features/learn/TopicPage')) },
        { path: 'learn/topic/:topicId/quiz', lazy: page(() => import('@/features/learn/QuizPage')) },
        { path: 'tutor', lazy: page(() => import('@/features/tutor/TutorPage')) },
        { path: 'tutor/code', lazy: page(() => import('@/features/tutor/CodePage')) },
        { path: 'tutor/math', lazy: page(() => import('@/features/tutor/MathPage')) },
        { path: 'grader', lazy: page(() => import('@/features/grader/GraderPage')) },
        { path: 'practice', lazy: page(() => import('@/features/weak/WeakSpotsPage')) },
        { path: 'search', lazy: page(() => import('@/features/search/SearchPage')) },
        { path: 'exams', lazy: page(() => import('@/features/exams/ExamsPage')) },
        { path: 'exams/:id', lazy: page(() => import('@/features/exams/ExamPage')) },
        { path: 'calendar', lazy: page(() => import('@/features/calendar/CalendarPage')) },
        { path: 'play', lazy: page(() => import('@/features/game/GamesPage')) },
        { path: 'play/dive', lazy: page(() => import('@/features/game/DivePage')) },
        { path: 'play/lights', lazy: page(() => import('@/features/game/LightsPage')) },
        { path: 'play/when', lazy: page(() => import('@/features/game/WhenPage')) },
        { path: 'play/luck', lazy: page(() => import('@/features/game/LuckPage')) },
        { path: 'play/moon', lazy: page(() => import('@/features/game/MoonPage')) },
        { path: 'play/voice', lazy: page(() => import('@/features/game/VoicePage')) },
        { path: 'play/columns', lazy: page(() => import('@/features/game/ColumnsPage')) },
        { path: 'play/lines', lazy: page(() => import('@/features/game/LinesPage')) },
        { path: 'play/story', lazy: page(() => import('@/features/game/StoryPage')) },
        { path: 'play/coins', lazy: page(() => import('@/features/game/CoinsPage')) },
        { path: 'play/clock', lazy: page(() => import('@/features/game/ClockPage')) },
        { path: 'play/moths', lazy: page(() => import('@/features/game/MothsPage')) },
        { path: 'play/fingers', lazy: page(() => import('@/features/game/FingersPage')) },
        { path: 'play/price', lazy: page(() => import('@/features/game/PricePage')) },
        { path: 'play/trip', lazy: page(() => import('@/features/game/TripPage')) },
        { path: 'play/peas', lazy: page(() => import('@/features/game/PeaPage')) },
        { path: 'play/line', lazy: page(() => import('@/features/game/LinePage')) },
        { path: 'play/ten', lazy: page(() => import('@/features/game/TenPage')) },
        { path: 'play/parts', lazy: page(() => import('@/features/game/PartsPage')) },
        { path: 'play/push', lazy: page(() => import('@/features/game/PushPage')) },
        { path: 'play/sides', lazy: page(() => import('@/features/game/SidesPage')) },
        { path: 'play/where', lazy: page(() => import('@/features/game/WherePage')) },
        { path: 'play/numbers', lazy: page(() => import('@/features/game/NumbersPage')) },
        { path: 'play/:game', lazy: page(() => import('@/features/game/PlayPage')) },
        { element: <From13 />, children: [
          { path: 'groups', lazy: page(() => import('@/features/groups/GroupsPage')) },
          { path: 'groups/:id', lazy: page(() => import('@/features/groups/GroupPage')) },
          { path: 'groups/:id/s/:shareId', lazy: page(() => import('@/features/groups/SharedItemPage')) },
          { path: 'join/:code', lazy: page(() => import('@/features/groups/JoinGroupPage')) },
        ] },
        { path: 'lectures', lazy: page(() => import('@/features/lectures/LecturesPage')) },
        { path: 'lectures/new', lazy: page(() => import('@/features/lectures/NewLecturePage')) },
        { path: 'lectures/study', lazy: page(() => import('@/features/lectures/StudyFolderPage')) },
        { path: 'lectures/review', lazy: page(() => import('@/features/lectures/ReviewPage')) },
        { path: 'lectures/schedule', lazy: page(() => import('@/features/schedule/SchedulePage')) },
        { path: 'lectures/:id/map', lazy: page(() => import('@/features/lectures/ConceptMapPage')) },
        { path: 'lectures/:id/recall', lazy: page(() => import('@/features/lectures/RecallPage')) },
        { path: 'lectures/:id/cheatsheet', lazy: page(() => import('@/features/lectures/CheatSheetPage')) },
        { path: 'lectures/:id', lazy: page(() => import('@/features/lectures/LecturePage')) },
        { path: 'essays', lazy: page(() => import('@/features/essay/EssaysPage')) },
        { path: 'essays/:id', lazy: page(() => import('@/features/essay/EssayPage')) },
        { path: 'words', lazy: page(() => import('@/features/words/WordsPage')) },
        { path: 'words/:id', lazy: page(() => import('@/features/words/WordListPage')) },
        { path: 'videos', lazy: page(() => import('@/features/videos/VideosPage')) },
        { path: 'videos/:id', lazy: page(() => import('@/features/videos/VideoPage')) },
        { path: 'podcasts', lazy: page(() => import('@/features/podcasts/PodcastsPage')) },
        { path: 'podcasts/guest', lazy: page(() => import('@/features/podcasts/GuestPage')) },
        { path: 'podcasts/:id', lazy: page(() => import('@/features/podcasts/PodcastPage')) },
        { path: 'settings', lazy: page(() => import('@/features/settings/SettingsPage')) },
        { path: '*', lazy: page(() => import('./NotFoundPage')) },
      ],
    }],
  },
]}]);

// The five places are a tap away on every screen: fetch their code once the app is idle, so switching tabs never waits on the network.
const warm = () => {
  for (const load of [() => import('@/features/home/HomePage'), () => import('@/features/lectures/LecturesPage'), () => import('@/features/hub/PracticePage'),
    () => import('@/features/tutor/TutorPage'), () => import('@/features/hub/ExplorePage')]) load().catch(() => {});
};
if (typeof window !== 'undefined') {
  if ('requestIdleCallback' in window) window.requestIdleCallback(warm, { timeout: 4000 });
  else setTimeout(warm, 2500);
}
