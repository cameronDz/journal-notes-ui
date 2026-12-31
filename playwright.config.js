const { defineConfig } = require("@playwright/test");

const port = Number(process.env.PORT) || 4173;

module.exports = defineConfig({
  testDir: "./smoke",
  snapshotPathTemplate: "{testDir}/__screenshots__/{arg}{ext}",
  expect: { toHaveScreenshot: { maxDiffPixelRatio: 0.002 } },
  forbidOnly: Boolean(process.env.CI),
  retries: 0,
  reporter: process.env.CI ? [["list"], ["github"]] : "list",
  use: {
    baseURL: `http://localhost:${port}/journal-notes-ui/`,
    // The installed Chrome, so Playwright doesn't download a browser.
    channel: "chrome",
    headless: true,
  },
  webServer: {
    command: "node scripts/serve-dist.js",
    url: `http://localhost:${port}/journal-notes-ui/`,
    reuseExistingServer: !process.env.CI,
    env: { PORT: String(port) },
  },
});
