#!/usr/bin/env bash
set -Eeuo pipefail

readonly GITLEAKS_IMAGE='ghcr.io/gitleaks/gitleaks@sha256:b109bc5f8f76a38196a3e413704fc5b9e3c32360bce4e4b603bd6f45b3721dbb'
repository="${1:-$PWD}"

if [[ ! -d "$repository/.git" ]]; then
  printf '%s\n' 'Gitleaks requires a complete Git checkout.' >&2
  exit 2
fi

docker_path() {
  if command -v cygpath >/dev/null 2>&1; then cygpath -am "$1"; else printf '%s' "$1"; fi
}

docker_repository="$(docker_path "$(cd "$repository" && pwd)")"
if command -v cygpath >/dev/null 2>&1; then export MSYS_NO_PATHCONV=1; fi

docker run --rm \
  --mount "type=bind,source=$docker_repository,target=/repo,readonly" \
  --workdir /repo \
  --env GIT_CONFIG_COUNT=1 \
  --env GIT_CONFIG_KEY_0=safe.directory \
  --env GIT_CONFIG_VALUE_0=/repo \
  "$GITLEAKS_IMAGE" \
  git --redact=100 --log-opts=--all --no-banner --exit-code=1 .
