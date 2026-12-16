import { defineConfig } from "vitest/config";

// Separate from vite.config.ts so unit tests don't start the Workers runtime.
export default defineConfig({
  resolve: { alias: { "@": import.meta.dirname } },
  test: {
    include: ["lib/**/*.test.ts", "content/**/*.test.ts"],
    coverage: {
      include: ["lib/**/*.ts"],
      exclude: ["**/*.test.ts", "**/types.ts", "**/index.ts"],
      thresholds: { lines: 100, functions: 100, statements: 100, branches: 100 },
    },
  },
});
