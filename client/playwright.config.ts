import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "./e2e",
  timeout: 30_000,
  fullyParallel: false,
  reporter: "list",
  use: {
    baseURL: "http://localhost:5159",
    trace: "on-first-retry",
  },
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
    },
  ],
  webServer: [
    {
      command: "pnpm --filter server dev",
      url: "http://localhost:6979/api/v1/health",
      reuseExistingServer: false,
      cwd: "..",
      env: {
        PORT: "6979",
        CLIENT_ORIGIN: "http://localhost:5159",
        NODE_ENV: "test",
      },
    },
    {
      command: "pnpm --filter client exec vite --port 5159 --strictPort",
      url: "http://localhost:5159",
      reuseExistingServer: false,
      cwd: "..",
      env: {
        VITE_API_PROXY_TARGET: "http://localhost:6979",
      },
    },
  ],
});
