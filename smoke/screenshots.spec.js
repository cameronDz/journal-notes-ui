const { test, expect } = require("@playwright/test");
const { pages, stubExternalApis } = require("./stubs");

test.describe("Screenshots", () => {
  test.skip(
    process.platform !== "linux",
    "the baselines come from CI, and each system renders text differently",
  );
  test.use({ timezoneId: "UTC" });

  for (const width of [320, 1280]) {
    for (const name of pages) {
      test(`${name} at ${width}px`, async ({ page }) => {
        await page.clock.setFixedTime("2026-01-05T12:00:00Z");
        await page.setViewportSize({ width, height: 800 });
        await stubExternalApis(page);
        await page.goto(`#/${name}`);
        await page.waitForLoadState("networkidle");
        await expect(page).toHaveScreenshot(`${name}-${width}.png`, {
          fullPage: true,
          // The footer shows the version, which changes with every release.
          mask: [page.locator('[class*="appFooterWrapper"]')],
        });
      });
    }
  }
});
