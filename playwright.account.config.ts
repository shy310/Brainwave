import { defineConfig, devices } from '@playwright/test';

// Students with a real account, on good and bad connections: the built app with a small stand-in
// for Supabase (tests/account/server.ts). Unlike the demo tests, the service worker runs here.
const PORT = 4174;
export default defineConfig({
  testDir: 'tests/account',
  timeout: 45_000,
  reporter: [['list']],
  use: {
    baseURL: `http://localhost:${PORT}`, trace: 'retain-on-failure',
    launchOptions: process.env.PW_CHROMIUM_PATH ? { executablePath: process.env.PW_CHROMIUM_PATH } : {},
  },
  projects: [{ name: 'account-phone', use: { ...devices['Pixel 7'] } }],
  webServer: {
    command: `VITE_SUPABASE_URL=http://localhost:${PORT} VITE_SUPABASE_ANON_KEY=test npx vite build --outDir dist-account --emptyOutDir && PORT=${PORT} npx tsx tests/account/server.ts`,
    url: `http://localhost:${PORT}/favicon.png`,
    reuseExistingServer: false,
    timeout: 120_000,
  },
});
