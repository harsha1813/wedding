import { defineConfig } from '@playwright/test'

// Smoke-tests the production build, the same files that get deployed.
export default defineConfig({
  testDir: './tests',
  use: { baseURL: 'http://localhost:4173', channel: 'chrome' },
  webServer: {
    command: 'npm run build && npx vite preview --port 4173 --strictPort',
    url: 'http://localhost:4173',
    reuseExistingServer: false,
    timeout: 120_000,
  },
})
