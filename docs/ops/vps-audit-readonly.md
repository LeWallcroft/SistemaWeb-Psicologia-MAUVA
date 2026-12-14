# Auditoría de VPS MAUVA — procedimiento de solo lectura

**Estado actualizado MVP 2.5:** OpenSSH Windows autenticó en modo BatchMode usando el alias `mauva-audit` y devolvió solo `mauva-audit`, correspondiente al forced-command actual `/usr/bin/id -un`. No se ejecutó la auditoría del VPS. Se preparó un script local para instalarse root-owned y las instrucciones de autorización en [`vps-audit-install.md`](vps-audit-install.md); el administrador debe revisarlo e instalarlo antes de una ejecución posterior. No modificar NodeProx.

**MVP 2.6:** el artefacto local fue endurecido y su salida limita los datos de red a cantidades/solapamientos, sin mostrar CIDR exactos ni rutas. Requiere directorios Docker-config y lock root-owned; los estados fallidos/parciales se reportan como desconocidos. Su digest e instrucciones administrativas actualizadas están en el runbook de instalación. La auditoría del VPS no se ejecutó.

## Reglas

- No copiar secretos ni publicar salida completa de `docker inspect`, `env`, archivos Compose o configuración Caddy.
- No ejecutar comandos mutantes como `docker compose up/down`, `pull`, `prune`, `systemctl restart`, `caddy reload`, apertura de puertos o cambios DNS.
- Redactar dominios privados, rutas personales, IPs públicas, variables y credenciales al compartir resultados. Mantener solo datos necesarios para capacidad, límites, topología y puertos.

## Inventario de solo lectura

En Linux, ejecutar individualmente y guardar salida local protegida:

```sh
date -Is
uname -a
lscpu
nproc
free -h
df -hT
df -i
docker version
docker info --format 'CPUs={{.NCPU}} Memory={{.MemTotal}} Storage={{.Driver}} Root={{.DockerRootDir}}'
docker ps --format 'table {{.Names}}\t{{.Image}}\t{{.Status}}\t{{.Ports}}'
docker stats --no-stream --format 'table {{.Name}}\t{{.CPUPerc}}\t{{.MemUsage}}'
docker system df
docker network ls
ss -lnt
systemctl show docker caddy -p LoadState -p ActiveState -p MainPID
```

Para cada red existente, identificar únicamente nombre, driver, subnet y gateway:

```sh
docker network inspect NOMBRE --format '{{.Name}} {{.Driver}} {{range .IPAM.Config}}{{.Subnet}} gateway={{.Gateway}} {{end}}'
```

Inventariar puertos publicados con `docker ps` y `ss -lnt`. Revisar Caddy desde su despliegue y confirmar si corre como servicio del host o contenedor. Inspeccionar solo el bloque de dominio/upstream y mecanismo de headers; no volcar adaptaciones completas o variables secretas. Confirmar el puerto loopback previsto (18080) libre antes de cualquier cambio futuro.

### Comprobación de Caddy

Ejecutar solo el bloque que corresponda. Son consultas de estado/validación; no recargan ni reinician Caddy:

Si es servicio del host:

```sh
systemctl show caddy -p LoadState -p ActiveState -p MainPID
caddy version
caddy validate --config /etc/caddy/Caddyfile
```

Si es contenedor, identificarlo con `docker ps` y usar su nombre local:

```sh
docker exec NOMBRE_CONTENEDOR caddy version
docker exec NOMBRE_CONTENEDOR caddy validate --config /etc/caddy/Caddyfile
```

Si la validación falla porque la configuración vive en otra ruta, localizar la ruta sin imprimir el contenido completo y repetir `caddy validate --config RUTA`. En el archivo, el administrador debe revisar manualmente solo el sitio MAUVA (si ya existe), el destino de `reverse_proxy` y las reglas `header_up`/TLS. No usar `cat`, `docker inspect` sin formato ni `caddy adapt --pretty` para recolectar el archivo completo: puede contener dominios privados, rutas o valores sensibles. Al compartir resultados, informar solo si Caddy está activo, su versión, validación aprobada/fallida, si el upstream puede alcanzar el loopback 18080 y si el proxy reemplaza/sanea `X-Forwarded-*`; redactar hostnames, IPs, paths y directivas con valores secretos.

