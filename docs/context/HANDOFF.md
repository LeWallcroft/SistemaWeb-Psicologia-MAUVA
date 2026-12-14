# HANDOFF — MVP-01 web pública

## Publicación real de rama y CI — 2026-12-13 (America/Lima)

- Rama codex/mvp27 creada y subida con autorización; PR borrador #1: https://github.com/LeWallcroft/SistemaWeb-Psicologia-MAUVA/pull/1. Cinco commits previos conservados, sin force push ni reescritura. main remoto no se modificó.
- CI real aprobó sobre dddb7f8: https://github.com/LeWallcroft/SistemaWeb-Psicologia-MAUVA/actions/runs/49203505250. Build/tipos, unit27, API8, Playwright30/axe, npm audit0, Gitleaks y Docker aprobaron. Ambas imágenes finales: Trivy0 en todas las severidades y0 secretos. Simulaciones de despliegue y pruebas sintéticas systemd también aprobaron.
- Primera ejecución falló por limpieza de cache Trivy escrita como root, después de escaneo sin hallazgos. Se corrigió ejecutando escáner con UID/GID runner; controles permanecen bloqueantes. Un falso positivo en prosa de DESIGN usa solo huella exacta histórica en .gitleaksignore.
- Archivo local de claves detectado por nombre, no leído ni versionado; excluido de Git/Docker. Recursos gráficos no seguidos sin revisión de licencia se conservan fuera de commits; artefactos administrativos/inventarios privados no se publicaron. Repo sigue público; se recomienda privado antes de añadir más información operativa. No se cambió visibilidad.
- El workflow GHCR solo publica main/tags aprobados con gate. No hay merge autorizado ni imágenes/digests publicados de esta versión. No eludir política con rama de revisión. El próximo paso requiere revisión humana del PR y habilitación administrativa del gate/environment; luego publicación y promoción manual.
- VPS/Caddy/DNS/NodeProx no modificados. El administrador ejecuta los pasos de docs/ops/MVP-27-release.md. Paquete mínimo de tres archivos de despliegue y comandos preparados localmente en artifacts/release-review/ADMIN-STAGING.md. No se declara staging HTTPS ni correo real validados. CONTACT_MODE=disabled, noindex y PSYWEB-23/3 abiertos.


### Corrección de interacción — formulario editable con envío bloqueado

Los campos ya no se deshabilitan en la versión normal. Se puede completar la solicitud y validarla mediante Revisar solicitud; en modo disabled no se construye ni transmite payload y se conservan los campos. La política explica revisión local sin notas de futura activación o aprobación cliente. Gate collectionApproved=false y backend CONTACT_MODE=disabled conservados. Build/check y smoke Chromium móvil con axe, persistencia durante modal y cero POST aprobados; tests/contact-preview.mjs requiere preview local en4324. No se activó correo ni hubo push/deploy.



## Vigente — MVP2.7 contacto/legal y preparación release — 2026-12-13

- Cliente confirma responsable LAURA MICAL UVALLE MARTINEZ, domicilio del material de MAUVA, WhatsApp ARCO y conservación90 días tras cierre de consultas sin contratación. Textos centralizados en content/legal.ts; collectionApproved=false; envío sigue disabled por autorización expresa. No incluir datos de consultantes.
- Implementados enlaces /privacidad/ y /terminos/ con modales accesibles de paleta MAUVA y fallback páginas sin JS; se retiraron notas públicas de pendiente/aprobación cliente. Datos legales autorizados no equivalen a activación correo ni cierre PSYWEB3.
- Admin confirma secretos reales staging operativos con recuperación de servicio y permisos correctos; ADR0006 cerrado para staging sin repetir pruebas.
- Build/check27 archivos, unit27/27, API8/8, Playwright30/30 y axe sin violaciones en alcance revisado; fotos antes/después en artifacts/mvp27. Workflows actionlint aprobado.
- GitHub lectura: público/main3e63c16, sin protección/rulesets/workflows; local cinco commits delante y árbol acumulado. No stage/commit/push/publicación. TLS público continúa fallando en handshake; sin nueva conexión VPS.
- [Pasos administrativos release](../ops/MVP-27-release.md), [evidencia y límites](../testing/MVP-27.md), [análisis legal](../security/CONTACT-LEGAL.md). La API instalada se gestiona por systemd; no usar helper anterior de Compose directo para arrancarla. Caddy/TLS requieren aprobación administrativa y push requiere permiso explícito. PSYWEB23/3 abiertos.



## Vigente — systemd-creds host definitivo — 2026-12-13

- Cliente descarta Bitwarden/bws y GitHub Secrets para runtime. systemd-creds --with-key=host y LoadCredentialEncrypted aceptados; sin TPM; riesgo root/copia disco aceptado con protección de backups.
- Instalador único infra/secrets/install.py reutiliza .cred existentes, valida descifrado y runtime, instala unidades. API depende de secretos; Docker no la reinicia autónomamente. Instalar secretos no despliega API; habilitarla en la ventana de despliegue permite recuperación tras reboot. CONTACT_MODE=disabled.
- Rotación conserva backup cifrado; revocación bloquea entorno y detiene API. Runtime Docker bajo /run/mauva-secrets; copia efímera privada systemd en /run/credentials.
- [Guía única](../ops/systemd-credentials.md), [pruebas y límites](../testing/systemd-credentials.md). Sin cambios VPS/NodeProx/Caddy/DNS, stage/commit/push ni correo real. PSYWEB-23/3 abiertos.



## Checkpoint vigente — MVP 2.5 auditoría real y consolidación — 2026-12-13

