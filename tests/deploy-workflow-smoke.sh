#!/usr/bin/env bash
set -Eeuo pipefail

repo_root="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
tmp_root="$(mktemp -d "${TMPDIR:-/tmp}/mauva-deploy-tests.XXXXXX")"
trap 'rm -rf -- "$tmp_root"' EXIT

readonly old_sha='aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa'
readonly new_sha='bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb'
readonly old_web='sha256:aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa'
readonly old_api='sha256:bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb'
readonly new_web='sha256:cccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccc'
readonly new_api='sha256:dddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddd'

mkdir -p "$tmp_root/bin" "$tmp_root/root/.deploy"
cat > "$tmp_root/bin/docker" <<'MOCK_DOCKER'
#!/usr/bin/env bash
set -u
printf '%s\n' "$*" >> "$MOCK_DOCKER_LOG"
case " $* " in
  *' pull '* )
    [[ "${MOCK_FAIL_PULL:-0}" != 1 ]] || exit 17
    [[ "${MOCK_SLOW_PULL:-0}" != 1 ]] || sleep 1
    ;;
  *' run --rm --no-deps api node -e '* )
    [[ "${MOCK_CONTACT_DISABLED:-1}" == 1 ]] || exit 18
    ;;
  *' exec -T api node -e '* )
    [[ "${MOCK_CONTACT_DISABLED:-1}" == 1 ]] || exit 18
    ;;
esac
exit 0
MOCK_DOCKER
cat > "$tmp_root/bin/curl" <<'MOCK_CURL'
#!/usr/bin/env bash
set -u
count=0
[[ ! -f "$MOCK_CURL_COUNT" ]] || count="$(cat "$MOCK_CURL_COUNT")"
count=$((count + 1))
printf '%s' "$count" > "$MOCK_CURL_COUNT"
if [[ "${MOCK_FAIL_ALL_CURL:-0}" == 1 || ( "${MOCK_FAIL_FIRST_CURL:-0}" == 1 && "$count" == 1 ) ]]; then
  exit 22
fi
exit 0
MOCK_CURL
chmod +x "$tmp_root/bin/docker" "$tmp_root/bin/curl"

cat > "$tmp_root/root/compose.yaml" <<'COMPOSE'
services:
  api:
    image: local/api
COMPOSE
cat > "$tmp_root/root/compose.release.yaml" <<'COMPOSE'
services:
  api:
    image: ${MAUVA_API_IMAGE:?required}
COMPOSE
cat > "$tmp_root/root/staging.env" <<'ENV'
CONTACT_MODE=disabled
ENV
printf 'RELEASE_SHA=%s\nWEB_DIGEST=%s\nAPI_DIGEST=%s\n' "$old_sha" "$old_web" "$old_api" > "$tmp_root/old-release"

export PATH="$tmp_root/bin:$PATH"
export MAUVA_COMPOSE_ROOT="$tmp_root/root"
export MAUVA_RELEASE_STATE_DIR="$tmp_root/root/.deploy"
export MOCK_DOCKER_LOG="$tmp_root/docker.log"
export MOCK_CURL_COUNT="$tmp_root/curl-count"

assert_file_contains() {
  local path="$1" text="$2"
  grep -Fq -- "$text" "$path" || { printf 'Expected state missing: %s\n' "$text" >&2; exit 1; }
}

# Successful release records immutable SHA and both digests.
"$repo_root/scripts/deploy/apply-release.sh" staging "$new_sha" "$new_web" "$new_api"
assert_file_contains "$tmp_root/root/.deploy/staging.current" "RELEASE_SHA=$new_sha"
assert_file_contains "$tmp_root/root/.deploy/staging.current" "WEB_DIGEST=$new_web"
cp "$tmp_root/old-release" "$tmp_root/root/.deploy/staging.previous"

# Invalid digest is rejected before Docker is invoked.
: > "$MOCK_DOCKER_LOG"
if "$repo_root/scripts/deploy/apply-release.sh" staging "$new_sha" 'latest' "$new_api" >/dev/null 2>&1; then
  printf '%s\n' 'Invalid image reference was accepted.' >&2; exit 1
