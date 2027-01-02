// Backs up the notes listed in a file and, with --apply, takes them out of the
// index and deletes them. Usage: see the message below.
import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { parseArgs } from "node:util";
import {
  listObjects,
  makeBackupFolder,
  putObject,
  runAws,
  stop,
} from "./aws.mjs";

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: { apply: { type: "boolean", default: false } },
});
const [bucket, profile, idsFile] = positionals;
if (!idsFile) {
  stop(
    "Usage: node utils/delete-notes.mjs [--apply] <bucket> <aws-profile> <ids-file>",
  );
}

const ids = [
  ...new Set(readFileSync(idsFile, "utf8").split(/\s+/).filter(Boolean)),
];
const noteId = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;
const invalidId = ids.find((id) => !noteId.test(id));
if (ids.length === 0 || invalidId) {
  stop(invalidId ? `Not a note ID: ${invalidId}` : `No IDs in ${idsFile}`);
}

const backup = makeBackupFolder("delete");

const download = (key) => {
  const file = path.join(backup, key);
  const args = ["s3api", "get-object", "--bucket", bucket, "--key", key, file];
  const { ETag } = JSON.parse(runAws([...args, "--output", "json"], profile));
  return { etag: ETag, json: JSON.parse(readFileSync(file, "utf8")) };
};

const { etag: indexEtag, json: index } = download("index.json");
if (!Array.isArray(index?.list)) {
  stop("index.json has no list");
}
const storedKeys = new Set(listObjects(bucket, profile).map(({ key }) => key));

const notes = [];
for (const id of ids) {
  const isListed = index.list.includes(id);
  const place = isListed ? "in the index" : "not in the index";
  const key = `${id}.json`;
  if (storedKeys.has(key)) {
    const { etag, json } = download(key);
    notes.push({ etag, id, key });
    console.log(`\n${id} (${place})\n${JSON.stringify(json, null, 2)}`);
  } else {
    console.log(`\n${id} (${place}): no such note in the bucket`);
  }
}

const list = index.list.filter((id) => !ids.includes(id));
const unlistedCount = index.list.length - list.length;
console.log(`\nNotes to delete: ${notes.length}`);
console.log(`IDs to take out of the index: ${unlistedCount}`);
console.log(`Backup: ${backup}`);

if (!values.apply) {
  console.log("Nothing was changed. Run again with --apply to delete.");
  process.exit();
}

// The index first, so that it never lists a note that is gone.
if (unlistedCount > 0) {
  const file = path.join(backup, "new-index.json");
  writeFileSync(file, JSON.stringify({ ...index, list }));
  putObject({ bucket, etag: indexEtag, file, key: "index.json", profile });
  console.log(`\nThe index now lists ${list.length} notes.`);
}
for (const { etag, id, key } of notes) {
  const args = ["s3api", "delete-object", "--bucket", bucket, "--key", key];
  runAws([...args, "--if-match", etag], profile);
  console.log(`${id}: deleted`);
}
