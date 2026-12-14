> Procedimiento vigente: [systemd-creds host](systemd-credentials.md). Bitwarden/bws y GitHub Secrets descartados para runtime. El contenido anterior se conserva como historial y no debe ejecutarse.

# Arranque seguro de secretos — propuesta de runbook

**Estado:** preparar después de aprobar ADR 0006; no ejecutar en producción. Este documento no autoriza acceder al VPS ni activar correo.

**MVP 2.4:** el VPS todavía no fue auditado desde una sesión autorizada. No se verificaron systemd/TPM, swap, tmpfs, backups, red de salida ni arranque/recovery. Completar primero [`vps-audit-readonly.md`](vps-audit-readonly.md) y registrar únicamente el resumen saneado en [`MVP-24-vps-audit.md`](../testing/MVP-24-vps-audit.md). Bitwarden + `systemd-creds`/TPM2 continúa como recomendación condicional, no como mecanismo aprobado.

## Precondiciones

1. Aprobación de proveedor y plan, región, tratamiento de datos, responsables y DPA.
2. Proyecto/entorno `mauva-prod` separado; identidad de lectura solo para API MAUVA y secretos estrictamente necesarios.
3. VPS auditado por un administrador autorizado: Linux/systemd, Docker, versión de Compose, usuario/grupo, UID/GID, rootless, red, swap, core dump, `/run` tmpfs, snapshots/backups, TPM/vTPM y token OIDC del proveedor.
4. Aviso y campos aprobados antes de recibir PII. El endpoint sigue deshabilitado y la verificación no usa datos reales.
5. Ningún secreto se transfiere por chat, email, Notion, repo o argumento CLI. Los comandos de revisión imprimen nombres/estado, nunca valores.
6. El cliente confirma el FQDN temporal `mauva.nodeprox.org`; verificar en el panel que la allowlist Turnstile está limitada a ese FQDN, sin `nodeprox.org` ni hermanos. Cloudflare autoriza también descendientes del FQDN ingresado. No se leyó ni copió la Site Key o Secret Key. Mantener widget/secret distintos para producción.
7. `noindex` no protege staging. Aprobar una puerta de acceso (por ejemplo, autenticación en el proxy o Cloudflare Access si la ruta se entrega a través de Cloudflare) y confirmar que no existe bypass al origen.
8. El cliente confirma que el dominio remitente de Resend ya está verificado. Su nombre exacto no está en esta documentación. Un administrador debe revisar en Resend la restricción de la key a ese dominio y cotejar el estado DNS sin copiar la key. No modificar registros de correo de NodeProx.

## Ingreso controlado de credenciales (procedimiento, no ejecutado)

**Importante:** ADR 0006 todavía es propuesta; no hay proveedor de Secret Manager/Secret Zero aprobado ni configuración del VPS. Los pasos siguientes describen el procedimiento cuando se apruebe proveedor y administrador. No se deben pegar secretos en Codex/chat, Notion, Git, `.env`, argumentos CLI, terminal history, variables de Actions, logs o imágenes. La custodia sigue con el administrador.

### A. Verificar alcance en las consolas de los proveedores

1. En Resend, abrir la entrada existente de API key por nombre/metadata, no copiar el valor. Confirmar permiso `Sending access` y domain restriction al dominio MAUVA exacto, no `Full access` ni otro dominio. Resend documenta que la key de envío puede restringirse a un único dominio; el estado real aún no fue verificado. Si no coincide, editar/recrear desde el dashboard en el flujo administrativo aprobado y rotar/revocar cualquier key de alcance más amplio.
2. En Cloudflare, abrir el widget Managed de staging y comprobar la lista Hostname Management. Mantener `mauva.nodeprox.org` como FQDN preciso; eliminar una autorización amplia `nodeprox.org` si aparece, sin cambiar otras zonas de NodeProx. La allowlist actual no fue leída ni verificada.
3. Mantener las claves staging separadas de las de producción. Si todavía no existen credenciales/widgets independientes de producción, no reutilizar las de staging como si fueran productivas.

### B. Escribir secretos en el gestor aprobado

