import { defineConfig, devices } from "@playwright/test";

// Read-only smoke tests against the live PRG site.
// Override target with PRG_BASE_URL, e.g. a local build preview.
// PLAYWRIGHT_CHROMIUM_PATH can point to a system Chromium if the
// Playwright browser download is unavailable.
const baseURL =
  process.env.PRG_BASE_URL ||
  "https://ubaidkhanmixtest-design.github.io/PRG-AI-Recruitment/";

export default defineConfig({
  testDir: "./tests",
  testMatch: "smoke.spec.ts",
  timeout: 60_000,
  expect: { timeout: 15_000 },
  fullyParallel: false,
  retries: 1,
  reporter: [["list"]],
  use: {
    baseURL,
    trace: "retain-on-failure",
    launchOptions: process.env.PLAYWRIGHT_CHROMIUM_PATH
      ? { executablePath: process.env.PLAYWRIGHT_CHROMIUM_PATH }
      : undefined,
  },
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
    },
  ],
});
