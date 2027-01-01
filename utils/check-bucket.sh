#!/usr/bin/env bash
# Compares an S3 bucket of JSON notes with the storage API's index. Read-only.
# Prints names, counts and settings, never the text of a note.
# Usage: check-bucket.sh <bucket> <aws-profile> <api-json-url> <output-dir>
set -uo pipefail
[ $# -eq 4 ] || { echo "Usage: $0 <bucket> <aws-profile> <api-json-url> <output-dir>" >&2; exit 2; }
bucket=$1 profile=$2 api=$3 out=$4
export LC_ALL=C AWS_PAGER=""
mkdir -p "$out"
s3() { aws s3api "$@" --bucket "$bucket" --profile "$profile" 2>&1 | tr -d '\r'; }

aws s3api list-objects-v2 --bucket "$bucket" --profile "$profile" \
  --query 'Contents[].[Key,Size,LastModified,ETag,StorageClass]' --output text \
  | tr -d '\r' > "$out/objects.tsv" || { echo "Could not list the bucket" >&2; exit 1; }
curl -fsS "$api/object/index" > "$out/index.json" || { echo "Could not fetch the index" >&2; exit 1; }
sed 's/.*\[//; s/\].*//' "$out/index.json" | tr ',' '\n' | tr -d '" ' | grep . > "$out/index.txt"
cut -f1 "$out/objects.tsv" | grep '\.json$' | sed 's/\.json$//' | sort > "$out/keys.txt"
sort -u "$out/index.txt" > "$out/index-sorted.txt"

echo "Objects in the bucket: $(wc -l < "$out/objects.tsv"), .json: $(wc -l < "$out/keys.txt")"
echo "IDs in the index: $(wc -l < "$out/index.txt"), different: $(wc -l < "$out/index-sorted.txt")"
echo "--- Objects that are not .json"; grep -v $'\.json\t' "$out/objects.tsv"
echo "--- In the bucket, not in the index (key, bytes, last modified)"
comm -23 "$out/keys.txt" "$out/index-sorted.txt" | while IFS= read -r k; do
  awk -F'\t' -v k="$k.json" '$1==k {print $1, $2, $3}' "$out/objects.tsv"; done
echo "--- In the index, not in the bucket"; comm -13 "$out/keys.txt" "$out/index-sorted.txt"
echo "--- Duplicate IDs in the index"; sort "$out/index.txt" | uniq -d
echo "--- Settings"
for call in get-bucket-location get-public-access-block get-bucket-ownership-controls \
  get-bucket-policy-status get-bucket-acl get-bucket-versioning get-bucket-encryption; do
  echo "[$call]"; s3 "$call" --output json | grep -v '^ *$'
done
