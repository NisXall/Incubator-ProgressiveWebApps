import adapter from '@sveltejs/adapter-static';
import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  plugins: [sveltekit({ adapter: adapter() })],
  // PDF.js alone exceeds the 500 kB default.
  build: { chunkSizeWarningLimit: 1300 },
  test: { include: ['src/**/*.test.ts'], coverage: { include: ['src/lib/find.ts', 'src/lib/dates.ts', 'src/lib/box.ts', 'src/lib/review.ts', 'src/lib/words.ts', 'src/lib/rules.ts'], thresholds: { lines: 90, branches: 90 } } },
});
