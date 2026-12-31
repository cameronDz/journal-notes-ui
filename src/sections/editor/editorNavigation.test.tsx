import { screen, waitFor } from "@testing-library/react";
import {
  api,
  clickNav,
  openEditor,
  openEditorOfOldNote,
  save,
  setUpEditorTests,
  titleField,
  typeTitle,
  writeRequests,
} from "../../testUtils/editorApp";

const otherNote = {
  id: "other-note",
  journalType: "ARTICLE",
  title: "Other title",
  tags: [],
  _version: "1.1.1",
};

describe("# Editor: moving between editor pages", () => {
  setUpEditorTests();

  it("## 01 - going from edit to create empties the form and saves a new note", async () => {
    await openEditorOfOldNote();
    clickNav("create-v2");
    await waitFor(() => expect(titleField()).toHaveValue(""));
    expect(window.location.hash).toBe("#/create-v2");

    typeTitle("New title");
    await save();
    await waitFor(() => expect(writeRequests()).toHaveLength(2));
    const [upload, index] = writeRequests();
    expect(upload.method).toBe("POST");
    expect(upload.body.id).toBeTruthy();
    expect(upload.body.id).not.toBe("old-note");
    expect(upload.path).toBe(`/upload/${upload.body.id}`);
    expect(index.body.list).toEqual(["old-note", upload.body.id]);
  });

  it("## 02 - changing the note in the address loads the other note", async () => {
    api.overrides["GET /object/other-note"] = [
      { body: { payload: otherNote } },
    ];
    await openEditorOfOldNote();
    window.location.hash = "#/edit-v2?id=other-note";
    await waitFor(() => expect(titleField()).toHaveValue("Other title"));
  });

  it("## 03 - going from a clone to a blank note empties the form", async () => {
    await openEditor("#/create-v2?id=old-note");
    await waitFor(() => expect(titleField()).toHaveValue("Old title"));
    window.location.hash = "#/create-v2";
    await waitFor(() => expect(titleField()).toHaveValue(""));
    expect(screen.getByText("Note Review Creator (V2)")).toBeVisible();
  });
});
