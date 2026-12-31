import { useCallback } from "react";
import { useNotes } from "./notesContext";
import { baseApiUrl as baseUrl, partialLoadCount } from "../../libs/apiConfig";
import { defaultUniqueArray } from "../../libs/defaults";
import type { Note } from "../../libs/types";

type FetchConfig = { limit?: boolean; signal?: AbortSignal };

const CHUNK_SIZE = 100;
const splitListIntoHundreds = (list: string[] = []) => {
  const chunkList: string[][] = [];
  for (let i = 0; i < list.length; i += CHUNK_SIZE) {
    chunkList.push(list.slice(i, i + CHUNK_SIZE));
  }
  return chunkList;
};

const replaceNote = (notes: Note[], note: Note) => {
  return notes.some(({ id }) => id === note.id)
    ? notes.map((item) => (item.id === note.id ? note : item))
    : [...notes, note];
};

// The notes saved since the last load started: its replies may lack them.
let savedNotes: Note[] = [];

const useNotesActions = () => {
  const {
    setErrorIndex,
    setErrorNotes,
    setIndex,
    setIsLoadedAll,
    setIsLoadingIndex,
    setIsLoadingNotes,
    setNotes,
  } = useNotes();

  const fetchEntireListPayload = useCallback(
    async (index: string[], apiConfig: FetchConfig = {}) => {
      const { signal } = apiConfig;
      const url = `${baseUrl}/objects`;
      const idLists = splitListIntoHundreds(index);
      setErrorNotes(null);
      setIsLoadingNotes(true);
      const notes: Note[] = [];
      const failedIds: string[] = [];
      let failure: unknown = null;
      try {
        for (const ids of idLists) {
          try {
            const response = await window.fetch(url, {
              body: JSON.stringify(ids),
              headers: { "Content-Type": "application/json" },
              method: "POST",
              signal,
            });
            if (!response.ok) {
              throw new Error();
            }
            const data: { payload?: { list?: unknown } | null } | null =
              await response.json();
            // @ts-expect-error -- the list isn't checked (BACKLOG.md). If it
            // isn't iterable, the spread throws and the catch logs it.
            notes.push(...(data?.payload?.list || []));
          } catch (error) {
            if (signal?.aborted) {
              return;
            }
            console.error("Error fetching notes:", { ids, error });
            failedIds.push(...ids);
            failure = error || "GENERAL ERROR";
          }
        }
        setErrorNotes(failure);
        setIsLoadedAll(!apiConfig.limit && !failure);
        const saved = savedNotes;
        setNotes((prev) => {
          const kept = prev.filter(({ id }) => failedIds.includes(id));
          return defaultUniqueArray(
            saved.reduce(replaceNote, [...notes, ...kept]),
          );
        });
      } catch (error) {
        setErrorNotes(error || "GENERAL ERROR");
      } finally {
        setIsLoadingNotes(false);
      }
    },
    [setErrorNotes, setIsLoadedAll, setIsLoadingNotes, setNotes],
  );

  const fetchArticles = useCallback(
    async (apiConfig: FetchConfig = {}) => {
      const { signal } = apiConfig;
      const url = `${baseUrl}/object/index`;
      savedNotes = [];
      setIsLoadingIndex(true);
      try {
        const response = await window.fetch(url, {
          method: "GET",
          headers: { "Content-Type": "application/json" },
          signal,
        });
        if (!response.ok) {
          throw new Error();
        }
        const data: { payload?: { list?: unknown } | null } | null =
          await response.json();
        // @ts-expect-error -- the list isn't checked (BACKLOG.md).
        // defaultUniqueArray turns anything but an array into [].
        const index = defaultUniqueArray<string>(data?.payload?.list);
        let payload = [...index];
        if (apiConfig.limit && payload.length > partialLoadCount) {
          payload = [...payload.slice(-partialLoadCount)];
        }
        fetchEntireListPayload(payload, apiConfig);
        setErrorIndex(null);
        setIndex(index);
      } catch (error) {
        // A load is aborted only to start another, which has already set
        // isLoadingIndex, so leave the state to that one.
        if (signal?.aborted) {
          return;
        }
        setErrorIndex(error || "GENERAL ERROR");
      }
      setIsLoadingIndex(false);
    },
    [fetchEntireListPayload, setErrorIndex, setIndex, setIsLoadingIndex],
  );

  const storeNote = useCallback(
    (note: Note) => {
      savedNotes = [...savedNotes, note];
      setNotes((prev) => defaultUniqueArray(replaceNote(prev, note)));
    },
    [setNotes],
  );

  return { fetchArticles, storeNote };
};

export { useNotesActions };
