import type { Reducer } from "redux";
import { defaultUniqueArray } from "../../libs/defaults";
import type { Note } from "../../libs/types";
import * as types from "./types";
import type { NotesAction } from "./types";

type NotesState = {
  errorIndex: unknown;
  errorNotes: unknown;
  index: string[];
  isLoadedAll?: boolean;
  isLoadingIndex: boolean;
  isLoadingNotes: boolean;
  notes: Note[];
};

const initialState: NotesState = {
  errorIndex: null,
  errorNotes: null,
  index: [],
  isLoadingIndex: false,
  isLoadingNotes: false,
  notes: [],
};

// @ts-expect-error -- the {} fallback for a null state gives newState a partial
// type. Redux never passes null, and the default argument covers undefined.
const reducer: Reducer<NotesState, NotesAction> = (
  state = initialState,
  // @ts-expect-error -- Redux always passes an action, so the null default is
  // never used.
  action = null,
) => {
  let newState;
  switch (action?.type) {
    case types.GET_NOTES_ALL_START:
      newState = { ...(state ? state : {}) };
      newState.errorNotes = null;
      newState.isLoadingNotes = true;
      break;
    case types.GET_NOTES_ALL_SUCCESS:
      newState = { ...(state ? state : {}) };
      newState.errorNotes = null;
      newState.isLoadedAll = action.isLoadedAll;
      newState.notes = defaultUniqueArray(action.notes);
      break;
    case types.GET_NOTES_ALL_ERROR:
      newState = { ...(state ? state : {}) };
      // @ts-expect-error -- the action carries the error as `err`, so this is
      // always "GENERAL ERROR" (docs/known-bugs.md).
      newState.errorNotes = action.error || "GENERAL ERROR";
      break;
    case types.GET_NOTES_ALL_COMPLETED:
      newState = { ...(state ? state : {}) };
      newState.isLoadingNotes = false;
      break;

    case types.GET_NOTE_INDEX_START:
      newState = { ...(state ? state : {}) };
      newState.isLoadingIndex = true;
      break;
    case types.GET_NOTE_INDEX_SUCCESS:
      newState = { ...(state ? state : {}) };
      newState.index = defaultUniqueArray(action.index);
      break;
    case types.GET_NOTE_INDEX_ERROR:
      newState = { ...(state ? state : {}) };
      newState.errorIndex = action.error || "GENERAL ERROR";
      break;
    case types.GET_NOTE_INDEX_COMPLETED:
      newState = { ...(state ? state : {}) };
      newState.isLoadingIndex = false;
      break;

    case types.ADD_NOTE_INDEX_ID:
      newState = { ...(state ? state : {}) };
      newState.index = defaultUniqueArray(action.index);
      break;
    case types.ADD_NOTES_ALL_NOTE:
      newState = { ...(state ? state : {}) };
      newState.notes = defaultUniqueArray(action.notes);
      break;

    default:
      newState = state;
  }
  return newState;
};

export default reducer;