## Evaluación de coexistencia

1. Comparar `nproc`, memoria disponible, espacio e inodos, consumo actual (`docker stats`) y reservas/límites de otros servicios.
2. Comprobar los puertos 80/443 y el puerto loopback propuesto, sin detener ni reconfigurar procesos.
3. Comparar el CIDR de prueba MAUVA `172.30.42.0/24` con todas las redes Docker y rutas del host. Elegir un rango no solapado antes de adaptar Compose.
4. Confirmar que MAUVA tendrá redes propias, sin conectarse a redes NodeProx ni montar volúmenes/archivos de otros servicios.
5. Verificar cómo llega Caddy al frontend: el diseño actual publica Nginx solo en `127.0.0.1:18080`. Si Caddy es contenedor y no alcanza el loopback del host, no agregar red compartida hasta revisar el límite de aislamiento y el proxy con autorización.
6. Confirmar que Caddy termina HTTPS para el dominio independiente y sanea `X-Forwarded-*`; Nginx solo conserva el `X-Forwarded-For` emitido por este proxy confiable. Fastify confía exclusivamente en la IP/CIDR real de Nginx MAUVA.
7. No habilitar salida de correo hasta que privacidad, destinatario, remitente, dominio, Turnstile, retención y secretos estén aprobados.

## Propuesta de Caddy, no aplicada

Solo si Caddy es un proceso host y se confirma libre el loopback:

```caddyfile
mauva-dominio-aprobado.example {
    reverse_proxy 127.0.0.1:18080
}
```

Reemplazar el marcador por el dominio aprobado. No agregar este bloque a NodeProx ni recargar Caddy en este MVP. Caddy normalmente controla `X-Forwarded-*` en el proxy de salida y evita aceptar sin validación headers de cliente; si hay CDN/proxy delante, configurar sus CIDR oficiales y validar la cadena según la versión instalada. Consultar documentación vigente de Caddy antes de aplicar.

## Despliegue y rollback futuro

El despliegue queda fuera de esta intervención. Antes de una autorización de producción: revisión humana de cambios, respaldo de configuración proxy, identificación de imágenes por digest, comprobación de espacio y redes, revisión legal, validación de Compose, plan de ventana y contacto de rollback. Desplegar solo el proyecto Compose MAUVA y comprobar `/healthz`, rutas estáticas y endpoint disabled; activar correo en un cambio separado con datos sintéticos. Para revertir, detener únicamente el proyecto MAUVA y restaurar sus imágenes/configuración previamente versionadas. No apagar, reiniciar ni modificar recursos NodeProx.

## Datos por registrar tras la auditoría

Capacidad CPU/RAM/almacenamiento disponible; puertos; tipo/versión de Caddy; redes y CIDRs; método seguro para acceso al upstream; solapamientos; límites aprobables; riesgos; quién ejecutó y cuándo. No registrar credenciales ni datos de correo.

## Extensión de secretos y runtime — solo lectura

Ejecutar por un administrador autorizado en Linux. No compartir nombres de usuarios, hostpaths, dominios, tokens, variables de entorno ni contenido de configuraciones. Publicar solo estados y valores agregados. No leer `.env`, credenciales systemd, `/var/lib/systemd/credential.secret`, archivos de Caddy, secrets Docker ni archivos del gestor.

```sh
date -Is
uname -r
systemd --version | head -n 1
systemd-creds --version
systemd-creds has-tpm2 --quiet; printf 'tpm2_check_exit=%s\n' "$?"
findmnt -no TARGET,FSTYPE,OPTIONS /run
swapon --show --noheadings --output TYPE,SIZE,USED,PRIO
sysctl -n fs.suid_dumpable
sysctl -n kernel.core_pattern
ulimit -c
getent group docker | awk -F: '{n=split($4,a,","); printf "docker_group_configured=yes member_count=%d\n", ($4==""?0:n)}'
docker info --format 'server={{.ServerVersion}} root={{.DockerRootDir}} security={{json .SecurityOptions}}'
docker ps --format 'table {{.Names}}\t{{.Image}}\t{{.Status}}'
```

