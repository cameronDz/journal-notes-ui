import { execFileSync } from "node:child_process";
import { mkdirSync } from "node:fs";
import { homedir } from "node:os";
import path from "node:path";

// Runs "aws <args>" and returns what it prints. Throws if the command fails.
const runAws = (args, profile) => {
  try {
    return execFileSync("aws", [...args, "--profile", profile], {
      encoding: "utf8",
      env: { ...process.env, AWS_PAGER: "" },
      maxBuffer: 64 * 1024 * 1024,
      stdio: "pipe",
    });
  } catch (error) {
    if (error.code === "ENOENT") {
      throw new Error("The AWS CLI (aws) isn't on the PATH.", { cause: error });
    }
    const command = args.slice(0, 2).join(" ");
    const reason = error.stderr?.trim() || error.message;
    throw new Error(`aws ${command} failed: ${reason}`, { cause: error });
  }
};

const listObjects = (bucket, profile) => {
  const query =
    "Contents[].{key:Key,etag:ETag,size:Size,lastModified:LastModified}";
  const args = ["s3api", "list-objects-v2", "--bucket", bucket];
  const output = runAws(
    [...args, "--query", query, "--output", "json"],
    profile,
  );
  return JSON.parse(output) ?? [];
};

// --if-match: S3 refuses a write if the object changed since its ETag was read.
const putObject = ({ bucket, etag, file, key, profile }) => {
  const args = ["s3api", "put-object", "--bucket", bucket, "--key", key];
  const body = ["--body", file, "--content-type", "application/json"];
  runAws([...args, ...body, "--if-match", etag], profile);
};

const makeBackupFolder = (name) => {
  const time = new Date().toISOString().slice(0, 19).replaceAll(":", "-");
  const folder = path.join(
    homedir(),
    "journal-notes-backup",
    `${name}-${time}`,
  );
  mkdirSync(folder, { recursive: true });
  return folder;
};

const stop = (message) => {
  console.error(message);
  process.exit(1);
};

export { listObjects, makeBackupFolder, putObject, runAws, stop };
