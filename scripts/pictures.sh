#!/usr/bin/env bash
# The pictures of the README and of the themes themselves, from the test forum: scripts/pictures.sh (needs cwebp)
set -euo pipefail
cd "$(dirname "$0")/.."
mkdir -p docs/images

node scripts/screenshots.ts --pages=latest,topic,composer --size=1280x720 --clean
themes=$(for folder in themes/*/; do basename "$folder"; done)
for theme in $themes; do
    cwebp -quiet -q 82 "artifacts/$theme-topic-light.png" -o "docs/images/$theme-topic.webp"
    cwebp -quiet -q 82 "artifacts/$theme-composer-dark.png" -o "docs/images/$theme-composer.webp"
done
for scheme in light dark; do
    for theme in $themes; do
        cwebp -quiet -q 82 "artifacts/$theme-latest-$scheme.png" -o "docs/images/$theme-$scheme.webp"
    done
    # shellcheck disable=SC2046
    node scripts/sheet.ts "artifacts/overview-$scheme.png" 4 480 $(printf "artifacts/%s-latest-$scheme.png " $themes)
    cwebp -quiet -q 82 "artifacts/overview-$scheme.png" -o "docs/images/overview-$scheme.webp"
done