No pegar la línea completa de `getent group docker`; compartir únicamente el contador. Tampoco compartir el `DockerRootDir` si su ruta contiene usuario o nombre interno. `systemd-creds has-tpm2` detecta si el guest expone TPM, pero no verifica calidad del vTPM, configuración de PCR o recuperación; el proveedor debe confirmarlo por separado.

Comprobar los mounts de los contenedores por destino, modo read-only y presencia de Docker socket, omitiendo fuente del host y contenido. Los únicos mounts de `/run/secrets/*` futuros deberían pertenecer al contenedor API MAUVA. No invocar `docker inspect` sin `--format` ni listar environments/configs completos.

Para memoria/backup, el administrador debe indicar sin compartir nombres de cuenta ni secretos: si `/run` es tmpfs, si swap está activa y cifrada, si el host escribe core dumps, si snapshots incluyen RAM/hibernación, qué rutas cubre backup/retención, y qué identidad OIDC/TPM/systemd permite el proveedor. Estas respuestas no se pueden descubrir desde este repo y no deben asumirse. No desactivar swap, core dumps ni snapshots del host compartido sin cambio autorizado y evaluación de impacto a NodeProx.

Probar conectividad del guest hacia un proveedor de secretos solo después de seleccionar ese proveedor; la comprobación debe ser DNS/TLS/puerto sin token ni descargar valores. No ejecutar `curl` a endpoints de login con credenciales reales durante una auditoría inicial. La selección de proveedor y las reglas de egress requieren aprobación posterior.

## Hostname temporal y protección de staging — análisis, no cambio

El cliente autorizó como decisión de producto alojar temporalmente MAUVA en un subdominio de `nodeprox.org`; el candidato `mauva.nodeprox.org` aún no está confirmado. No crear DNS, editar Caddy, publicar ni acceder al VPS con esta nota. Cuando se autorice auditoría, confirmar el FQDN, quién administra DNS y si el tráfico pasa por Cloudflare o llega directamente a Caddy. `noindex`/`robots.txt` reducen indexación, pero no autentican usuarios. Evaluar autenticación en Caddy/reverse proxy o Cloudflare Access (esta última solo si la topología y el hostname son compatibles y están autorizados); revisar el origen para que no permita bypass.

Turnstile: widget Managed ya existe según el cliente; no inspeccionar/exportar las claves en la auditoría. Confirmar el FQDN configurado usando el dashboard bajo custodia del administrador y mantener solo el hostname exacto `mauva.nodeprox.org` si se confirma. Cloudflare autoriza también subdominios descendientes del hostname permitido, por tanto evitar `nodeprox.org`. Separar widget/sitekey/secret de staging y producción. La Site Key es pública; la Secret Key vive solo en Fastify. Backend valida respuesta Siteverify y el hostname/action esperado.

Resend: `mail.mauva.nodeprox.org` es un remitente subdominio en evaluación, no creado/verificado. Antes de cualquier cambio autorizado, inventariar solo los registros DNS pertinentes (nombres y tipos; redactar datos que revelen infraestructura) y compararlos con los valores que Resend muestre para el dominio. No modificar registros MX/SPF/DKIM/DMARC existentes de NodeProx ni los de `nodeprox.org`; un posible subdominio de envío tampoco implica buzón de entrada. El cambio definitivo de dominio requerirá separar las credenciales/configuración y confirmar la transición.

## Ejecución administrativa MVP 2.4 — solo lectura