fi
[[ ! -s "$MOCK_DOCKER_LOG" ]] || { printf '%s\n' 'Docker was called for invalid input.' >&2; exit 1; }

# Pull failure leaves the currently recorded release untouched.
cp "$tmp_root/root/.deploy/staging.current" "$tmp_root/expected-current"
if MOCK_FAIL_PULL=1 "$repo_root/scripts/deploy/apply-release.sh" staging "$old_sha" "$old_web" "$old_api" >/dev/null 2>&1; then
  printf '%s\n' 'Pull failure was ignored.' >&2; exit 1
fi
cmp -s "$tmp_root/expected-current" "$tmp_root/root/.deploy/staging.current"

# Contact must remain disabled; a mismatch blocks before services are updated.
: > "$MOCK_DOCKER_LOG"
if MOCK_CONTACT_DISABLED=0 "$repo_root/scripts/deploy/apply-release.sh" staging "$old_sha" "$old_web" "$old_api" >/dev/null 2>&1; then
  printf '%s\n' 'Non-disabled contact mode passed its deployment gate.' >&2; exit 1
fi
! grep -Fq ' up -d ' "$MOCK_DOCKER_LOG"

# A one-off failed health request restores the current digest and exits failed.
: > "$MOCK_CURL_COUNT"
if MOCK_FAIL_FIRST_CURL=1 "$repo_root/scripts/deploy/apply-release.sh" staging "$old_sha" "$old_web" "$old_api" >/dev/null 2>&1; then
  printf '%s\n' 'Unhealthy release was reported successful.' >&2; exit 1
fi
cmp -s "$tmp_root/expected-current" "$tmp_root/root/.deploy/staging.current"
[[ "$(grep -Fc ' up -d ' "$MOCK_DOCKER_LOG")" -ge 2 ]]

# Manual rollback applies the prior digest and atomically swaps release metadata.
: > "$MOCK_CURL_COUNT"
if MOCK_FAIL_FIRST_CURL=1 "$repo_root/scripts/deploy/rollback-release.sh" staging >/dev/null 2>&1; then
  printf '%s\n' 'Unhealthy rollback was reported successful.' >&2; exit 1
fi
assert_file_contains "$tmp_root/root/.deploy/staging.current" "RELEASE_SHA=$new_sha"
assert_file_contains "$tmp_root/root/.deploy/staging.previous" "RELEASE_SHA=$old_sha"

"$repo_root/scripts/deploy/rollback-release.sh" staging
assert_file_contains "$tmp_root/root/.deploy/staging.current" "RELEASE_SHA=$old_sha"

# Concurrent deployment is rejected by the per-environment flock.
: > "$MOCK_DOCKER_LOG"
MOCK_SLOW_PULL=1 "$repo_root/scripts/deploy/apply-release.sh" staging "$new_sha" "$new_web" "$new_api" >/dev/null &
first_pid=$!
for _ in {1..50}; do
  grep -Fq ' pull' "$MOCK_DOCKER_LOG" && break
  sleep 0.05
done
if "$repo_root/scripts/deploy/apply-release.sh" staging "$old_sha" "$old_web" "$old_api" >/dev/null 2>&1; then
  wait "$first_pid" || true
  printf '%s\n' 'Concurrent deployment acquired an occupied lock.' >&2; exit 1
fi
wait "$first_pid"

# SSH requires environment-scoped values and accepts no arbitrary remote command.
if env -u MAUVA_DEPLOY_HOST -u MAUVA_DEPLOY_USER -u MAUVA_DEPLOY_SSH_KEY -u MAUVA_DEPLOY_KNOWN_HOSTS \
  "$repo_root/scripts/deploy/ssh-dispatch.sh" deploy staging >/dev/null 2>&1; then
  printf '%s\n' 'SSH dispatch proceeded without required credentials.' >&2; exit 1
fi
if SSH_ORIGINAL_COMMAND='bash -c id' "$repo_root/scripts/deploy/remote-command-gate.sh" >/dev/null 2>&1; then
  printf '%s\n' 'Remote gate accepted an arbitrary command.' >&2; exit 1
fi

printf '%s\n' 'Deployment guard simulations passed (synthetic mocks; no network or VPS used).'
