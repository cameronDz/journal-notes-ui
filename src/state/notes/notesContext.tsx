import { createContext, use, useMemo, useState } from "react";
import type { ReactNode } from "react";
import type { Note } from "../../libs/types";

const useNotesStore = () => {
  const [errorIndex, setErrorIndex] = useState<unknown>(null);
  const [errorNotes, setErrorNotes] = useState<unknown>(null);
  const [index, setIndex] = useState<string[]>([]);
  const [isLoadedAll, setIsLoadedAll] = useState(false);
  const [isLoadingIndex, setIsLoadingIndex] = useState(false);
  const [isLoadingNotes, setIsLoadingNotes] = useState(false);
  const [notes, setNotes] = useState<Note[]>([]);

  return useMemo(
    () => ({
      errorIndex,
      errorNotes,
      index,
      isLoadedAll,
      isLoadingIndex,
      isLoadingNotes,
      notes,
      setErrorIndex,
      setErrorNotes,
      setIndex,
      setIsLoadedAll,
      setIsLoadingIndex,
      setIsLoadingNotes,
      setNotes,
    }),
    [
      errorIndex,
      errorNotes,
      index,
      isLoadedAll,
      isLoadingIndex,
      isLoadingNotes,
      notes,
    ],
  );
};

const NotesContext = createContext<ReturnType<typeof useNotesStore> | null>(
  null,
);

type Props = { children: ReactNode };
const NotesProvider = ({ children }: Props) => {
  const notes = useNotesStore();
  return <NotesContext value={notes}>{children}</NotesContext>;
};

const useNotes = () => {
  const notes = use(NotesContext);
  if (!notes) {
    throw new Error("useNotes must be used inside a NotesProvider");
  }
  return notes;
};

export { NotesProvider, useNotes };
export type { Props };
