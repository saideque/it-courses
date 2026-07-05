import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    globals: false,
    environment: 'node',
    setupFiles: ['dotenv/config', './tests/setup.ts'],
    // Tests hit a real (cloud Neon) DB; multi-step flows need headroom.
    testTimeout: 30000,
    hookTimeout: 30000,
  },
})
