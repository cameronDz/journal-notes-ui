import { fireEvent, screen, waitFor } from "@testing-library/react";
import {
  api,
  clickNav,
  hold,
  openApp,
  saveButton,
  setUpEditorTests,
  titleField,
} from "../../testUtils/editorApp";

const loadError = "Couldn't load the note.";

describe("Editor: loading a note", () => {
  setUpEditorTests();

  it.each([
    ["fails", { status: 500 }],
    ["has no note", { body: { payload: null } }],
  ])("a load that %s disables the form until a retry", async (_, reply) => {
    const retried = hold();
    api.overrides["GET /object/old-note"] = [reply, retried.reply];
    await openApp("#/edit-v2?id=old-note");
    expect(await screen.findByText(loadError)).toBeVisible();
    expect(saveButton()).toBeDisabled();
    expect(titleField()).toBeDisabled();

    fireEvent.click(screen.getByText("Retry"));
    await waitFor(() => expect(screen.queryByText(loadError)).toBeNull());
    expect(saveButton()).toBeDisabled();

    retried.release({
      body: { payload: { id: "old-note", journalType: "ARTICLE", title: "T" } },
    });
    await waitFor(() => expect(titleField()).toHaveValue("T"));
    expect(saveButton()).toBeEnabled();
  });

  it("the edit page without an ID disables the form", async () => {
    await openApp("#/edit-v2");
    expect(screen.getByText(/no note is open/i)).toBeVisible();
    expect(saveButton()).toBeDisabled();
    expect(titleField()).toBeDisabled();
    screen.getAllByRole("radio").forEach((radio) => {
      expect(radio).toBeDisabled();
    });

    clickNav("create-v2");
    await waitFor(() => expect(saveButton()).toBeEnabled());
    expect(screen.queryByText(/no note is open/i)).toBeNull();
  });

  it("a new note's form doesn't show the last note's error", async () => {
    api.overrides["GET /object/old-note"] = [{ status: 500 }];
    await openApp("#/edit-v2?id=old-note");
    await screen.findByText(loadError);
    clickNav("create-v2");
    await waitFor(() => expect(saveButton()).toBeEnabled());
    expect(screen.queryByText(loadError)).toBeNull();
  });

  it("another note's form stays disabled until that note arrives", async () => {
    const other = hold();
    api.overrides["GET /object/old-note"] = [hold().reply];
    api.overrides["GET /object/other-note"] = [other.reply];
    await openApp("#/edit-v2?id=old-note");
    window.location.hash = "#/edit-v2?id=other-note";
    await waitFor(() =>
      expect(api.calls.map(({ path }) => path)).toContain("/object/other-note"),
    );
    expect(saveButton()).toBeDisabled();
    expect(document.querySelector(".MuiLinearProgress-root")).not.toBeNull();

    other.release({
      body: {
        payload: { id: "other-note", journalType: "ARTICLE", title: "Other" },
      },
    });
    await waitFor(() => expect(titleField()).toHaveValue("Other"));
    expect(saveButton()).toBeEnabled();
  });
});