- El administrador confirmó auditor root-managed y forced-command limitado. La orden SSH autorizada se ejecutó una sola vez y acabó con código 0. La salida interna del host se excluyó de GitHub y Notion.
- Caddy corre en contenedor: la ruta propuesta de loopback/18080 no se considera upstream de producción. Propuesta no aplicada: red Docker proxy externa compartida por Caddy y Nginx MAUVA, web/API en red privada, API con egress separado y sin puerto host. El cambio duradero exige editar la fuente Compose de Caddy, recrearlo en ventana y probar/rollback sus rutas; requiere aprobación administrativa.
- Los límites candidatos (web 0.25 CPU/128 MiB; API 0.50 CPU/384 MiB) pasaron una prueba local aislada con imágenes existentes: healthchecks OK, 200 solicitudes sintéticas por servicio, p95 ~67 ms Nginx y ~92 ms Fastify; memoria observada ~3 MiB y ~25 MiB al final. No se recolectó peak-memory ni historial OOM/restarts. Son muestras de laboratorio; no son uso máximo, VPS ni garantía de coexistencia. Compose no se cambió. Criterios adicionales: cero OOM/restarts bajo la carga de aceptación, máximo de memoria <80%, p95 ≤200 ms y observación de coexistencia en reposo antes de aceptar.
- TLS staging falla desde la auditoría y una consulta local, causa no localizada. No ignorar TLS. Resolver DNS/proxy, edge cert, modo Full (strict), certificado Caddy/origen, acceso Cloudflare y acceso directo de origen mediante procedimiento administrativo.
- No se confirmó TPM2. Para staging disabled, no provisionar secretos; para fase live, bootstrap manual es la alternativa provisional de menor persistencia. `systemd-creds` con clave host es auto-reiniciable con ciphertext persistente y riesgo de copia conjunta en backups/snapshots; necesita aprobación. Bitwarden candidato, no aceptado. ADR 0006/0007 pendientes.
- No hubo cambios de Compose, código, NodeProx, Caddy, DNS, firewall, Bitwarden, Cloudflare, Resend, GitHub o GHCR. Sin workflow, stage, commit, push o deploy. `CONTACT_MODE=disabled`, noindex, PSYWEB-23/3 abiertos.
- Evidencia y plan consolidado: [`MVP-25-infrastructure-consolidation.md`](../testing/MVP-25-infrastructure-consolidation.md); cierre factual MVP 2.4: [`MVP-24-vps-audit.md`](../testing/MVP-24-vps-audit.md).

## Checkpoint vigente — MVP 2.6 endurecimiento del auditor VPS — 2026-12-13

- Ajustado [`infra/audit/vps-audit-readonly.sh`](../../infra/audit/vps-audit-readonly.sh): entorno limpio (`env -i`, `HOME=/`, variables de configuración removidas), `cd /`, core dumps deshabilitados, Bash sin perfiles, timeout global con terminación, herramientas root-owned en rutas fijas, Python `-I`, Docker config vacío root-only y lock `flock` root-only bajo `/run`.
- SHA-256 vigente: `0AEC2F4C23225745C1A142B5B7644AB295C744B01EFED88392192F41C2371F03`; reflejado en el hash postinstalación y la regla sudoers digest del runbook.
- Inventarios fallidos/incompletos distinguen estado desconocido/parcial; no se informa `cidr_overlap=no` con fuentes incompletas. Los rangos y rutas se reemplazaron por conteos/solapamiento. Puerto 18080 contrasta `ss` y puertos Docker. Caddy y grupos efectivos se clasifican sin imprimir listas ajenas. TLS valida hostname/certificado; HEAD HTTPS a Resend/Turnstile no lleva credenciales.
- Instalación endurecida en [`docs/ops/vps-audit-install.md`](../ops/vps-audit-install.md): directorio temporal privado `mktemp`, chequeos de enlace/permisos/propiedad, hashes de entrada e instalado, directorios root-only, cero argumentos, digest sudoers opcional documentado, sesión administrativa separada y revocación.
- Pruebas sintéticas en sandbox Ubuntu sin red/socket Docker: `bash -n`; argumentos -> 64; usuario no privilegiado -> 77; inventarios Docker/ruta/DNS/TLS/egress no disponibles quedan desconocidos; una ruta disponible con Docker no disponible quedó como parcial y `cidr_overlap=unknown`; lock ocupado -> 75; copia de prueba con timeout reducido detuvo un `curl` mock colgado con código 124 y `error=global_timeout`. ShellCheck no disponible. El script de producción no se ejecutó sin argumentos contra el VPS ni se instaló.
- El digest vigente está en el runbook de instalación. El forced-command sigue siendo `/usr/bin/id -un`; no cambiarlo desde Codex. El administrador debe revisar el artefacto y aprobar/instalarlo. No hubo actualización de Notion para evitar registrar detalles de infraestructura; no hay secretos.
- Git sin commit/push. VPS, NodeProx, Caddy, DNS, GitHub y proveedores externos sin cambios. PSYWEB-23/3 pendientes, `CONTACT_MODE=disabled`.

## Checkpoint vigente — MVP 2.5 acceso de auditoría restringido — 2026-12-12

- OpenSSH nativo de Windows encontrado en `C:\Windows\System32\OpenSSH\ssh.exe`; agente con una identidad cargada (no se expuso fingerprint). `ssh -o BatchMode=yes -o ConnectTimeout=8 mauva-audit` respondió exactamente `mauva-audit`. No se pidió orden remota distinta. La identidad conserva forced-command `/usr/bin/id -un`, así que aún no se ejecutó inventario del VPS.
- Script nuevo [`infra/audit/vps-audit-readonly.sh`](../../infra/audit/vps-audit-readonly.sh), SHA-256 `E4F08558465AC44AAC61D4AF2B423D2B21B5EE6499A0EE8B9A21B79557372F2E`. `bash -n` pasa; invocación con argumento rechazado con código 64; barrido estático no detectó `eval`, uso de `SSH_ORIGINAL_COMMAND`, docker inspect sin formato ni comandos mutantes. ShellCheck no está instalado. No se ejecutó sin argumentos ni en VPS ni en workstation.
- Instrucciones administrativas de instalación/sudoers/authorized_keys y revocación: [`docs/ops/vps-audit-install.md`](../ops/vps-audit-install.md). No se instaló ni modificó la llave, sudoers o permisos del VPS. El usuario `mauva-audit` no obtiene terminal general, grupo Docker ni sudo general.
- Después de revisión/autorización administrativa, el comando de auditoría será `ssh -o BatchMode=yes -o StrictHostKeyChecking=yes mauva-audit`; hasta que el forced-command se actualice root-managed, ese comando solo devuelve `mauva-audit`.
- El resto del host (capacidad, Caddy, redes, DNS/TLS, firewall, TPM/systemd, backups) sigue sin medir. `CONTACT_MODE=disabled`, noindex y protección staging vigentes. Sin cambios a NodeProx/VPS, Caddy, DNS, GHCR, workflows remotos o secretos; PSYWEB-23 y PSYWEB-3 abiertos.

## Checkpoint vigente — MVP 2.4 auditoría previa al VPS — 2026-12-12

