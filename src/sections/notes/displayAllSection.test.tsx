import { useEffect } from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { Provider } from "react-redux";
import { MemoryRouter } from "react-router";
import type { Note } from "../../libs/types";
import { NotesProvider, useNotes } from "../../state/notes/notesContext";
import { configureStore } from "../../state/store";
import DisplayAllSection from "./displayAllSection";

const notes: Note[] = [
  {
    id: "a",
    journalType: "ARTICLE",
    title: "Note A",
    createdDate: "01/02/2026",
    publishDate: "01/01/2025",
  },
  {
    id: "b",
    journalType: "ARTICLE",
    title: "Note B",
    createdDate: "01/01/2026",
    publishDate: "01/02/2025",
  },
];

const LoadNotes = () => {
  const { setNotes } = useNotes();
  useEffect(() => setNotes(notes), [setNotes]);
  return null;
};

const shownTitles = () =>
  screen.getAllByText(/^Note [AB]$/).map(({ textContent }) => textContent);

describe("the sort order on the search page", () => {
  it.each([
    ["Created Date", "Newest first", "Oldest first", ["Note A", "Note B"]],
    ["Publish Date", "Newest first", "Oldest first", ["Note B", "Note A"]],
    ["Title", "A to Z", "Z to A", ["Note A", "Note B"]],
  ])("%s: the label matches the order", (type, on, off, titles) => {
    render(
      <Provider store={configureStore()}>
        <NotesProvider>
          <LoadNotes />
          <MemoryRouter>
            <DisplayAllSection pageName="search" />
          </MemoryRouter>
        </NotesProvider>
      </Provider>,
    );

    fireEvent.click(screen.getByLabelText(type));
    const orderSwitch = screen.getByLabelText(on);
    expect(orderSwitch).toBeChecked();
    expect(shownTitles()).toEqual(titles);

    fireEvent.click(orderSwitch);
    expect(screen.getByLabelText(off)).not.toBeChecked();
    expect(shownTitles()).toEqual([...titles].reverse());
  });
});
