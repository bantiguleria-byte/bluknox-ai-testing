import { defineConfig, devices } from '@playwright/test';
import { ENV_CONFIG } from './config/environment';
import { CONSTANTS } from './src/data/constants';

export default defineConfig({
  testDir: './tests',
  testIgnore: ['**/scratch/**', '**/scratch-inspect*', '**/explore*'],
  timeout: ENV_CONFIG.defaultTimeout,
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: 1,
  workers: ENV_CONFIG.workers,
  reporter: [
    ['list'],
    ['html', { open: 'never' }],
    ['json', { outputFile: 'test-results/test-results.json' }],
  ],
  use: {
    baseURL: ENV_CONFIG.baseURL,
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    navigationTimeout: ENV_CONFIG.navigationTimeout,
    actionTimeout: ENV_CONFIG.actionTimeout,
  },
  projects: [
    {
      name: 'setup',
      testMatch: /.*\.setup\.ts/,
    },
    {
      name: 'chromium',
      dependencies: ['setup'],
      use: {
        ...devices['Desktop Chrome'],
        storageState: CONSTANTS.PATHS.STORAGE_STATE,
      },
    },
  ],
});
