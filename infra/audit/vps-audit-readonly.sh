#!/bin/bash
# Read-only MAUVA VPS inventory. Install root:root and invoke only by the
# exact sudoers command under the restricted SSH forced-command.

readonly TRUSTED_PATH='/usr/sbin:/usr/bin:/sbin:/bin'
readonly INTERNAL_MARKER='MAUVA_AUDIT_INTERNAL'

bootstrap_paths_safe() {
  local path metadata owner mode kind
  for path in / /usr /usr/bin /bin /usr/bin/stat /usr/bin/env /usr/bin/timeout /bin/bash; do
    [[ -e "$path" ]] || return 1
    metadata="$(/usr/bin/stat -Lc '%u %a %F' -- "$path" 2>/dev/null)" || return 1
    read -r owner mode kind <<< "$metadata"
    [[ "$owner" == 0 && "$mode" =~ ^[0-7]+$ ]] || return 1
    if [[ "$path" == / || "$path" == /usr || "$path" == /usr/bin || "$path" == /bin ]]; then
      [[ "$kind" == directory ]] || return 1
    else
      [[ "$kind" == 'regular file' && -x "$path" ]] || return 1
    fi
    (( (8#$mode & 0022) == 0 )) || return 1
  done
}

# sudoers must use env_reset and must not preserve this marker or BASH_ENV.
# Re-exec in a clean environment under a global process-group timeout; sudo's
# exact no-argument rule prevents the SSH account from supplying the marker.
if [[ "${!INTERNAL_MARKER:-}" != '1' || $# -ne 1 || "$1" != '--internal' ]]; then
  if (($# != 0)); then
    printf 'error=arguments_not_allowed\n' >&2
    exit 64
  fi
  if ((EUID != 0)); then
    printf 'error=must_run_via_exact_sudo_rule\n' >&2
    exit 77
  fi
  if ! bootstrap_paths_safe; then
    printf 'error=bootstrap_paths_not_root_controlled\n' >&2
    exit 78
  fi
  ulimit -c 0 || { printf 'error=core_dumps_not_disabled\n' >&2; exit 78; }
  /usr/bin/env -i \
    "$INTERNAL_MARKER=1" PATH="$TRUSTED_PATH" LC_ALL=C LANG=C HOME=/ \
    XDG_CONFIG_HOME=/nonexistent PYTHONNOUSERSITE=1 \
    DOCKER_CONFIG=/etc/mauva-vps-audit/docker-config \
    DOCKER_HOST=unix:///var/run/docker.sock \
    /usr/bin/timeout --signal=TERM --kill-after=5s 180s \
    /bin/bash --noprofile --norc "$0" --internal
  status=$?
  if ((status == 124 || status == 137)); then
    printf 'error=global_timeout\n' >&2
  fi
  exit "$status"
fi

if ((EUID != 0)); then
  printf 'error=must_run_via_exact_sudo_rule\n' >&2
  exit 77
fi

unset "$INTERNAL_MARKER" BASH_ENV ENV PYTHONPATH PYTHONHOME \
  DOCKER_CONTEXT DOCKER_TLS_VERIFY DOCKER_CERT_PATH \
  HTTP_PROXY HTTPS_PROXY ALL_PROXY http_proxy https_proxy all_proxy NO_PROXY no_proxy
readonly PATH="$TRUSTED_PATH"
export PATH LC_ALL=C LANG=C HOME=/ XDG_CONFIG_HOME=/nonexistent
export PYTHONNOUSERSITE=1 DOCKER_CONFIG=/etc/mauva-vps-audit/docker-config
export DOCKER_HOST=unix:///var/run/docker.sock
umask 077
set -uo pipefail
set -f
cd / || { printf 'error=trusted_working_directory_unavailable\n' >&2; exit 78; }
ulimit -c 0 || { printf 'error=core_dumps_not_disabled\n' >&2; exit 78; }

readonly EXPECTED_CIDR='172.30.42.0/24'
readonly STAGING_HOST='mauva.nodeprox.org'
readonly LOCK_FILE='/run/mauva-vps-audit/audit.lock'

# Fixed executable allowlist. Resolve only in root-owned system directories;
# follow system symlinks for metadata but reject non-files and writable files.
tool_path() {
  local name="$1" dir candidate metadata owner mode kind
  case "$name" in
    awk|cat|curl|caddy|date|df|docker|find|flock|firewall-cmd|findmnt|free|getent|grep|head|id|ip|iptables|lscpu|nft|nproc|openssl|python3|sed|ss|stat|sudo|systemd|systemctl|systemd-creds|swapon|sysctl|timeout|tr|uname|ufw|wc)
      ;;
    *) return 126 ;;
  esac
  for dir in /usr/sbin /usr/bin /sbin /bin; do
    candidate="$dir/$name"
    [[ -f "$candidate" && -x "$candidate" ]] || continue
    metadata="$(/usr/bin/stat -Lc '%u %a %F' -- "$candidate" 2>/dev/null)" || continue
    read -r owner mode kind <<< "$metadata"
    [[ "$owner" == 0 && "$kind" == 'regular file' && "$mode" =~ ^[0-7]+$ ]] || continue
    (( (8#$mode & 0022) == 0 )) || continue
    printf '%s\n' "$candidate"
    return 0
  done
  return 127
}

run() {
  local executable
  executable="$(tool_path "$1")" || return $?
  shift
  "$executable" "$@"
}

timed_run() {
  local seconds="$1" name="$2" timeout_executable executable
  shift 2
  timeout_executable="$(tool_path timeout)" || return $?
  executable="$(tool_path "$name")" || return $?
  "$timeout_executable" --signal=TERM --kill-after=2s "$seconds" "$executable" "$@"
}

has_tool() { tool_path "$1" >/dev/null 2>&1; }

clean_scalar() { printf '%s' "$1" | run tr -cd '[:alnum:]_.:%+/ -'; }

trusted_root_path() {
  local path="$1" current metadata owner mode kind
  [[ "$path" == /* && "$path" != *'/../'* && "$path" != */.. ]] || return 1
  current="$path"
  while [[ "$current" != '/' ]]; do
    [[ ! -L "$current" ]] || return 1
    metadata="$(/usr/bin/stat -Lc '%u %a %F' -- "$current" 2>/dev/null)" || return 1
    read -r owner mode kind <<< "$metadata"
    [[ "$owner" == 0 && "$mode" =~ ^[0-7]+$ ]] || return 1
    (( (8#$mode & 0022) == 0 )) || return 1
    current="${current%/*}"
    [[ -n "$current" ]] || current='/'
  done
  metadata="$(/usr/bin/stat -Lc '%u %a %F' -- / 2>/dev/null)" || return 1
  read -r owner mode kind <<< "$metadata"
  [[ "$owner" == 0 && "$kind" == 'directory' && "$mode" =~ ^[0-7]+$ ]] || return 1
  (( (8#$mode & 0022) == 0 ))
}

# The script, executable search path, lock, and empty Docker config must all
# be controlled by root. The lock inode is provisioned by the administrator.
script_meta="$(/usr/bin/stat -Lc '%u %a %F' -- "$0" 2>/dev/null || true)"
read -r script_owner script_mode script_kind <<< "$script_meta"
if ! trusted_root_path "$0" || [[ "$script_owner" != 0 || "$script_kind" != 'regular file' || ! "$script_mode" =~ ^[0-7]+$ ]] || (( (8#${script_mode:-0} & 0022) != 0 )); then
  printf 'error=script_not_root_controlled\n' >&2
  exit 78
fi
for system_dir in /usr /usr/bin /usr/sbin /bin /sbin; do
  # /bin and /sbin may be platform symlinks; validate their resolved metadata.
  metadata="$(/usr/bin/stat -Lc '%u %a %F' -- "$system_dir" 2>/dev/null || true)"
  read -r owner mode kind <<< "$metadata"
  if [[ "$owner" != 0 || "$kind" != 'directory' || ! "$mode" =~ ^[0-7]+$ ]] || (( (8#${mode:-0} & 0022) != 0 )); then
    printf 'error=untrusted_system_directory\n' >&2
    exit 78
  fi
done
if ! trusted_root_path /etc/mauva-vps-audit/docker-config || [[ ! -d "$DOCKER_CONFIG" ]]; then
  printf 'error=docker_config_path_not_root_controlled\n' >&2
  exit 78
fi
docker_config_mode="$(/usr/bin/stat -Lc '%a' -- "$DOCKER_CONFIG" 2>/dev/null || true)"
if [[ ! "$docker_config_mode" =~ ^[0-7]+$ ]] || (( (8#$docker_config_mode & 0077) != 0 )); then
  printf 'error=docker_config_permissions_invalid\n' >&2
  exit 78
fi
docker_config_contents="$(run find "$DOCKER_CONFIG" -mindepth 1 -maxdepth 1 -print -quit 2>/dev/null || true)"
if [[ -n "$docker_config_contents" ]]; then
  printf 'error=docker_config_must_be_empty\n' >&2
  exit 78
fi
if ! trusted_root_path /run/mauva-vps-audit || [[ ! -f "$LOCK_FILE" || -L "$LOCK_FILE" ]] || ! trusted_root_path "$LOCK_FILE"; then
  printf 'error=lock_path_not_root_controlled\n' >&2
  exit 78
fi
exec 9<"$LOCK_FILE" || { printf 'error=lock_file_unavailable\n' >&2; exit 78; }
flock_bin="$(tool_path flock)" || { printf 'error=flock_unavailable\n' >&2; exit 78; }
if ! "$flock_bin" -n 9; then
  printf 'error=audit_already_running\n' >&2
  exit 75
fi

section() { printf '\n[%s]\n' "$1"; }
section metadata
if has_tool date; then
  if audit_time="$(run date -u '+%Y-%m-%dT%H:%M:%SZ' 2>/dev/null)"; then printf 'audit_time_utc=%s\n' "$audit_time"; else printf 'audit_time_utc=unavailable\n'; fi
fi

section system
if [[ -r /etc/os-release ]] && has_tool sed; then
  os_id="$(run sed -n 's/^ID=//p' /etc/os-release 2>/dev/null | run tr -d '"' | run tr -cd '[:alnum:]_.-')"
  os_version="$(run sed -n 's/^VERSION_ID=//p' /etc/os-release 2>/dev/null | run tr -d '"' | run tr -cd '[:alnum:]_.-')"
  if [[ -n "$os_id" || -n "$os_version" ]]; then printf 'os_id=%s os_version=%s status=valid\n' "${os_id:-unknown}" "${os_version:-unknown}"; else printf 'os_release=status_unknown\n'; fi
else printf 'os_release=unavailable\n'; fi
if kernel="$(run uname -r 2>/dev/null)" && arch="$(run uname -m 2>/dev/null)"; then printf 'kernel=%s architecture=%s status=valid\n' "$(clean_scalar "$kernel")" "$(clean_scalar "$arch")"; else printf 'kernel=status_unknown\n'; fi
if cpus="$(run nproc 2>/dev/null)"; then printf 'logical_cpus=%s status=valid\n' "$(clean_scalar "$cpus")"; else printf 'logical_cpus=status_unknown\n'; fi
if memory="$(run free -b 2>/dev/null | run awk '/^Mem:/ {printf "%s|%s|%s", $2, $3, $7; found=1} END {if (!found) exit 1}')"; then printf 'memory_total_used_available_bytes=%s status=valid\n' "$(clean_scalar "${memory//|/ }")"; else printf 'memory=status_unknown\n'; fi
if load="$(run awk '{print $1, $2, $3; exit}' /proc/loadavg 2>/dev/null)" && [[ -n "$load" ]]; then printf 'load_average=%s status=valid\n' "$(clean_scalar "$load")"; else printf 'load_average=status_unknown\n'; fi

disk_summary() {
  local label="$1" mount="$2" result
  if result="$(run df -PT "$mount" 2>/dev/null | run awk 'NR == 2 {gsub(/[^[:alnum:]_.-]/, "?", $2); printf "%s %s %s %s", $2, $3, $4, $6; ok=1} END {if (!ok) exit 1}')"; then
    printf 'disk_%s filesystem_total_kib_used_kib_use_percent=%s status=valid\n' "$label" "$(clean_scalar "$result")"
  else printf 'disk_%s=status_unknown\n' "$label"; fi
  if result="$(run df -Pi "$mount" 2>/dev/null | run awk 'NR == 2 {printf "%s %s %s %s", $2, $3, $4, $5; ok=1} END {if (!ok) exit 1}')"; then
    printf 'disk_%s_inodes_total_used_free_percent=%s status=valid\n' "$label" "$(clean_scalar "$result")"
  else printf 'disk_%s_inodes=status_unknown\n' "$label"; fi
}
disk_summary root /
disk_summary run /run

section docker
docker_status=failed
  if has_tool docker && docker_version="$(timed_run 12 docker --host "$DOCKER_HOST" version --format '{{.Client.Version}}|{{.Server.Version}}' 2>/dev/null)"; then
  docker_status=valid
  IFS='|' read -r client_version server_version <<< "$docker_version"
  printf 'docker_client=%s docker_engine=%s status=valid\n' "$(clean_scalar "${client_version:-unknown}")" "$(clean_scalar "${server_version:-unknown}")"
  if compose_version="$(timed_run 12 docker --host "$DOCKER_HOST" compose version --short 2>/dev/null)"; then printf 'docker_compose=%s status=valid\n' "$(clean_scalar "$compose_version")"; else printf 'docker_compose=status_unknown\n'; fi
  if info="$(timed_run 12 docker --host "$DOCKER_HOST" info --format '{{.NCPU}}|{{.MemTotal}}|{{.Driver}}|{{json .SecurityOptions}}|{{.DockerRootDir}}' 2>/dev/null)"; then
    IFS='|' read -r engine_cpus engine_mem storage_driver security_options docker_root_dir <<< "$info"
    rootless=no; [[ "$security_options" == *rootless* ]] && rootless=yes
    printf 'docker_engine_cpus_memory_storage_rootless=%s %s %s %s status=valid\n' "$(clean_scalar "${engine_cpus:-?}")" "$(clean_scalar "${engine_mem:-?}")" "$(clean_scalar "${storage_driver:-?}")" "$rootless"
    if [[ "${docker_root_dir:-}" =~ ^(/[[:alnum:]_.-]+)+/?$ && "$docker_root_dir" != *..* && -d "$docker_root_dir" ]]; then disk_summary docker "$docker_root_dir"; else printf 'disk_docker_root=status_unknown\n'; fi
  else printf 'docker_info=status_unknown\n'; fi
  if states="$(timed_run 12 docker --host "$DOCKER_HOST" ps --all --format '{{.State}}' 2>/dev/null | run awk 'NF {state[$1]++; total++} END {if (!total) {print "0 0 0 0 0 0"} else printf "%d %d %d %d %d %d", total,state["running"],state["exited"],state["restarting"],state["paused"],total-state["running"]-state["exited"]-state["restarting"]-state["paused"]}')"; then printf 'containers_total_running_exited_restarting_paused_other=%s status=valid\n' "$states"; else printf 'container_inventory=status_unknown\n'; fi
  if stats="$(timed_run 12 docker --host "$DOCKER_HOST" stats --no-stream --format '{{.CPUPerc}}|{{.MemPerc}}' 2>/dev/null | run awk -F'|' 'function m(v){return v~/^[0-9]+([.][0-9]+)?%$/?v:"unparsed"} NF>=2 {printf "slot=%02d cpu=%s memory=%s\n",NR,m($1),m($2);n++} END {if(!n) print "none"}')"; then printf 'container_stats_status=valid\n%s\n' "$stats"; else printf 'container_stats_status=unknown\n'; fi
  if storage="$(timed_run 12 docker --host "$DOCKER_HOST" system df --format '{{.Type}}|{{.TotalCount}}|{{.Size}}|{{.Reclaimable}}' 2>/dev/null | run awk -F'|' 'NF==4 {for(i=1;i<=4;i++)gsub(/[^[:alnum:]_.% -]/,"?",$i); printf "type=%s count=%s size=%s reclaimable=%s\n",$1,$2,$3,$4;n++} END {if(!n) print "none"}')"; then printf 'docker_storage_status=valid\n%s\n' "$storage"; else printf 'docker_storage_status=unknown\n'; fi
else printf 'docker_engine=status_unknown\n'; fi

section networks
docker_net_status=unavailable; route_status=unavailable; inspect_failures=0; cidrs=''; docker_network_count=0; host_route_count=0
if [[ "$docker_status" == valid ]]; then
  if network_ids="$(timed_run 12 docker --host "$DOCKER_HOST" network ls --quiet 2>/dev/null)"; then
    docker_net_status=valid
    while IFS= read -r network_id; do
      [[ -n "$network_id" ]] || continue
      [[ "$network_id" =~ ^[0-9a-fA-F]{12,64}$ ]] || { inspect_failures=$((inspect_failures+1)); continue; }
      if subnet_text="$(timed_run 12 docker --host "$DOCKER_HOST" network inspect --format '{{range .IPAM.Config}}{{.Subnet}}{{"\n"}}{{end}}' "$network_id" 2>/dev/null)"; then
        while IFS= read -r subnet; do
          [[ "$subnet" =~ ^[0-9a-fA-F:.]+/[0-9]{1,3}$ ]] || continue
          cidrs+="$subnet"$'\n'; docker_network_count=$((docker_network_count+1))
        done <<< "$subnet_text"
      else inspect_failures=$((inspect_failures+1)); fi
    done <<< "$network_ids"
    ((inspect_failures == 0)) || docker_net_status=partial
  else docker_net_status=failed; fi
fi
if route_text="$(run ip -o -4 route show 2>/dev/null)"; then
  route_status=valid
  route_cidrs="$(printf '%s\n' "$route_text" | run awk '$1 != "default" && $1 ~ /^[0-9.]+\/[0-9]+$/ {print $1}')"
  while IFS= read -r route_cidr; do [[ "$route_cidr" =~ ^[0-9.]+/[0-9]{1,2}$ ]] || continue; cidrs+="$route_cidr"$'\n'; host_route_count=$((host_route_count+1)); done <<< "$route_cidrs"
else route_status=failed; fi
if overlap_summary="$(printf '%s' "$cidrs" | timed_run 5 python3 -I -c '
import ipaddress, sys
target = ipaddress.ip_network("172.30.42.0/24")
networks = set()
for raw in sys.stdin:
    raw = raw.strip()
    if not raw:
        continue
    try:
        network = ipaddress.ip_network(raw, strict=False)
    except ValueError:
        continue
    if network.version == 4:
        networks.add(network)
matches = {network for network in networks if network.overlaps(target)}
print("yes" if matches else "no", len(networks), len(matches))
' 2>/dev/null)"; then
  read -r overlap total_networks overlap_count <<< "$overlap_summary"
  if [[ "$overlap" == yes ]]; then overlap_status=yes
  elif [[ "$docker_net_status" == valid && "$route_status" == valid ]]; then overlap_status=no
  elif [[ "$docker_net_status" == partial || "$docker_net_status" == failed || "$route_status" == failed || "$docker_net_status" == unavailable ]]; then overlap_status=unknown
  else overlap_status=unknown; fi
  if [[ "$docker_net_status" == valid && "$route_status" == valid ]]; then inventory_status=valid; else inventory_status=partial; fi
  printf 'network_inventory=%s docker_source=%s host_route_source=%s docker_subnet_count=%s host_route_count=%s parsed_network_count=%s overlap_count=%s cidr_overlap=%s target=%s\n' \
    "$inventory_status" "$docker_net_status" "$route_status" "$docker_network_count" "$host_route_count" "${total_networks:-0}" "${overlap_count:-0}" "$overlap_status" "$EXPECTED_CIDR"
else
  if [[ "$docker_net_status" == valid || "$docker_net_status" == partial || "$route_status" == valid ]]; then network_status=partial; else network_status=unavailable; fi
  printf 'network_inventory=%s docker_source=%s host_route_source=%s docker_subnet_count=%s host_route_count=%s cidr_overlap=unknown target=%s parser=unavailable\n' "$network_status" "$docker_net_status" "$route_status" "$docker_network_count" "$host_route_count" "$EXPECTED_CIDR"
fi

section ports
ss_status=failed; docker_ports_status=failed; port_18080_found=no; port_count=0
if ss_output="$(run ss -lntH 2>/dev/null)"; then
  ss_status=valid
  while IFS= read -r line; do
    read -r _ _ _ address _ <<< "$line"
    [[ -n "${address:-}" ]] || continue
    port="${address##*:}"
    [[ "$port" =~ ^[0-9]{1,5}$ ]] || continue
    scope=specific; [[ "$address" =~ ^(127\.[0-9.]+|\[::1\]|::1): ]] && scope=loopback
    [[ "$address" =~ ^(\*|0\.0\.0\.0|\[::\]|::): ]] && scope=wildcard
    printf 'listener_port=%s scope=%s\n' "$port" "$scope"
    [[ "$port" == 18080 ]] && port_18080_found=yes
  done <<< "$ss_output"
fi
if [[ "$docker_status" == valid ]]; then
  if docker_published="$(timed_run 12 docker --host "$DOCKER_HOST" ps --format '{{.Ports}}' 2>/dev/null | run python3 -I -c '
import re, sys
ports = set()
for line in sys.stdin:
    ports.update(re.findall(r"(?:^|[, ])(?:\[[^]]+\]|[0-9.]+|\*)?:(\d+)->", line))
print(" ".join(sorted(ports, key=int)))
' 2>/dev/null)"; then
    docker_ports_status=valid
    for port in $docker_published; do port_count=$((port_count+1)); [[ "$port" == 18080 ]] && port_18080_found=yes; done
  fi
fi
if [[ "$port_18080_found" == yes ]]; then port_18080=occupied
elif [[ "$ss_status" == valid && "$docker_ports_status" == valid ]]; then port_18080=free_at_audit_time
else port_18080=unknown; fi
printf 'port_18080=%s ss_source=%s docker_published_source=%s docker_published_port_count=%s\n' "$port_18080" "$ss_status" "$docker_ports_status" "$port_count"

section caddy
caddy_host_status=unknown; caddy_host_active=unknown; caddy_docker_status=unknown; container_caddy_count=0
if has_tool systemctl; then
  if caddy_load="$(timed_run 5 systemctl show caddy -p LoadState --value 2>/dev/null)"; then
    case "$caddy_load" in
      loaded) caddy_host_status=detected; if timed_run 5 systemctl is-active --quiet caddy >/dev/null 2>&1; then caddy_host_active=yes; else caddy_host_active=no_or_unknown; fi ;;
      not-found) caddy_host_status=not_detected; caddy_host_active=no ;;
      *) caddy_host_status=unknown ;;
    esac
  fi
fi
if [[ "$docker_status" == valid ]]; then
  if docker_images="$(timed_run 12 docker --host "$DOCKER_HOST" ps --all --format '{{.Image}}' 2>/dev/null | run awk 'tolower($0) ~ /(^|\/)caddy([:@]|$)/ {n++} END {print n+0}')"; then caddy_docker_status=valid; container_caddy_count="$docker_images"; else caddy_docker_status=unknown; fi
fi
if [[ "$caddy_host_status" == detected && "$caddy_docker_status" == valid && "$container_caddy_count" -gt 0 ]]; then caddy_detected=yes; caddy_topology=both_or_ambiguous
elif [[ "$caddy_host_status" == detected && "$caddy_docker_status" == valid ]]; then caddy_detected=yes; caddy_topology=host_unit_detected
elif [[ "$caddy_host_status" == not_detected && "$caddy_docker_status" == valid && "$container_caddy_count" -gt 0 ]]; then caddy_detected=yes; caddy_topology=container_detected
elif [[ "$caddy_host_status" == not_detected && "$caddy_docker_status" == valid ]]; then caddy_detected=no; caddy_topology=not_detected
else caddy_detected=unknown; caddy_topology=unknown; fi
printf 'caddy_detected=%s host_unit=%s host_active=%s docker_image_match_count=%s docker_source=%s topology=%s_manual_review_required\n' "$caddy_detected" "$caddy_host_status" "$caddy_host_active" "$container_caddy_count" "$caddy_docker_status" "$caddy_topology"

section dns_tls_egress
if dns4="$(timed_run 5 getent ahostsv4 "$STAGING_HOST" 2>/dev/null)"; then dns4_status=valid; dns4_count="$(printf '%s\n' "$dns4" | run awk 'NF {seen[$1]=1} END {for (x in seen) n++; print n+0}')"; else dns4_status=failed; dns4_count=unknown; fi
if dns6="$(timed_run 5 getent ahostsv6 "$STAGING_HOST" 2>/dev/null)"; then dns6_status=valid; dns6_count="$(printf '%s\n' "$dns6" | run awk 'NF {seen[$1]=1} END {for (x in seen) n++; print n+0}')"; else dns6_status=failed; dns6_count=unknown; fi
printf 'staging_dns_ipv4_count=%s ipv4_status=%s ipv6_count=%s ipv6_status=%s\n' "$dns4_count" "$dns4_status" "$dns6_count" "$dns6_status"
if timed_run 10 openssl s_client -connect "${STAGING_HOST}:443" -servername "$STAGING_HOST" -verify_hostname "$STAGING_HOST" -verify_return_error -brief </dev/null >/dev/null 2>&1; then printf 'staging_tls=verified status=valid\n'; else printf 'staging_tls=failed_or_unavailable status=unknown\n'; fi

probe_https() {
  local label="$1" url="$2" response code verify
  if response="$(timed_run 10 curl --disable --proto '=https' --head --silent --show-error --connect-timeout 3 --max-time 8 --output /dev/null --write-out '%{http_code}|%{ssl_verify_result}' "$url" 2>/dev/null)"; then
    IFS='|' read -r code verify <<< "$response"
    if [[ "$verify" == 0 ]]; then printf 'https_%s=tls_verified http_status=%s authentication=not_tested\n' "$label" "$(clean_scalar "$code")"; else printf 'https_%s=tls_unverified status=unknown\n' "$label"; fi
  else printf 'https_%s=command_failed_or_unreachable status=unknown\n' "$label"; fi
}
probe_https resend https://api.resend.com/
probe_https turnstile https://challenges.cloudflare.com/turnstile/v0/siteverify
probe_https github https://github.com/
probe_https ghcr https://ghcr.io/
probe_https bitwarden https://api.bitwarden.com/

section firewall_and_access
if has_tool ufw; then
  if ufw_output="$(timed_run 5 ufw status 2>/dev/null)"; then ufw_state="$(printf '%s\n' "$ufw_output" | run awk -F: '/^Status:/ {gsub(/[[:space:]]/,"",$2); print tolower($2); found=1} END {if(!found) exit 1}')"; if [[ -n "$ufw_state" ]]; then ufw_count="$(printf '%s\n' "$ufw_output" | run awk 'NR>1&&/(ALLOW|DENY|REJECT)/{n++}END{print n+0}')"; printf 'firewall_ufw=%s rule_count=%s status=valid\n' "$(clean_scalar "$ufw_state")" "$ufw_count"; else printf 'firewall_ufw=status_unknown\n'; fi; else printf 'firewall_ufw=status_unknown\n'; fi
else printf 'firewall_ufw=not_installed_or_unavailable\n'; fi
if has_tool firewall-cmd; then if fw_state="$(timed_run 5 firewall-cmd --state 2>/dev/null)"; then printf 'firewall_firewalld=%s status=valid\n' "$(clean_scalar "$fw_state")"; else printf 'firewall_firewalld=status_unknown\n'; fi; else printf 'firewall_firewalld=not_installed_or_unavailable\n'; fi
if has_tool nft; then if nft_count="$(timed_run 5 nft list tables 2>/dev/null | run awk 'END{print NR+0}')"; then printf 'firewall_nft_table_count=%s status=valid\n' "$nft_count"; else printf 'firewall_nft=status_unknown\n'; fi; else printf 'firewall_nft=not_installed_or_unavailable\n'; fi
if has_tool iptables; then if policy="$(timed_run 5 iptables -S INPUT 2>/dev/null | run awk '$1=="-P"&&$2=="INPUT"{print $3; found=1}END{if(!found)exit 1}')"; then printf 'firewall_iptables_input_policy=%s status=valid\n' "$(clean_scalar "$policy")"; else printf 'firewall_iptables=status_unknown\n'; fi; else printf 'firewall_iptables=not_installed_or_unavailable\n'; fi
printf 'firewall_rules_and_provider_interactions=manual_review_required\n'

if account="$(run getent passwd mauva-audit 2>/dev/null)" && [[ -n "$account" ]]; then
  IFS=: read -r _ _ audit_uid audit_gid _ audit_home audit_shell <<< "$account"
  shell_class="${audit_shell##*/}"; case "$shell_class" in nologin|false|bash|sh|dash|zsh);; *) shell_class=other;; esac
  printf 'audit_account_found=yes uid=%s gid=%s home_configured=%s shell_class=%s\n' "$(clean_scalar "$audit_uid")" "$(clean_scalar "$audit_gid")" "$([[ -n "$audit_home" ]] && printf yes || printf no)" "$shell_class"
else printf 'audit_account_found=status_unknown\n'; fi
if groups="$(run id -G mauva-audit 2>/dev/null)"; then
  group_count="$(wc -w <<< "$groups" | tr -d '[:space:]')"; docker_gid_status=unknown
  if docker_group="$(run getent group docker 2>/dev/null)"; then
    IFS=: read -r _ _ docker_gid _ <<< "$docker_group"
    if [[ "$docker_gid" =~ ^[0-9]+$ ]]; then docker_gid_status=no; for group_id in $groups; do [[ "$group_id" == "$docker_gid" ]] && docker_gid_status=yes; done; fi
  fi
  printf 'audit_effective_group_count=%s docker_group_effective=%s status=valid\n' "$(clean_scalar "$group_count")" "$docker_gid_status"
else printf 'audit_effective_groups=status_unknown docker_group_effective=unknown\n'; fi
if sudo_listing="$(timed_run 5 sudo -n -l -U mauva-audit 2>/dev/null)"; then
  sudo_summary="$(printf '%s\n' "$sudo_listing" | run awk '/^    \(/ {entries++; if(index($0,"/usr/local/sbin/mauva-vps-audit")) audit++} /NOPASSWD/&&index($0,"/usr/local/sbin/mauva-vps-audit"){nopass++} END{printf "entries=%d audit_rule=%s audit_nopasswd=%s",entries,(audit?"yes":"no"),(nopass?"yes":"no")}')"
  printf 'sudo_policy_%s status=valid\n' "$sudo_summary"
else printf 'sudo_policy=status_unknown\n'; fi
printf 'sshd_authorized_keys_and_proxy_config=manual_review_required\n'

section secrets_runtime
if systemd_version="$(run systemd --version 2>/dev/null | run awk 'NR==1{print $2; found=1}END{if(!found)exit 1}')"; then printf 'systemd_version=%s status=valid\n' "$(clean_scalar "$systemd_version")"; else printf 'systemd=status_unknown\n'; fi
if creds_version="$(run systemd-creds --version 2>/dev/null | run awk 'NR==1{print $2; found=1}END{if(!found)exit 1}')"; then printf 'systemd_creds_version=%s status=valid\n' "$(clean_scalar "$creds_version")"; else printf 'systemd_creds=status_unknown\n'; fi
if timed_run 5 systemd-creds has-tpm2 --quiet >/dev/null 2>&1; then printf 'systemd_creds_tpm2=yes status=valid\n'; else printf 'systemd_creds_tpm2=no_or_unknown\n'; fi
if [[ -e /dev/tpm0 || -e /dev/tpmrm0 ]]; then printf 'tpm_device=present\n'; else printf 'tpm_device=not_visible_not_absence_proof\n'; fi
if run_fstype="$(run findmnt -n -o FSTYPE /run 2>/dev/null)"; then printf 'run_filesystem=%s status=valid\n' "$(clean_scalar "$run_fstype")"; else printf 'run_filesystem=status_unknown\n'; fi
if swap_summary="$(run swapon --show --bytes --noheadings --output SIZE,USED 2>/dev/null | run awk '$1~/^[0-9]+$/&&$2~/^[0-9]+$/{t+=$1;u+=$2;n++}END{printf "%d %d %d",n,t,u}')"; then printf 'swap_entries_total_bytes_used_bytes=%s status=valid\n' "$swap_summary"; else printf 'swap=status_unknown\n'; fi
if suid_dumpable="$(run sysctl -n fs.suid_dumpable 2>/dev/null)" && core_pattern="$(run sysctl -n kernel.core_pattern 2>/dev/null)"; then case "$core_pattern" in '|'*) core_class=handler;; *) core_class=file_pattern_configured;; esac; printf 'fs_suid_dumpable=%s core_pattern_class=%s status=valid\n' "$(clean_scalar "$suid_dumpable")" "$core_class"; else printf 'core_dump_system_policy=status_unknown\n'; fi
if timed_run 5 systemctl is-active --quiet systemd-coredump.socket >/dev/null 2>&1; then printf 'systemd_coredump_socket=active\n'; else printf 'systemd_coredump_socket=inactive_or_unknown\n'; fi
printf 'service_core_dump_limits_backup_snapshot_and_swap_encryption=manual_review_required\n'

section assessment
printf 'rollback_storage_planning_floor_bytes=2147483648 status=planning_only\n'
printf 'capacity_nodeprox_coexistence_caddy_upstream_secret_zero_deploy_ssh=manual_review_required\n'
printf 'contact_mode=must_remain_disabled staging_access_control=not_proven_by_noindex\n'
printf 'audit_script_status=completed_read_only\n'