1. Administrador con MFA entra directamente al Secret Manager que sea aprobado en ADR 0006. Crear scopes separados `mauva/staging/api` y `mauva/production/api`; identidad de runtime solo lectura para el scope de su ambiente.
2. Introducir mediante campo seguro de la consola las claves existentes en campos llamados `RESEND_API_KEY` y `TURNSTILE_SECRET`. Añadir `CONTACT_TO`/`RESEND_FROM` solo tras autorización de privacidad y confirmar el dominio. La consola debe enmascarar valores; no copiar contenido a un ticket/chat. Si el Secret Manager seleccionado no permite input seguro, detener y usar su método oficial protegido; no reemplazarlo con un archivo local.
3. Mantener `TURNSTILE_HOSTNAME=mauva.nodeprox.org` en configuración privada de staging (no es secreto). `PUBLIC_TURNSTILE_SITE_KEY` no es secreto y corresponde al frontend; mantenerla fuera hasta que la funcionalidad/formulario esté autorizada y habilitada. Acordar un valor público por ambiente antes de compilar el sitio estático.
4. Registrar solo metadata (nombre, ambiente, propietario, permisos, versión, fecha/operador); nunca valor/hash reversible o captura de pantalla del valor. No actualizar credenciales desde GitHub Actions.

### C. Entregar al proceso sin archivo persistente en texto plano

1. Tras auditar VPS Linux y aprobar proveedor, preferir identidad OIDC del workload si el manager la soporta y puede fijar claims estrictos. Si no, resolver Secret Zero mediante `systemd-creds` enlazado a TPM/PCR o bootstrap manual breve según ADR; no guardar un token de larga vida en `/opt`, `.env`, home, repo o Docker config.
2. Provisioner root-owned de MAUVA obtiene secretos por TLS, sin emitir respuesta a stdout/journald, y los escribe de manera atómica, con modo/owner mínimos, bajo `/run/mauva-secrets` (tmpfs confirmado). Nombres de archivo requeridos por el contrato actual: `resend_api_key`, `turnstile_secret`, `contact_to`, `resend_from`.
3. El overlay Compose entrega esos `file:` como secrets read-only solo a Fastify, mapeados a `RESEND_API_KEY_FILE`, `TURNSTILE_SECRET_FILE`, `CONTACT_TO_FILE`, `RESEND_FROM_FILE`. Verificar que el origen está realmente en tmpfs, que UID/GID efectivo puede leer y que web/Nginx no puede. El overlay actual `compose.live.yaml` fuerza `CONTACT_MODE=live`; **no aplicarlo** para cargar/validar estos valores mientras el contacto deba seguir deshabilitado. Crear, bajo aprobación técnica posterior, una configuración que monte secretos con `CONTACT_MODE=disabled` o adaptar el provisioner para no montar hasta que exista esa configuración revisada.
4. Asegurar de forma externa que `CONTACT_MODE=disabled`, `PUBLIC_INDEXABLE=false`, `noindex` y el control de acceso a staging siguen activos. No probar envío real. Los secretos no necesitan cargarse para la API disabled.
5. Verificar solo existencia, ruta, owner/mode, mounts y logs sanitizados; no imprimir valores ni respuesta completa del manager. Si hay validación de proveedor, realizarla posteriormente en ambiente sintético con autorización explícita de privacidad. No habilitar modo live hasta aprobación separada.
6. En rotación: guardar nueva versión en Secret Manager, provisionar atómicamente en un path distinto de tmpfs, detener/recrear solo API MAUVA cuando se autorice, comprobar health/config sin leer valor, revocar versión anterior; en error mantener contacto disabled. Tras reinicio, reaprovisionar desde manager antes del servicio; si manager no disponible, arrancar `disabled` o fallar cerrado.

Site key pública puede quedar embebida en el build Astro; no es credencial privada. Como staging/producción pueden tener site keys distintas, conservar el mismo digest promocionado solo será posible si se decide configuración frontend runtime, o aceptar builds separados por ambiente. No resolver este tradeoff exponiendo la Site Key por GitHub secret ni mezclando las claves privadas.

## Secret Zero — orden de preferencia

1. **Identidad del proveedor / OIDC**: si el VPS puede presentar un JWT firmado de workload, configurar `iss`, `sub`, `aud` y claims exactos en el gestor. Dar a ese sujeto solo lectura de `mauva-prod/api`. Probar expiración y rechazo de JWT con sujeto/audience incorrectos. No asumir que un VPS genérico tiene metadata identity.
2. **systemd credential cifrada ligada a TPM2**: token/Client Secret de bootstrap con un solo uso o TTL bajo, cifrado con `systemd-creds` y TPM2/PCR si está disponible. La unidad lo recibe mediante `LoadCredentialEncrypted=`; evitar `Environment=`, `.env` y argumentos. Probar reinicio y recuperación antes de depender del autoarranque. TPM y PCR han de auditase, no se infieren.
3. **Clave host de systemd**: solo si TPM no existe y el administrador acepta que el disco robado apagado tenga protección, pero root del SO puede descifrar. Revisar manejo/respaldo de `/var/lib/systemd/credential.secret` sin copiar su contenido a la evidencia.
4. **Bootstrap manual temporal**: el operador entra al gestor tras reinicio y entrega una credencial de uso limitado a una sesión/servicio. Es la opción si no se acepta un secreto persistente cifrado. No habilita arranque desatendido.

