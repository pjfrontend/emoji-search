import {defineConfig, mergeConfig} from 'vitest/config';
import viteConfig from './vite.config';

export default mergeConfig(
  viteConfig,
  defineConfig({
    test: {
      environment: 'jsdom',
      include: ['test/**/*.test.{ts,tsx}'],
      setupFiles: ['test/setup.ts'],
      restoreMocks: true,
      coverage: {
        provider: 'v8',
        include: ['src/**/*.{ts,tsx}'],
        // Static data and type-only declarations have no behaviour to cover.
        exclude: ['src/data/**', 'src/types/**', 'src/**/*.d.ts'],
        reporter: ['text', 'html', 'lcov'],
        thresholds: {statements: 100, branches: 100, functions: 100, lines: 100},
      },
    },
  })
);
