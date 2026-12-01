import { defineConfig } from 'vitest/config';

// Checks on the built site. Run `npm run build` first, with the same SITE_ENV.
export default defineConfig({
  test: { include: ['tests/site/**/*.test.ts'] },
});
