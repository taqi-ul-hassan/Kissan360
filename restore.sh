#!/bin/sh
set -eu
target="restore_$(date +%Y%m%d%H%M%S)"
test -r "$1"
docker compose exec -T db createdb -U kissan "$target"
docker compose exec -T db pg_restore --exit-on-error -U kissan -d "$target" < "$1"
echo "Review restored database $target before switching."
