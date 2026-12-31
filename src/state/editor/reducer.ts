import type { Reducer } from "redux";
import type { Note } from "../../libs/types";
import * as types from "./types";
import type { EditorAction } from "./types";

type EditorState = {
  errorLoadNote: unknown;
  isLoadingNote: boolean;
  isSaving: boolean;
  note: Note | null;
  // Stored, but missing from the index: its update failed after the user left
  // the editor.
  unlistedNotes: Note[];
};

const initialState: EditorState = {
  errorLoadNote: null,
  isLoadingNote: false,
  isSaving: false,
  note: null,
  unlistedNotes: [],
};

// @ts-expect-error -- the {} fallback for a null state gives newState a partial
// type. Redux never passes null, and the default argument covers undefined.
const reducer: Reducer<EditorState, EditorAction> = (
  state = initialState,
  // @ts-expect-error -- Redux always passes an action, so the null default is
  // never used.
  action = null,
) => {
  let newState;
  switch (action?.type) {
    case types.CLEAR_EDIT_NOTE:
      newState = { ...(state ? state : {}) };
      newState.note = null;
      break;
    case types.GET_EDIT_NOTE_START:
      newState = { ...(state ? state : {}) };
      newState.isLoadingNote = true;
      break;
    case types.GET_EDIT_NOTE_SUCCESSFUL:
      newState = { ...(state ? state : {}) };
      newState.note = action.note || null;
      newState.errorLoadNote = null;
      break;
    case types.GET_EDIT_NOTE_ERROR:
      newState = { ...(state ? state : {}) };
      newState.note = null;
      newState.errorLoadNote = action.error || "GENERAL ERROR";
      break;
    case types.GET_EDIT_NOTE_COMPLETED:
      newState = { ...(state ? state : {}) };
      newState.isLoadingNote = false;
      break;

    case types.SAVE_NOTE_START:
      newState = { ...(state ? state : {}) };
      newState.isSaving = true;
      break;
    case types.SAVE_NOTE_COMPLETED:
      newState = { ...(state ? state : {}) };
      newState.isSaving = false;
      break;

    case types.ADD_UNLISTED_NOTE:
      newState = { ...(state ? state : {}) };
      newState.unlistedNotes = [...state.unlistedNotes, action.note];
      break;
    case types.CLEAR_UNLISTED_NOTES:
      newState = { ...(state ? state : {}) };
      newState.unlistedNotes = [];
      break;

    default:
      newState = state;
  }
  return newState;
};

export default reducer;
