import { fetchArticles } from "./actions";
import { configureStore } from "../store";

type Reply = (value: Response) => void;
type Call = { reply: Reply; signal?: AbortSignal | null };

const json = (list: unknown[]) =>
  ({ json: async () => ({ payload: { list } }), ok: true }) as Response;
const flush = () => new Promise((resolve) => setTimeout(resolve, 0));

describe("# notes actions: aborting fetchArticles", () => {
  let calls: Call[] = [];
  let errorSpy: jest.SpyInstance;

  beforeEach(() => {
    calls = [];
    errorSpy = jest.spyOn(console, "error").mockImplementation(() => {});
    window.fetch = jest.fn((_url: unknown, config: RequestInit = {}) => {
      return new Promise<Response>((resolve, reject) => {
        calls.push({ reply: resolve, signal: config.signal });
        config.signal?.addEventListener("abort", () => {
          reject(new DOMException("Aborted", "AbortError"));
        });
      });
    }) as typeof window.fetch;
  });
  afterEach(() => jest.restoreAllMocks());

  it("## 01 - an aborted index request leaves the state to the next load", async () => {
    const store = configureStore();
    const controller = new AbortController();
    store.dispatch(fetchArticles({ signal: controller.signal }));
    controller.abort();
    store.dispatch(fetchArticles());
    await flush();
    expect(store.getState().notes.errorIndex).toBeNull();
    expect(store.getState().notes.isLoadingIndex).toBe(true);

    calls[1].reply(json(["b"]));
    await flush();
    calls[2].reply(json([{ id: "b" }]));
    await flush();
    const { index, isLoadingIndex, isLoadingNotes, notes } =
      store.getState().notes;
    expect(index).toEqual(["b"]);
    expect(notes).toEqual([{ id: "b" }]);
    expect(isLoadingIndex).toBe(false);
    expect(isLoadingNotes).toBe(false);
  });

  it("## 02 - an aborted notes request stops, and keeps the notes", async () => {
    const store = configureStore();
    const controller = new AbortController();
    store.dispatch(fetchArticles({ signal: controller.signal }));
    const ids = Array.from({ length: 150 }, (_, idx) => `note-${idx}`);
    calls[0].reply(json(ids));
    await flush();
    calls[1].reply(json([{ id: "note-0" }]));
    await flush();
    expect(calls).toHaveLength(3);
    controller.abort();
    await flush();

    const { errorNotes, isLoadedAll, isLoadingNotes, notes } =
      store.getState().notes;
    expect(calls).toHaveLength(3);
    expect(notes).toEqual([]);
    expect(isLoadedAll).toBeFalsy();
    expect(errorNotes).toBeNull();
    expect(isLoadingNotes).toBe(false);
    expect(errorSpy).not.toHaveBeenCalled();
  });

  it("## 03 - a failed batch is skipped, and the others are kept", async () => {
    const store = configureStore();
    store.dispatch(fetchArticles());
    const ids = Array.from({ length: 150 }, (_, idx) => `note-${idx}`);
    calls[0].reply(json(ids));
    await flush();
    calls[1].reply({ ok: false } as Response);
    await flush();
    calls[2].reply(json([{ id: "note-100" }]));
    await flush();
    expect(store.getState().notes.notes).toEqual([{ id: "note-100" }]);
    expect(errorSpy).toHaveBeenCalledTimes(1);
  });
});
