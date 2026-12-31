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
});
