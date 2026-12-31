import { fireEvent, screen, waitFor } from "@testing-library/react";
import {
  api,
  clickNav,
  openApp,
  setUpEditorTests,
} from "../testUtils/editorApp";

const indexError = "Couldn't load the list of notes.";
const notesError = /^Some notes couldn't be loaded/;

describe("Loading the notes", () => {
  setUpEditorTests();
  beforeEach(() => {
    jest.spyOn(console, "error").mockImplementation(() => {});
  });

  it("a failed index shows an error, and can be retried", async () => {
    api.overrides["GET /object/index"] = [{ status: 500 }];
    await openApp("#/home");
    expect(await screen.findByText(indexError)).toBeVisible();
    expect(
      screen.getByText("Couldn't load the latest articles."),
    ).toBeVisible();
    expect(screen.queryByText("No articles found to display.")).toBeNull();

    fireEvent.click(screen.getByText("Retry"));
    expect(await screen.findByText(/Old title/)).toBeVisible();
    expect(screen.queryByText(indexError)).toBeNull();
  });

  it("a failed load-all keeps the notes, and Retry loads all of them", async () => {
    api.storedIndex = [
      "old-note",
      ...Array.from({ length: 29 }, (_, idx) => `note-${idx}`),
    ];
    const batches = () =>
      api.calls.filter(({ path }) => path === "/objects").map((c) => c.body);
    await openApp("#/view");
    await screen.findByText(/Old title/);
    expect(batches()[0]).toHaveLength(25);

    api.overrides["POST /objects"] = [{ status: 500 }];
    clickNav("load-all");
    expect(await screen.findByText(notesError)).toBeVisible();
    expect(screen.getByText(/Old title/)).toBeVisible();
    expect(screen.getByTitle("load-all")).not.toHaveClass("disabledBtn");

    fireEvent.click(screen.getByText("Retry"));
    await waitFor(() => expect(batches()).toHaveLength(3));
    expect(batches()[2]).toHaveLength(30);
    await waitFor(() => expect(screen.queryByText(notesError)).toBeNull());
    expect(screen.getByTitle("load-all")).toHaveClass("disabledBtn");
  });
});
