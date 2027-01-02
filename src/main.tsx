import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { RouterProvider } from 'react-router';
import { router } from './app/router';
import { I18nProvider, initialLocale, loadDict } from './i18n';
import { isChunkError, reloadOnce } from './app/chunks';
import { ConfirmHost } from './ui/Confirm';
import { ThemeProvider } from './app/ThemeProvider';
import { IconProvider } from './ui/icons';
import { AuthProvider } from './features/auth/AuthProvider';
import { ErrorBoundary } from './app/ErrorBoundary';
import type { Locale } from '@shared/locales';
import '@fontsource-variable/rubik/index.css';
import './styles.css';
import { isNativeApp } from './lib/platform';
import { teachContainers } from './lib/oldBrowser';
import { watchKeyboard } from './app/keyboard';
import { watchStatusBar } from './app/statusBar';
import { watchSigns } from './app/signs';
import { registerServiceWorker } from './features/schedule/webPush';

registerServiceWorker();
watchKeyboard();
watchStatusBar();
watchSigns();
if (isNativeApp()) void import('./app/androidApp').then((m) => m.startAndroidApp()).catch((err) => console.error('App features did not start', err));
// iOS Safari only shows :active (the pressed look) on touch when the page listens for touches.
document.addEventListener('touchstart', () => {}, { passive: true });

// In place before the first page, because pages look for the voice once, when they open.
const phoneVoice = () => (isNativeApp() ? import('./app/phoneVoice').then((m) => { void m.givePhoneVoice(); }).catch((err) => console.error('The phone’s voice is not there', err)) : null);

const start = (locale: Locale) => createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <IconProvider>
    <ThemeProvider>
      <I18nProvider initial={locale}>
        <ErrorBoundary>
          <AuthProvider>
            <RouterProvider router={router} />
            <ConfirmHost />
          </AuthProvider>
        </ErrorBoundary>
      </I18nProvider>
    </ThemeProvider>
    </IconProvider>
  </StrictMode>,
);

// The student's language is fetched before the first render (index.html starts the download early).
// `tooOld`: index.html has already said that this browser can't show the app.
const locale = initialLocale();
if (!(window as unknown as { tooOld?: boolean }).tooOld) Promise.all([loadDict(locale), teachContainers(), phoneVoice()]).then(() => start(locale), (err) => {
  // The file is gone because the app was just updated: load the new version once.
  if (isChunkError(err) && reloadOnce()) return;
  console.error(err);
  (window as unknown as { bootFailed?: () => void }).bootFailed?.();
});
