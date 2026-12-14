# MVP 2.7 — publicación y primer staging

Estado: código y formularios locales preparados; no push, publicación GHCR ni despliegue ejecutados. La prohibición explícita de push y de modificar Caddy sin aprobación se mantiene. No declarar HTTPS operativo hasta comprobarlo.

## Confirmaciones y bloqueos concretos

- Administrador confirma instalación REAL de systemd-creds host: servicio staging enabled/active, Result=success, ExecMainStatus=0, LimitCORE=0; archivos UID/GID1000 0400, directorio staging root0700, runtime tmpfs con nosuid/nodev/noexec, lectura directa no autorizada denegada y recuperación después de reiniciar el servicio. Evidencia administrativa recibida, no pruebas repetidas por Codex. Esto cierra la implementación de secretos de staging; no acredita reboot completo del VPS ni activa correo.
- GitHub consultado en lectura: repo público, main; `git ls-remote` devuelve 3e63c16cf80f838aff959ab615cd3d1c6fb6cbdc. Cinco commits locales ya existentes: 28a3fb4, c655ecd, dae4a95, 5ed30fc, ff32d72. El código nuevo aún no está en remoto. Protecciones actuales requieren revisión en panel; no se deduce su estado de esta consulta.
- Consulta HEAD pública sin credenciales: handshake fallido, curl35/HTTP000. No existe código HTTP que permita atribuirlo a Access o afirmar 525/526. Se requiere diagnóstico administrativo edge/origen; no usar -k.
- No se recibieron claves ni se accedió nuevamente al VPS. CONTACT_MODE=disabled y noindex conservados.

## Commits definitivos propuestos, sin stage

Los cinco commits anteriores se conservan sin reescritura. Separar nuevos cambios en:

1. `security: remedia imágenes y conserva gates de publicación`: Dockerfiles, .dockerignore, informes públicos sanitizados MVP2.3/SBOM y scripts CI. No adjuntar salida del host.
2. `ops: instala credenciales cifradas systemd y promoción manual`: infra/secrets, unidades, Compose standalone/overlay, scripts de promoción, pruebas sintéticas, ADR0006 y runbooks saneados. Nunca artifacts/, .cred, backups ni /etc o /run del VPS.
3. `ci: prepara publicación GHCR revisada por digest`: .github/workflows, permisos mínimos, gates e informe de digests para promoción.
4. `feat: completa contacto y documentos legales accesibles`: content/legal.ts, componentes/modales, rutas legales, contactos/textos, estilos, sitemap y pruebas.
5. `docs: registra cierre staging y continuidad`: ADR0007, HANDOFF, KNOWLEDGE, evidencia MVP2.7 y fuentes legales.

No usar git add . sobre el árbol acumulado. Revisar cada diff/index antes de commit. Imágenes nuevas sin seguimiento duplicadas JPG/WEBP quedan fuera hasta verificar procedencia/licencia; no se eliminan. docs/info, Stylo-skills, tests PDF, artifacts, node_modules y secretos excluidos. .cred/.cred.next excluidos también del contexto Docker. Los hashes de imágenes, direcciones genéricas y código de instalador no equivalen a autorización para publicar un inventario interno del VPS.

## Acciones GitHub y publicación

