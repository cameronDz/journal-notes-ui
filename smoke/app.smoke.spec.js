// Loads the minified production bundle (dist/) in a real browser and fails on
// any uncaught error or console error. Jest only exercises unminified source,
// so this is what catches breakage that only exists in the production build
// (minifier, Babel or webpack config, dependency bumps).
/* global URL */
const { test, expect } = require("@playwright/test");

const smokeNote = {
  id: "smoke-test-note",
  journalType: "ARTICLE",
  title: "Smoke Test Article",
  author: "Smoke Author",
  publisher: "Smoke Publisher",
  volumePages: "",
  publishDate: "01/02/2026",
  readDate: "01/03/2026",
  url: "https://example.com/smoke",
  description: "A stubbed note used by the smoke test.",
  tags: ["smoke"],
  comments: ["Stubbed comment."],
  createdDate: "01/03/2026",
  createdTime: "12:00:00",
  _version: "1.0.0",
};

const json = (body) => ({
  status: 200,
  contentType: "application/json",
  body: JSON.stringify(body),
});

// Stub every request that leaves the local server, so a sleeping Heroku dyno
// or a network blip can't make the test flaky.
const isExternal = (url) => url.hostname !== "localhost";

const fulfillExternal = (route) => {
  const { pathname } = new URL(route.request().url());
  if (pathname.endsWith("/object/index")) {
    return route.fulfill(json({ payload: { list: [smokeNote.id] } }));
  }
  if (pathname.endsWith("/objects")) {
    return route.fulfill(json({ payload: { list: [smokeNote] } }));
  }
  if (pathname.endsWith("/token")) {
    return route.fulfill(json({ token: "smoke-test-token" }));
  }
  if (pathname.endsWith(`/object/${smokeNote.id}`)) {
    return route.fulfill(json({ payload: smokeNote }));
  }
  return route.fulfill(json({}));
};

const stubExternalApis = (page) => page.route(isExternal, fulfillExternal);

const pages = ["home", "view", "search", "books", "create-v2"];

test.describe("# Production bundle smoke tests", () => {
  let errors;

  test.beforeEach(async ({ page }) => {
    errors = [];
    page.on("pageerror", (error) => errors.push(`pageerror: ${error.message}`));
    page.on("console", (message) => {
      if (message.type() === "error") {
        errors.push(`console.error: ${message.text()}`);
      }
    });
    await stubExternalApis(page);
  });

  test.afterEach(() => {
    expect(errors, "the page logged errors").toEqual([]);
  });

  for (const name of pages) {
    test(`## renders /#/${name} without errors`, async ({ page }) => {
      await page.goto(`#/${name}`);
      const root = page.locator("#app-anchor-tag");
      await expect(root.locator("*").first()).toBeAttached();
      await expect(root).not.toBeEmpty();
      await page.waitForLoadState("networkidle");
    });
  }

  test("## shows notes from the storage API on /#/view", async ({ page }) => {
    await page.goto("#/view");
    await expect(page.getByText(smokeNote.title).first()).toBeVisible();
  });

  // The V1 and V2 editors read the note id from the URL hash, and fetch the
  // note only once signed in. The token endpoint is stubbed.
  const expectNoteInEditor = async (page, route) => {
    await page.goto(`#/${route}?id=${smokeNote.id}`);
    await page.getByRole("button", { name: "sign-in" }).click();
    await page.getByLabel("Username").fill("smoke-user");
    await page.getByLabel("Password").fill("smoke-password");
    await page.getByTitle("sign in").click();
    await page.getByRole("button", { name: "Close" }).click();
    const titleInput = page.locator(`input[value="${smokeNote.title}"]`);
    await expect(titleInput).toBeVisible();
  };

  for (const route of ["edit-v2", "create-v2", "edit", "clone"]) {
    const name = `## loads the note from /#/${route}?id= into the editor`;
    test(name, async ({ page }) => expectNoteInEditor(page, route));
  }
});
