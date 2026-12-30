import { defineConfig, devices } from "@playwright/test";

/**
 * End-to-end tests of the production build (`npm run build` first), served
 * by `wrangler dev` (the local Cloudflare runtime) on port 3428 with the
 * production headers (next.config.ts), so a CSP that blocks the theme script fails the run.
 * They drive the installed Google Chrome (`channel: "chrome"`, also on
 * GitHub's Ubuntu runners), so no browser download is needed.
 *
 * Projects: desktop (1280 × 900, mouse), phone (Pixel 7, touch; tests
 * tagged @phone) and a phone in landscape (812 × 375, touch; @landscape).
 */
export default defineConfig({
  testDir: "e2e",
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? "github" : "list",
  timeout: 60_000,
  use: {
    baseURL: "http://127.0.0.1:3428",
    channel: "chrome",
    trace: "retain-on-failure",
  },
  projects: [
    {
      name: "desktop",
      grepInvert: /@phone|@landscape/,
      use: { ...devices["Desktop Chrome"], channel: "chrome", viewport: { height: 900, width: 1280 } },
    },
    {
      name: "phone",
      grep: /@phone/,
      use: { ...devices["Pixel 7"], channel: "chrome" },
    },
    {
      name: "landscape",
      grep: /@landscape/,
      use: { ...devices["Pixel 7 landscape"], channel: "chrome", viewport: { height: 375, width: 812 } },
    },
  ],
  webServer: {
    command: "npx wrangler dev --port 3428 --ip 127.0.0.1",
    url: "http://127.0.0.1:3428",
    reuseExistingServer: !process.env.CI,
  },
});
