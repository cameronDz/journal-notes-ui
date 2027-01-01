// Backs up notes that aren't in the index and, with --apply, deletes them.
// Usage: node utils/delete-notes.mjs [--apply] <bucket> <aws-profile> <note-id>...
import { readFileSync, statSync } from "node:fs";
import path from "node:path";
import { parseArgs } from "node:util";
import { makeBackupFolder, runAws, stop } from "./aws.mjs";

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: { apply: { type: "boolean", default: false } },
});
const [bucket, profile, ...ids] = positionals;
if (ids.length === 0) {
  stop(
    "Usage: node utils/delete-notes.mjs [--apply] <bucket> <aws-profile> <note-id>...",
  );
}

const noteId = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;
const invalidId = ids.find((id) => !noteId.test(id));
if (invalidId) {
  stop(`Not a note ID: ${invalidId}`);
}

const backup = makeBackupFolder("delete");

const download = (key) => {
  const file = path.join(backup, key);
  const args = ["s3api", "get-object", "--bucket", bucket, "--key", key, file];
  const { ETag } = JSON.parse(runAws([...args, "--output", "json"], profile));
  return { etag: ETag, file };
};

const index = JSON.parse(readFileSync(download("index.json").file, "utf8"));
if (!Array.isArray(index?.list)) {
  stop("index.json has no list");
}
const listedId = ids.find((id) => index.list.includes(id));
if (listedId) {
  stop(`Still in the index, so nothing was deleted: ${listedId}`);
}

for (const id of ids) {
  const key = `${id}.json`;
  const { etag, file } = download(key);
  console.log(`${id}: ${statSync(file).size} bytes, backed up`);
  if (values.apply) {
    // --if-match: S3 refuses if the note changed since it was backed up.
    const args = ["s3api", "delete-object", "--bucket", bucket, "--key", key];
    runAws([...args, "--if-match", etag], profile);
    console.log(`${id}: deleted`);
  }
}

console.log(`\nBackup: ${backup}`);
if (values.apply) {
  const file = path.join(backup, "<id>.json");
  console.log(
    `To restore a note: aws s3 cp "${file}" "s3://${bucket}/<id>.json" --profile ${profile}`,
  );
} else {
  console.log("Nothing was deleted. Run again with --apply to delete.");
}