1. Settings → Rules/Branches: proteger main con PR y revisión; checks CI obligatorios; bloquear force pushes/deletion. Revisar cobertura de tags. Asignar propietario real a cambios de workflows/scripts/infra; no inventar CODEOWNERS. Verificar opciones disponibles en el plan.
2. Settings → Environments → image-publication: permitir main/versiones revisadas, aprobación previa si el plan permite; impedir autoaprobación cuando corresponda. Actions con lectura por defecto; job publish solicita únicamente packages:write y contents:read. No crear secretos Resend/Turnstile/SSH en Actions.
3. Revisar y autorizar commits/push por separado. Después de push autorizado, Actions → MAUVA release → Run workflow en main revisada. Activar variable MAUVA_PUBLISH_IMAGES_ENABLED=true solo para la publicación autorizada; puede mantenerse false fuera de ventanas. Los jobs fallidos bloquean publish.
4. CI compila/prueba; publisher construye, escanea y publica el MISMO artefacto cargado, tag por SHA y referencias por digest. No se reconstruye entre scan/push. El resumen del workflow mostrará SHA y las dos referencias inmutables. No avanzar si Trivy/Gitleaks fallan. No se afirma que imágenes futuras conservarán el resultado histórico de seguridad.
5. Decidir visibilidad de ambos paquetes en GHCR. Un repo público no implica paquetes públicos. Paquete público permite pull anónimo. Privado: PAT classic con read:packages y acceso al paquete, preferentemente identidad de lectura limitada a MAUVA. Un PAT classic no es por sí solo un token restringido a un repositorio. No otorgar write/delete ni usar token runtime de correo.

