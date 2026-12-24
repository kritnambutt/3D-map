#!/usr/bin/env bash
# Build this checkout and switch the site to it. Run by .github/workflows/deploy.yml.
#   deploy.sh <tag>    tag = commit id
set -euo pipefail
cd "$(dirname "${BASH_SOURCE[0]}")/.."
new="${1:?usage: deploy.sh <tag>}"
port="${APP_PORT:-8095}"

# The running image, kept under a tag so it can be restored
old="$(docker inspect 3d-map-web --format '{{.Image}}' 2>/dev/null || true)"
[ -z "$old" ] || docker tag "$old" 3d-map:previous

# A failed build stops here and leaves the running site untouched
APP_TAG="$new" docker compose build

if ! APP_TAG="$new" docker compose up -d --wait --wait-timeout 90 ||
   ! curl -fsS -o /dev/null "http://127.0.0.1:$port/"; then
  docker compose logs --tail 50 web || true
  if [ -n "$old" ]; then
    echo "health check failed; restoring the previous version"
    APP_TAG=previous docker compose up -d --no-build --wait
  fi
  exit 1
fi

# Keep only the running image and the previous one
for tag in $(docker images 3d-map --format '{{.Tag}}'); do
  case "$tag" in "$new"|previous|'<none>') ;; *) docker rmi "3d-map:$tag" >/dev/null || true ;; esac
done
docker image prune -f >/dev/null
echo "deployed $new"
