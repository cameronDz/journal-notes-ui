// Renders the whole app against a fake of both APIs, for tests that check what
// the user sees and which requests are sent. These tests are slow, so spread
// them over files, which Jest runs in parallel.
import {
  configure,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import App from "../app";

type Body = Record<string, unknown> & { list?: string[] };
type Call = { body: Body; method: string; path: string };
type Reply = { body?: unknown; status?: number };

const oldNote = {
  id: "old-note",
  journalType: "ARTICLE",
  title: "Old title",
  createdDate: "2026-01-03",
  createdTime: "12:00:00",
  tags: [],
  _version: "1.1.1",
};

// An override answers the requests that start with its "METHOD /path" instead,
// once per reply. A promise holds the request open.
const api = {
  calls: [] as Call[],
  downloads: [] as { content: unknown; name: string }[],
  overrides: {} as Record<string, (Reply | Promise<Reply>)[]>,
  storedIndex: [] as string[],
};

const defaultReply = ({ body, method, path }: Call): Reply => {
  switch (`${method} ${path}`) {
    case "POST /token":
      return { body: { token: "test-token" } };
    case "GET /object/index":
      return { body: { payload: { list: api.storedIndex } } };
    case "POST /objects":
      return { body: { payload: { list: [oldNote] } } };
    case "GET /object/old-note":
      return { body: { payload: oldNote } };
    case "PUT /update/index":
      api.storedIndex = body.list || [];
      return { body: { payload: {} } };
    default:
      return { body: { payload: {} } };
  }
};

const fakeFetch = async (url: unknown, config: RequestInit = {}) => {
  const path = new URL(String(url)).pathname.replace(/^\/json/, "");
  const method = config.method || "GET";
  const call = { body: JSON.parse(String(config.body || "{}")), method, path };
  api.calls.push(call);
  const key = Object.keys(api.overrides).find((name) => {
    return (
      `${method} ${path}`.startsWith(name) && api.overrides[name].length > 0
    );
  });
  const aborted = new Promise<never>((_, reject) => {
    config.signal?.addEventListener("abort", () => {
      reject(new DOMException("Aborted", "AbortError"));
    });
  });
  const override = key ? api.overrides[key].shift() : undefined;
  const reply = await Promise.race([override || defaultReply(call), aborted]);
  const status = reply.status || 200;
  return {
    json: async () => reply.body,
    ok: status < 400,
    status,
  } as Response;
};

const hold = () => {
  let release: (reply: Reply) => void = () => {};
  const reply = new Promise<Reply>((resolve) => {
    release = resolve;
  });
  return { release: () => release({ body: { payload: {} } }), reply };
};

// The requests that write a note or the index, in order.
const writeRequests = () =>
  api.calls.filter(({ method, path }) => {
    return method === "PUT" || path.startsWith("/upload/");
  });
const writePaths = () =>
  writeRequests().map((call) => `${call.method} ${call.path}`);
const lastWrite = () => writeRequests()[writeRequests().length - 1];

const saveButton = () => screen.getByTitle("Save note");
const titleField = () => screen.getByLabelText("Title");
const typeTitle = (value: string) => {
  fireEvent.change(titleField(), { target: { value } });
  fireEvent.blur(titleField());
};
const clickNav = (name: string) => fireEvent.click(screen.getByTitle(name));
// Answers the warning about unsaved changes.
const discardChanges = async () =>
  fireEvent.click(await screen.findByText("Discard changes"));
// The form is enabled a moment after an error shows.
const save = async () => {
  await waitFor(() => expect(saveButton()).toBeEnabled());
  fireEvent.click(saveButton());
};

const signIn = async () => {
  clickNav("sign-in");
  const change = (label: string) =>
    fireEvent.change(screen.getByLabelText(label), { target: { value: "x" } });
  change("Username");
  change("Password");
  fireEvent.click(screen.getByTitle("sign in"));
  fireEvent.click(await screen.findByTitle("Close"));
  await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
};

const openApp = async (hash: string) => {
  window.location.hash = hash;
  render(<App />);
  await signIn();
};

const openEditor = async (hash: string) => {
  await openApp(hash);
  await waitFor(() => expect(saveButton()).toBeEnabled());
};

const openEditorOfOldNote = async () => {
  await openEditor("#/edit-v2?id=old-note");
  await waitFor(() => expect(titleField()).toHaveValue("Old title"));
};

const noteError = /couldn't save the note/i;
const indexError = /note was saved, but/i;

const setUpEditorTests = () => {
  configure({ asyncUtilTimeout: 10_000 });
  jest.setTimeout(60_000);
  beforeEach(() => {
    api.calls = [];
    api.downloads = [];
    api.overrides = {};
    api.storedIndex = ["old-note"];
    window.fetch = jest.fn(fakeFetch) as typeof window.fetch;
    // Saving downloads the note by clicking a link; jsdom can't follow it.
    jest
      .spyOn(HTMLAnchorElement.prototype, "click")
      .mockImplementation(function (this: HTMLAnchorElement) {
        const json = decodeURIComponent(this.href.split(";,")[1]);
        api.downloads.push({ content: JSON.parse(json), name: this.download });
      });
  });
  afterEach(() => jest.restoreAllMocks());
};

export {
  api,
  clickNav,
  discardChanges,
  hold,
  indexError,
  lastWrite,
  noteError,
  openApp,
  openEditor,
  openEditorOfOldNote,
  save,
  saveButton,
  setUpEditorTests,
  signIn,
  titleField,
  typeTitle,
  writePaths,
  writeRequests,
};
