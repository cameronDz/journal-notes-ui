import type { Note } from "../../libs/types";

export const ADD_UNLISTED_NOTE = "ADD_UNLISTED_NOTE";
export const CLEAR_UNLISTED_NOTES = "CLEAR_UNLISTED_NOTES";

export const CLEAR_EDIT_NOTE = "CLEAR_EDIT_NOTE";

export const GET_EDIT_NOTE_COMPLETED = "GET_EDIT_NOTE_COMPLETED";
export const GET_EDIT_NOTE_ERROR = "GET_EDIT_NOTE_ERROR";
export const GET_EDIT_NOTE_START = "GET_EDIT_NOTE_START";
export const GET_EDIT_NOTE_SUCCESSFUL = "GET_EDIT_NOTE_SUCCESSFUL";

export const SAVE_NOTE_COMPLETED = "SAVE_NOTE_COMPLETED";
export const SAVE_NOTE_START = "SAVE_NOTE_START";

export type EditorAction =
  | { type: typeof ADD_UNLISTED_NOTE; note: Note }
  | { type: typeof CLEAR_UNLISTED_NOTES }
  | { type: typeof CLEAR_EDIT_NOTE }
  | { type: typeof GET_EDIT_NOTE_COMPLETED }
  | { type: typeof GET_EDIT_NOTE_ERROR; error: unknown }
  | { type: typeof GET_EDIT_NOTE_START }
  | { type: typeof GET_EDIT_NOTE_SUCCESSFUL; note: Note | null }
  | { type: typeof SAVE_NOTE_COMPLETED }
  | { type: typeof SAVE_NOTE_START };
