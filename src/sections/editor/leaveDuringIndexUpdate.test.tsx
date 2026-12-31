import { fireEvent, screen, waitFor } from "@testing-library/react";
import {
  api,
  clickNav,
  discardChanges,
  hold,
  openEditor,
  save,
  setUpEditorTests,
  typeTitle,
  writePaths,
  writeRequests,
} from "../../testUtils/editorApp";

const alertText = /Saved, but not added to the list of notes: "New title"/;

const leaveDuringIndexUpdate = async () => {
  const update = hold();
  api.overrides["PUT /update/index"] = [update.reply];
  await openEditor("#/create-v2");
  typeTitle("New title");
  await save();
  await waitFor(() => expect(writeRequests()).toHaveLength(2));
  clickNav("view");
  await discardChanges();
  await screen.findByText(/Old title/);
  return update;
};

describe("Editor: leaving during the index update", () => {
  setUpEditorTests();

  it("a failure is shown on the next page, and can be retried", async () => {
    jest.spyOn(console, "error").mockImplementation(() => {});
    const update = await leaveDuringIndexUpdate();
    expect(screen.queryByText(alertText)).toBeNull();
    update.release({ status: 500 });
    expect(await screen.findByText(alertText)).toBeVisible();
    const { id } = writeRequests()[0].body;

    const retry = screen.getByText("Retry");
    api.overrides["PUT /update/index"] = [{ status: 500 }];
    await waitFor(() => expect(retry).toBeEnabled());
    fireEvent.click(retry);
    await waitFor(() => expect(writeRequests()).toHaveLength(3));
    await waitFor(() => expect(retry).toBeEnabled());
    expect(screen.getByText(alertText)).toBeVisible();

    fireEvent.click(retry);
    await waitFor(() => expect(screen.queryByText(alertText)).toBeNull());
    expect(writePaths()).toEqual([
      `POST /upload/${id}`,
      "PUT /update/index",
      "PUT /update/index",
      "PUT /update/index",
    ]);
    expect(api.storedIndex).toEqual(["old-note", id]);
  });

  it("the alert can be dismissed", async () => {
    const update = await leaveDuringIndexUpdate();
    update.release({ status: 500 });
    await screen.findByText(alertText);
    fireEvent.click(screen.getByText("Dismiss"));
    await waitFor(() => expect(screen.queryByText(alertText)).toBeNull());
    expect(writeRequests()).toHaveLength(2);
  });

  it("a successful update shows no alert", async () => {
    const update = await leaveDuringIndexUpdate();
    update.release();
    await waitFor(() =>
      expect(document.querySelector(".MuiLinearProgress-root")).toBeNull(),
    );
    expect(screen.queryByRole("alert")).toBeNull();
  });
});
