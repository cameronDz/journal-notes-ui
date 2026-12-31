import { useCallback, useEffect, useRef, useState } from "react";
import { baseApiUrl } from "../../libs/apiConfig";
import { isNote } from "../../libs/parseNote";
import type { Note } from "../../libs/types";

const useLoadNote = () => {
  const [errorLoadNote, setErrorLoadNote] = useState<unknown>(null);
  const [isLoadingNote, setIsLoadingNote] = useState(false);
  const abortCtrlRef = useRef<AbortController | null>(null);

  useEffect(() => () => abortCtrlRef.current?.abort(), []);

  // An aborted request leaves the state to the one that replaced it.
  const loadNote = useCallback(
    async (id: string, onLoad: (note: Note) => void) => {
      abortCtrlRef.current?.abort();
      abortCtrlRef.current = new AbortController();
      const { signal } = abortCtrlRef.current;
      setErrorLoadNote(null);
      setIsLoadingNote(true);
      try {
        const response = await window.fetch(`${baseApiUrl}/object/${id}`, {
          headers: { "Content-Type": "application/json" },
          method: "GET",
          signal,
        });
        if (!response.ok) {
          throw new Error();
        }
        const data: { payload?: unknown } | null = await response.json();
        if (signal.aborted) {
          return;
        }
        const payload = data?.payload;
        if (!isNote(payload)) {
          throw new Error("The reply has no note");
        }
        onLoad(payload);
      } catch (error) {
        if (signal.aborted) {
          return;
        }
        setErrorLoadNote(error || "GENERAL ERROR");
      }
      setIsLoadingNote(false);
    },
    [],
  );

  return { errorLoadNote, isLoadingNote, loadNote };
};

export { useLoadNote };
