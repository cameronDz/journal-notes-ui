import { useCallback } from "react";
import { useDispatch, useStore } from "react-redux";
import { useEditor } from "./editorContext";
import { refreshIndex, refreshNotes } from "../notes/actions";
import type { AppDispatch, RootState } from "../store";
import { baseApiConfig, baseApiUrl } from "../../libs/apiConfig";
import { defaultEmptyObject } from "../../libs/defaults";
import { addToIndex, saveNote as sendNote } from "../../libs/saveNote";
import type { SaveRequest, SaveResult } from "../../libs/saveNote";
import type { Note } from "../../libs/types";

const replaceNote = (notes: Note[], note: Note) => {
  return notes.some(({ id }) => id === note.id)
    ? notes.map((item) => (item.id === note.id ? note : item))
    : [...notes, note];
};

const useEditorActions = () => {
  const {
    setErrorLoadNote,
    setIsLoadingNote,
    setIsSaving,
    setNote,
    setUnlistedNotes,
    unlistedNotes,
  } = useEditor();
  const dispatch = useDispatch<AppDispatch>();
  const store = useStore<RootState>();

  const clearNote = useCallback(() => setNote(null), [setNote]);

  const getNote = useCallback(
    async (id: string, config: RequestInit = {}) => {
      setIsLoadingNote(true);
      try {
        const response = await window.fetch(`${baseApiUrl}/object/${id}`, {
          ...baseApiConfig,
          ...defaultEmptyObject(config),
          headers: { "Content-Type": "application/json" },
          method: "GET",
        });
        if (!response.ok) {
          throw new Error();
        }
        const data: { payload?: unknown } | null = await response.json();
        // @ts-expect-error -- the payload isn't checked to be a note (BACKLOG.md).
        setNote(data?.payload || null);
        setErrorLoadNote(null);
      } catch (error) {
        setNote(null);
        setErrorLoadNote(error || "GENERAL ERROR");
      } finally {
        setIsLoadingNote(false);
      }
    },
    [setErrorLoadNote, setIsLoadingNote, setNote],
  );

  const saveNote = useCallback(
    async (request: Omit<SaveRequest, "token">): Promise<SaveResult> => {
      setIsSaving(true);
      try {
        const { token } = store.getState().auth;
        const result = await sendNote({ ...request, token: token || "" });
        if (result.status === "saved" || result.status === "indexFailed") {
          const { notes } = store.getState().notes;
          refreshNotes(dispatch, replaceNote(notes, request.note));
        }
        if (result.status === "saved" && result.index) {
          refreshIndex(dispatch, result.index);
        }
        // The editor aborts the signal when it closes, so it can't show the error.
        if (result.status === "indexFailed" && request.signal?.aborted) {
          setUnlistedNotes((prev) => [...prev, request.note]);
        }
        return result;
      } finally {
        setIsSaving(false);
      }
    },
    [dispatch, setIsSaving, setUnlistedNotes, store],
  );

  const clearUnlistedNotes = useCallback(
    () => setUnlistedNotes([]),
    [setUnlistedNotes],
  );

  const listUnlistedNotes = useCallback(async () => {
    // Each index update replaces the whole index, so this also blocks saving.
    setIsSaving(true);
    try {
      const { token } = store.getState().auth;
      const ids = unlistedNotes.map(({ id }) => id);
      refreshIndex(dispatch, await addToIndex(ids, token || ""));
      clearUnlistedNotes();
    } catch (error) {
      console.error("Error adding notes to the index:", error);
    } finally {
      setIsSaving(false);
    }
  }, [clearUnlistedNotes, dispatch, setIsSaving, store, unlistedNotes]);

  return {
    clearNote,
    clearUnlistedNotes,
    getNote,
    listUnlistedNotes,
    saveNote,
  };
};

export { useEditorActions };
