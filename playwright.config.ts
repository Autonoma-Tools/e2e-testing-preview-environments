// Playwright config for preview-environment E2E.
//
// The baseURL is read from process.env.BASE_URL, so the same config drives
// local dev (http://localhost:3000), staging, and any preview URL injected
// by CI (see .github/workflows/e2e-preview.yml).
//
// If your Vercel project has Deployment Protection enabled, use
// playwright.config.bypass.ts instead -- it adds the x-vercel-protection-bypass
// header so tests can reach protected previews.

import { defineConfig, devices } from "@playwright/test";

const isCI = !!process.env.CI;

export default defineConfig({
  testDir: "./tests",
  fullyParallel: true,
  forbidOnly: isCI,
  // Retry twice on CI to absorb edge-caching warmup flakes. Zero retries
  // locally so you see failures immediately.
  retries: isCI ? 2 : 0,
  workers: isCI ? 2 : undefined,
  reporter: isCI ? [["html", { open: "never" }], ["github"]] : [["list"]],

  use: {
    baseURL: process.env.BASE_URL ?? "http://localhost:3000",
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
    video: "retain-on-failure",
  },

  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
    },
    {
      name: "firefox",
      use: { ...devices["Desktop Firefox"] },
    },
    {
      name: "webkit",
      use: { ...devices["Desktop Safari"] },
    },
  ],
});
