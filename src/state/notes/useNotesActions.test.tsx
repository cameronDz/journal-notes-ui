import { act, renderHook } from "@testing-library/react";
import { NotesProvider, useNotes } from "./notesContext";
import { useNotesActions } from "./useNotesActions";
import type { Note } from "../../libs/types";

type Reply = (value: Response) => void;
type Call = { fail: () => void; reply: Reply; signal?: AbortSignal | null };

const json = (list: unknown[]) =>
  ({ json: async () => ({ payload: { list } }), ok: true }) as Response;
const flush = () =>
  act(() => new Promise<void>((resolve) => setTimeout(resolve, 0)));
const loadError = new Error("failed to load");
const oldNote = (id: string): Note => ({
  id,
  journalType: "ARTICLE",
  title: "Old",
});

const renderNotes = () => {
  const { result } = renderHook(
    () => ({ ...useNotes(), ...useNotesActions() }),
    { wrapper: NotesProvider },
  );
  const load = (config?: Parameters<typeof result.current.fetchArticles>[0]) =>
    act(() => {
      result.current.fetchArticles(config);
    });
  return { load, result };
};

describe("useNotesActions: fetchArticles", () => {
  let calls: Call[] = [];
  let errorSpy: jest.SpyInstance;

  beforeEach(() => {
    calls = [];
    errorSpy = jest.spyOn(console, "error").mockImplementation(() => {});
    window.fetch = jest.fn((_url: unknown, config: RequestInit = {}) => {
      return new Promise<Response>((resolve, reject) => {
        const fail = () => reject(loadError);
        calls.push({ fail, reply: resolve, signal: config.signal });
        config.signal?.addEventListener("abort", () => {
          reject(new DOMException("Aborted", "AbortError"));
        });
      });
    }) as typeof window.fetch;
  });
  afterEach(() => jest.restoreAllMocks());

  it("an aborted index request leaves the state to the next load", async () => {
    const { load, result } = renderNotes();
    const controller = new AbortController();
    load({ signal: controller.signal });
    controller.abort();
    load();
    await flush();
    expect(result.current.errorIndex).toBeNull();
    expect(result.current.isLoadingIndex).toBe(true);

    calls[1].reply(json(["b"]));
    await flush();
    calls[2].reply(json([{ id: "b" }]));
    await flush();
    const { index, isLoadingIndex, isLoadingNotes, notes } = result.current;
    expect(index).toEqual(["b"]);
    expect(notes).toEqual([{ id: "b" }]);
    expect(isLoadingIndex).toBe(false);
    expect(isLoadingNotes).toBe(false);
  });

  it("skips invalid IDs and notes, and keeps the others", async () => {
    const { load, result } = renderNotes();
    load();
    calls[0].reply(json(["a", null, "b"]));
    await flush();
    expect(result.current.index).toEqual(["a", "b"]);

    const untyped = { id: "b", title: "No type" };
    const invalid = [null, { title: "No id" }, { id: "c", journalType: "X" }];
    calls[1].reply(json([oldNote("a"), ...invalid, untyped]));
    await flush();
    expect(result.current.notes).toEqual([oldNote("a"), untyped]);
    expect(result.current.errorNotes).toBeNull();
    expect(errorSpy).toHaveBeenCalledWith("Skipped invalid notes:", invalid);
  });

  it("an aborted notes request stops, and keeps the notes", async () => {
    const { load, result } = renderNotes();
    load({ limit: true });
    calls[0].reply(json(["kept"]));
    await flush();
    calls[1].reply(json([{ id: "kept" }]));
    await flush();

    const controller = new AbortController();
    load({ signal: controller.signal });
    const ids = Array.from({ length: 150 }, (_, idx) => `note-${idx}`);
    calls[2].reply(json(ids));
    await flush();
    calls[3].reply(json([{ id: "note-0" }]));
    await flush();
    expect(calls).toHaveLength(5);
    expect(result.current.isLoadingNotes).toBe(true);
    controller.abort();
    await flush();

    const { errorNotes, isLoadedAll, isLoadingNotes, notes } = result.current;
    expect(calls).toHaveLength(5);
    expect(notes).toEqual([{ id: "kept" }]);
    expect(isLoadedAll).toBe(false);
    expect(errorNotes).toBeNull();
    expect(isLoadingNotes).toBe(false);
    expect(errorSpy).not.toHaveBeenCalled();
  });

  it("a failed batch is reported, and the other notes are kept", async () => {
    const { load, result } = renderNotes();
    act(() => result.current.setNotes([oldNote("note-1"), oldNote("gone")]));
    load();
    const ids = Array.from({ length: 150 }, (_, idx) => `note-${idx}`);
    calls[0].reply(json(ids));
    await flush();
    calls[1].fail();
    await flush();
    calls[2].reply(json([{ id: "note-100" }]));
    await flush();
    expect(result.current.notes).toEqual([
      { id: "note-100" },
      oldNote("note-1"),
    ]);
    expect(result.current.errorNotes).toBe(loadError);
    expect(result.current.isLoadedAll).toBe(false);
    expect(errorSpy).toHaveBeenCalledTimes(1);

    load();
    expect(result.current.isLoadingIndex).toBe(true);
    calls[3].reply(json(["note-1"]));
    await flush();
    calls[4].reply(json([{ id: "note-1" }]));
    await flush();
    expect(result.current.notes).toEqual([{ id: "note-1" }]);
    expect(result.current.errorNotes).toBeNull();
    expect(result.current.isLoadedAll).toBe(true);
  });

  it.each([
    ["the error", loadError, loadError],
    ["a general error if there is none", undefined, "GENERAL ERROR"],
  ])("a failed notes load keeps %s", async (_name, thrown, expected) => {
    // A failed batch is caught, so only an error outside it fails the load.
    errorSpy.mockImplementation(() => {
      throw thrown;
    });
    const { load, result } = renderNotes();
    load();
    calls[0].reply(json(["a"]));
    await flush();
    calls[1].fail();
    await flush();
    expect(result.current.errorNotes).toBe(expected);
    expect(result.current.isLoadingNotes).toBe(false);
  });

  it("notes saved during a load replace what it fetched", async () => {
    const { load, result } = renderNotes();
    load();
    act(() => result.current.storeNote(oldNote("during-index")));
    calls[0].reply(json(["edited"]));
    await flush();
    act(() => result.current.storeNote(oldNote("edited")));
    act(() => result.current.storeNote(oldNote("new")));
    calls[1].reply(json([{ id: "edited", title: "Fetched" }]));
    await flush();
    expect(result.current.notes).toEqual([
      oldNote("edited"),
      oldNote("during-index"),
      oldNote("new"),
    ]);

    load();
    calls[2].reply(json(["edited"]));
    await flush();
    calls[3].reply(json([{ id: "edited", title: "Fetched" }]));
    await flush();
    expect(result.current.notes).toEqual([{ id: "edited", title: "Fetched" }]);
  });

  it("loading the index clears an earlier error", async () => {
    const { load, result } = renderNotes();
    load();
    calls[0].fail();
    await flush();
    expect(result.current.errorIndex).toBe(loadError);
    expect(result.current.isLoadingIndex).toBe(false);

    load();
    calls[1].reply(json(["note-id"]));
    await flush();
    expect(result.current.errorIndex).toBeNull();
    expect(result.current.index).toEqual(["note-id"]);
  });

  it("keeps its identity when the state changes", async () => {
    const { load, result } = renderNotes();
    const { fetchArticles } = result.current;
    load();
    calls[0].reply(json([]));
    await flush();
    expect(result.current.fetchArticles).toBe(fetchArticles);
  });
});
