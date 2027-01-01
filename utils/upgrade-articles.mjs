// Gives articles saved without a type the current ARTICLE format, with --apply.
// Usage: node utils/upgrade-articles.mjs [--apply] <bucket> <aws-profile> [ids-file]
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { parseArgs } from "node:util";
import { listObjects, makeBackupFolder, runAws, stop } from "./aws.mjs";

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: { apply: { type: "boolean", default: false } },
});
const defaultIdsFile = path.join(import.meta.dirname, "untyped-articles.txt");
const [bucket, profile, idsFile = defaultIdsFile] = positionals;
if (!profile) {
  stop(
    "Usage: node utils/upgrade-articles.mjs [--apply] <bucket> <aws-profile> [ids-file]",
  );
}

const [updatedDate, time] = new Date().toISOString().split("T");
const updatedTime = time.split(".")[0];

const renameDate = (entry) => {
  const { createdDate, ...rest } = entry;
  return createdDate === undefined
    ? entry
    : { createDate: createdDate, ...rest };
};

// The fields and their order follow the ARTICLE form in src/libs/types.ts.
const upgrade = (note) => ({
  journalType: "ARTICLE",
  title: "",
  author: "",
  publisher: "",
  volumePages: "",
  publishDate: "",
  readDate: "",
  url: "",
  description: "",
  ...note,
  tags: note.tags,
  comments: note.comments.map(renameDate),
  quotes: note.quotes.map(renameDate),
  definitions: note.definitions ?? [],
  _version: "1.1.1",
  updatedDate,
  updatedTime,
});

const findProblem = (id, note, text, etag) => {
  const checksum = createHash("md5").update(text).digest("hex");
  if (etag !== `"${checksum}"`) {
    return "changed during the download";
  }
  if (note.journalType !== undefined || note.id !== id) {
    return "not an untyped note with this ID";
  }
  const lists = [note.tags, note.comments, note.quotes];
  return lists.every(Array.isArray)
    ? null
    : "tags, comments or quotes isn't a list";
};

const ids = readFileSync(idsFile, "utf8").split(/\s+/).filter(Boolean);
const backup = makeBackupFolder("upgrade");
const before = path.join(backup, "before");
const after = path.join(backup, "after");
mkdirSync(before);
mkdirSync(after);

// Listed before the download, so a later change to a note stops its update.
const objects = listObjects(bucket, profile);
const etags = new Map(objects.map(({ key, etag }) => [key, etag]));

const includes = ids.flatMap((id) => ["--include", `${id}.json`]);
const copy = ["s3", "cp", `s3://${bucket}/`, before, "--recursive"];
runAws([...copy, "--exclude", "*", ...includes, "--only-show-errors"], profile);

const changes = [];
const problems = [];
let doneCount = 0;
for (const id of ids) {
  const key = `${id}.json`;
  const etag = etags.get(key);
  const file = path.join(before, key);
  if (!etag || !existsSync(file)) {
    problems.push(`${id}: not in the bucket`);
    continue;
  }
  const text = readFileSync(file);
  const note = JSON.parse(text);
  if (note.journalType === "ARTICLE") {
    doneCount += 1;
    continue;
  }
  const problem = findProblem(id, note, text, etag);
  if (problem) {
    problems.push(`${id}: ${problem}`);
    continue;
  }
  const newFile = path.join(after, key);
  writeFileSync(newFile, JSON.stringify(upgrade(note)));
  changes.push({ id, key, etag, newFile });
}

console.log(`${changes.length} to upgrade, ${doneCount} already articles`);
console.log(`Backup: ${backup}`);
if (problems.length > 0) {
  stop(`${problems.join("\n")}\nNothing was saved, because of these problems.`);
}

if (values.apply) {
  for (const { id, key, etag, newFile } of changes) {
    // --if-match: S3 refuses if the note changed since it was listed.
    const put = ["s3api", "put-object", "--bucket", bucket, "--key", key];
    const body = ["--body", newFile, "--content-type", "application/json"];
    runAws([...put, ...body, "--if-match", etag], profile);
    console.log(`${id}: updated`);
  }
  console.log(
    `To restore the old notes: aws s3 cp "${before}" "s3://${bucket}/" --recursive --profile ${profile}`,
  );
} else {
  console.log(
    'Nothing was saved. Compare the "before" and "after" folders in the backup, then run again with --apply.',
  );
}