Fuente: [GHCR](https://docs.github.com/en/packages/working-with-a-github-packages-registry/working-with-the-container-registry).

## Pull administrativo, sin build en VPS

Desde sesión administrativa autorizada. Los valores de digest/SHA no son secretos. Solo copiar un paquete de release revisado con archivos app/deploy bajo /opt/mauva/releases/SHA; nunca mezclar con directorios NodeProx.

Si paquetes privados:

```bash
set +x
umask 077
ulimit -c 0
export DOCKER_CONFIG="$(mktemp -d /run/mauva-ghcr.XXXXXXXX)"
read -rp 'Usuario GHCR con acceso de lectura: ' GHCR_USER
read -rsp 'Token read:packages: ' GHCR_TOKEN; printf '\n'
printf '%s' "$GHCR_TOKEN" | docker login ghcr.io --username "$GHCR_USER" --password-stdin
unset GHCR_TOKEN
```

Leer referencias del resumen aprobado y validar antes de pull:

```bash
read -rp 'SHA fuente aprobado: ' RELEASE_SHA
read -rp 'Referencia web completa: ' MAUVA_WEB_IMAGE
read -rp 'Referencia API completa: ' MAUVA_API_IMAGE
[[ "$RELEASE_SHA" =~ ^[0-9a-f]{40}$ ]]
[[ "$MAUVA_WEB_IMAGE" =~ ^ghcr.io/lewallcroft/mauva-web@sha256:[0-9a-f]{64}$ ]]
[[ "$MAUVA_API_IMAGE" =~ ^ghcr.io/lewallcroft/mauva-api@sha256:[0-9a-f]{64}$ ]]
docker pull "$MAUVA_WEB_IMAGE"
docker pull "$MAUVA_API_IMAGE"
docker image inspect "$MAUVA_WEB_IMAGE" --format '{{json .RepoDigests}}'
docker image inspect "$MAUVA_API_IMAGE" --format '{{json .RepoDigests}}'
```

Cerrar autenticación privada con `docker logout ghcr.io` usando ese DOCKER_CONFIG tmpfs. No crear ~/.docker/config.json con el token, no mostrar config y no borrar credenciales globales Docker. Conservar actuales/anterior para rollback. No prune ni compilar en VPS.

## Caddy: lectura mínima antes de cambio aprobado

Los datos de estas consultas quedan en la sesión administrativa privada. No instalar otro proxy ni usar mauva-audit para modificar.

```bash
read -rp 'ID del contenedor Caddy existente: ' CADDY_ID
docker inspect "$CADDY_ID" --format 'mode={{.HostConfig.NetworkMode}} service={{index .Config.Labels "com.docker.compose.service"}} project={{index .Config.Labels "com.docker.compose.project"}} files={{index .Config.Labels "com.docker.compose.project.config_files"}} workdir={{index .Config.Labels "com.docker.compose.project.working_dir"}}'
docker inspect "$CADDY_ID" --format '{{range .Mounts}}{{.Type}} {{.Source}} -> {{.Destination}}{{println}}{{end}}'
docker exec "$CADDY_ID" caddy version
```

Si mode=host, loopback puede ser accesible; no deducir aislamiento por estar en Docker. Para la red dedicada preparada en Compose, si se decide pasar de host a bridge debe existir autorización de impacto general: detenerse, no hacerlo como cambio ordinario MAUVA. Si ya usa bridge, conservar TODAS sus redes, volúmenes y upstreams. Labels pueden faltar; no adivinar la fuente de configuración.

## Caddy: integración administrativa en ventana aprobada

1. En /opt/mauva/caddy mantener candidato del sitio y overlay de membresía. Hacer copia root-only y hashes de la fuente Compose/Caddyfile reales ANTES de editar, en directorio de respaldo privado. Registrar códigos HTTP/estado de los sitios NodeProx antes, sin publicar nombres/configuraciones.
2. Si no existe la red aprobada, `docker network create mauva-staging-proxy`. No conectar Caddy mediante operación manual no persistente. Añadir a su fuente Compose un alias de red externa con `name: mauva-staging-proxy`, manteniendo todas las conexiones existentes; montar `/opt/mauva/caddy:/etc/mauva-caddy:ro`. No tocar redes internas NodeProx. Guardar el patch privado de la fuente real para rollback.
3. Protección de staging sin plugins: `basic_auth` limitado SOLO al sitio MAUVA. Generar hash mediante `docker exec -it "$CADDY_ID" caddy hash-password`, sin --plaintext: entrada oculta en TTY. Guardar únicamente el usuario y hash en /opt/mauva/caddy/staging-auth.caddy privado, en bloque basic_auth. Dar lectura al UID/GID real de Caddy mediante permisos mínimos, sin permisos generales. No registrar usuario/hash en Git o Notion. No cambiar las cuatro credenciales runtime.
4. Añadir el bloque de infra/staging/Caddyfile.candidate a la fuente Caddy real conservando sus sitios. El import /etc/mauva-caddy/staging-auth.caddy es obligatorio: si falta, Caddy falla validación. No utilizar una contraseña de ejemplo. Basic auth requiere HTTPS y devuelve401 sin autenticar; una sesión autenticada recibe sitio200. Puede complementarse con Cloudflare Access, pero Access sin control de origen no evita su bypass.
5. Validar Compose mediante `docker compose -f RUTA_REAL -f OVERLAY_REVISADO config --quiet`. La validación de Caddy debe usar la configuración NUEVA completa con sus imports/montajes antes de aplicarla; no validar una versión antigua atrapada por un bind mount a un inode reemplazado. En la sesión administrativa comprobar que la ruta montada expone el nuevo archivo. Luego `docker exec "$CADDY_ID" caddy validate --config RUTA_CONTENEDOR --adapter caddyfile`. No volcar caddy adapt, env ni configuración completa.
6. Cambiar membresía/montajes exige recrear únicamente el servicio Caddy desde su fuente Compose original: `docker compose -f RUTA_REAL -f OVERLAY_REVISADO up -d --no-deps NOMBRE_REAL_SERVICIO`. No usar down. Si solo cambió Caddyfile y sus montajes ya eran correctos, `docker exec "$CADDY_ID" caddy reload --config RUTA_CONTENEDOR --adapter caddyfile`. Actualizar CADDY_ID después de recreación. Las rutas/nombre se obtienen del paso de lectura; no son literales ejecutables.
7. Verificar sitios NodeProx con los mismos códigos/funcionalidad que antes, TLS/Access MAUVA, alias web y health. Ante cualquier regresión restaurar copia/patch validado y recrear/recargar SOLO Caddy conforme al cambio; detener únicamente stack MAUVA si causó fallo. No modificar certificados/volúmenes NodeProx ni ejecutar limpieza global.

Referencias: [basic_auth](https://caddyserver.com/docs/caddyfile/directives/basic_auth), [comandos Caddy](https://caddyserver.com/docs/command-line).

## Resolver TLS por la capa que falle

- Cloudflare: registro exacto mauva.nodeprox.org y estado proxy; certificado edge activo que cubra hostname. Full(strict) requiere origen HTTPS con cadena y SAN válidos; no usar Flexible para ocultar el fallo.
- `openssl s_client -connect mauva.nodeprox.org:443 -servername mauva.nodeprox.org -verify_hostname mauva.nodeprox.org -verify_return_error </dev/null` comprueba ruta pública; si está proxyado observa edge, no origen.
- Administrador contrasta origen por su dirección privada conocida usando mismo SNI y validación. Si utiliza Origin CA, aportar CA confiable específica; nunca -k. Revisar Caddy solo en intervalo mínimo sin imprimir headers/credenciales.
- Error TLS previo a HTTP no es un rechazo de formulario. HTTP401 con basic_auth demuestra TLS establecido pero requiere autenticación. 525/526 de Cloudflare orientan respectivamente a handshake/certificado del origen. No se observó ninguno de esos códigos en la prueba actual.
- No declarar solucionado hasta comprobar sin bypass TLS, acceso autenticado y rechazo no autenticado. Cualquier cambio DNS/Caddy requiere aprobación administrativa separada; no se realizó.

## Primer arranque con systemd instalado

La incompatibilidad concreta del helper anterior: `promote-staging.sh` levanta API por Compose directo y no integra el overlay systemd; no usarlo para arrancar el backend instalado. Se conserva para historial/ensayos, no se reimplementa la integración de secretos.

1. Artefactos de app/release bajo /opt/mauva/releases/SHA y /opt/mauva/staging. Utilities systemd ya instaladas conservan /usr/local/libexec y /usr/local/share/mauva; /etc/mauva/staging/release.json sigue siendo configuración del servicio según contrato existente, no una copia del proyecto NodeProx. No cambiar rutas del instalador ya validado.
2. Copiar referencias inmutables y red aprobada a ese release.json root0600 con las claves exactas del runbook systemd; respaldar el archivo previo. Verificar que las plantillas Compose revisadas coinciden con las instaladas usando cmp, sin sobrescribir las instaladas. Incompatibilidad => detener y revisar antes de despliegue.
3. Confirmar `systemctl is-active mauva-secrets@staging`, ejecutar check del helper sin mostrar valores; no regenerar secretos.
4. Durante despliegue autorizado: `systemctl enable --now mauva-api@staging.service`. Verificar estado y health del API interno usando docker exec del contenedor con labels MAUVA, no publicar puerto. CONTACT_MODE debe seguir disabled.
5. Con las variables NO secretas de referencias/subred definidas y MAUVA_ENVIRONMENT=staging, iniciar SOLO web: `docker compose --project-name mauva-staging --env-file /dev/null -f /opt/mauva/releases/SHA/compose.staging.yaml -f /opt/mauva/releases/SHA/infra/secrets/compose.systemd.yaml up -d --no-deps --no-build --pull never web`. No usar up sin especificar web para evitar otro propietario de API. No usar helper antiguo ni overlay live.
6. Probar desde ruta autenticada: HTTPS200, título MAUVA, robots noindex, términos/privacidad, modal, servicios y contacto sin POST real. Una petición sintética al endpoint disabled debe devolver503 y no correo. No imprimir credenciales basic_auth en argumentos: curl --user USUARIO solicita contraseña interactivamente.
7. Rollback: detener solo mauva-api@staging; restaurar release.json anterior verificado y ambos digests; start API por systemd y recrear SOLO web con referencias anteriores. Sin release anterior, detener API y web MAUVA conservando secretos/ciphertexts. Caddy se revierte por su procedimiento únicamente si fue cambiado; no cada promoción.

## Resultado de esta sesión

Formulario preparado y probado con mocks, enlaces legales funcionales, envío bloqueado por gate local y backend disabled. Secretos staging cerrados por evidencia administrativa. GitHub/paquetes/proxy/VPS no cambiados. Push, publicación y acceso HTTPS real aún NO ejecutados: los bloquean autorizaciones pendientes y datos efectivos de Caddy/TLS, no desarrollo de un nuevo gestor o una nueva auditoría.
