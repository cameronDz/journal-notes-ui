import { useEffect } from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import type { Note } from "../../libs/types";
import { AuthProvider } from "../../state/auth/authContext";
import { NotesProvider, useNotes } from "../../state/notes/notesContext";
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

type PageProps = { list?: Note[]; pageName?: string };
const LoadNotes = ({ list = notes }: PageProps) => {
  const { setNotes } = useNotes();
  useEffect(() => setNotes(list), [list, setNotes]);
  return null;
};

const Page = ({ list, pageName = "search" }: PageProps) => (
  <AuthProvider>
    <NotesProvider>
      <LoadNotes list={list} />
      <MemoryRouter>
        <DisplayAllSection pageName={pageName} />
      </MemoryRouter>
    </NotesProvider>
  </AuthProvider>
);

const shownTitles = () =>
  screen.getAllByText(/^Note [AB]$/).map(({ textContent }) => textContent);

describe("the sort order on the search page", () => {
  it.each([
    ["Created Date", "Newest first", "Oldest first", ["Note A", "Note B"]],
    ["Publish Date", "Newest first", "Oldest first", ["Note B", "Note A"]],
    ["Title", "A to Z", "Z to A", ["Note A", "Note B"]],
  ])("%s: the label matches the order", (type, on, off, titles) => {
    render(<Page />);

    fireEvent.click(screen.getByLabelText(type));
    const orderSwitch = screen.getByLabelText(on);
    expect(orderSwitch).toBeChecked();
    expect(shownTitles()).toEqual(titles);

    fireEvent.click(orderSwitch);
    expect(screen.getByLabelText(off)).not.toBeChecked();
    expect(shownTitles()).toEqual([...titles].reverse());
  });
});

describe("a long list", () => {
  const makeNotes = (count: number): Note[] =>
    Array.from({ length: count }, (_, idx) => ({
      id: `note-${idx}`,
      journalType: "ARTICLE",
      title: `Long ${String(idx).padStart(3, "0")}`,
      createdDate: "01/01/2026",
      tags: idx < 60 ? ["common"] : [],
    }));
  const longList = makeNotes(120);
  const titles = () =>
    screen.queryAllByText(/^Long \d+$/).map(({ textContent }) => textContent);
  const showMore = () => fireEvent.click(screen.getByText("Show more"));

  it.each(["search", "view"])("%s shows 50 more at a time", (pageName) => {
    render(<Page list={longList} pageName={pageName} />);
    expect(titles()).toHaveLength(50);
    expect(screen.getByText("Showing 50 of 120 notes")).toBeVisible();

    showMore();
    expect(titles()).toHaveLength(100);
    showMore();
    expect(new Set(titles()).size).toBe(120);
    expect(screen.queryByText("Show more")).toBeNull();
  });

  it("has no button when all the notes fit", () => {
    render(<Page list={makeNotes(50)} />);
    expect(titles()).toHaveLength(50);
    expect(screen.queryByText("Show more")).toBeNull();
  });

  it("sorts all the notes, and starts again from the first 50", () => {
    render(<Page list={longList} />);
    showMore();
    fireEvent.click(screen.getByLabelText("Title"));
    expect(titles()).toHaveLength(50);
    expect(titles()[0]).toBe("Long 000");

    showMore();
    fireEvent.click(screen.getByLabelText("A to Z"));
    expect(titles()).toHaveLength(50);
    expect(titles()[0]).toBe("Long 119");
  });

  it("counts only the notes that have the chosen tag", () => {
    render(<Page list={longList} />);
    showMore();
    const tags = screen.getByLabelText("Available Tags");
    fireEvent.change(tags, { target: { value: "common" } });
    fireEvent.click(screen.getByText("Add Filter"));
    expect(titles()).toHaveLength(50);
    expect(screen.getByText("Showing 50 of 60 notes")).toBeVisible();
  });

  it("keeps the notes shown when one is added", () => {
    const { rerender } = render(<Page list={longList} />);
    showMore();
    rerender(<Page list={makeNotes(121)} />);
    expect(titles()).toHaveLength(100);
    expect(screen.getByText("Showing 100 of 121 notes")).toBeVisible();
  });

  it("starts from the first 50 on the other page", () => {
    const { rerender } = render(<Page list={longList} />);
    showMore();
    rerender(<Page list={longList} pageName="view" />);
    expect(titles()).toHaveLength(50);
  });
});
