#!/bin/sh
set -eu
umask 077
mkdir -p storage/backups
docker compose exec -T db pg_dump -U kissan -Fc kissan > "storage/backups/$(date +%Y%m%d-%H%M%S).dump"