- No hubo acceso SSH verificado al VPS ni conexión remota. La sesión local carecía de llave cargada y perfil de host autorizado; no se leyeron claves. El runbook ampliado contiene comandos administrativos solo lectura. Resultado real de infraestructura: **no disponible**, no simulado. Evidencia/plantilla: [`docs/testing/MVP-24-vps-audit.md`](../testing/MVP-24-vps-audit.md).
- Caddy host vs. contenedor, capacidad NodeProx, CIDR/rutas, puerto 18080, DNS/TLS de `mauva.nodeprox.org`, firewall/egress, systemd/TPM, swap/dumps/backups y SSH restringido permanecen sin validar. No concluir que se puede coexistir ni desplegar.
- `git rev-list --left-right --count origin/main...main` = `0 5`: main cinco commits delante, cero detrás. Cinco commits ya existen localmente. El árbol todavía tiene cambios y no-seguidos acumulados de web/MVP previos, CI/CD/secretos y remediación MVP 2.3. Se actualizaron únicamente documentos MVP 2.4; no se stageó, committeó, revirtió o eliminó nada.
- Bitwarden + systemd-creds/TPM2 permanece recomendación condicional: podría permitir reinicio automático con ciphertext persistente, pero no se conoce si TPM/systemd existen. Sin TPM validado, bootstrap manual es el fallback de menor persistencia pero no autónomo; GitHub Actions temporal depende de Actions/SSH y tampoco resuelve el reboot por sí solo. ADR 0006 sigue propuesto/no aprobado.
- `CONTACT_MODE=disabled`, noindex y puerta de acceso de staging siguen requeridos. No se tocó VPS, NodeProx, Caddy, DNS, GitHub remoto, GHCR, Bitwarden, Resend o Turnstile; PSYWEB-23 y PSYWEB-3 siguen abiertos.

## Checkpoint vigente — MVP 2.3 contenedores y Secret Zero — 2026-12-12

- Se corrigieron las imágenes finales locales: API sin npm/npx global en runtime; web en Docker Official `nginx:stable-alpine` por digest, Nginx/Alpine conservados, paquetes BusyBox `1.37.0-r32` y zlib `1.4-r0` fijados, ejecución UID 101. Trivy 0.77.0 + DB del 2026-12-12 informa 0 CRITICAL/HIGH/MEDIUM/LOW y 0 secretos en ambas imágenes; los informes completos sanitizados y SBOM están en [`docs/testing/MVP-23-trivy-remediation.md`](../testing/MVP-23-trivy-remediation.md).
- Compose aislado local `mauva-mvp23`: healthchecks API/web healthy; usuarios `node`/`101:101`, rootfs read-only y capabilities `ALL` dropeadas. Web y `/healthz` HTTP 200. El endpoint empresarial permanece `disabled` y sin email real.
- Validaciones completadas: build/TypeScript, unitarias 27/27, API 8/8, Playwright/axe 26/26, npm audit raíz/API 0, Compose exacto escaneado saludable, Trivy 0 findings/secret matches en ambas, CycloneDX, Gitleaks (historial y checkout sin hallazgos) y deploy/rollback mock sintético aprobado.
- El estado no equivale a release autorizada: no hay Actions remotos, GHCR, VPS auditado, credenciales reales, configuración del proveedor ni aprobación de privacidad. Los documentos y datos de vulnerabilidad están en [`docs/testing/MVP-23-trivy-remediation.md`](../testing/MVP-23-trivy-remediation.md).
- Propuesta de Secret Zero (ADR 0006 continúa **propuesto**): Bitwarden Secrets Manager con machine account solo lectura por ambiente; GitHub Actions solo identidad deploy; systemd provisioner desde credential cifrada, TPM2 preferido, hacia `/run/mauva-secrets`. Si no hay TPM, valorar host key o bootstrap manual; no hay aprobación de proveedor, token, plan o persistencia cifrada.
- `mauva.nodeprox.org`, widget/keys Turnstile y Resend Sending/domain siguen confirmados bajo custodia de administrador. Verificar en consolas allowlist exacta Turnstile y restricción de la API key Resend. Noindex, control de acceso staging y `CONTACT_MODE=disabled` siguen obligatorios. Ningún VPS/NodeProx/Caddy/DNS/GitHub remoto/GHCR fue modificado.
- Estado Git incluye una pila grande de cambios anteriores sin seguimiento y cambios preexistentes. No limpiar, revertir ni agrupar automáticamente. Sin push ni commits de MVP 2.3.

## Resultado de validación local de CI/CD — 2026-12-12

- Build, tipos, unitarias (27/27), API (8/8), Playwright/axe (26/26), npm audits (0 hallazgos en nivel `high`), Compose, builds Docker y simulaciones de deploy/rollback aprobaron localmente.
- Gitleaks sobre el checkout y 6 commits alcanzables no encontró leaks. Trivy no encontró secretos, pero bloqueó ambas imágenes: API 22 HIGH; web 28 HIGH y 5 CRITICAL, incluyendo paquetes base Alpine/nginx y `tar` en API. Corregir y reescanear antes de publicar; el gate no se debilitó.
- Evidencia: [`docs/testing/MVP-22-cicd.md`](../testing/MVP-22-cicd.md). Workflows no corridos en GitHub; no hubo push, GHCR, SSH, VPS, deploy ni uso de credenciales reales.

## MVP 2.2 — CI/CD y deploy VPS — 2026-12-11

- Workflows locales propuestos: CI sin secrets (`pull_request`, `workflow_call`) y release con GHCR publisher por SHA/digest y jobs staging/prod. Gates publicación/staging/prod ausentes por defecto; no se ejecutaron en GitHub.
- `main` default y repo público confirmados mediante lectura remota; settings de Actions, reglas, plan, environments, Secret Scanning, Push Protection y visibilidad de GHCR siguen sin verificar ni modificar.
- Compose release overlay y scripts de deploy/rollback agregados. Configuración separa proyectos por environment; exige CONTACT disabled, health/smoke, `flock`, host-key pin, SSH sin forwarding y command gate.
- `MAUVA_PRIVATE_SUBNET`/IP ahora pueden parametrizarse; sus defaults son solo laboratorio y hay que auditar solapamientos antes de desplegar. Topología Caddy no fue examinada.
- Secretos runtime siguen fuera de GitHub Actions y bajo propuesta ADR 0006. OIDC, Secret Manager/Secret Zero, visibilidad GHCR, usuario/forced-command, allowlist SSH, hostname staging y gates de activación requieren decisión/administrador.
- Agregados ADR 0007, seguridad CI/CD, setup GitHub y runbook bootstrap VPS. Este checkpoint no representa publicación ni validación VPS.
- Estado posterior confirmado por el cliente: `mauva.nodeprox.org`, Turnstile keys disponibles y dominio remitente/Resend Sending key creados; no son tareas de creación pendientes. La allowlist Turnstile y restricción de key Resend todavía requieren verificación administrativa. Runbook de ingreso seguro: `docs/ops/secret-bootstrap.md`.

## Actualización confirmada de infraestructura y custodia — 2026-12-11

