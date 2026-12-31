import * as _types from "./types";
import type { EditorAction } from "./types";
import type { AppThunk } from "../store";
import { refreshIndex, refreshNotes } from "../notes/actions";
import { defaultEmptyObject } from "../../libs/defaults";
import {
  baseApiUrl as baseApiUrl,
  baseApiConfig as baseConfig,
} from "../../libs/apiConfig";
import { addToIndex, saveNote as sendNote } from "../../libs/saveNote";
import type { SaveRequest, SaveResult } from "../../libs/saveNote";
import type { Note } from "../../libs/types";

type RequestType =
  | typeof _types.CLEAR_EDIT_NOTE
  | typeof _types.CLEAR_UNLISTED_NOTES
  | typeof _types.GET_EDIT_NOTE_START
  | typeof _types.SAVE_NOTE_START;

const startRequestType = (type: RequestType): EditorAction => {
  return { type };
};

const clearNote = (): AppThunk => {
  return (dispatch) => {
    dispatch(startRequestType(_types.CLEAR_EDIT_NOTE));
  };
};

const getNote = (
  id: string,
  config: RequestInit = {},
): AppThunk<Promise<void>> => {
  return (dispatch) => {
    dispatch(startRequestType(_types.GET_EDIT_NOTE_START));
    return (async () => {
      try {
        const url = `${baseApiUrl}/object/${id}`;
        const configuration = { ...baseConfig, ...defaultEmptyObject(config) };
        const response = await window.fetch(url, {
          ...configuration,
          headers: { "Content-Type": "application/json" },
          method: "GET",
        });
        if (!response.ok) {
          throw new Error();
        }
        const data: { payload?: unknown } | null = await response.json();
        const note = data?.payload || null;
        // @ts-expect-error -- the payload isn't checked to be a note (BACKLOG.md).
        dispatch({ note, type: _types.GET_EDIT_NOTE_SUCCESSFUL });
      } catch (error) {
        dispatch({ error, type: _types.GET_EDIT_NOTE_ERROR });
      } finally {
        dispatch({ type: _types.GET_EDIT_NOTE_COMPLETED });
      }
    })();
  };
};

const saveNote = (
  request: Omit<SaveRequest, "token">,
): AppThunk<Promise<SaveResult>> => {
  return async (dispatch, getState) => {
    dispatch(startRequestType(_types.SAVE_NOTE_START));
    try {
      const { token } = getState().auth;
      const result = await sendNote({ ...request, token: token || "" });
      if (result.status === "saved" || result.status === "indexFailed") {
        const { notes } = getState().notes;
        refreshNotes(dispatch, replaceNote(notes, request.note));
      }
      if (result.status === "saved" && result.index) {
        refreshIndex(dispatch, result.index);
      }
      // The editor aborts the signal when it closes, so it can't show the error.
      if (result.status === "indexFailed" && request.signal?.aborted) {
        dispatch({ note: request.note, type: _types.ADD_UNLISTED_NOTE });
      }
      return result;
    } finally {
      dispatch({ type: _types.SAVE_NOTE_COMPLETED });
    }
  };
};

const clearUnlistedNotes = (): EditorAction => {
  return startRequestType(_types.CLEAR_UNLISTED_NOTES);
};

const listUnlistedNotes = (): AppThunk<Promise<void>> => {
  return async (dispatch, getState) => {
    // Each index update replaces the whole index, so this also blocks saving.
    dispatch(startRequestType(_types.SAVE_NOTE_START));
    try {
      const { auth, editor } = getState();
      const ids = editor.unlistedNotes.map(({ id }) => id);
      refreshIndex(dispatch, await addToIndex(ids, auth.token || ""));
      dispatch(clearUnlistedNotes());
    } catch (error) {
      console.error("Error adding notes to the index:", error);
    } finally {
      dispatch({ type: _types.SAVE_NOTE_COMPLETED });
    }
  };
};

const replaceNote = (notes: Note[], note: Note) => {
  return notes.some(({ id }) => id === note.id)
    ? notes.map((item) => (item.id === note.id ? note : item))
    : [...notes, note];
};

export { clearNote, clearUnlistedNotes, getNote, listUnlistedNotes, saveNote };
