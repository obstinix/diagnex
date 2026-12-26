import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: 'e2e', fullyParallel: true, workers: 6, reporter: [['list']],
  use: { baseURL: 'http://localhost:4195', channel: process.env.PW_CHANNEL, locale: 'en-IN', timezoneId: 'Asia/Kolkata' },
  webServer: { command: 'npm run build && npx vite preview --port 4195 --strictPort', url: 'http://localhost:4195', stdout: 'ignore' },
});