**Estado de esta ejecución (2026-12-12):** Codex no tenía clave SSH cargada en el agente ni una configuración de host autorizada/verificable; no se abrió conexión. Ejecutar lo siguiente desde una sesión Linux ya autenticada por el administrador. El FQDN `mauva.nodeprox.org` fue confirmado por el cliente; la frase anterior que lo llamaba candidato pendiente queda superada. DNS, TLS y proxy no se comprobaron desde este entorno.

Conservar la salida detallada únicamente en el host y compartir el resumen saneado de [`MVP-24-vps-audit.md`](../testing/MVP-24-vps-audit.md). No ejecutar `docker inspect` sin formato, `env`, `printenv`, lecturas de `.env`, secrets, Caddyfile completo, `journalctl` amplio o comandos de cambio.

### Sistema y capacidad

```sh
date -Is
cat /etc/os-release | sed -n -E '/^(PRETTY_NAME|ID|VERSION_ID)=/p'
uname -srmo
nproc
lscpu | sed -n -E '/^(Architecture|CPU\(s\)|Model name|Thread|Core|Socket):/p'
free -h
df -hT / /var/lib/docker /run
df -i / /var/lib/docker /run
docker version --format 'client={{.Client.Version}} server={{.Server.Version}}'
docker compose version
docker info --format 'cpus={{.NCPU}} memory_bytes={{.MemTotal}} storage={{.Driver}}'
docker system df
docker stats --no-stream --format 'name={{.Name}} cpu={{.CPUPerc}} memory={{.MemUsage}}'
```

Nombres de contenedores se conservan localmente; compartir agregados de CPU/RAM y mayor consumidor sin nombres. Si algún punto de montaje no existe, omitirlo e indicar que no fue medido.

### Contenedores, redes y puertos

```sh
docker ps --format 'image={{.Image}} status={{.Status}} ports={{.Ports}}'
docker network ls --format 'driver={{.Driver}}'
for id in $(docker network ls -q); do
  docker network inspect "$id" --format '{{.Driver}} {{range .IPAM.Config}}{{.Subnet}} gateway={{.Gateway}} {{end}}'
done
ip -4 route
ss -lntp
ss -lnt '( sport = :80 or sport = :443 or sport = :18080 )'
```

Comparar localmente los CIDR/rutas contra `172.30.42.0/24`; compartir solo los rangos necesarios. No crear o unir redes. Si Caddy está en el host, `127.0.0.1:18080` puede servir como upstream si está libre. Si Caddy está en contenedor, su loopback no es el del host; no compartir redes ni cambiar su topología durante la auditoría.

### Caddy

Si está instalado como servicio del host:

```sh
systemctl show caddy -p LoadState -p ActiveState -p MainPID
caddy version
caddy validate --config /etc/caddy/Caddyfile
```

Si `systemctl` indica que no existe y `docker ps` identifica Caddy como contenedor, ejecutar dentro de ese contenedor:

```sh
docker exec NOMBRE_LOCAL caddy version
docker exec NOMBRE_LOCAL caddy validate --config RUTA_CONFIRMADA
```

No imprimir Caddyfile, `docker inspect`, salida adaptada ni variables. Registrar solo host/contenedor, versión, validación y si existe ruta hasta el upstream propuesto. La ruta de un Caddy en contenedor hacia un upstream MAUVA requiere una propuesta de aislamiento posterior; no asumir conectividad al loopback del host.

### Complemento posterior a la auditoría — Caddy en contenedor

La auditoría restringida de MVP 2.5 confirmó esta condición general. No repetir la auditoría para descubrir Caddy. Cuando el administrador prepare una ventana de arquitectura, validar desde su sesión privilegiada y solo lectura la fuente Compose efectiva, el modo de red, aliases, red compartida existente y upstream actual. Mantener la salida en la sesión; no copiar IDs, nombres de red/servicio, IPs, configuración, certificados o puertos al repositorio o Notion.

Ejemplo de inspección acotada, ejecutado por el administrador después de identificar privadamente el contenedor correcto:

```sh
docker inspect --format 'mode={{.HostConfig.NetworkMode}} networks={{range $name,$net := .NetworkSettings.Networks}}{{$name}} aliases={{range $net.Aliases}}{{.}} {{end}};{{end}}' "$CADDY_ID"
docker network inspect --format 'driver={{.Driver}} internal={{.Internal}} attachable={{.Attachable}} members={{len .Containers}}' "$CADDY_NETWORK"
```

No definir `CADDY_ID`/`CADDY_NETWORK` desde texto no revisado, no usar `eval` ni inspección completa. El informe compartido debe reducirse a sí/no sobre Caddy→alias Nginx, persistencia en Compose, NodeProx sin cambios, TLS validado y acceso staging aplicado. La propuesta de red y el cambio/reversión de Compose están detallados en [`MVP-25-infrastructure-consolidation.md`](../testing/MVP-25-infrastructure-consolidation.md); requieren autorización por separado y no forman parte de la auditoría.

### DNS, TLS y salida de red sin credenciales

```sh
getent ahostsv4 mauva.nodeprox.org | awk '{print $1}' | sort -u
timeout 8 openssl s_client -connect mauva.nodeprox.org:443 -servername mauva.nodeprox.org -brief </dev/null 2>&1 | sed -n '1,8p'
for url in https://github.com/ https://ghcr.io/ https://api.bitwarden.com/; do
  printf 'endpoint=%s ' "$url"
  curl --max-time 8 -sS -o /dev/null -w 'code=%{http_code} connect_s=%{time_connect} tls_s=%{time_appconnect}\n' "$url" || printf 'endpoint_check=failed\n'
done
```

No se usa token, no se descargan datos y no se solicita la página web de staging. TLS solo verifica resolución/ruta/handshake desde el VPS; no demuestra que la puerta de acceso esté activa.

### Firewall, permisos y SSH

```sh
if command -v ufw >/dev/null 2>&1; then ufw status verbose; fi
if command -v firewall-cmd >/dev/null 2>&1; then firewall-cmd --state; firewall-cmd --get-active-zones; fi
id -u
getent group docker | awk -F: '{n=split($4,a,","); printf "docker_group_configured=yes member_count=%d\n", ($4==""?0:n)}'
if command -v sshd >/dev/null 2>&1; then
  sshd -T 2>/dev/null | awk '/^(pubkeyauthentication|passwordauthentication|permitrootlogin|allowtcpforwarding|permitopen|forcecommand|authenticationmethods) /'
fi
```

Firewall se revisa localmente y se comparte solo si ingress/egress puede limitarse y si SSH podría acotarse a una fuente aprobada. No compartir listas de usuarios, reglas completas, IP pública o claves. `sshd -T` informa valores generales y no resuelve por sí solo reglas `Match` para un futuro usuario deploy. Dicho usuario no debe tener shell arbitraria, root, sudo general ni grupo `docker`; su forced-command se instala y valida únicamente en un cambio posterior autorizado.

### systemd, TPM, tmpfs, swap y backups

```sh
systemd --version | head -n 1
systemd-creds --version
systemd-creds has-tpm2 --quiet; printf 'has_tpm2_exit=%s\n' "$?"
test -e /dev/tpm0 && echo tpm0_present=yes || echo tpm0_present=no
test -e /dev/tpmrm0 && echo tpmrm0_present=yes || echo tpmrm0_present=no
findmnt -no FSTYPE,OPTIONS /run
swapon --show --noheadings --output TYPE,SIZE,USED,PRIO
sysctl -n fs.suid_dumpable
ulimit -c
```

No leer `/var/lib/systemd/credential.secret`, archivos de credenciales, secretos Docker o variables. El administrador debe indicar, desde su política de backup, si snapshots incluyen memoria/hibernación, rutas y retención que cubren ciphertexts, si swap está cifrada, y si core dumps persisten. La presencia de dispositivo TPM no prueba confianza/configuración PCR, recuperación ni protección frente a root/hypervisor.

Registrar resultados resumidos en `docs/testing/MVP-24-vps-audit.md`. No adjuntar logs completos, configuraciones ni inventario de aplicaciones ajenas al proyecto.
