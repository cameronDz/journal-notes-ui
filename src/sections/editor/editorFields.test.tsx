import { fireEvent, screen, waitFor } from "@testing-library/react";
import {
  lastWrite,
  openEditorOfOldNote,
  save,
  setUpEditorTests,
  writeRequests,
} from "../../testUtils/editorApp";

describe("# Editor: fields", () => {
  setUpEditorTests();

  it("## 01 - a field the stored note lacks can be filled in", async () => {
    await openEditorOfOldNote();
    const author = screen.getByLabelText("Author");
    fireEvent.change(author, { target: { value: "New author" } });
    fireEvent.blur(author);
    await save();
    await waitFor(() => expect(writeRequests()).toHaveLength(1));
    expect(lastWrite().body.author).toBe("New author");
  });
});
