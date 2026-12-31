// Loads the minified production bundle (dist/) in a real browser and fails on
// any uncaught error or console error. Jest only exercises unminified source,
// so this is what catches breakage that only exists in the production build
// (minifier, Babel or webpack config, dependency bumps).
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

// Clone buttons appear only on book cards. Created before smokeNote, so the
// landing page still shows the article.
const smokeBook = {
  id: "smoke-test-book",
  journalType: "BOOK",
  bookId: "smoke-test-book-id",
  title: "Smoke Test Book",
  author: "Smoke Book Author",
  pageCount: "100",
  bookDescription: "A stubbed book used by the smoke test.",
  publisher: "Smoke Book Publisher",
  publishDate: "",
  bookSource: "Library",
  readDate: "01/01/2026",
  readTime: "30",
  startPage: "1",
  endPage: "10",
  readDescription: "Read the first chapter.",
  tags: ["smoke"],
  comments: [],
  createdDate: "01/01/2026",
  createdTime: "12:00:00",
  _version: "1.2.0",
};

const smokeNotes = { [smokeNote.id]: smokeNote, [smokeBook.id]: smokeBook };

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
    const list = Object.keys(smokeNotes);
    return route.fulfill(json({ payload: { list } }));
  }
  if (pathname.endsWith("/objects")) {
    const list = Object.values(smokeNotes);
    return route.fulfill(json({ payload: { list } }));
  }
  if (pathname.endsWith("/token")) {
    return route.fulfill(json({ token: "smoke-test-token" }));
  }
  const id = pathname.match(/\/object\/([^/]+)$/)?.[1];
  if (smokeNotes[id]) {
    return route.fulfill(json({ payload: smokeNotes[id] }));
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

  test("## the landing page without notes shows text, not a card", async ({
    page,
  }) => {
    const fulfillEmpty = (route) =>
      route.fulfill(json({ payload: { list: [] } }));
    await page.route(/\/(object\/index|objects)$/, fulfillEmpty);
    await page.goto("#/home");
    await expect(page.getByText("No articles found to display.")).toBeVisible();
    await expect(page.locator(".MuiCard-root")).toHaveCount(0);
  });

  test("## a book title shows its publish date, if it has one", async ({
    page,
  }) => {
    // JSON.stringify drops the undefined publishDate, as in notes saved before
    // the field existed.
    const oldBook = { ...smokeBook, publishDate: undefined };
    const list = [
      { ...smokeBook, publishDate: "02/03/2020" },
      { ...oldBook, id: "old-book", bookId: "old-book-id", title: "Old Book" },
    ];
    await page.route(/\/objects$/, (route) =>
      route.fulfill(json({ payload: { list } })),
    );
    await page.goto("#/books");
    await expect(page.getByText("February 3, 2020")).toHaveCount(1);
    await expect(page.getByText("Old Book")).toBeVisible();
  });

  test("## the nav icons route to their pages", async ({ page }) => {
    await page.goto("#/home");
    for (const name of ["view", "search", "books", "create-v2", "home"]) {
      await page.getByRole("button", { name, exact: true }).click();
      await expect(page).toHaveURL(new RegExp(`#/${name}$`));
    }
  });

  // The editor reads the note id from the URL hash, and fetches the
  // note only once signed in. The token endpoint is stubbed.
  const signIn = async (page) => {
    await page.getByRole("button", { name: "sign-in" }).click();
    await page.getByLabel("Username").fill("smoke-user");
    await page.getByLabel("Password").fill("smoke-password");
    await page.getByTitle("sign in").click();
    await page.getByRole("button", { name: "Close" }).click();
  };

  const expectTitleInEditor = async (page, title) => {
    await expect(page.locator(`input[value="${title}"]`)).toBeVisible();
  };

  const expectNoteInEditor = async (page, route) => {
    await page.goto(`#/${route}?id=${smokeNote.id}`);
    await signIn(page);
    await expectTitleInEditor(page, smokeNote.title);
  };

  for (const route of ["edit-v2", "create-v2"]) {
    const name = `## loads the note from /#/${route}?id= into the editor`;
    test(name, async ({ page }) => expectNoteInEditor(page, route));
  }

  // Links to the removed V1 editor.
  const legacyRoutes = [
    ["edit", "edit-v2"],
    ["clone", "create-v2"],
  ];

  for (const [from, to] of legacyRoutes) {
    const name = `## /#/${from}?id= redirects to /#/${to}?id= with the note`;
    test(name, async ({ page }) => {
      await expectNoteInEditor(page, from);
      await expect(page).toHaveURL(new RegExp(`#/${to}\\?id=${smokeNote.id}$`));
    });
  }

  test("## /#/create redirects to /#/create-v2", async ({ page }) => {
    await page.goto("#/create");
    await expect(page).toHaveURL(/#\/create-v2$/);
    await expect(page.getByText("Note Review Creator (V2)")).toBeVisible();
  });

  test("## a failed save shows an error and keeps the text", async ({
    page,
  }) => {
    await page.route(/\/upload\//, (route) => route.fulfill({ status: 500 }));
    await page.goto("#/create-v2");
    await signIn(page);
    const title = page.getByLabel("Title", { exact: true });
    await title.fill("Unsaved title");
    await page.getByTitle("Save note").click();
    await expect(page.getByText("Couldn't save the note.")).toBeVisible();
    await expect(title).toHaveValue("Unsaved title");
    await expect(title).toBeEnabled();
    // Chrome logs the stubbed 500 itself. Only that one message is allowed.
    expect(errors).toEqual([
      expect.stringMatching(
        /^console\.error: Failed to load resource: .* status of 500 /,
      ),
    ]);
    errors = [];
  });

  test("## leaving with unsaved text asks first", async ({ page }) => {
    await page.goto("#/view");
    await signIn(page);
    await page.getByRole("button", { name: "create-v2", exact: true }).click();
    const title = page.getByLabel("Title", { exact: true });
    await title.fill("Unsaved title");

    // Reloading shows the browser's own dialog. Dismissing it stays here.
    const browserDialog = page.waitForEvent("dialog");
    const reload = page.evaluate(() => window.location.reload());
    const dialog = await browserDialog;
    expect(dialog.type()).toBe("beforeunload");
    await dialog.dismiss();
    await reload;

    await page.evaluate(() => window.history.back());
    await page.getByRole("button", { name: "Keep editing" }).click();
    await expect(page).toHaveURL(/#\/create-v2$/);
    await expect(title).toHaveValue("Unsaved title");

    await page.evaluate(() => window.history.back());
    await page.getByRole("button", { name: "Discard changes" }).click();
    await expect(page).toHaveURL(/#\/view$/);
    await expect(page.getByText(smokeNote.title).first()).toBeVisible();
  });

  for (const width of [320, 768]) {
    test(`## the pages fit a ${width}px wide screen`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 });
      for (const name of pages) {
        await page.goto(`#/${name}`);
        await page.waitForLoadState("networkidle");
        const pageWidth = await page.evaluate(
          () => document.documentElement.scrollWidth,
        );
        expect(pageWidth, `the width of ${name}`).toBe(width);
      }

      // The created date's switch: the book was created first.
      await page.goto("#/search");
      const titles = page.locator(".MuiCard-root");
      await expect(titles.first()).toContainText(smokeNote.title);
      await page.locator('input[value="checkedCreatedDate"]').click();
      await expect(titles.first()).toContainText(smokeBook.title);
    });
  }

  // The card buttons navigate with a pathname and a search, and the editor
  // then reads the id back out of the URL hash.
  const cardButtons = [
    ["home", "Edit Note V2", "edit-v2", smokeNote],
    ["view", "Edit Note V2", "edit-v2", smokeNote],
    ["books", "Edit Note V2", "edit-v2", smokeBook],
    ["books", "Clone Note V2", "create-v2", smokeBook],
  ];

  for (const [from, button, route, note] of cardButtons) {
    const name = `## "${button}" on /#/${from} opens /#/${route}?id=`;
    test(name, async ({ page }) => {
      await page.goto(`#/${from}`);
      await signIn(page);
      if (from === "books") {
        // The book's arrow is titled "collapse" while its entries are hidden.
        const expand = { name: "collapse", exact: true };
        await page.getByRole("button", expand).first().click();
      }
      const card = page.locator(".MuiCard-root", { hasText: note.title });
      await card.getByRole("button", { name: button, exact: true }).click();
      const url = new RegExp(`#/${route}\\?id=${note.id}$`);
      await expect(page).toHaveURL(url);
      await expectTitleInEditor(page, note.title);
    });
  }
});
