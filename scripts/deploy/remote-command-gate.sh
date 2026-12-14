#!/usr/bin/env bash
set -Eeuo pipefail

readonly APPLY='/usr/local/libexec/mauva/apply-release.sh'
readonly ROLLBACK='/usr/local/libexec/mauva/rollback-release.sh'
command="${SSH_ORIGINAL_COMMAND:-}"

if [[ "$command" =~ ^mauva-deploy\ (staging|production)\ ([0-9a-f]{40})\ (sha256:[0-9a-f]{64})\ (sha256:[0-9a-f]{64})$ ]]; then
  exec "$APPLY" "${BASH_REMATCH[1]}" "${BASH_REMATCH[2]}" "${BASH_REMATCH[3]}" "${BASH_REMATCH[4]}"
fi

if [[ "$command" =~ ^mauva-rollback\ (staging|production)$ ]]; then
  exec "$ROLLBACK" "${BASH_REMATCH[1]}"
fi

printf '%s\n' 'Rejected SSH command.' >&2
exit 126
