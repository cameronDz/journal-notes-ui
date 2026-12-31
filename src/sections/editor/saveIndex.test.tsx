import { screen, waitFor } from "@testing-library/react";
import {
  api,
  hold,
  indexError,
  noteError,
  openEditor,
  save,
  setUpEditorTests,
  titleField,
  typeTitle,
  writePaths,
  writeRequests,
} from "../../testUtils/editorApp";

describe("# Editor: updating the index", () => {
  setUpEditorTests();

  it("## 01 - after a failed index update, only the index is retried", async () => {
    api.overrides["PUT /update/index"] = [{ status: 500 }];
    await openEditor("#/create-v2");
    typeTitle("New title");
    await save();

    expect(await screen.findByText(indexError)).toBeVisible();
    expect(titleField()).toHaveValue("New title");
    const { id } = writeRequests()[0].body;

    await save();
    await waitFor(() => expect(titleField()).toHaveValue(""));
    expect(screen.queryByText(indexError)).toBeNull();
    expect(writePaths()).toEqual([
      `POST /upload/${id}`,
      "PUT /update/index",
      "PUT /update/index",
    ]);
    expect(api.storedIndex).toEqual(["old-note", id]);
    expect(api.downloads).toHaveLength(1);
  });

  it("## 02 - a note changed after a failed index update is updated, not uploaded again", async () => {
    api.overrides["PUT /update/index"] = [{ status: 500 }];
    await openEditor("#/create-v2");
    typeTitle("New title");
    await save();
    await screen.findByText(indexError);
    const { id } = writeRequests()[0].body;

    // The update may have reached storage although it failed, so going back to
    // the uploaded text must still send the note.
    api.overrides[`PUT /update/${id}`] = [{ status: 500 }];
    typeTitle("Newer title");
    await save();
    expect(await screen.findByText(noteError)).toBeVisible();
    typeTitle("New title");
    await save();

    await waitFor(() => expect(titleField()).toHaveValue(""));
    expect(writePaths()).toEqual([
      `POST /upload/${id}`,
      "PUT /update/index",
      `PUT /update/${id}`,
      `PUT /update/${id}`,
      "PUT /update/index",
    ]);
    expect(writeRequests()[2].body.title).toBe("Newer title");
    expect(writeRequests()[3].body.title).toBe("New title");
    expect(api.downloads).toHaveLength(3);
  });

  it.each([
    ["failed to load", { status: 500 }],
    ["has no list", { body: { payload: null } }],
  ])("## 03 - an index that %s is never written", async (_, reply) => {
    // The first reply is for the app's start, the second for the save.
    api.overrides["GET /object/index"] = [reply, reply];
    await openEditor("#/create-v2");
    typeTitle("New title");
    await save();

    expect(await screen.findByText(indexError)).toBeVisible();
    const { id } = writeRequests()[0].body;
    expect(writePaths()).toEqual([`POST /upload/${id}`]);
    expect(api.storedIndex).toEqual(["old-note"]);

    await save();
    await waitFor(() => expect(titleField()).toHaveValue(""));
    expect(api.storedIndex).toEqual(["old-note", id]);
  });

  it("## 04 - the index is not written from a list that is still loading or out of date", async () => {
    api.overrides["GET /object/index"] = [hold().reply];
    await openEditor("#/create-v2");
    api.storedIndex = ["old-note", "added-on-another-device"];
    typeTitle("New title");
    await save();

    await waitFor(() => expect(titleField()).toHaveValue(""));
    const { id } = writeRequests()[0].body;
    expect(api.storedIndex).toEqual([
      "old-note",
      "added-on-another-device",
      id,
    ]);
  });
});