- El administrador confirma creación del FQDN `mauva.nodeprox.org`, disponibilidad bajo custodia de Site Key/Secret Key Turnstile, creación de Resend API Key con `Sending access` y dominio remitente creado/verificado. No se recibió, consultó, transfirió ni registró ningún valor.
- Ya no están pendientes creación del subdominio, widget/keys ni verificación del dominio remitente. Siguen pendientes de inspección administrativa la allowlist Turnstile con hostname preciso y la restricción Resend al dominio autorizado. No inferir/documentar el nombre del dominio remitente.
- DNS/TLS/proxy/acceso del FQDN no se comprobaron desde este entorno. Mantener noindex, puerta de acceso y `CONTACT_MODE=disabled`; no hubo deploy, push ni cambios al VPS/Caddy/NodeProx.
- ADR 0006 conserva estado propuesta: proveedor/Secret Zero no ratificado. `docs/ops/secret-bootstrap.md` describe entrega `_FILE` bajo `/run` tras aprobación y auditoría, evitando plaintext persistente. El overlay `compose.live.yaml` fuerza live y no debe aplicarse durante esta etapa.

## MVP 2.1 — arquitectura de gestión de secretos — 2026-12-11

- Documentación/ADR 0006 quedan como propuesta, sin proveedor ni mecanismo de Secret Zero aprobado. Recomendación condicional: gestor externo; Infisical Cloud/OIDC si el VPS ofrece identidad federada y se aprueba el costo/plan; si no, evaluar Infisical Universal Auth o Bitwarden Secrets Manager con systemd-creds/TPM o intervención manual.
- Se confirmó que `compose.live.yaml` lee `*_FILE` correctamente para Fastify, pero sus archivos source por defecto bajo `./.secrets` son persistentes y Compose file-backed es bind mount, no cifrado. Producción requiere migrar, tras el ADR, a fuente bajo `/run` tmpfs validada en Linux; únicamente la API la monta.
- Build Astro con valores canary privados sintéticos: 7 rutas, 0 errores/warnings y canary ausente de `apps/web/dist`. `docker compose config --quiet` aprobado. POC Docker tmpfs interno UID 1000/modo 0600 y fresh-container empty aprobada; no representa host `/run`, systemd o TPM.
- Escaneo inline de capas de imágenes: web 11 capas/2,011 archivos; API 9 capas/5,701 archivos. Sin archivo `.env`/`.secrets` ni env sensible; los patrones de texto marcaron documentación npm y protobuf generado como falsos positivos. Gitleaks/Trivy no instalados; regex heurística de worktree/historial sin candidatos, no certifica ausencia. GitHub scan remoto no tocado.
- Actualizados runbook de VPS, threat model, bootstrap, rotación, incidente y validación. No hubo cambios en código, dependencias, Compose, GitHub, VPS, NodeProx, Caddy, DNS, proveedores ni envío real. PSYWEB-23/3 siguen pendientes.

## Actualización de infraestructura de staging — 2026-12-11

- **Estado histórico, reemplazado por la actualización confirmada de custodia anterior:** en ese momento `mauva.nodeprox.org` seguía como candidato. El cliente confirmó después la creación del FQDN y credenciales; esto no autoriza acceso al VPS, DNS, Caddy o despliegue.
- Turnstile Managed ya existe y sus claves están bajo custodia administrativa; no se copiaron ni inspeccionaron. Se debe confirmar el hostname permitido y usar solo el FQDN de staging; Cloudflare también habilita descendientes del hostname configurado, por eso no autorizar `nodeprox.org`. Separar widgets/secretos de staging y producción.
- El dominio remitente Resend fue confirmado creado/verificado posteriormente. Su nombre exacto no se proporcionó; no inferir que sea `mail.mauva.nodeprox.org`. Revisar scope de API key sin alterar correo de NodeProx.
- Staging mantiene `CONTACT_MODE=disabled` y `noindex`. Evaluar autenticación de proxy o Cloudflare Access si la ruta efectivamente pasa por Cloudflare; noindex no protege acceso y debe descartarse bypass directo al origen.
- Documentos: ADR 0005/0006, `docs/security/SECRETS-MANAGEMENT.md`, `docs/ops/secret-bootstrap.md` y `docs/ops/vps-audit-readonly.md`. No se repitieron pruebas ni se verificaron recursos externos.

## MVP 2.0 — preproducción Resend — 2026-12-11

- Revisé Resend con herramientas MCP de lectura: no hay dominios ni plantillas registradas; una clave existente no expone su alcance y no se usó ni se atribuyó a MAUVA. La cuota observada es agregada y no atribuible a este proyecto.
- Fastify ya integra la API REST de Resend. La configuración local mantiene el modo deshabilitado por defecto y no contiene un secreto privado de envío en las rutas inspeccionadas. No se creó recurso ni se envió correo.
- `npm run check:api` y `npm run test:api` aprobaron; 8/8 API. El informe y próximos pasos están en [`docs/testing/MVP-20-resend.md`](../testing/MVP-20-resend.md).
- Para probar, falta aprobación de una clave persistente MAUVA de `Sending access` y su instalación privada en `RESEND_API_KEY_FILE`. Usar Fastify aislado y el remitente/destinos de prueba documentados por Resend; no usar la clave de alcance desconocido ni el buzón real.
- No se verificó adquisición del dominio. Preparar dominio/subdominio y DNS SPF/DKIM/DMARC después de confirmación y autorización; no hacer cambios DNS.
- PSYWEB-23 y PSYWEB-3 siguen pendientes. Se añadió el informe a la Fuente de Verdad de Notion sin cambiar estados. No hubo cambios en API, VPS, Caddy, Cloudflare, configuración global, commits ni push.

## Estabilización previa a auditoría VPS — MVP 1.9 — 2026-12-11

- Se corrigió la rama Astro/SVGO/CSS con un override anidado (`css-select@7.0.0`, `css-what@8.1.0`), sin cambiar Astro 7.4.14. Las auditorías completas, producción y API ahora reportan 0 vulnerabilidades; build, tipos, 8 pruebas API, 27 unitarias y 26 E2E aprobaron.
- Docker builds y Compose mock local aprobaron; salida sintética: home 200, health 200, contacto 202. API solo interna; web en `127.0.0.1:18080`. Stack y redes temporales MAUVA se eliminaron tras la prueba.
- Se actualizaron exclusiones Git para información del cliente, referencias descargadas, artefactos y exportaciones. Los cambios acumulados se prepararon para commits locales temáticos, sin push ni reescritura remota.
- No se accedió al VPS, no se auditó/alteró NodeProx o Caddy, no se activó Resend ni se recibió información real. MAUVA está lista para que el administrador inicie la auditoría remota de solo lectura, no para despliegue.
- Procedimiento: [`docs/ops/vps-audit-readonly.md`](../ops/vps-audit-readonly.md). Evidencia: [`docs/testing/MVP-19.md`](../testing/MVP-19.md). PSYWEB-23 y PSYWEB-3 permanecen Pendientes.

## Actualización arquitectura de contacto VPS — MVP 1.8 — 2026-12-11

