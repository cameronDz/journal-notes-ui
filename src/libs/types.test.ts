import { journalForms } from "./types";

describe("# journalForms tests", () => {
  // The NONE form has no journal type of its own.
  const forms = Object.entries(journalForms).filter(([key]) => key !== "NONE");

  it.each(forms)(
    "## 01 - %s notes are saved with their own type",
    (key, form) => {
      const input = form.inputs?.find(({ name }) => name === "journalType");
      expect(input?.defaultValue).toBe(key);
    },
  );

  it("## 02 - every form has its own name", () => {
    const names = Object.values(journalForms).map(({ name }) => name);
    expect(new Set(names).size).toBe(names.length);
  });
});
