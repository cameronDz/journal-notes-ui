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

// Created before smokeNote, so the landing page still shows the article.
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

module.exports = { json, pages, smokeBook, smokeNote, stubExternalApis };
