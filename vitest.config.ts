import { defineConfig } from "vitest/config";
import path from "node:path";

export default defineConfig({
  test: {
    pool: "forks",
    fileParallelism: false,
    globals: true,
    environment: "node",
    setupFiles: ["./tests/setup.ts"],
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
});
