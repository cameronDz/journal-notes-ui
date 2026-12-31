import * as types from "./types";

describe("# editor action types tests", () => {
  it.each(Object.entries(types))("## 01 - %s equals its name", (name, type) => {
    expect(type).toBe(name);
  });
});
