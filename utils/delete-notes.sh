#!/usr/bin/env bash
# Backs up notes from the S3 bucket and, with --apply, deletes them.
# Refuses a note that the index lists: the app would fail to load it.
# Usage: utils/delete-notes.sh [--apply] <bucket> <aws-profile> <note-id>...
set -euo pipefail

apply=false
if [ "${1:-}" = "--apply" ]; then apply=true; shift; fi
if [ $# -lt 3 ]; then
  echo "Usage: $0 [--apply] <bucket> <aws-profile> <note-id>..." >&2
  exit 2
fi
bucket=$1 profile=$2
shift 2
export AWS_PAGER=""
backup="$HOME/journal-notes-backup/delete-$(date +%Y%m%d-%H%M%S)"
mkdir -p "$backup"
s3api() { aws s3api "$@" --bucket "$bucket" --profile "$profile"; }

s3api get-object --key index.json "$backup/index.json" > /dev/null
grep -q '"list"' "$backup/index.json" || { echo "index.json has no list" >&2; exit 1; }

for id in "$@"; do
  if [[ ! $id =~ ^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$ ]]; then
    echo "Not a note ID: $id" >&2
    exit 1
  fi
  if grep -q "$id" "$backup/index.json"; then
    echo "Still in the index, so not deleted: $id" >&2
    exit 1
  fi
done

for id in "$@"; do
  etag=$(s3api get-object --key "$id.json" "$backup/$id.json" --query ETag --output text | tr -d '\r')
  echo "$id: $(wc -c < "$backup/$id.json") bytes, saved in $backup"
  if $apply; then
    s3api delete-object --key "$id.json" --if-match "$etag" > /dev/null
    echo "$id: deleted"
  fi
done

$apply || echo "Nothing was deleted. Run again with --apply to delete."
echo "To restore a note: aws s3 cp \"$backup/<id>.json\" \"s3://$bucket/<id>.json\" --profile $profile"
