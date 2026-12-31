import reducer from "./reducer";
import * as types from "./types";

describe("# notes reducer tests", () => {
  it("## 01 - GET_NOTES_ALL_ERROR keeps the action's error", () => {
    const err = new Error("failed to load notes");
    const state = reducer(undefined, { err, type: types.GET_NOTES_ALL_ERROR });
    expect(state.errorNotes).toBe(err);
  });

  it("## 02 - GET_NOTES_ALL_ERROR without an error gets a general one", () => {
    const err = undefined;
    const state = reducer(undefined, { err, type: types.GET_NOTES_ALL_ERROR });
    expect(state.errorNotes).toBe("GENERAL ERROR");
  });

  it("## 03 - GET_NOTE_INDEX_SUCCESS clears an earlier error", () => {
    const error = new Error("failed to load the index");
    const type = types.GET_NOTE_INDEX_ERROR;
    const failed = reducer(undefined, { error, type });
    expect(failed.errorIndex).toBe(error);
    const index = ["note-id"];
    const loaded = reducer(failed, {
      index,
      type: types.GET_NOTE_INDEX_SUCCESS,
    });
    expect(loaded.errorIndex).toBeNull();
  });
});
