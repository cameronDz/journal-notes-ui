// Compares the bucket with the storage API's index, and prints its settings. Only reads.
// Usage: node utils/check-bucket.mjs <bucket> <aws-profile> <api-json-url>
import { listObjects, runAws, stop } from "./aws.mjs";

const [bucket, profile, apiUrl] = process.argv.slice(2);
if (!apiUrl) {
  stop(
    "Usage: node utils/check-bucket.mjs <bucket> <aws-profile> <api-json-url>",
  );
}

const printList = (title, items) => {
  console.log(`\n${title}: ${items.length}`);
  items.forEach((item) => console.log(`  ${item}`));
};

const objects = listObjects(bucket, profile);
const response = await fetch(`${apiUrl}/object/index`);
if (!response.ok) {
  stop(`Couldn't fetch the index: status ${response.status}`);
}
const ids = (await response.json())?.payload?.list;
if (!Array.isArray(ids)) {
  stop("The API's index has no list");
}

const keys = new Set(objects.map(({ key }) => key));
const listedKeys = new Set(ids.map((id) => `${id}.json`));
const unlisted = objects.filter(({ key }) => !listedKeys.has(key));
const missing = ids.filter((id) => !keys.has(`${id}.json`));
const duplicates = ids.filter((id, position) => ids.indexOf(id) !== position);

console.log(`Objects in the bucket: ${objects.length}`);
console.log(`IDs in the index: ${ids.length}`);
printList(
  "In the bucket, not in the index (index.json belongs here)",
  unlisted.map(
    ({ key, size, lastModified }) => `${key}, ${size} bytes, ${lastModified}`,
  ),
);
printList("In the index, not in the bucket", missing);
printList("More than once in the index", duplicates);

const settings = [
  "get-bucket-location",
  "get-public-access-block",
  "get-bucket-ownership-controls",
  "get-bucket-policy-status",
  "get-bucket-acl",
  "get-bucket-versioning",
  "get-bucket-encryption",
];
for (const setting of settings) {
  console.log(`\n[${setting}]`);
  try {
    const args = ["s3api", setting, "--bucket", bucket, "--output", "json"];
    console.log(runAws(args, profile).trim() || "(not set)");
  } catch (error) {
    console.log(error.message);
  }
}
