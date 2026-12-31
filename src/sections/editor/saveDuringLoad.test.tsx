import { screen, waitFor } from "@testing-library/react";
import {
  api,
  clickNav,
  hold,
  openEditorOfOldNote,
  save,
  setUpEditorTests,
  typeTitle,
} from "../../testUtils/editorApp";

describe("Editor: saving while the notes load", () => {
  setUpEditorTests();

  it("the saved note is shown when the load ends", async () => {
    const load = hold();
    api.overrides["POST /objects"] = [load.reply];
    await openEditorOfOldNote();
    typeTitle("Edited title");
    await save();
    await waitFor(() => expect(window.location.hash).toBe("#/create-v2"));
    clickNav("view");

    const fetched = {
      id: "old-note",
      journalType: "ARTICLE",
      title: "Old title",
    };
    load.release({ body: { payload: { list: [fetched] } } });
    expect(await screen.findByText(/Edited title/)).toBeVisible();
    expect(screen.queryByText(/Old title/)).toBeNull();
  });
});
