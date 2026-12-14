#!/usr/bin/env bash
set -Eeuo pipefail

environment="${1:?Environment is required}"
[[ "$environment" == 'staging' || "$environment" == 'production' ]] || { printf '%s\n' 'Unsupported environment.' >&2; exit 2; }

readonly root="${MAUVA_COMPOSE_ROOT:-/opt/mauva}"
readonly state_dir="${MAUVA_RELEASE_STATE_DIR:-$root/.deploy}"
readonly config_file="$root/$environment.env"
readonly current_state="$state_dir/$environment.current"
readonly previous_state="$state_dir/$environment.previous"
readonly owner='lewallcroft'
readonly project="mauva-$environment"

[[ -r "$config_file" && -r "$current_state" && -r "$previous_state" ]] || { printf '%s\n' 'Current or rollback release metadata is unavailable.' >&2; exit 1; }
command -v flock >/dev/null 2>&1 || { printf '%s\n' 'flock is required for rollback serialization.' >&2; exit 1; }
command -v curl >/dev/null 2>&1 || { printf '%s\n' 'curl is required for local smoke checks.' >&2; exit 1; }

mkdir -p -- "$state_dir"
exec 9>"$state_dir/$environment.lock"
flock -n 9 || { printf '%s\n' 'Another MAUVA release is in progress for this environment.' >&2; exit 75; }

old_sha="$(sed -n 's/^RELEASE_SHA=//p' "$previous_state")"
old_web="$(sed -n 's/^WEB_DIGEST=//p' "$previous_state")"
old_api="$(sed -n 's/^API_DIGEST=//p' "$previous_state")"
[[ "$old_sha" =~ ^[0-9a-f]{40}$ && "$old_web" =~ ^sha256:[0-9a-f]{64}$ && "$old_api" =~ ^sha256:[0-9a-f]{64}$ ]] || { printf '%s\n' 'Rollback release metadata is invalid.' >&2; exit 1; }

current_sha="$(sed -n 's/^RELEASE_SHA=//p' "$current_state")"
current_web="$(sed -n 's/^WEB_DIGEST=//p' "$current_state")"
current_api="$(sed -n 's/^API_DIGEST=//p' "$current_state")"
[[ "$current_sha" =~ ^[0-9a-f]{40}$ && "$current_web" =~ ^sha256:[0-9a-f]{64}$ && "$current_api" =~ ^sha256:[0-9a-f]{64}$ ]] || { printf '%s\n' 'Current release metadata is invalid.' >&2; exit 1; }

port="$(sed -n 's/^MAUVA_WEB_PORT=//p' "$config_file" | tail -n 1)"
port="${port:-18080}"
[[ "$port" =~ ^[0-9]{1,5}$ ]] && (( port >= 1 && port <= 65535 )) || { printf '%s\n' 'Invalid configured web port.' >&2; exit 1; }

compose=(docker compose --project-name "$project" --env-file "$config_file" -f "$root/compose.yaml" -f "$root/compose.release.yaml")
export MAUVA_WEB_IMAGE="ghcr.io/$owner/mauva-web@$old_web"
export MAUVA_API_IMAGE="ghcr.io/$owner/mauva-api@$old_api"
"${compose[@]}" config --quiet
"${compose[@]}" pull
"${compose[@]}" run --rm --no-deps api node -e 'process.exit(process.env.CONTACT_MODE === "disabled" ? 0 : 1)'
if ! "${compose[@]}" up -d --no-build --wait --wait-timeout 120 ||
  ! curl --fail --silent --show-error --retry 8 --retry-connrefused --retry-delay 2 "http://127.0.0.1:$port/healthz" -o /dev/null ||
  ! curl --fail --silent --show-error --retry 8 --retry-connrefused --retry-delay 2 "http://127.0.0.1:$port/" -o /dev/null ||
  ! "${compose[@]}" exec -T api node -e 'process.exit(process.env.CONTACT_MODE === "disabled" ? 0 : 1)'; then
  printf '%s\n' 'Rollback health gate failed; restoring the recorded current release.' >&2
  export MAUVA_WEB_IMAGE="ghcr.io/$owner/mauva-web@$current_web"
  export MAUVA_API_IMAGE="ghcr.io/$owner/mauva-api@$current_api"
  "${compose[@]}" pull &&
    "${compose[@]}" up -d --no-build --wait --wait-timeout 120 &&
    curl --fail --silent --show-error --retry 8 --retry-connrefused --retry-delay 2 "http://127.0.0.1:$port/healthz" -o /dev/null &&
    curl --fail --silent --show-error --retry 8 --retry-connrefused --retry-delay 2 "http://127.0.0.1:$port/" -o /dev/null &&
    "${compose[@]}" exec -T api node -e 'process.exit(process.env.CONTACT_MODE === "disabled" ? 0 : 1)' || {
      printf '%s\n' 'Both rollback and current-release recovery failed; operator action is required.' >&2
      exit 1
    }
  exit 1
fi

cp -- "$current_state" "$state_dir/$environment.swap"
cp -- "$previous_state" "$current_state.tmp"
mv -f -- "$current_state.tmp" "$current_state"
mv -f -- "$state_dir/$environment.swap" "$previous_state"
printf 'MAUVA %s rolled back to release %s.\n' "$environment" "$old_sha"
