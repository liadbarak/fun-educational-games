import { defineConfig, devices } from '@playwright/test';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../..', import.meta.url));
const useProduction = process.env.PUZZLETEN_BROWSER_TARGET === 'production';
export const localOrigin = 'http://127.0.0.1:18766';

export default defineConfig({
  testMatch: ['site.spec.js', 'harness.spec.js', 'detection.spec.js'],
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: 0,
  workers: 2,
  timeout: 30_000,
  reporter: [['list'], ['./coverage-reporter.js']],
  use: {
    baseURL: useProduction ? 'https://puzzleten.com' : localOrigin,
    locale: 'en-US',
    timezoneId: 'UTC',
    reducedMotion: 'reduce',
    serviceWorkers: 'block',
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure',
  },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'], viewport: { width: 1280, height: 900 } } },
    { name: 'mobile', use: { ...devices['Pixel 7'], defaultBrowserType: 'chromium' } },
  ],
  webServer: useProduction ? undefined : {
    command: 'python3 -m http.server 18766 --bind 127.0.0.1',
    cwd: root,
    url: localOrigin,
    reuseExistingServer: false,
  },
});
