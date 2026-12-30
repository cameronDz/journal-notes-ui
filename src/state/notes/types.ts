import type { Note } from "../../libs/types";

export const GET_NOTES_ALL_COMPLETED = "GET_NOTES_ALL_COMPLETED";
export const GET_NOTES_ALL_ERROR = "GET_NOTES_ALL_ERROR";
export const GET_NOTES_ALL_START = "GET_NOTES_ALL_START";
export const GET_NOTES_ALL_SUCCESS = "GET_NOTES_ALL_SUCCESS";

export const GET_NOTE_INDEX_COMPLETED = "GET_NOTE_INDEX_COMPLETED";
export const GET_NOTE_INDEX_ERROR = "GET_NOTE_INDEX_ERROR";
export const GET_NOTE_INDEX_START = "GET_NOTE_INDEX_START";
export const GET_NOTE_INDEX_SUCCESS = "GET_NOTE_INDEX_SUCCESS";

export const ADD_NOTE_INDEX_ID = "ADD_NOTE_INDEX_ID";
export const ADD_NOTES_ALL_NOTE = "ADD_NOTES_ALL_NOTE";

export type NotesAction =
  | { type: typeof GET_NOTES_ALL_COMPLETED }
  | { type: typeof GET_NOTES_ALL_ERROR; err: unknown }
  | { type: typeof GET_NOTES_ALL_START }
  | { type: typeof GET_NOTES_ALL_SUCCESS; isLoadedAll: boolean; notes: Note[] }
  | { type: typeof GET_NOTE_INDEX_COMPLETED }
  | { type: typeof GET_NOTE_INDEX_ERROR; error: unknown }
  | { type: typeof GET_NOTE_INDEX_START }
  | { type: typeof GET_NOTE_INDEX_SUCCESS; index: string[] }
  | { type: typeof ADD_NOTE_INDEX_ID; index: string[] }
  | { type: typeof ADD_NOTES_ALL_NOTE; notes: Note[] };
