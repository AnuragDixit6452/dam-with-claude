import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',
    globals: true,
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html'],
      exclude: ['node_modules/', 'prisma/', 'tests/'],
    },
    // Integration tests require TEST_DATABASE_URL — skip them in CI if not set
    setupFiles: ['./tests/setup.js'],
  },
});
