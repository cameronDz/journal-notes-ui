import { journalTypes } from "./types";
import type { Note } from "./types";

const noteTypes: unknown[] = Object.values(journalTypes).filter(Boolean);

// Checks only what every note needs. The other fields depend on the _version a
// note was saved with, so they may be missing.
const isNote = (value: unknown): value is Note => {
  if (!value || typeof value !== "object") {
    return false;
  }
  const { id, journalType } = value as Record<string, unknown>;
  return (
    !!id &&
    typeof id === "string" &&
    (journalType === undefined || noteTypes.includes(journalType))
  );
};

const isString = (value: unknown) => typeof value === "string";

export { isNote, isString };
