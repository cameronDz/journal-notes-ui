import type { ReactNode } from "react";
import { act, renderHook } from "@testing-library/react";
import { AuthProvider } from "../auth/authContext";
import { NotesProvider } from "../notes/notesContext";
import { EditorProvider, useEditor } from "./editorContext";
import { useEditorActions } from "./useEditorActions";

const loadError = new Error("failed to load");
const note = { id: "b", journalType: "ARTICLE", title: "Note B" };
const wrapper = ({ children }: { children: ReactNode }) => (
  <AuthProvider>
    <NotesProvider>
      <EditorProvider>{children}</EditorProvider>
    </NotesProvider>
  </AuthProvider>
);

describe("useEditorActions: getNote", () => {
  let calls: { fail: () => void; reply: (payload: unknown) => void }[] = [];

  beforeEach(() => {
    calls = [];
    window.fetch = jest.fn((_url: unknown, config: RequestInit = {}) => {
      return new Promise<Response>((resolve, reject) => {
        calls.push({
          fail: () => reject(loadError),
          reply: (payload) =>
            resolve({ json: async () => ({ payload }), ok: true } as Response),
        });
        config.signal?.addEventListener("abort", () => {
          reject(new DOMException("Aborted", "AbortError"));
        });
      });
    }) as typeof window.fetch;
  });

  const renderEditor = () => {
    const { result } = renderHook(
      () => ({ ...useEditor(), ...useEditorActions() }),
      { wrapper },
    );
    const load = async (id: string) => {
      const controller = new AbortController();
      const { signal } = controller;
      await act(async () => {
        result.current.getNote(id, { signal });
      });
      return controller;
    };
    return { load, result };
  };

  it("an aborted request leaves the loading state to the next one", async () => {
    const { load, result } = renderEditor();
    const first = await load("a");
    first.abort();
    await load("b");
    expect(result.current.isLoadingNote).toBe(true);
    expect(result.current.errorLoadNote).toBeNull();

    await act(async () => calls[1].reply(note));
    expect(result.current.isLoadingNote).toBe(false);
    expect(result.current.note).toEqual(note);
  });

  it("an aborted request with no other after it ends the loading state", async () => {
    const { load, result } = renderEditor();
    const controller = await load("a");
    await act(async () => controller.abort());
    expect(result.current.isLoadingNote).toBe(false);
    expect(result.current.errorLoadNote).toBeNull();
  });

  it("a new request clears the last one's error", async () => {
    const { load, result } = renderEditor();
    await load("a");
    await act(async () => calls[0].fail());
    expect(result.current.errorLoadNote).toBe(loadError);
    expect(result.current.isLoadingNote).toBe(false);
    await load("b");
    expect(result.current.errorLoadNote).toBeNull();
  });
});