Universal Auth de Infisical entrega access tokens cortos, pero su Client Secret es el bootstrap. Un token periódico autorrenovable no elimina ese primer secreto. Bitwarden machine account y Doppler service token tienen scope de proyecto/config, pero el token sigue siendo un bootstrap estático; almacenarlo temporalmente cifrado con systemd o requerir intervención. La identidad del VPS no se sustituye con el token API de un administrador.

## Provisioner + archivos efímeros (`*_FILE`)

Este patrón preserva la API Fastify actual; no requiere SDK del gestor en el runtime:

1. Un servicio systemd de MAUVA autentica al manager, descarga únicamente las claves permitidas mediante HTTPS y verifica versión/entorno. No vuelca JSON ni respuesta a stdout/journal.
2. Crear `RuntimeDirectory=mauva-secrets` bajo `/run` (tmpfs confirmado), sin symlink, owner inicial root y umask estricta. Escribir archivos temporales con protección restrictiva; validar que estén dentro del directorio esperado, completos y no excedan límites. No usar `/tmp`, directorio del repo ni `/var/lib`.
3. Asignar ownership efectivo de Fastify (imagen actual usa `USER node`, esperado UID 1000; confirmarlo en imagen Linux concreta) y permisos mínimos de lectura. No confiar solo en `uid/gid/mode` del descriptor Compose: Docker documenta que los secretos file-backed son bind mounts; verificar lectura real por UID/GID.
4. Ejecutar Compose solo para el proyecto MAUVA. `compose.live.yaml` puede apuntar al path efímero mediante `MAUVA_SECRETS_DIR=/run/mauva-secrets`, nunca al default persistente `.secrets`. Fastify es el único servicio con `secrets:` y `*_FILE`; Nginx no obtiene ese directorio.
5. El contenedor no recibe el valor por environment/config/CLI. Fastify lee el archivo al iniciar y conserva el secreto en memoria mientras corre. Si falta uno, falla cerrado. No usar mock como fallback.
6. Validar logs/cfg sin leer contenido; usar `/healthz`, endpoint inactivo por defecto y una prueba aislada después de autorizarla. Nunca activar `CONTACT_MODE=live` por el solo hecho de que existan archivos.
7. Al detener/actualizar, detener solo servicios Compose MAUVA, desmontar mounts, borrar RuntimeDirectory efímero y confirmar que se eliminó. No ejecutar `docker compose down` global, `prune` ni comandos sobre NodeProx.

### Notas de memoria y persistencia

- Compose file-backed secrets no cifran su archivo fuente. El `/run` del host debe ser tmpfs de verdad, no un bind mount persistente.
- Docker tmpfs puede pasar a swap; revisar `swapon`, tipo/cifrado y límites cgroup. No desactivar swap en el host compartido sin plan y autorización: puede impactar NodeProx.
- Configurar `LimitCORE=0` y límites de dump para provisioner/API. La seguridad de tmpfs no cubre crash dumps, hibernación, snapshots de memoria, root, kernel o hypervisor.
- Los permisos deben validarse usando `id node` en imagen, `stat` del archivo fuente, inspección segura del montaje (sin `docker inspect` completo) y lectura efectiva desde contenedor sintético. No publicar nombres de cuenta, hostpaths o contenido real.
- Durante el arranque los valores aparecen en memoria Node y en memoria Docker; el proceso no debe registrarlos. No prometer borrado de memoria JavaScript.

## Prueba de concepto antes de aprobar

- Simular provider con valores sintéticos identificables.
- Para patrón memoria, un adaptador fake retorna la configuración a `buildApp`; el canary no aparece en respuesta/log/build y se usa solo en proceso.
- Para patrón archivo, entregar canary en tmpfs, verificar owner/mode/lectura read-only por UID Fastify, parar el contenedor y demostrar que el siguiente arranque no encuentra el archivo previo.
- En un Linux de laboratorio, probar el flujo completo `/run` host -> Compose file secret -> API. Docker Desktop en Windows solo demuestra tmpfs dentro de contenedor y no replica systemd, TPM ni las semánticas del host VPS.
- Simular provider no disponible/401, archivo ausente, permiso denegado, archivo truncado, rotación, revocación, restart API y cleanup. Verificar cierre seguro y que NodeProx no se toca.

