// Playwright config variant for Vercel projects with Deployment Protection.
//
// Use this config when your Vercel project has Deployment Protection enabled
// and you need tests to reach protected preview URLs. Generate the bypass
// secret at:
//
//   Vercel Project Settings -> Deployment Protection
//     -> Protection Bypass for Automation
//
// Store the generated value as VERCEL_AUTOMATION_BYPASS_SECRET in GitHub
// Secrets and pass it through to the Playwright job (see
// .github/workflows/e2e-preview.yml for the wiring).
//
// The x-vercel-set-bypass-cookie header makes Vercel set a cookie on the
// first response, so in-test navigations and redirects stay authenticated
// without having to re-send the header on every request.

import { defineConfig, devices } from "@playwright/test";

const isCI = !!process.env.CI;

export default defineConfig({
  testDir: "./tests",
  fullyParallel: true,
  forbidOnly: isCI,
  retries: isCI ? 2 : 0,
  workers: isCI ? 2 : undefined,
  reporter: isCI ? [["html", { open: "never" }], ["github"]] : [["list"]],

  use: {
    baseURL: process.env.BASE_URL ?? "http://localhost:3000",
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
    video: "retain-on-failure",
    extraHTTPHeaders: {
      "x-vercel-protection-bypass":
        process.env.VERCEL_AUTOMATION_BYPASS_SECRET ?? "",
      "x-vercel-set-bypass-cookie": "true",
    },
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