- Cliente confirmó hosting MAUVA en el VPS NodeProx con dominio independiente. No se hizo conexión remota, no se auditó capacidad, no se tocó NodeProx, Caddy ni DNS.
- Rama `main`, HEAD inicial `c655ecd`, `origin/main` ahead 2; ya había cambios locales de intervenciones previas. Se preservaron; no commit/push.
- Se extrajo `packages/contact-core/index.ts` y el Worker lo consume como alternativa. Se creó API Fastify 5 en `apps/api` con el mismo endpoint, modo disabled predeterminado, mock sintético local, Turnstile/Resend mockables, rate limit 5/min, healthcheck y errores sanitizados.
- Se añadieron Dockerfiles, Nginx y Compose con red interna de web/API, egreso de API, API sin puerto host, límites y rotación. `compose.live.yaml` usa archivos secretos locales fuera de Git.
- CIDR de laboratorio `172.30.42.0/24` no auditado; comprobar que no se solape. Caddy a `127.0.0.1:18080` solo aplica si corre en el host; si Caddy es contenedor, reevaluar conectividad/aislamiento.
- Validaciones: API TypeScript y tests 8/8; tests unitarios raíz 27/27; Playwright 26/26; build Astro de 7 rutas; Docker config/builds aprobados. Compose local mock pasó: home 200, healthz ok, contacto sintético 202; se detuvo el stack y se retiraron sus redes. No se tocaron contenedores NodeProx detenidos. Lighthouse no se repitió porque la UI no cambió. El install de frontend reportó 4 vulnerabilidades moderadas existentes del lockfile raíz.
- Live continúa bloqueado por privacidad (PSYWEB-3), dominio/remitente verificado, Turnstile, secretos y capacidad/VPS. PSYWEB-23 sigue pendiente por integración CRM.
- Docs: `docs/adr/0005-contacto-vps-fastify.md`, `docs/ops/vps-audit-readonly.md`, `docs/testing/MVP-18.md`. Notion recibe nota append-only sin cambiar estados.

> El estado operativo vigente está en «Cierre funcional MVP 1.5». Las notas anteriores son históricas y describen puntos previos.

- **Raíz:** `F:\Proyectos\Pagina psicologia CRM`.
- **Rama inicial:** `main`; repositorio local inicializado durante esta intervención. No se clonó ni conectó el remoto indicado; no se hizo push.
- **Estado inicial:** carpeta sin proyecto ni `.git`, salvo `Stylo-skills/` con tres paquetes visuales. Las referencias se preservaron y quedaron fuera de Git por falta de licencia visible.
- **Objetivo:** MVP de presentación pública. No comenzar panel, CRM ni agenda.
- **Decisión local:** Astro + TypeScript estático en `apps/web`; sin React/Preact, API ni almacenamiento.
- **Invariantes:** sin historias clínicas ni datos terapéuticos; sin captura de PII; CTAs de contacto informativos hasta confirmar canal.
- **Marca/contenido:** MAUVA aparece solo como nombre provisional derivado del nombre del repositorio; servicios de ejemplo y profesionales/sedes/metodología/canales requieren validación comercial.
- **Siguiente revisión:** validar branding, datos reales y contacto, revisar captura visual y resolver issues de validación antes de solicitar aprobación comercial/publicación.
- **Notion:** solo actualizar tareas que tengan evidencia técnica; no cambiar ADR globales de propuesta a aceptados.
- **Entrega técnica (2026-12-07):** implementación completa de rutas públicas; `npm ci`, `npm run build` y Playwright 11/11 correctos. axe sin infracciones automatizadas A/AA en las tres rutas principales; responsive sin overflow entre 360–1440 px. Lighthouse de laboratorio temporal: 100 en las cuatro categorías en escritorio/móvil, LCP 260/810 ms, CLS 0. Resultado y limitaciones: `docs/testing/MVP-01.md`.
- **Salida local actual:** no indexable por defecto (`noindex`, `Disallow: /`, sitemap vacío). Se publicó una demo aislada en Sites, versión 1: https://mauva-psychology-demo.maroonpepper64.chatgpt.site/. No se conectó dominio propio ni se publicó a producción.
- **Smoke remoto:** portada, servicios, equipo y `robots.txt` respondieron HTTP 200; robots mantiene `Disallow: /`, y el contenido/identidad siguen rotulados provisionales. Lighthouse y Playwright no se ejecutaron contra el hosting remoto.
- **Git:** `main`, sin commits, sin remotos configurados en el repo fuente; cambios locales aún sin commit. El checkout y artefacto del Site quedan en `artifacts/sites-demo-work/`, excluidos por `.gitignore`. `Stylo-skills/` permanece intacto y fuera del índice por licencia no verificada.
- **Pendiente humano:** revisar identidad y contenidos provisionales; confirmar profesionales, servicios, metodología, canal de contacto y requisitos legales antes de publicación. Revisar capturas `artifacts/mvp1-home-desktop-1440.png` y `artifacts/mvp1-home-mobile-390.png`.
- **Siguiente bloque recomendado:** aprobación/ajuste de identidad y contenido comercial; después, dominio y canal de contacto con tratamiento de privacidad definidos. No iniciar panel ni CRM automáticamente.

## Actualización de revisión de cliente — 2026-12-08

- Se trabajó en la misma raíz y rama `main`; repositorio sin commits ni remotos. El árbol ya estaba sin seguimiento al iniciar y continúa sin commits. No se hizo push, publicación ni actualización de Notion.
- Se sustituyó la portada anterior por el lema “Escucharte es el primer paso”, logo entregado, paleta violeta/lila/dorado basada en el PDF y fotos ilustrativas optimizadas a WebP.
- Se retiró Equipo y su ruta; navegación incluye Inicio y Nosotros. Sitemap local incluye Inicio/Servicios/Nosotros y la versión local conserva `noindex` y `Disallow: /`.
- Se implementaron tres grupos y seis páginas: acompañamiento individual, niñez/adolescencia, consultoría NOM-035, talleres de bienestar y desarrollo de equipos, pláticas gratuitas para escuelas y clases de apoyo psicopedagógico.
- La descripción gratuita de 35–45 minutos y los temas adolescentes aparecen únicamente en las pláticas escolares. El alcance de talleres empresariales está marcado pendiente.
- Se añadió un modal empresarial; en esa etapa sus campos estaban deshabilitados y sin envío ni persistencia. El valor autorizado del buzón se omite de la documentación y del HTML.
- WhatsApp enlaza al número proporcionado en el flyer `(868) 393 0824`, normalizado como `+52 868 393 0824`; confirmar con cliente que la línea sigue activa y acepta WhatsApp.
- No se publicó sello SEP ni se afirma acreditación/aval. Credenciales y cédulas siguen pendientes de evidencia; se requiere además validar permiso para reproducir el escudo nacional en medio digital.
- Validación final: `npm run build` correcto (0 errores/avisos, 10 páginas estáticas); Playwright 16/16 aprobadas y axe sin infracciones automatizadas en las nueve rutas. Capturas revisadas en 390 y 1440 px. Lighthouse local de portada: P/A/BP 100/100/100, SEO 66 por noindex intencional; móvil LCP 1.5 s, escritorio LCP 0.4 s, CLS 0.
- `apps/web/public/images/` contiene el logo del cliente y dos derivaciones WebP de las referencias Pexels inventariadas. Originales permanecen intactos.
- Próximo paso: pedir revisión humana de marca, contenidos, WhatsApp y correo; obtener credenciales/cédulas y aprobación legal antes de activar formulario o escudo SEP. No iniciar administración/CRM automáticamente.

