// Shows each note without a type, and saves the type you confirm.
// Usage: node utils/set-note-types.mjs <bucket> <aws-profile>
import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { createInterface } from "node:readline/promises";
import {
  listObjects,
  makeBackupFolder,
  putObject,
  runAws,
  stop,
} from "./aws.mjs";

// require, because import warns that package.json has no "type".
const { journalForms, journalTypes } = createRequire(import.meta.url)(
  "../src/libs/types.ts",
);

const [bucket, profile] = process.argv.slice(2);
if (!profile) {
  stop("Usage: node utils/set-note-types.mjs <bucket> <aws-profile>");
}

const types = Object.values(journalTypes).filter(Boolean);
const emptyValues = { EMPTY_ARRAY: [], EMPTY_DATE: "", EMPTY_STRING: "" };

// The type whose form has the most of the note's fields.
const suggestType = (note) => {
  const countFields = (type) =>
    journalForms[type].inputs.filter(({ name }) => name in note).length;
  return types.reduce((best, type) =>
    countFields(type) > countFields(best) ? type : best,
  );
};

const renameEntryDate = (entry) => {
  if (entry?.createdDate === undefined || "createDate" in entry) {
    return entry;
  }
  const { createdDate, ...rest } = entry;
  return { createDate: createdDate, ...rest };
};

// Gives the note the fields and version of the type's current form. Keeps
// every field it has.
const convertNote = (note, type) => {
  const converted = {};
  for (const { defaultValue, generationType, name } of journalForms[type]
    .inputs) {
    const value = note[name] ?? emptyValues[generationType];
    if (name === "journalType" || name === "_version") {
      converted[name] = defaultValue;
    } else if (value !== undefined) {
      converted[name] = value;
    }
  }
  for (const [name, value] of Object.entries({ ...note, ...converted })) {
    converted[name] = Array.isArray(value) ? value.map(renameEntryDate) : value;
  }
  const [date, time] = new Date().toISOString().split("T");
  converted.updatedDate = date;
  converted.updatedTime = time.split(".")[0];
  return converted;
};

const describeChanges = (note, converted) => {
  const names = Object.keys(converted);
  const added = names.filter((name) => !(name in note));
  const changed = names
    .filter(
      (name) =>
        name in note &&
        JSON.stringify(note[name]) !== JSON.stringify(converted[name]),
    )
    .map((name) =>
      Array.isArray(note[name])
        ? `${name} (only renames createdDate to createDate)`
        : name,
    );
  return [
    `  adds: ${added.join(", ") || "nothing"}`,
    `  changes: ${changed.join(", ") || "nothing"}`,
  ].join("\n");
};

console.log("Downloading the notes...");
const backup = makeBackupFolder("types");
const before = path.join(backup, "before");
const after = path.join(backup, "after");
mkdirSync(before);
mkdirSync(after);

// Listed before the download, so a later change to a note stops its update.
const objects = listObjects(bucket, profile);
runAws(
  ["s3", "cp", `s3://${bucket}/`, before, "--recursive", "--only-show-errors"],
  profile,
);

const untyped = [];
for (const { etag, key } of objects) {
  const text = readFileSync(path.join(before, key));
  const note = JSON.parse(text);
  if (note.id && !note.journalType) {
    const checksum = createHash("md5").update(text).digest("hex");
    if (etag !== `"${checksum}"` || key !== `${note.id}.json`) {
      stop(`${key} changed during the download, or has another note's ID.`);
    }
    untyped.push({ etag, key, note });
  }
}
untyped.sort((a, b) =>
  String(a.note.createdDate).localeCompare(String(b.note.createdDate)),
);
console.log(`Backup of all notes: ${before}`);
console.log(`Notes without a type: ${untyped.length}`);

const readline = createInterface({
  input: process.stdin,
  output: process.stdout,
});
let savedCount = 0;
let skippedCount = 0;
const finish = () => {
  const leftCount = untyped.length - savedCount;
  console.log(
    `\nSaved: ${savedCount}. Skipped: ${skippedCount}. Still without a type: ${leftCount}.`,
  );
  process.exit();
};
readline.on("close", finish);

const askType = async () => {
  types.forEach((type, idx) => console.log(`  ${idx + 1}. ${type}`));
  for (;;) {
    const answer = await readline.question("Number of the type: ");
    const type = types[Number(answer) - 1];
    if (type) {
      return type;
    }
  }
};

// Returns the type you confirm, or null to skip the note.
const confirmType = async (note) => {
  let type = suggestType(note);
  for (;;) {
    console.log(`\nType: ${type}`);
    console.log(describeChanges(note, convertNote(note, type)));
    const answer = await readline.question(
      `Save as ${type}? y = yes, t = other type, s = skip, q = quit: `,
    );
    const choice = answer.trim().toLowerCase();
    if (choice === "y") {
      return type;
    }
    if (choice === "s") {
      return null;
    }
    if (choice === "q") {
      finish();
    }
    if (choice === "t") {
      type = await askType();
    } else {
      console.log("Please answer y, t, s or q.");
    }
  }
};

for (const [position, { etag, key, note }] of untyped.entries()) {
  console.log(`\n${"-".repeat(60)}\nNote ${position + 1} of ${untyped.length}`);
  console.log(JSON.stringify(note, null, 2));
  const type = await confirmType(note);
  if (type) {
    const file = path.join(after, key);
    writeFileSync(file, JSON.stringify(convertNote(note, type)));
    try {
      putObject({ bucket, etag, file, key, profile });
    } catch (error) {
      console.error(
        `Not saved. ${error.message}\nRun the script again to go on.`,
      );
      process.exitCode = 1;
      finish();
    }
    savedCount += 1;
    console.log(`Saved as ${type}.`);
  } else {
    skippedCount += 1;
    console.log("Skipped.");
  }
}
finish();
