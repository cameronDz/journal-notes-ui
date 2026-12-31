import { createContext, use, useMemo, useState } from "react";
import type { ReactNode } from "react";
import type { Note } from "../../libs/types";

const useEditorStore = () => {
  const [errorLoadNote, setErrorLoadNote] = useState<unknown>(null);
  const [isLoadingNote, setIsLoadingNote] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [note, setNote] = useState<Note | null>(null);
  // Stored, but missing from the index: its update failed after the user left
  // the editor.
  const [unlistedNotes, setUnlistedNotes] = useState<Note[]>([]);

  return useMemo(
    () => ({
      errorLoadNote,
      isLoadingNote,
      isSaving,
      note,
      setErrorLoadNote,
      setIsLoadingNote,
      setIsSaving,
      setNote,
      setUnlistedNotes,
      unlistedNotes,
    }),
    [errorLoadNote, isLoadingNote, isSaving, note, unlistedNotes],
  );
};

const EditorContext = createContext<ReturnType<typeof useEditorStore> | null>(
  null,
);

type Props = { children: ReactNode };
const EditorProvider = ({ children }: Props) => {
  const editor = useEditorStore();
  return <EditorContext value={editor}>{children}</EditorContext>;
};

const useEditor = () => {
  const editor = use(EditorContext);
  if (!editor) {
    throw new Error("useEditor must be used inside an EditorProvider");
  }
  return editor;
};

export { EditorProvider, useEditor };
export type { Props };