## Intervención de movimiento visual MVP 1.1 — 2026-12-08

### Rediseño posterior de servicios

### Actualización de paleta, contenido y demo — 2026-12-08

- FAQ y enlaces usan paleta violeta; contacto se rediseñó con WhatsApp y correo empresarial pendiente. El buzón no aparece en la salida web. No se habilitó captura de datos. Propuesta técnica y condiciones en ADR-0004.
- Seis tarjetas individuales en servicios con imágenes distintas; texto de Nosotros tomado del PDF comercial. No se afirma respaldo SEP: el acceso a la constancia local sigue bloqueado y falta revisión independiente del documento.
- `npm run build` correcto; Playwright 17/17 y axe sin infracciones en cinco rutas. 360–1440 revisados; a 320 existe desbordamiento conocido de cabecera. Lighthouse móvil 99/100/100/66, LCP 2.043 s, CLS 0. Sin nueva dependencia.
- Demo Sites versión 3 desplegada: https://mauva-psychology-demo.maroonpepper64.chatgpt.site. Repositorio principal sigue en main sin commits ni remoto; Sites sincroniza su repositorio interno por separado. No se configuró backend ni servicio de correo.

- Directorio en tres grupos con información de acompañamiento y apoyo educativo en la misma página; solo dos rutas de detalle empresariales se generan y figuran en sitemap. Se mantienen controles de contacto y maqueta deshabilitada.
- Fotos distintas de Pexels documentadas en `docs/design-references/FOTOS-MVP12.md`; no representan personas o instalaciones de MAUVA. La consulta de la constancia local fue bloqueada por la política de acceso del navegador; SEP y afirmaciones de titulación quedan pendientes de revisión.
- Build aprobado con 0 errores/avisos y seis páginas. Playwright 17/17, axe sin infracciones detectadas en cinco rutas. Revisión visual independiente Chromium 390/1440; capturas `artifacts/mvp12-servicios-{390,1440}.png` y `artifacts/mvp12-detalle-{390,1440}.png`. Lighthouse móvil 99/100/100/66, LCP 2.04 s, CLS 0. Ver `docs/testing/MVP-01.md`.
- Nota técnica de avance añadida a la guía de diseño en Notion. No se publicó ni se hizo push. Pendiente revisión humana de constancia y escudo, y revisión de branding y fotografías antes de publicar.

- Se mantuvo la raíz y rama `main`. Sin commits, push ni publicación; la demo remota quedó sin cambios en esta intervención.
- Se inspeccionaron las referencias CEMEPI, Diferente y Egnyte en Chromium real a 1440 × 900 y 390 × 844. Capturas observacionales en `artifacts/references/`; hallazgos y límites en `docs/design/MOTION.md`.
- Se reorganizó la composición de los servicios con distintas escalas/posiciones, se añadieron motivos orgánicos, transiciones CSS, microinteracciones y reveals progresivos por IntersectionObserver. Sigue en vigor la paleta violeta/lila/dorada. Sin dependencia nueva ni framework cliente.
- Respeto de `prefers-reduced-motion`, reveal sin ocultar/atenuar texto, y contenido esencial disponible sin JavaScript comprobados.
- `npm run build` aprobado; `npm run test:e2e` 19/19, axe sin infracciones automatizadas en nueve rutas y responsive sin overflow en cinco anchos. Lighthouse local: 100/100/100/66 desktop/mobile, LCP 366 ms escritorio / 1506 ms móvil y CLS 0. Detalles comparativos en `docs/testing/MVP-01.md`.
- Evidencia: capturas antes/después `artifacts/mvp1-home-1440.png`, `artifacts/mvp1-home-after-1440.png`, `artifacts/mvp1-home-390.png`, `artifacts/mvp1-home-after-390.png`; recorrido `artifacts/motion-evidence/home-services.webm`.
- Próximo paso: revisión visual humana del MVP 1.1. No publicar la demo ni iniciar CRM/panel automáticamente.
- Publicación autorizada por la cliente en esta sesión: Site público existente actualizado a versión 2. Despliegue Sites `appgdep_6b17ccf0f264819197864c65eb0e8898`, URL https://mauva-psychology-demo.maroonpepper64.chatgpt.site. Smoke HTTP posterior: `/`, `/servicios/`, `/nosotros/`, detalle de pláticas, consultoría NOM-035 y `/robots.txt` respondieron 200; `/equipo/` responde 404; robots conserva `Disallow: /`. Se preservó el slug/audiencia pública existentes.
- El título visible del Site en Sites se actualizó a “MAUVA — Demostración pública MVP-01”.
- La publicación en Sites actualiza el repositorio fuente interno de Sites; no se hizo push al repositorio GitHub del proyecto. La demo sigue sin indexación y no equivale a producción.

## Estabilización MVP 1.4 — 2026-12-08

- Se optimizaron imágenes responsivas y se amplió la validación de preview; comparación y capturas: [`docs/testing/MVP-14.md`](../testing/MVP-14.md).
- Build aprobado: Astro/TypeScript sin errores, avisos ni sugerencias; seis rutas estáticas. Playwright Chromium 19/19; axe WCAG 2.2 A/AA sin infracciones automáticas en cinco rutas. No hubo overflow a 320/360/390/768/1024/1440 en inicio, servicios ni detalle NOM-035. La incidencia anterior en 320 no se reprodujo.
- Lighthouse local: escritorio 100/100/100/66, LCP 429 ms; móvil 98/100/100/66, LCP 1,902 ms. TBT/CLS 0. La transferencia total de imágenes de portada bajó 66.9% escritorio y 54.6% móvil. SEO 66 conserva el `noindex` intencional.
- Firefox/WebKit no estaban disponibles; no se instalaron. No se publicó versión nueva; Sites conserva los recursos anteriores, así que la medición remota no evalúa la optimización local.
- Git: `main`, commit previo `3e63c16`. `origin` ya estaba configurado y en el mismo HEAD al inicio; no se consultó ni alteró. La solicitud autorizó commit local. Mantener fuera `docs/info/`, `Stylo-skills/`, artefactos, PDFs comerciales, HTML exportado y JPEGs no relacionados.

