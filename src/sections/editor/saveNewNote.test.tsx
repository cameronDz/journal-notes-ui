import { fireEvent, screen, waitFor } from "@testing-library/react";
import {
  api,
  clickNav,
  discardChanges,
  hold,
  indexError,
  lastWrite,
  noteError,
  openEditor,
  save,
  saveButton,
  setUpEditorTests,
  titleField,
  typeTitle,
  writePaths,
  writeRequests,
} from "../../testUtils/editorApp";

describe("# Editor: saving a new note", () => {
  setUpEditorTests();

  it("## 01 - a new note is uploaded, then added to the index", async () => {
    const upload = hold();
    api.overrides["POST /upload/"] = [upload.reply];
    await openEditor("#/create-v2");
    typeTitle("New title");
    await save();

    await waitFor(() => expect(writeRequests()).toHaveLength(1));
    const { body, path } = writeRequests()[0];
    expect(path).toBe(`/upload/${body.id}`);
    expect(body.title).toBe("New title");
    expect(api.downloads).toEqual([{ content: body, name: `${body.id}.json` }]);

    expect(saveButton()).toBeDisabled();
    expect(titleField()).toBeDisabled();
    expect(titleField()).toHaveValue("New title");
    screen.getAllByRole("radio").forEach((radio) => {
      expect(radio).toBeDisabled();
    });

    upload.release();
    await waitFor(() => expect(titleField()).toHaveValue(""));
    await waitFor(() => expect(saveButton()).toBeEnabled());
    expect(writePaths()).toEqual([
      `POST /upload/${body.id}`,
      "PUT /update/index",
    ]);
    expect(lastWrite().body).toEqual({ list: ["old-note", body.id] });
    expect(screen.queryByRole("alert")).toBeNull();

    clickNav("view");
    expect(await screen.findAllByText(/New title/)).toHaveLength(1);
  });

  it("## 02 - a failed upload shows an error, and can be retried", async () => {
    const retry = hold();
    api.overrides["POST /upload/"] = [{ status: 500 }, retry.reply];
    await openEditor("#/create-v2");
    typeTitle("New title");
    await save();

    expect(await screen.findByText(noteError)).toBeVisible();
    expect(titleField()).toHaveValue("New title");
    await waitFor(() => expect(saveButton()).toBeEnabled());
    const upload = `POST /upload/${writeRequests()[0].body.id}`;
    expect(writePaths()).toEqual([upload]);

    await save();
    await waitFor(() => expect(writeRequests()).toHaveLength(2));
    expect(screen.queryByText(noteError)).toBeNull();
    retry.release();
    await waitFor(() => expect(titleField()).toHaveValue(""));
    // The first upload may have been stored, and storage refuses to upload an
    // ID it already has, so the retry is an update.
    const { id } = writeRequests()[0].body;
    expect(writePaths()).toEqual([
      upload,
      `PUT /update/${id}`,
      "PUT /update/index",
    ]);
    expect(lastWrite().body).toEqual({ list: ["old-note", id] });
  });

  it("## 03 - resetting the form clears the error and starts a new note", async () => {
    api.overrides["PUT /update/index"] = [{ status: 500 }];
    await openEditor("#/create-v2");
    typeTitle("New title");
    await save();
    await screen.findByText(indexError);

    const reset = screen.getByTitle("Clear note inputs");
    await waitFor(() => expect(reset).toBeEnabled());
    fireEvent.click(reset);
    expect(screen.queryByText(indexError)).toBeNull();
    await waitFor(() => expect(titleField()).toHaveValue(""));

    typeTitle("Another title");
    await save();
    await waitFor(() => expect(titleField()).toHaveValue(""));
    const { body, path } = writeRequests()[2];
    expect(path).toBe(`/upload/${body.id}`);
    expect(body.id).not.toBe(writeRequests()[0].body.id);
  });

  it("## 04 - leaving during the upload is not a failed save", async () => {
    api.overrides["POST /upload/"] = [hold().reply];
    await openEditor("#/create-v2");
    typeTitle("New title");
    await save();
    await waitFor(() => expect(writeRequests()).toHaveLength(1));

    clickNav("view");
    await discardChanges();
    await screen.findByText(/Old title/);
    clickNav("create-v2");
    await waitFor(() => expect(saveButton()).toBeEnabled());
    expect(screen.queryByRole("alert")).toBeNull();
    expect(writeRequests()).toHaveLength(1);
  });
});
