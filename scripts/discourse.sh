#!/usr/bin/env bash
# A Discourse with test data, for this machine only: scripts/discourse.sh up|load [theme ...]|logs|down
set -euo pipefail
cd "$(dirname "$0")/.."

export E2E_PORT=${E2E_PORT:-18300}
compose() { docker compose -f tests/discourse/compose.yml "$@"; }
ruby() { compose exec -T -u discourse -w /var/www/discourse discourse bundle exec rails runner "$@"; }

case "${1:-}" in
up)
    mkdir -p dist
    compose up -d
    tries=0
    until curl -fsS -o /dev/null "http://localhost:$E2E_PORT/srv/status" 2>/dev/null; do
        # The first start makes the database and takes some minutes.
        if ((++tries > 450)); then
            echo "Discourse did not start within 15 minutes:" >&2
            compose logs --tail 50 >&2
            exit 1
        fi
        sleep 2
    done
    ruby /setup/setup.rb
    ;;
load)
    mkdir -p artifacts
    compose exec -T discourse find /var/nginx/cache -type f -delete
    ids=artifacts/ids-$E2E_PORT.json
    ruby /setup/load.rb "${@:2}" | grep "^{" >"$ids.new"
    mv "$ids.new" "$ids"
    cat "$ids"
    ;;
logs) compose logs -f discourse ;;
down) compose down -v ;;
*)
    echo "usage: $0 up|load [theme ...]|logs|down" >&2
    exit 2
    ;;
esac
