import { journalForms, journalTypes } from "./types";

describe("journalForms tests", () => {
  const forms = Object.entries(journalForms).filter(([key]) => !!key);

  it("every journal type has a form", () => {
    expect(Object.keys(journalForms).sort()).toEqual(
      Object.values(journalTypes).sort(),
    );
  });

  it.each(forms)("%s notes are saved with their own type", (key, form) => {
    const input = form.inputs?.find(({ name }) => name === "journalType");
    expect(input?.defaultValue).toBe(key);
  });

  it("every form has its own name", () => {
    const names = Object.values(journalForms).map(({ name }) => name);
    expect(new Set(names).size).toBe(names.length);
  });
});
