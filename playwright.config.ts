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
  testMatch: ["smoke.spec.ts", "regression.spec.ts"],
  timeout: 60_000,
  expect: { timeout: 15_000 },
  fullyParallel: false,
  retries: 1,
  reporter: [["list"]],
  use: {
    baseURL,
    trace: "retain-on-failure",
    // This VM reaches the internet through an HTTP(S) proxy (HTTPS_PROXY).
    // Chromium launched by Playwright cannot use that proxy at all (every
    // CONNECT fails with ERR_TUNNEL_CONNECTION_FAILED, even for example.com,
    // while curl works fine), so live-site runs from this VM cannot connect.
    // Run the suite against a local production build instead:
    //   PRG_BASE_URL=http://localhost:3000/PRG-AI-Recruitment/ npx playwright test
    // Localhost needs no proxy, so the proxy is only set for non-local targets.
    // Credentials stay in the env var and are parsed here at runtime —
    // never written into this file.
    proxy: (() => {
      if (/^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?\//.test(baseURL)) return undefined;
      const raw = process.env.HTTPS_PROXY;
      if (!raw) return undefined;
      try {
        const u = new URL(raw);
        return {
          server: `${u.protocol}//${u.hostname}:${u.port}`,
          username: decodeURIComponent(u.username) || undefined,
          password: decodeURIComponent(u.password) || undefined,
          bypass: "localhost,127.0.0.1",
        };
      } catch {
        return { server: raw };
      }
    })(),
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
