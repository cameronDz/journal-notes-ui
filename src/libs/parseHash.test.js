import { parseHash } from "./parseHash";

describe("# parseHash tests", () => {
  it("## 01 - reads the edit id with the editor's key", () => {
    expect(parseHash("#/edit-v2?id=abc-123")).toEqual({
      "/edit-v2?id": "abc-123",
    });
  });

  it("## 02 - reads the clone and legacy clone keys", () => {
    expect(parseHash("#/create-v2?id=abc")["/create-v2?id"]).toBe("abc");
    expect(parseHash("#/clone?id=abc")["/clone?id"]).toBe("abc");
    expect(parseHash("#/edit?id=abc")["/edit?id"]).toBe("abc");
  });

  it("## 03 - decodes encoded values", () => {
    expect(parseHash("#/edit-v2?id=a%20b")["/edit-v2?id"]).toBe("a b");
  });

  it("## 04 - a route with no query has no id key", () => {
    expect(parseHash("#/create-v2")["/create-v2?id"]).toBeUndefined();
  });

  it("## 05 - empty, missing or non-string hash returns an empty object", () => {
    expect(parseHash("")).toEqual({});
    expect(parseHash(undefined)).toEqual({});
    expect(parseHash(null)).toEqual({});
  });
});
