#!/usr/bin/env bash
set -Eeuo pipefail

operation="${1:?Operation is required}"
target="${2:?Environment is required}"

if [[ "$target" != 'staging' && "$target" != 'production' ]]; then
  printf '%s\n' 'Unsupported deployment environment.' >&2
  exit 2
fi

case "$operation" in
  deploy)
    release_sha="${RELEASE_SHA:-}"
    web_digest="${WEB_DIGEST:-}"
    api_digest="${API_DIGEST:-}"
    [[ "$release_sha" =~ ^[0-9a-f]{40}$ ]] || { printf '%s\n' 'Invalid source revision.' >&2; exit 2; }
    [[ "$web_digest" =~ ^sha256:[0-9a-f]{64}$ ]] || { printf '%s\n' 'Invalid web image digest.' >&2; exit 2; }
    [[ "$api_digest" =~ ^sha256:[0-9a-f]{64}$ ]] || { printf '%s\n' 'Invalid API image digest.' >&2; exit 2; }
    remote_command="mauva-deploy $target $release_sha $web_digest $api_digest"
    ;;
  rollback)
    remote_command="mauva-rollback $target"
    ;;
  *)
    printf '%s\n' 'Unsupported operation.' >&2
    exit 2
    ;;
esac

: "${MAUVA_DEPLOY_HOST:?Missing environment-scoped deployment host}"
: "${MAUVA_DEPLOY_USER:?Missing environment-scoped deployment user}"
: "${MAUVA_DEPLOY_SSH_KEY:?Missing environment-scoped SSH key}"
: "${MAUVA_DEPLOY_KNOWN_HOSTS:?Missing pinned SSH host key}"
[[ "$MAUVA_DEPLOY_HOST" =~ ^[A-Za-z0-9.-]+$ ]] || { printf '%s\n' 'Invalid SSH host value.' >&2; exit 2; }
[[ "$MAUVA_DEPLOY_USER" =~ ^[A-Za-z_][A-Za-z0-9_-]*$ ]] || { printf '%s\n' 'Invalid SSH user value.' >&2; exit 2; }

umask 077
key_file="$(mktemp "${RUNNER_TEMP:-${TMPDIR:-/tmp}}/mauva-ssh-key.XXXXXX")"
known_hosts_file="$(mktemp "${RUNNER_TEMP:-${TMPDIR:-/tmp}}/mauva-known-hosts.XXXXXX")"
cleanup() {
  rm -f -- "$key_file" "$known_hosts_file"
}
trap cleanup EXIT
printf '%s\n' "$MAUVA_DEPLOY_SSH_KEY" > "$key_file"
printf '%s\n' "$MAUVA_DEPLOY_KNOWN_HOSTS" > "$known_hosts_file"
chmod 600 "$key_file" "$known_hosts_file"

ssh \
  -i "$key_file" \
  -o IdentitiesOnly=yes \
  -o IdentityAgent=none \
  -o BatchMode=yes \
  -o StrictHostKeyChecking=yes \
  -o UserKnownHostsFile="$known_hosts_file" \
  -o ForwardAgent=no \
  -o ClearAllForwardings=yes \
  -o RequestTTY=no \
  "$MAUVA_DEPLOY_USER@$MAUVA_DEPLOY_HOST" "$remote_command"
