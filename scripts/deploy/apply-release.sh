#!/usr/bin/env bash
set -Eeuo pipefail

environment="${1:?Environment is required}"
release_sha="${2:?Source revision is required}"
web_digest="${3:?Web digest is required}"
api_digest="${4:?API digest is required}"

[[ "$environment" == 'staging' || "$environment" == 'production' ]] || { printf '%s\n' 'Unsupported environment.' >&2; exit 2; }
[[ "$release_sha" =~ ^[0-9a-f]{40}$ ]] || { printf '%s\n' 'Invalid source revision.' >&2; exit 2; }
[[ "$web_digest" =~ ^sha256:[0-9a-f]{64}$ ]] || { printf '%s\n' 'Invalid web digest.' >&2; exit 2; }
[[ "$api_digest" =~ ^sha256:[0-9a-f]{64}$ ]] || { printf '%s\n' 'Invalid API digest.' >&2; exit 2; }

readonly root="${MAUVA_COMPOSE_ROOT:-/opt/mauva}"
readonly state_dir="${MAUVA_RELEASE_STATE_DIR:-$root/.deploy}"
readonly config_file="$root/$environment.env"
readonly current_state="$state_dir/$environment.current"
readonly previous_state="$state_dir/$environment.previous"
readonly owner='lewallcroft'
readonly project="mauva-$environment"
readonly web_image="ghcr.io/$owner/mauva-web@$web_digest"
readonly api_image="ghcr.io/$owner/mauva-api@$api_digest"

[[ -r "$config_file" ]] || { printf '%s\n' 'Deployment configuration is unavailable.' >&2; exit 1; }
command -v flock >/dev/null 2>&1 || { printf '%s\n' 'flock is required for deployment serialization.' >&2; exit 1; }
command -v curl >/dev/null 2>&1 || { printf '%s\n' 'curl is required for local smoke checks.' >&2; exit 1; }

mkdir -p -- "$state_dir"
exec 9>"$state_dir/$environment.lock"
flock -n 9 || { printf '%s\n' 'Another MAUVA release is in progress for this environment.' >&2; exit 75; }

compose=(docker compose --project-name "$project" --env-file "$config_file" -f "$root/compose.yaml" -f "$root/compose.release.yaml")
export MAUVA_WEB_IMAGE="$web_image"
export MAUVA_API_IMAGE="$api_image"

"${compose[@]}" config --quiet
"${compose[@]}" pull
"${compose[@]}" run --rm --no-deps api node -e 'process.exit(process.env.CONTACT_MODE === "disabled" ? 0 : 1)'

restore_current() {
  if [[ ! -r "$current_state" ]]; then
    "${compose[@]}" stop || true
    printf '%s\n' 'No known-good release is recorded; MAUVA services were stopped.' >&2
    return 1
  fi

  local old_sha old_web old_api
  old_sha="$(sed -n 's/^RELEASE_SHA=//p' "$current_state")"
  old_web="$(sed -n 's/^WEB_DIGEST=//p' "$current_state")"
  old_api="$(sed -n 's/^API_DIGEST=//p' "$current_state")"
  [[ "$old_sha" =~ ^[0-9a-f]{40}$ && "$old_web" =~ ^sha256:[0-9a-f]{64}$ && "$old_api" =~ ^sha256:[0-9a-f]{64}$ ]] || {
    printf '%s\n' 'Known-good release metadata is invalid; no automated restore was attempted.' >&2
    return 1
  }

  export MAUVA_WEB_IMAGE="ghcr.io/$owner/mauva-web@$old_web"
  export MAUVA_API_IMAGE="ghcr.io/$owner/mauva-api@$old_api"
  "${compose[@]}" pull && "${compose[@]}" up -d --no-build --wait --wait-timeout 120 && smoke_check
}

port="$(sed -n 's/^MAUVA_WEB_PORT=//p' "$config_file" | tail -n 1)"
port="${port:-18080}"
[[ "$port" =~ ^[0-9]{1,5}$ ]] && (( port >= 1 && port <= 65535 )) || { printf '%s\n' 'Invalid configured web port.' >&2; exit 1; }

smoke_check() {
  curl --fail --silent --show-error --retry 8 --retry-connrefused --retry-delay 2 \
    "http://127.0.0.1:$port/healthz" -o /dev/null &&
    curl --fail --silent --show-error --retry 8 --retry-connrefused --retry-delay 2 \
      "http://127.0.0.1:$port/" -o /dev/null &&
    "${compose[@]}" exec -T api node -e 'process.exit(process.env.CONTACT_MODE === "disabled" ? 0 : 1)'
}

if ! "${compose[@]}" up -d --no-build --wait --wait-timeout 120 || ! smoke_check; then
  printf '%s\n' 'Release health gate failed; restoring the recorded MAUVA release.' >&2
  restore_current || true
  exit 1
fi

if [[ -r "$current_state" ]]; then
  cp -- "$current_state" "$previous_state.tmp"
  mv -f -- "$previous_state.tmp" "$previous_state"
fi
printf 'RELEASE_SHA=%s\nWEB_DIGEST=%s\nAPI_DIGEST=%s\n' "$release_sha" "$web_digest" "$api_digest" > "$current_state.tmp"
chmod 600 "$current_state.tmp"
mv -f -- "$current_state.tmp" "$current_state"
printf 'MAUVA %s release %s passed local health checks.\n' "$environment" "$release_sha"
