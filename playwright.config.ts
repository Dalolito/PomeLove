import { defineConfig, devices } from '@playwright/test';

// browser checks against the production build and the local database:
// run `npm run build` first. Not part of CI, which has no MySQL
const PORT = 3100;

export default defineConfig({
  testDir: 'e2e',
  fullyParallel: true,
  reporter: 'list',
  use: {
    baseURL: `http://localhost:${PORT}`,
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: {
    command: `npm start -- -p ${PORT}`,
    url: `http://localhost:${PORT}/es`,
    reuseExistingServer: true,
  },
});
