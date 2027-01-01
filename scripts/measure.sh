#!/usr/bin/env bash
# Runs the browser tests and lists what they found: BROWSER=firefox scripts/measure.sh [arguments of playwright test]
set -uo pipefail
cd "$(dirname "$0")/.."
mkdir -p artifacts
report=artifacts/report-${E2E_PORT:-18300}-${BROWSER:-chromium}
pnpm exec playwright test --project="${BROWSER:-chromium}" --reporter=json "$@" >"$report.json" 2>"$report.err"
node scripts/findings.ts "$report.json"
