import { act, renderHook } from "@testing-library/react";
import { useLoadNote } from "./useLoadNote";

const loadError = new Error("failed to load");
const note = { id: "b", journalType: "ARTICLE", title: "Note B" };

describe("useLoadNote", () => {
  let calls: {
    fail: () => void;
    reply: (payload: unknown) => void;
    signal?: AbortSignal | null;
  }[] = [];

  beforeEach(() => {
    calls = [];
    window.fetch = jest.fn((_url: unknown, config: RequestInit = {}) => {
      return new Promise<Response>((resolve, reject) => {
        calls.push({
          fail: () => reject(loadError),
          reply: (payload) =>
            resolve({ json: async () => ({ payload }), ok: true } as Response),
          signal: config.signal,
        });
        config.signal?.addEventListener("abort", () => {
          reject(new DOMException("Aborted", "AbortError"));
        });
      });
    }) as typeof window.fetch;
  });

  const renderLoad = () => {
    const onLoad = jest.fn();
    const { result, unmount } = renderHook(() => useLoadNote());
    const load = (id: string) =>
      act(async () => {
        result.current.loadNote(id, onLoad);
      });
    return { load, onLoad, result, unmount };
  };

  it("a replaced request leaves the loading state to the next one", async () => {
    const { load, onLoad, result } = renderLoad();
    await load("a");
    await load("b");
    expect(calls[0].signal?.aborted).toBe(true);
    expect(result.current.isLoadingNote).toBe(true);
    expect(result.current.errorLoadNote).toBeNull();

    await act(async () => calls[1].reply(note));
    expect(result.current.isLoadingNote).toBe(false);
    expect(onLoad).toHaveBeenCalledTimes(1);
    expect(onLoad).toHaveBeenCalledWith(note);
  });

  it("closing the page aborts the request", async () => {
    const { load, onLoad, unmount } = renderLoad();
    await load("a");
    unmount();
    expect(calls[0].signal?.aborted).toBe(true);
    expect(onLoad).not.toHaveBeenCalled();
  });

  it("a new request clears the last one's error", async () => {
    const { load, result } = renderLoad();
    await load("a");
    await act(async () => calls[0].fail());
    expect(result.current.errorLoadNote).toBe(loadError);
    expect(result.current.isLoadingNote).toBe(false);
    await load("b");
    expect(result.current.errorLoadNote).toBeNull();
  });

  it("a reply that isn't a note is an error", async () => {
    const { load, onLoad, result } = renderLoad();
    await load("a");
    await act(async () => calls[0].reply({ title: "No id" }));
    expect(result.current.errorLoadNote).toEqual(expect.any(Error));
    expect(onLoad).not.toHaveBeenCalled();
  });
});
