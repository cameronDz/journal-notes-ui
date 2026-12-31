import { fireEvent, screen, waitFor, within } from "@testing-library/react";
import {
  api,
  clickNav,
  discardChanges,
  hold,
  lastWrite,
  noteError,
  openEditor,
  openEditorOfOldNote,
  save,
  saveButton,
  setUpEditorTests,
  signIn,
  titleField,
  typeTitle,
  writePaths,
  writeRequests,
} from "../../testUtils/editorApp";

describe("# Editor: saving an edited note, and leaving", () => {
  setUpEditorTests();

  it("## 01 - an edited note replaces the old copy", async () => {
    const update = hold();
    api.overrides["PUT /update/old-note"] = [update.reply];
    await openEditorOfOldNote();
    typeTitle("Edited title");
    await save();

    await waitFor(() => expect(writeRequests()).toHaveLength(1));
    expect(saveButton()).toBeDisabled();
    expect(titleField()).toHaveValue("Edited title");
    expect(window.location.hash).toBe("#/edit-v2?id=old-note");

    update.release();
    await waitFor(() => expect(window.location.hash).toBe("#/create-v2"));
    await waitFor(() => expect(titleField()).toHaveValue(""));
    expect(writePaths()).toEqual(["PUT /update/old-note"]);

    clickNav("view");
    expect(await screen.findAllByText(/Edited title/)).toHaveLength(1);
    expect(screen.queryByText(/Old title/)).toBeNull();
  });

  it("## 02 - a failed edit keeps the text, also after signing in again", async () => {
    api.overrides["PUT /update/old-note"] = [{ status: 401 }];
    await openEditorOfOldNote();
    typeTitle("Edited title");
    await save();
    expect(await screen.findByText(noteError)).toBeVisible();
    expect(window.location.hash).toBe("#/edit-v2?id=old-note");

    clickNav("sign-in");
    const dialog = within(await screen.findByRole("dialog"));
    fireEvent.click(dialog.getByTitle("clear"));
    fireEvent.click(await dialog.findByTitle("Cancel"));
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    await signIn();
    await waitFor(() => expect(saveButton()).toBeEnabled());
    expect(titleField()).toHaveValue("Edited title");

    await save();
    await waitFor(() => expect(window.location.hash).toBe("#/create-v2"));
    expect(lastWrite().body.title).toBe("Edited title");
  });

  it("## 03 - leaving after the upload still adds the note to the index", async () => {
    const indexUpdate = hold();
    api.overrides["PUT /update/index"] = [indexUpdate.reply];
    await openEditor("#/create-v2");
    typeTitle("New title");
    await save();
    await waitFor(() => expect(writeRequests()).toHaveLength(2));

    clickNav("view");
    await discardChanges();
    await screen.findByText(/Old title/);
    clickNav("create-v2");
    expect(saveButton()).toBeDisabled();
    clickNav("view");
    indexUpdate.release();
    expect(await screen.findByText(/New title/)).toBeVisible();
    expect(window.location.hash).toBe("#/view");
  });
});