## Cierre funcional MVP 1.5 — 2026-12-08

- **Raíz y rama:** se trabajó exclusivamente en `F:\Proyectos\Pagina psicologia CRM`, `main`. Inicio de la sesión: `28a3fb4` (`perf: estabiliza web y optimiza imágenes`), árbol versionado limpio con artefactos y material comercial ya sin seguimiento; no se cambió de repo, no se hizo push ni se publicó.
- **Arquitectura actual:** Astro 7.4.14 genera HTML estático; Worker TypeScript sirve Static Assets y enruta `/api/*` a `/api/consultas-empresariales`. Wrangler 4.172.1 de desarrollo; el audit registra 0 vulnerabilidades. El modo base es `disabled`; no hay secretos, cuenta Cloudflare, dominio o deployment configurados.
- **Contacto:** formulario empresarial local con servicio preseleccionado, campos validados, estados de procesamiento/éxito simulado/error y preservación de entradas ante fallo. `npm run dev:contact` habilita solo mock localhost `example.test`, sin egress ni persistencia. Resend y Turnstile están implementados en la ruta live, pero inaccesibles en la configuración por defecto. `PSYWEB-23` se mantiene parcial y `PSYWEB-3` pendiente.
- **WhatsApp:** enlaces y mensajes se centralizaron en `apps/web/src/lib/contact-links.ts`; se actualizaron textos para contacto general y acompañamiento. Consultoría/talleres siguen con formulario empresarial; pláticas y clases conservan contacto directo pendiente de confirmación comercial. No se envía mensaje automáticamente.
- **Iconografía:** se sustituyeron flechas/cierre tipográficos por SVG de trazo propio; FAQ conserva signo CSS. Sin librería de iconos runtime ni logos de terceros.
- **SEP:** inspección local de la constancia de situación profesional de dos páginas encontró una declaración de verificación por QR/portal oficial. No se validó externamente el QR ni el registro; no se publican persona, folio o cédula. El archivo de marca SEP incluye Escudo Nacional; al no haberse aportado autorización específica, se mantiene fuera del sitio y no se afirma aval.
- **Validaciones finales:** `npm run check` 0 diagnósticos; `npm run build` generó seis rutas; unit 19/19; Playwright 22/22 en Chromium; axe sin infracciones automatizadas A/AA en cinco rutas y diálogo; responsive sin overflow en 320/360/390/768/1024/1440 px; navegación por teclado, tacto, movimiento reducido y contenido sin JS aprobados. `npm audit`: 0; `wrangler deploy --dry-run`: compiló 77 assets/Worker y terminó antes de subir.
- **Lighthouse local:** Desktop 100/100/100/66, LCP 561 ms, TBT/CLS 0. Móvil, dos corridas: Performance 94 y 96, Accessibility/Best Practices 100, SEO 66, LCP 2,449 y 2,240 ms, CLS 0. Assets de imágenes iguales a MVP1.4; total +440 B. Ver `docs/testing/MVP-15.md`.
- **Evidencia visual:** `artifacts/mvp15/after/` contiene home escritorio, servicios móvil y capturas del diálogo escritorio/móvil; el diálogo también se midió a 320 px. `artifacts/motion-evidence/home-services.webm` contiene recorrido. Los artefactos se mantienen locales y no entran a Git.
- **Seguridad de integración:** Turnstile usa render implícito; el token se renueva tras errores y no altera la clave idempotente del payload. El modo mock remoto y MIME-prefix inválido se rechazan; rate limit corre antes de parsear. Una inspección independiente encontró esos fallos y el agente principal los corrigió; pruebas unitarias cubren los casos.
- **Notion:** se consultó PSYWEB-23, PSYWEB-3, guía UX, privacidad y ADR-004 global. Se añadió una nota factual sin cambiar estados ni el ADR-004 global. PSYWEB-23 sigue pendiente/parcial y PSYWEB-3 pendiente.
- **Commit local:** cierre MVP 1.5 registrado en `main` tras revisar los 30 archivos preparados y excluir datos privados, documentos comerciales, medios sueltos y artefactos. Permanecen archivos no seguidos fuera de este commit; no se borraron. No hubo push ni publicación.
- **Precondiciones humanas:** jurisdicción, responsable/finalidad, campos/consentimiento/aviso, retención/borrado del Worker/Resend/buzón, dominio remitente y tracking, permisos/secretos, confirmación del número y canales WhatsApp especializados, y aprobación para cualquier mención profesional.
- **No iniciar:** CRM, CMS, panel ni base de datos. No activar modo live, contactar el buzón, publicar ni hacer push remoto.

## Identidad corporativa MVP 1.6 — actualización vigente

## Ampliación de servicios y contacto MVP 1.7 — 2026-12-09

- Estado: intervención local implementada y validada antes de publicar la demo para revisión. No hubo operación de datos reales. Root `F:\Proyectos\Pagina psicologia CRM`, rama `main`, HEAD base al comenzar `c655ecd`; se conservaron las modificaciones y archivos no seguidos preexistentes del MVP 1.6.
- El detalle NOM-035 explica finalidad, factores, beneficios potenciales, deberes diferenciados por tamaño, proceso de acompañamiento aprobado por el cliente, FAQ y fuentes oficiales. No promete cumplimiento, certificación o resultados.
- La nueva ruta escolar `/servicios/especializados/platicas-gratuitas-escuelas/` utiliza contenido centralizado en `site.ts`, diez temas y atributos confirmados por cliente. El mensaje WhatsApp es contextual y aún requiere confirmación comercial.
- Se agregó imagen Pexels única `platicas-escolares.webp` con srcset 480/768/1100; original y licencia/procedencia documentados en `docs/design-references/descargas/README.md`.
- La evaluación de proveedores está en `docs/testing/MVP-17.md` y como adenda a ADR local 0004, todavía Propuesto. Web3Forms es candidato de baja fricción para staging, no selección aprobada. El Worker/Resend se conserva; mock local es la PoC, sin accesos externos ni almacenamiento.
- Notion debe recibir nota factual en página web pública y requisitos PSYWEB-23/PSYWEB-3 sin alterar estado. Ninguna integración real se activa.
- Validación: build y Astro/TypeScript sin diagnósticos; unit 19/19; E2E 26/26 Chromium; axe sin infracciones automatizadas en rutas auditadas; responsive sin overflow a 320/360/390/768/1024/1440; contenido/reduced-motion/JS deshabilitado comprobados. Lighthouse 13.7 / Chrome 158 en `astro preview`: NOM desktop 91/100/100/66 (LCP 330 ms, TBT 246 ms, CLS 0); móvil emulado 100/100/100/66 (LCP 1,298 ms, TBT 29 ms, CLS 0). Desktop registró tarea de 304 ms sin atribución; el dato se conserva como observación y no prueba regresión atribuible al código. SEO 66 refleja noindex.
- Lighthouse de pláticas escolares no es concluyente: un JSON móvil de diagnóstico dio 80/100/100/66, TBT 880 ms y CLS 0, pero el proceso terminó al tomar la captura; la repetición no logró FCP. No atribuir la lectura a la aplicación hasta repetir en entorno estable. Los logs muestran style/layout alto y cero JavaScript cargado.
- Capturas revisadas: `artifacts/mvp17/after/nom035-desktop.png`, `nom035-390.png`, `platicas-escolares-desktop.png`, `platicas-escolares-390.png`. Lighthouse JSON local bajo el mismo directorio; excluido del control de versiones.
- E2E no realiza solicitudes a Web3Forms, Netlify, Formspree, Cloudflare ni Resend. Compatibilidad del formulario de Sites no comprobada; no se creó cuenta, proveedor ni access key. No se activó recepción real.
- Pendientes del cliente: confirmar canal WhatsApp para pláticas escolares y revisar los datos de privacidad/operación del proveedor cuando se considere el live.

