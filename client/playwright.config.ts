import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: "list",
  use: {
    baseURL: "http://localhost:5179",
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
      command: "pnpm --filter server exec tsx src/server.ts",
      url: "http://localhost:6979/api/v1/health",
      env: {
        PORT: "6979",
        CLIENT_ORIGIN: "http://localhost:5179",
      },
      reuseExistingServer: false,
      timeout: 30000,
    },
    {
      command: "pnpm dev --port 5179",
      url: "http://localhost:5179",
      env: {
        VITE_API_TARGET: "http://localhost:6979",
      },
      reuseExistingServer: false,
      timeout: 30000,
    },
  ],
});
