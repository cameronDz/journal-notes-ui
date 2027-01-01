import { createHash } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";

const [idsFile, backup] = process.argv.slice(2);
const lines = (file) =>
  readFileSync(file, "utf8")
    .split(/\r?\n/)
    .filter((line) => line.trim());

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

const etags = new Map(
  lines(path.join(backup, "etags.tsv")).map((line) => line.split("\t")),
);
const changes = [];
const problems = [];
let done = 0;
for (const id of lines(idsFile).map((line) => line.trim())) {
  const file = path.join(backup, "before", `${id}.json`);
  const etag = etags.get(`${id}.json`);
  if (!existsSync(file) || !etag) {
    problems.push(`${id}: not in the bucket`);
    continue;
  }
  const text = readFileSync(file);
  const note = JSON.parse(text);
  const isList = (name) => Array.isArray(note[name]);
  if (`"${createHash("md5").update(text).digest("hex")}"` !== etag) {
    problems.push(`${id}: changed during the download`);
  } else if (note.journalType === "ARTICLE") {
    done += 1;
  } else if (note.journalType !== undefined || note.id !== id) {
    problems.push(`${id}: not an untyped note with this ID`);
  } else if (!["tags", "comments", "quotes"].every(isList)) {
    problems.push(`${id}: tags, comments or quotes isn't a list`);
  } else {
    const after = path.join(backup, "after", `${id}.json`);
    writeFileSync(after, JSON.stringify(upgrade(note)));
    changes.push(`${id}\t${etag}\n`);
  }
}
writeFileSync(path.join(backup, "changes.tsv"), changes.join(""));
console.log(`${changes.length} to upgrade, ${done} already articles`);
if (problems.length) {
  console.error(problems.join("\n"));
  process.exitCode = 1;
}
