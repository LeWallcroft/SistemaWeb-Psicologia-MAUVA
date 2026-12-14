#!/usr/bin/env bash
set -Eeuo pipefail

readonly TRIVY_IMAGE='docker.io/aquasec/trivy:0.77.0@sha256:2549d88efbca87517ad102cbd43e741624b5ecd04cb86fa17798774f5a80844c'
image="${1:?Pass a local image name to scan}"
image_file="$(printf '%s' "$image" | tr '/:' '--')"
report_dir="${TRIVY_REPORT_DIR:-}"
repo_root="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
tmp_dir="$(mktemp -d "${TMPDIR:-/tmp}/mauva-image-scan.XXXXXX")"
trap 'rm -rf -- "$tmp_dir"' EXIT
mkdir -p "$tmp_dir/cache"

docker_path() {
  if command -v cygpath >/dev/null 2>&1; then cygpath -am "$1"; else printf '%s' "$1"; fi
}

archive_path="$(docker_path "$tmp_dir/image.tar")"
scan_dir="$(docker_path "$tmp_dir")"
if command -v cygpath >/dev/null 2>&1; then export MSYS_NO_PATHCONV=1; fi

docker save --output "$archive_path" "$image"
docker run --rm --user "$(id -u):$(id -g)" \
  --mount "type=bind,source=$scan_dir,target=/scan" \
  "$TRIVY_IMAGE" --cache-dir /scan/cache image \
  --input=/scan/image.tar \
  --scanners vuln,secret \
  --format json \
  --output=/scan/report.json \
  --quiet

if [[ -n "$report_dir" ]]; then
  docker run --rm --user "$(id -u):$(id -g)" \
    --mount "type=bind,source=$scan_dir,target=/scan" \
    "$TRIVY_IMAGE" --cache-dir /scan/cache image \
    --input=/scan/image.tar \
    --format cyclonedx \
    --output=/scan/sbom.cdx.json \
    --quiet
  cp "$tmp_dir/sbom.cdx.json" "$report_dir/$image_file-trivy.sbom.cdx.json"
fi

docker run --rm --user "$(id -u):$(id -g)" \
  --mount "type=bind,source=$scan_dir,target=/scan" \
  "$TRIVY_IMAGE" --cache-dir /scan/cache version --format json > "$tmp_dir/version.json"

if command -v cygpath >/dev/null 2>&1; then
  if [[ -n "$report_dir" ]]; then mkdir -p "$report_dir"; fi
  report_path=''
  version_path="$(cygpath -aw "$tmp_dir/version.json")"
  if [[ -n "$report_dir" ]]; then report_path="$(cygpath -aw "$report_dir/$image_file-trivy.json")"; fi
  node "$(cygpath -aw "$repo_root/scripts/ci/evaluate-trivy-report.mjs")" "$(cygpath -aw "$tmp_dir/report.json")" "$report_path" "$version_path"
else
  if [[ -n "$report_dir" ]]; then mkdir -p "$report_dir"; fi
  report_path=''
  if [[ -n "$report_dir" ]]; then report_path="$report_dir/$image_file-trivy.json"; fi
  node "$repo_root/scripts/ci/evaluate-trivy-report.mjs" "$tmp_dir/report.json" "$report_path" "$tmp_dir/version.json"
fi