### Publicación de demo para revisión — 2026-12-09

- A petición del cliente se publicó el Site existente, versión 4: <https://mauva-psychology-demo.maroonpepper64.chatgpt.site/>. Se mantuvieron la audiencia pública y el slug.
- Se recompiló la salida estática con el contacto deshabilitado. El buzón privado no aparece en el bundle y no se incluyó Worker/API de recepción. `noindex, nofollow` y `robots.txt` con `Disallow: /` se conservaron.
- Smoke en línea: `/`, `/servicios/`, `/nosotros/`, detalle NOM-035, talleres, pláticas escolares y `/robots.txt` respondieron 200; `/equipo/` respondió 404. Contenido escolar y tramos de obligaciones NOM verificados en HTML servido.
- Source commit `39ed14024757298a4dccc777a093eef45d9e8d29` corresponde al repositorio interno de Sites. El repo Git local MAUVA sigue en `main`, HEAD `c655ecd`; no hubo push a GitHub.
- HTTP smoke verificado; no se hizo inspección visual remota tras el deploy. La apertura de la URL en el panel Codex quedó en cola.

### Corrección de catálogo y copy — 2026-12-09

- Se retiró el acordeón redundante “Ver temas de las pláticas” de la tarjeta escolar; los diez temas siguen en el detalle escolar. Se sustituyó “Propuestas gratuitas” por la descripción definitiva del servicio.
- Se eliminaron textos que presentaban como pendientes de aprobación los talleres empresariales y el proceso de acompañamiento NOM-035. El formulario permanece correctamente desactivado mientras se resuelven los requisitos de privacidad y operación.
- Demo actualizada a versión 6, misma URL y audiencia pública: <https://mauva-psychology-demo.maroonpepper64.chatgpt.site/>. Smoke HTTP final 200 para catálogo, detalles empresariales y `robots.txt`; `noindex`, `Disallow: /`, modo de formulario `disabled` y ausencia del buzón privado verificados.
- Build y Astro/TypeScript: 0 errores, 0 warnings, 0 hints. E2E focalizado: 3/3; responsive: sin overflow en los viewports configurados. Una primera lectura HTTP recibió 500 temporal de Cloudflare; el reintento tras confirmar el despliegue respondió 200.
- Commit `8bb60e7e9bd88b9ed8a9b92622dc0f68550ae9dc` pertenece al repositorio interno de Sites. No hubo push al remoto GitHub del proyecto. No se realizó revisión visual remota.

### CTA de clases de apoyo — 2026-12-09

- La tarjeta “Clases de apoyo psicopedagógico” ahora presenta “Contactar por WhatsApp”, usando el mensaje contextual ya centralizado para clases de apoyo. No se envía nada automáticamente.
- Build aprobado y Playwright focalizado 2/2. En Sites quedó publicada la versión 7 en la misma URL; smoke HTTP 200 confirmó el CTA, destino y texto codificado. El formulario empresarial sigue desactivado, el correo privado está ausente y se conserva `noindex`.
- Commit `658fdf15f74562205d51954360df5000922e3bc2` pertenece al repo interno de Sites. No se hizo push a GitHub ni se creó commit local.

- Se conserva el diseño principal de Nosotros y se agregan misión/visión y los cuatro valores oficiales recibidos del cliente. El contenido estructurado se mantiene en `apps/web/src/content/site.ts`; iconos SVG coherentes en `apps/web/src/components/AboutSymbol.astro`.
- Se retiró por decisión definitiva del cliente toda sección o mención pública de SEP, titulación, cédulas, constancias, acreditación o respaldo institucional. No mostrar mensaje pendiente ni sección sustituta. Los archivos originales del cliente permanecen intactos. Esta decisión comercial no descarta requisitos legales que apliquen al negocio.
- Alcance limitado a Nosotros y documentación. Sin cambios a rutas de contacto, función Worker, Resend, Turnstile, WhatsApp, servicios, noindex o infraestructura; no se publica la demo.
- Ver resultados y capturas en [`docs/testing/MVP-16.md`](../testing/MVP-16.md). Pendiente: revisión visual/comercial humana y resolver los requisitos de activación del formulario descritos en la sección MVP 1.5 anterior.


## MVP 2.6 — base local autorizada (2026-12-13)

Cliente autoriza implementar localmente proxy dedicado, privada web/API, egreso API, límites 128/384 MiB y 0.25/0.50 CPU, CI/GHCR controlado y promoción manual por digest; Bitwarden Cloud con bootstrap manual por entorno. Implementados compose.staging.yaml standalone, overlay opcional _FILE, CLI bootstrap sin token persistente, Caddy candidato y helper de promoción con rollback. Se conserva desarrollo. CONTACT_MODE=disabled literal; sin secrets para primer staging. La adopción local no aprueba operaciones remotas ni persistencia Secret Zero; ADR 0006 continúa pendiente para activación administrativa.

Corrección al MVP2.5: Caddy en contenedor podría usar network_mode=host; comprobar modo antes de descartar loopback. Red bridge dedicada requiere persistencia en fuente Compose existente, ventana/rollback. Guía: [staging-implementation.md](../ops/staging-implementation.md). Evidencia: [MVP-26-infrastructure.md](../testing/MVP-26-infrastructure.md). Sin stage/commit/push/VPS; PSYWEB-23/3 abiertos.
