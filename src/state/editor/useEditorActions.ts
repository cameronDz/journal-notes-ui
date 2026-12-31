import { useCallback } from "react";
import { useEditor } from "./editorContext";
import { useAuth } from "../auth/authContext";
import { useNotes } from "../notes/notesContext";
import { useNotesActions } from "../notes/useNotesActions";
import { defaultUniqueArray } from "../../libs/defaults";
import { addToIndex, saveNote as sendNote } from "../../libs/saveNote";
import type { SaveRequest, SaveResult } from "../../libs/saveNote";

const useEditorActions = () => {
  const { setIsSaving, setUnlistedNotes, unlistedNotes } = useEditor();
  const { setIndex } = useNotes();
  const { storeNote } = useNotesActions();
  const { token } = useAuth();

  const saveNote = useCallback(
    async (request: Omit<SaveRequest, "token">): Promise<SaveResult> => {
      setIsSaving(true);
      try {
        const result = await sendNote({ ...request, token: token || "" });
        if (result.status === "saved" || result.status === "indexFailed") {
          storeNote(request.note);
        }
        if (result.status === "saved" && result.index) {
          setIndex(defaultUniqueArray(result.index));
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
    [setIndex, setIsSaving, setUnlistedNotes, storeNote, token],
  );

  const clearUnlistedNotes = useCallback(
    () => setUnlistedNotes([]),
    [setUnlistedNotes],
  );

  const listUnlistedNotes = useCallback(async () => {
    // Each index update replaces the whole index, so this also blocks saving.
    setIsSaving(true);
    try {
      const ids = unlistedNotes.map(({ id }) => id);
      setIndex(defaultUniqueArray(await addToIndex(ids, token || "")));
      clearUnlistedNotes();
    } catch (error) {
      console.error("Error adding notes to the index:", error);
    } finally {
      setIsSaving(false);
    }
  }, [clearUnlistedNotes, setIndex, setIsSaving, token, unlistedNotes]);

  return {
    clearUnlistedNotes,
    listUnlistedNotes,
    saveNote,
  };
};

export { useEditorActions };
