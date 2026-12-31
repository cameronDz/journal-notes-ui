import { isNote } from "./parseNote";

describe("isNote", () => {
  it("accepts a note with only an id and a type", () => {
    expect(isNote({ id: "a", journalType: "BOOK" })).toBe(true);
  });

  it("accepts an old note without a type", () => {
    expect(isNote({ id: "a", title: "Old" })).toBe(true);
  });

  it.each([
    ["nothing", undefined],
    ["null", null],
    ["text", "note"],
    ["a list", []],
    ["no id", { journalType: "BOOK" }],
    ["an empty id", { id: "", journalType: "BOOK" }],
    ["an id that isn't text", { id: 1, journalType: "BOOK" }],
    ["an unknown type", { id: "a", journalType: "OTHER" }],
    ["an empty type", { id: "a", journalType: "" }],
  ])("rejects %s", (_, value) => {
    expect(isNote(value)).toBe(false);
  });
});
