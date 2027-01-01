#!/usr/bin/env bash
# The preview site, with pictures from the test forum: scripts/site.sh writes artifacts/site (needs cwebp)
set -euo pipefail
cd "$(dirname "$0")/.."
to=artifacts/site
rm -rf "$to"
mkdir -p "$to/pictures"
cp site/* "$to"
pages=$(node scripts/site.mjs "$to")
node scripts/screenshots.ts --pages="$pages" --size=1280x800 --clean --strict
node scripts/screenshots.ts --pages="$pages" --phone --clean --strict
for theme in themes/*/; do
    for page in ${pages//,/ }; do
        for kind in light dark light-phone dark-phone; do printf '%s\n' "$(basename "$theme")-$page-$kind"; done
    done
done | xargs -P "$(nproc)" -I{} cwebp -quiet -q 80 "artifacts/{}.png" -o "$to/pictures/{}.webp"
