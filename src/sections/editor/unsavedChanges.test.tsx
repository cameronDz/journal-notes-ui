import { fireEvent, screen, waitFor } from "@testing-library/react";
import {
  clickNav,
  discardChanges,
  openApp,
  openEditor,
  openEditorOfOldNote,
  save,
  setUpEditorTests,
  titleField,
  typeTitle,
} from "../../testUtils/editorApp";

const dialogTitle = "Leave without saving?";
const expectNoDialog = () => expect(screen.queryByText(dialogTitle)).toBeNull();
const unload = () => {
  const event = new Event("beforeunload", { cancelable: true });
  window.dispatchEvent(event);
  return event;
};

describe("# Editor: unsaved changes", () => {
  setUpEditorTests();

  it("## 01 - an unchanged note can be left without a warning", async () => {
    await openEditorOfOldNote();
    fireEvent.focus(titleField());
    fireEvent.blur(titleField());
    expect(unload().defaultPrevented).toBe(false);
    clickNav("view");
    await screen.findByText(/Old title/);
    expectNoDialog();
    expect(window.location.hash).toBe("#/view");
  });

  it("## 02 - leaving a changed note asks first", async () => {
    await openEditorOfOldNote();
    typeTitle("Edited title");
    expect(unload().defaultPrevented).toBe(true);

    clickNav("create-v2");
    fireEvent.click(await screen.findByText("Keep editing"));
    await waitFor(expectNoDialog);
    expect(window.location.hash).toBe("#/edit-v2?id=old-note");
    expect(titleField()).toHaveValue("Edited title");

    clickNav("create-v2");
    await discardChanges();
    await waitFor(() => expect(titleField()).toHaveValue(""));
    expect(window.location.hash).toBe("#/create-v2");
    await waitFor(expectNoDialog);
    expect(unload().defaultPrevented).toBe(false);
  });

  it("## 03 - the browser's Back button asks too", async () => {
    await openApp("#/view");
    clickNav("create-v2");
    typeTitle("New title");
    window.history.back();
    await screen.findByText(dialogTitle);
    await waitFor(() => expect(window.location.hash).toBe("#/create-v2"));
    expect(titleField()).toHaveValue("New title");
    await discardChanges();
    await waitFor(() => expect(window.location.hash).toBe("#/view"));
  });

  it("## 04 - a list entry that isn't added yet counts as a change", async () => {
    await openEditor("#/create-v2");
    fireEvent.change(screen.getByLabelText("Comment"), {
      target: { value: "A long comment" },
    });
    clickNav("view");
    expect(await screen.findByText(dialogTitle)).toBeVisible();
    expect(window.location.hash).toBe("#/create-v2");
  });

  it("## 05 - saving or resetting doesn't ask", async () => {
    await openEditorOfOldNote();
    typeTitle("Edited title");
    fireEvent.click(screen.getByTitle("Clear note inputs"));
    await waitFor(() => expect(window.location.hash).toBe("#/create-v2"));
    await waitFor(() => expect(titleField()).toHaveValue(""));
    expectNoDialog();

    typeTitle("New title");
    await save();
    await waitFor(() => expect(titleField()).toHaveValue(""));
    clickNav("view");
    await screen.findByText(/New title/);
    expectNoDialog();
  });

  it("## 06 - resetting also clears a list entry that isn't added yet", async () => {
    await openEditor("#/create-v2");
    const comment = () => screen.getByLabelText("Comment");
    fireEvent.change(comment(), { target: { value: "A long comment" } });
    fireEvent.click(screen.getByTitle("Clear note inputs"));
    await waitFor(() => expect(comment()).toHaveValue(""));
  });
});
