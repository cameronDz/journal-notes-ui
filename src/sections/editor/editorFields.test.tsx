import { fireEvent, screen, waitFor } from "@testing-library/react";
import {
  api,
  lastWrite,
  openEditor,
  openEditorOfOldNote,
  save,
  setUpEditorTests,
  titleField,
  typeTitle,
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

  it("## 02 - another type keeps the fields both forms have", async () => {
    await openEditor("#/create-v2");
    fireEvent.click(screen.getByLabelText("BOOK"));
    await waitFor(() => expect(screen.getByLabelText("Pages")).toBeVisible());
    typeTitle("A book");
    await save();
    await waitFor(() => expect(writeRequests()).toHaveLength(2));
    const { body } = writeRequests()[0];
    expect(body).toMatchObject({
      _version: "1.2.0",
      journalType: "BOOK",
      title: "A book",
    });
    expect(body).not.toHaveProperty("volumePages");
  });

  it("## 03 - changing an edited note's type keeps its title and ID", async () => {
    await openEditorOfOldNote();
    typeTitle("Edited title");
    fireEvent.click(screen.getByLabelText("PAPER"));
    await waitFor(() => expect(screen.getByLabelText("Term")).toBeVisible());
    await save();
    await waitFor(() => expect(writeRequests()).toHaveLength(1));
    expect(lastWrite().body).toMatchObject({
      id: "old-note",
      journalType: "PAPER",
      title: "Edited title",
    });
  });

  it("## 04 - a clone keeps the book, with a new ID and no entries", async () => {
    const book = {
      id: "old-book",
      bookId: "book-id",
      journalType: "BOOK",
      title: "Book title",
      comments: [{ comment: "A comment" }],
      readDate: "2026-01-02",
      createdDate: "2026-01-03",
      tags: ["tag"],
      _version: "1.2.0",
    };
    api.overrides["GET /object/old-book"] = [{ body: { payload: book } }];
    await openEditor("#/create-v2?id=old-book");
    await waitFor(() => expect(titleField()).toHaveValue("Book title"));
    await save();
    await waitFor(() => expect(writeRequests()).toHaveLength(2));
    const { body } = writeRequests()[0];
    expect(body).toMatchObject({
      bookId: "book-id",
      comments: [],
      readDate: "",
      tags: ["tag"],
      title: "Book title",
    });
    expect(body.id).toBeTruthy();
    expect(body.id).not.toBe("old-book");
  });
});
