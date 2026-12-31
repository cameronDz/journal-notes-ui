import * as types from "./types";

describe("editor action types tests", () => {
  it.each(Object.entries(types))("%s equals its name", (name, type) => {
    expect(type).toBe(name);
  });
});
