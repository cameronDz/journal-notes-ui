#!/usr/bin/env bash
# Gives articles saved without a type the current ARTICLE format. Backs them up
# and shows the changes, and saves them in the S3 bucket only with --apply.
# Usage: utils/upgrade-articles.sh [--apply] <bucket> <aws-profile> [ids-file]
set -euo pipefail

apply=false
if [ "${1:-}" = "--apply" ]; then apply=true; shift; fi
if [ $# -lt 2 ]; then
  echo "Usage: $0 [--apply] <bucket> <aws-profile> [ids-file]" >&2
  exit 2
fi
here=$(cd "$(dirname "$0")" && pwd)
bucket=$1 profile=$2 ids=${3:-$here/untyped-articles.txt}
export AWS_PAGER=""
backup="$HOME/journal-notes-backup/upgrade-$(date +%Y%m%d-%H%M%S)"
mkdir -p "$backup/before" "$backup/after"

# Listed before the download, so a later change to a note stops its update.
aws s3api list-objects-v2 --bucket "$bucket" --profile "$profile" \
  --query 'Contents[].[Key,ETag]' --output text | tr -d '\r' > "$backup/etags.tsv"

includes=()
while IFS= read -r id || [ -n "$id" ]; do
  id=${id%$'\r'}
  [ -z "$id" ] || includes+=(--include "$id.json")
done < "$ids"
aws s3 cp "s3://$bucket/" "$backup/before" --recursive --exclude "*" \
  "${includes[@]}" --profile "$profile" --only-show-errors

node "$here/upgradeArticles.mjs" "$ids" "$backup"

if ! $apply; then
  echo "Nothing was saved. Compare $backup/before with $backup/after, then run again with --apply."
  exit 0
fi
while IFS=$'\t' read -r id etag; do
  aws s3api put-object --bucket "$bucket" --profile "$profile" --key "$id.json" \
    --body "$backup/after/$id.json" --content-type application/json \
    --if-match "$etag" > /dev/null
  echo "$id: updated"
done < "$backup/changes.tsv"
echo "To restore the old notes: aws s3 cp \"$backup/before\" \"s3://$bucket/\" --recursive --profile $profile"
