#!/usr/bin/env bash
# The browser tests in Playwright's image, for a browser this system has no libraries for: BROWSER=webkit scripts/in-container.sh
set -euo pipefail
cd "$(dirname "$0")/.."
image="mcr.microsoft.com/playwright:v$(node -p 'require("@playwright/test/package.json").version')-noble"
docker run --rm --init --network host --ipc host --user "$(id -u):$(id -g)" \
    -e HOME=/tmp -e CI -e GITHUB_ACTIONS -e E2E_PORT -e THEMES -e FONTCONFIG_FILE="$PWD/tests/fonts.conf" \
    -v "$PWD:$PWD" -w "$PWD" "$image" \
    node_modules/.bin/playwright test --project="${BROWSER:-webkit}" "$@"