## Checklist de arranque futuro

- [ ] ADR 0006 Accepted por responsable autorizado.
- [ ] Recurso de máquina exclusivo `mauva-prod-api`, read-only y auditable.
- [ ] Secret Zero probado y recuperación documentada; MFA/break-glass configurados.
- [ ] `/run` tmpfs, swap, core dumps, snapshots/backups evaluados por administrador.
- [ ] Compose source reside en tmpfs y permisos/UID/GID se probaron en Linux.
- [ ] Solo API montada con secrets; no hay Docker socket, volúmenes o usuarios de NodeProx compartidos.
- [ ] Red y egress al gestor aprobado; sin secret values en Environment/Args/Logs/metadata.
- [ ] Fastify arranca cerrado si el manager falla o falta archivo.
- [ ] Privacy/legal y destinatario aprobados por separado; contacto sigue disabled hasta autorización de activación.
- [ ] Smoke test sintético y plan de rollback aprobados; no afecta NodeProx.

## Addendum MVP 2.3 — ruta Bitwarden/systemd en evaluación

**Propuesta sin aprobación ni ejecución.** Bitwarden Secrets Manager Cloud es el candidato preferido sujeto a aprobación de plan, región, tratamiento de datos y retención. El procedimiento concreto futuro será:

1. Administrador crea un proyecto y machine account read-only exclusivos del ambiente; staging y producción no comparten token ni proyecto. Limita el acceso a los secretos de aplicación estrictamente necesarios. El buzón empresarial y Resend/Turnstile no se copian a GitHub Actions.
2. Crear el token con expiración explícita (no dejar el default `Never`), guardarlo una sola vez en el vault administrativo y cifrarlo con `systemd-creds`/`LoadCredentialEncrypted=` en el VPS ya auditado. TPM2/vTPM y clave local se prefieren; no enviar aquí ni registrar el token ni el ciphertext en documentación.
3. El servicio systemd ejecuta el provisioner MAUVA con sandbox/mount namespace y credential de solo lectura en el directorio de credentials de systemd. El provisioner no debe imprimir JSON, valores, stdout del CLI o variables sensibles en journal; usar salida estructurada validada y archivos temporales seguros.
4. Recuperar desde Bitwarden solo las cuatro claves runtime compatibles con `*_FILE` (Resend key, Turnstile secret, destinatario y remitente) si están autorizadas. Escribir atomically con modo mínimo, dueño UID API y dentro de RuntimeDirectory bajo `/run`; evitar archivo persistente, shell history, environment de Actions y argumentos.
5. **No utilizar `compose.live.yaml` actual**: fuerza `CONTACT_MODE=live`. Antes de cualquier instalación, el equipo debe preparar y revisar una variante de Compose que monte secretos solo a API pero conserve `CONTACT_MODE=disabled` por defecto; solo la aprobación independiente de privacidad puede cambiarlo. Si bootstrap falla, no iniciar una configuración que active contacto.
6. Al boot, systemd puede intentar reprovisionar. Si Bitwarden/red/token/TPM fallan, mantener el stack público separado pero dejar API/contacto deshabilitado o detenido; no reutilizar secret files antiguos ni fallback en disco. Requiere una prueba en Linux de laboratorio y luego preparación autorizada por administrador.
7. Para rotación, generar y vencer token nuevo, actualizar secrets en manager, volver a aprovisionar `/run`, validar con petición sintética en modo disabled, recrear exclusivamente API MAUVA, invalidar sesiones BWS ya establecidas y revocar token anterior cuando corresponda. Rollback conserva image digest previo, nunca valores viejos de secretos.

GitHub Actions queda fuera del camino de recuperación runtime: Bitwarden documenta que su action requiere un machine access token y entrega los valores recuperados como variables enmascaradas del job. Si el administrador elige recuperación manual desde runner, debe aprobar exposición en RAM del runner, ruta SSH restringida y dependencia de GitHub; ese modelo no permite recuperar secretos tras reboot sin intervención/despliegue y no es la recomendación para arranque automático.

La lista de trabajo del administrador para este camino: (a) proveedor/plan/región/DPA/retención; (b) máquina de staging/prod y permisos read-only; (c) token con vencimiento y responsable; (d) comprobar systemd/TPM/swap/core-dump/network/backup y modo de credenciales; (e) definir recuperación break-glass y conducta ante outage; (f) aprobar Compose fail-closed. Ninguno de estos elementos se configuró ni se aprobaron costos.
