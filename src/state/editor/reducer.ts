import type { Reducer } from "redux";
import type { Note } from "../../libs/types";
import * as types from "./types";
import type { EditorAction } from "./types";

type EditorState = {
  errorLoadNote: unknown;
  errorProcessIndex: unknown;
  errorProcessNote: unknown;
  isLoadingNote: boolean;
  isProcessingIndex: boolean;
  isProcessingNote: boolean;
  note: Note | null;
};

const initialState: EditorState = {
  errorLoadNote: null,
  errorProcessIndex: null,
  errorProcessNote: null,
  isLoadingNote: false,
  isProcessingIndex: false,
  isProcessingNote: false,
  note: null,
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
    /* fetch latest index from data storage */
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

    /* upload a new article data storage */
    case types.UPSERT_NOTE_START:
      newState = { ...(state ? state : {}) };
      newState.isProcessingNote = true;
      break;
    case types.UPSERT_NOTE_SUCCESSFUL:
      newState = { ...(state ? state : {}) };
      newState.errorProcessNote = null;
      break;
    case types.UPSERT_NOTE_ERROR:
      newState = { ...(state ? state : {}) };
      newState.errorProcessNote = action.error || "GENERAL ERROR";
      break;
    case types.UPSERT_NOTE_COMPLETED:
      newState = { ...(state ? state : {}) };
      newState.isProcessingNote = false;
      break;

    /* update index with new article key */
    case types.UPSERT_INDEX_START:
      newState = { ...(state ? state : {}) };
      newState.isProcessingIndex = true;
      break;
    case types.UPSERT_INDEX_SUCCESSFUL:
      newState = { ...(state ? state : {}) };
      newState.errorProcessIndex = null;
      break;
    case types.UPSERT_INDEX_ERROR:
      newState = { ...(state ? state : {}) };
      newState.errorProcessIndex = action.error || "GENERAL ERROR";
      break;
    case types.UPSERT_INDEX_COMPLETED:
      newState = { ...(state ? state : {}) };
      newState.isProcessingIndex = false;
      break;

    default:
      newState = state;
  }
  return newState;
};

export default reducer;
