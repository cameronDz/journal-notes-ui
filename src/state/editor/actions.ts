import * as _types from "./types";
import type { EditorAction } from "./types";
import type { AppThunk } from "../store";
import { refreshIndex, refreshNotes } from "../notes/actions";
import { getFullTimeStampString } from "../../libs/date";
import { defaultEmptyObject, defaultUniqueArray } from "../../libs/defaults";
import {
  baseApiUrl as baseApiUrl,
  baseApiConfig as baseConfig,
  disableSave,
} from "../../libs/apiConfig";
import type { Note } from "../../libs/types";

type RequestType =
  | typeof _types.CLEAR_EDIT_NOTE
  | typeof _types.GET_EDIT_NOTE_START
  | typeof _types.UPSERT_INDEX_START;

const startRequestType = (type: RequestType): EditorAction => {
  return { type };
};

const clearNote = (): AppThunk => {
  return (dispatch) => {
    dispatch(startRequestType(_types.CLEAR_EDIT_NOTE));
  };
};

const getNote = (
  id: string,
  config: RequestInit = {},
): AppThunk<Promise<void>> => {
  return (dispatch) => {
    dispatch(startRequestType(_types.GET_EDIT_NOTE_START));
    return (async () => {
      try {
        const url = `${baseApiUrl}/object/${id}`;
        const configuration = { ...baseConfig, ...defaultEmptyObject(config) };
        const response = await window.fetch(url, {
          ...configuration,
          headers: { "Content-Type": "application/json" },
          method: "GET",
        });
        if (!response.ok) {
          throw new Error();
        }
        const data: { payload?: unknown } | null = await response.json();
        const note = data?.payload || null;
        // @ts-expect-error -- the payload isn't checked to be a note (plan item 5).
        dispatch({ note, type: _types.GET_EDIT_NOTE_SUCCESSFUL });
      } catch (error) {
        dispatch({ error, type: _types.GET_EDIT_NOTE_ERROR });
      } finally {
        dispatch({ type: _types.GET_EDIT_NOTE_COMPLETED });
      }
    })();
  };
};

const upsertIndex = (
  item: string,
  config: RequestInit = {},
): AppThunk<Promise<void>> => {
  return (dispatch, getState) => {
    return (async () => {
      dispatch(startRequestType(_types.UPSERT_INDEX_START));
      try {
        if (disableSave) {
          throw new Error("Saving is disabled");
        }
        const currIndex = defaultUniqueArray(getState().notes?.index);
        const newIndex = defaultUniqueArray([...currIndex, item]);
        const body = { list: newIndex };
        const url = `${baseApiUrl}/update/index`;
        const configuration = { ...baseConfig, ...defaultEmptyObject(config) };
        const auth = `Bearer ${getState().auth.token}`;
        const response = await window.fetch(url, {
          ...configuration,
          body: JSON.stringify(body),
          headers: { Authorization: auth, "Content-Type": "application/json" },
          method: "PUT",
        });
        if (!response.ok) {
          throw new Error();
        }
        const data: { payload?: unknown } | null = await response.json();
        const index = data?.payload || null;
        refreshIndex(dispatch, newIndex);
        dispatch({ index, type: _types.UPSERT_INDEX_SUCCESSFUL });
      } catch (error) {
        dispatch({ error, type: _types.UPSERT_INDEX_ERROR });
      } finally {
        dispatch({ type: _types.UPSERT_INDEX_COMPLETED });
      }
    })();
  };
};

const upsertNote = (
  content: Note,
  isNew = true,
  config: RequestInit = {},
): AppThunk<Promise<void>> => {
  return (dispatch, getState) => {
    return (async () => {
      try {
        const name = content?.id || getFullTimeStampString();
        const url = `${baseApiUrl}/${isNew ? "upload" : "update"}/${name}`;
        const auth = `Bearer ${getState().auth.token}`;
        const configuration = { ...baseConfig, ...defaultEmptyObject(config) };
        const response = await window.fetch(url, {
          ...configuration,
          body: JSON.stringify(content),
          headers: { Authorization: auth, "Content-Type": "application/json" },
          method: isNew ? "POST" : "PUT",
        });
        if (!response.ok) {
          throw new Error();
        }
        const data: { payload?: unknown } | null = await response.json();
        const note = data?.payload || null;
        const currNotes = defaultUniqueArray(getState().notes?.notes);
        const newNotes = [...currNotes, content];
        refreshNotes(dispatch, newNotes);
        dispatch({ note, type: _types.UPSERT_NOTE_SUCCESSFUL });
      } catch (error) {
        dispatch({ error, type: _types.UPSERT_NOTE_ERROR });
      } finally {
        dispatch({ type: _types.UPSERT_NOTE_COMPLETED });
      }
    })();
  };
};

export { clearNote, getNote, upsertIndex, upsertNote };
