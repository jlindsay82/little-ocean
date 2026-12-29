import { defineConfig } from 'vitest/config';
export default defineConfig({
  test: {
    include: ['src/**/*.test.{ts,tsx}'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'html', 'lcov'],
      include: ['src/engine/**/*.{ts,tsx}', 'src/pixel/**/*.{ts,tsx}', 'src/App.tsx'],
      exclude: ['**/*.test.*'],
    },
  },
});
