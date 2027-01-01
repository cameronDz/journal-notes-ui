import { baseApiUrl, disableSave } from "./apiConfig";
import { isString } from "./parseNote";
import type { Note } from "./types";

// A note that storage holds, or may hold, although its save didn't finish. When
// only its id is known, it is uncertain what was stored.
type StoredNote = Note | Pick<Note, "id">;

type SaveRequest = {
  isNew: boolean;
  note: Note;
  // Cancels the note's upload only: once the note is stored, stopping before
  // the index update would leave it unlisted.
  signal?: AbortSignal;
  storedNote?: StoredNote | null;
  token: string;
};

type SaveResult =
  | { status: "saved"; index?: string[] }
  | { status: "aborted" }
  | { status: "noteFailed" }
  | { status: "indexFailed" };

const isSameNote = (note: Note, storedNote?: StoredNote | null) => {
  return JSON.stringify(note) === JSON.stringify(storedNote);
};

const send = async (path: string, config: RequestInit, token = "") => {
  const response = await window.fetch(`${baseApiUrl}${path}`, {
    ...config,
    headers: {
      "Content-Type": "application/json",
      ...(token && { Authorization: `Bearer ${token}` }),
    },
  });
  if (!response.ok) {
    throw new Error(`${path} answered ${response.status}`);
  }
  return response;
};

// The update replaces the whole stored index, so it is built from a list fetched
// just before it, never from one that failed to load or may be out of date.
const addToIndex = async (ids: string[], token: string) => {
  const response = await send("/object/index", {
    cache: "no-store",
    method: "GET",
  });
  const data: { payload?: { list?: unknown } | null } | null =
    await response.json();
  const list = data?.payload?.list;
  if (!Array.isArray(list)) {
    throw new Error("The index has no list");
  }
  // Not filtered: the update would delete whatever is left out.
  const index: unknown[] = [...new Set([...list, ...ids])];
  const body = JSON.stringify({ list: index });
  await send("/update/index", { body, method: "PUT" }, token);
  return index.filter(isString);
};

// To retry after "indexFailed", pass the uploaded note as storedNote. After
// "noteFailed", pass only its id: an update also creates a missing note.
const saveNote = async ({
  isNew,
  note,
  signal,
  storedNote,
  token,
}: SaveRequest): Promise<SaveResult> => {
  if (disableSave || !note.id) {
    return { status: "noteFailed" };
  }
  if (!isSameNote(note, storedNote)) {
    const isUpload = isNew && storedNote?.id !== note.id;
    const path = `/${isUpload ? "upload" : "update"}/${note.id}`;
    const method = isUpload ? "POST" : "PUT";
    try {
      await send(path, { body: JSON.stringify(note), method, signal }, token);
    } catch {
      return { status: signal?.aborted ? "aborted" : "noteFailed" };
    }
  }
  if (!isNew) {
    return { status: "saved" };
  }
  try {
    return { status: "saved", index: await addToIndex([note.id], token) };
  } catch {
    return { status: "indexFailed" };
  }
};

export { addToIndex, isSameNote, saveNote };
export type { SaveRequest, SaveResult, StoredNote };
