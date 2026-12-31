import * as _types from "./types";
import type { NotesAction } from "./types";
import type { AppDispatch, AppThunk } from "../store";
import { baseApiUrl as baseUrl, partialLoadCount } from "../../libs/apiConfig";
import { defaultUniqueArray } from "../../libs/defaults";
import type { Note } from "../../libs/types";

type FetchConfig = { limit?: boolean; signal?: AbortSignal };
type EventType =
  typeof _types.GET_NOTES_ALL_START | typeof _types.GET_NOTE_INDEX_START;

const shipEvent = (type: EventType): NotesAction => {
  return { type };
};

const CHUNK_SIZE = 100;
const splitListIntoHundreds = (list: string[] = []) => {
  const chunkList: string[][] = [];
  for (let i = 0; i < list.length; i += CHUNK_SIZE) {
    chunkList.push(list.slice(i, i + CHUNK_SIZE));
  }
  return chunkList;
};

const fetchEntireListPayload = async (
  dispatch: AppDispatch,
  index: string[],
  apiConfig: FetchConfig = {},
) => {
  const { signal } = apiConfig;
  const url = `${baseUrl}/objects`;
  const idLists = splitListIntoHundreds(index);
  dispatch(shipEvent(_types.GET_NOTES_ALL_START));
  const notes: Note[] = [];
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
        // @ts-expect-error -- the list isn't checked to be an array of notes (plan
        // item 5). If it isn't iterable, the spread throws and the catch logs it.
        notes.push(...(data?.payload?.list || []));
      } catch (error) {
        // The finally below still ends the loading state.
        if (signal?.aborted) {
          return;
        }
        console.error("Error fetching notes:", { ids, error });
      }
    }
    dispatch({
      isLoadedAll: !apiConfig.limit,
      notes,
      type: _types.GET_NOTES_ALL_SUCCESS,
    });
  } catch (err) {
    dispatch({ err, type: _types.GET_NOTES_ALL_ERROR });
  } finally {
    dispatch({ type: _types.GET_NOTES_ALL_COMPLETED });
  }
};

const fetchArticles = (
  apiConfig: FetchConfig = {},
): AppThunk<Promise<void>> => {
  return (dispatch) => {
    const { signal } = apiConfig;
    const url = `${baseUrl}/object/index`;
    dispatch(shipEvent(_types.GET_NOTE_INDEX_START));
    return (async () => {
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
        // @ts-expect-error -- the list isn't checked to hold only note IDs (plan
        // item 5). defaultUniqueArray turns anything but an array into [].
        const index = defaultUniqueArray<string>(data?.payload?.list);
        let payload = [...(index || [])];
        if (apiConfig.limit && payload.length > partialLoadCount) {
          payload = [...payload.slice(-partialLoadCount)];
        }
        fetchEntireListPayload(dispatch, payload, apiConfig);
        dispatch({ index, type: _types.GET_NOTE_INDEX_SUCCESS });
      } catch (error) {
        // A load is aborted only to start another, which has already set
        // isLoadingIndex, so leave the state to that one.
        if (signal?.aborted) {
          return;
        }
        dispatch({ error, type: _types.GET_NOTE_INDEX_ERROR });
      }
      dispatch({ type: _types.GET_NOTE_INDEX_COMPLETED });
    })();
  };
};

const refreshIndex = (dispatch: AppDispatch, index: string[]) => {
  return dispatch({ index, type: _types.ADD_NOTE_INDEX_ID });
};

const refreshNotes = (dispatch: AppDispatch, notes: Note[]) => {
  return dispatch({ notes, type: _types.ADD_NOTES_ALL_NOTE });
};

export { fetchArticles, refreshIndex, refreshNotes };
