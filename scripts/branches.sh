#!/usr/bin/env bash
# Commits each built theme to its branch theme/<name>, and packs it: scripts/branches.sh [folder for the archives]
# Nothing is pushed here.
set -euo pipefail
cd "$(dirname "$0")/.."

archives=${1:-artifacts/release}
version=$(node -p 'require("./package.json").version')
mkdir -p "$archives"

for folder in themes/*/; do
    name=$(basename "$folder")
    test -f "dist/$name/about.json" || { echo "dist/$name is missing: pnpm build" >&2; exit 1; }
    index=$(mktemp -u)
    tree=$(export GIT_INDEX_FILE=$index; git --work-tree="dist/$name" add --all --force . && git write-tree)
    rm -f "$index"
    branch=refs/heads/theme/$name
    parent=$(git rev-parse --verify --quiet "$branch" || git rev-parse --verify --quiet "refs/remotes/origin/theme/$name" || true)
    if [[ -n $parent && $(git rev-parse "$parent^{tree}") == "$tree" ]]; then
        git update-ref "$branch" "$parent"
    else
        commit=$(git commit-tree "$tree" ${parent:+-p "$parent"} -m "$name $version")
        git update-ref "$branch" "$commit"
    fi
    git archive --format=tar.gz --prefix="$name/" -o "$archives/discourse-$name.tar.gz" "$branch"
done
