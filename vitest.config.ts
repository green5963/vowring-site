import { defineConfig } from 'vitest/config';

// Unit tests: pure modules and source checks. No build needed.
export default defineConfig({
  test: { include: ['tests/unit/**/*.test.ts'] },
});
