# ADR 0007 — CI/CD de GitHub Actions y despliegue a VPS

- **Estado:** propuesta local, no aprobada ni activada para operaciones remotas.
- **Fecha:** 2026-12-11.
- **Alcance:** integración, escaneo, GHCR y futura actualización aislada de MAUVA.
- **Relacionado:** ADR 0005 (VPS/Fastify), ADR 0006 (secretos), [seguridad CI/CD](../security/CI-CD-SECURITY.md).

## Contexto

Consulta GitHub de solo lectura reporta repo público y `main` default. Settings/rulesets/plan/Actions/paquetes no se inspeccionaron. FQDN staging no confirmado; VPS no auditado. No se permite modificar NodeProx/Caddy/DNS/GitHub Settings ni publicar en esta intervención.

## Propuesta

- `.github/workflows/ci.yml`: PR sin secretos y workflow reusable; `npm ci` root/API, check/build, unit/API, Playwright+axe, npm audit, Compose config, Gitleaks Git history y build/Trivy de Web/API.
- `.github/workflows/release.yml`: tras CI y solo con gate explícito, construir y escanear, publicar dos imágenes en GHCR por SHA, capturar digests.
- `staging`: main protegida, gate inicialmente ausente, ambiente con credenciales y acceso aislados.
- `production`: tags `v*` protegidos, ambiente de aprobación humana y prevención de autoaprobación.
- Runner GitHub-managed. SSH host key pinneada y usuario MAUVA con comando limitado; sin root, túneles, forwarding, runner autoalojado o acceso Docker general.
- Scripts Compose usan digest inmutable, nombre de proyecto por ambiente, lock, health/smoke y rollback. No hay prune global.

## Secretos/OIDC

GitHub guardaría solo SSH key limitada y host pin en Environments diferentes. Runtime secrets permanecen en Secret Manager del host con `_FILE`/provisionamiento efímero según ADR 0006. No pasan Resend/Turnstile por CI/build/SSH. OIDC solo con broker/manager que valide claims GitHub estrictos o identidad de workload VPS; no se supone que SSH a un host genérico acepte GitHub OIDC. No agregar `id-token: write` ahora.

## Consecuencias

Build, Chromium y escaneo aumentan tiempo de CI. Según política vigente, runner estándar hosted es gratis en repo público; GHCR declara storage/bandwidth container images actualmente gratuitos (revalidar). Si paquete privado, VPS requiere token read-only distinto. El repo público puede cambiar a privado; revalidar plan de Environments/reviewers antes. Ninguna estimación mensual se puede sustentar sin uso/retención.

Los gate variables no sustituyen protección GitHub: habilitar solo después de proteger branch, tags, workflow, scripts y CODEOWNERS. El build/scan/push actual reconstruye al menos una vez, así que identidad binaria escaneada no es idéntica garantizada a publicación; promoción single-artifact y verificación de provenance son prerrequisitos para nivelar a producción.

## Decisiones pendientes

- Aprobar arquitectura y gates.
- Configurar rulesets, environments, CODEOWNERS/reviewers en GitHub.
- Visibilidad GHCR/pull auth.
- FQDN, red de runner, fingerprint host, CPU arch.
- forced-command/sudoers, layout/retención/secret bootstrap en VPS.
- Secret Manager/Secret Zero según ADR 0006.
- Flujo build→scan→promote del mismo artefacto y verificación de attestation.
- Política de CVEs excepciones, con vencimiento/owner.

## Alternativas

- GitHub único para todos los secretos: no recomendado porque runtime secrets atravesarían CI o se persistirían en host.
- GitHub OIDC directo a VPS: no aplicable sin identity broker.
- Runner autoalojado en VPS NodeProx o SSH abierto global: rechazados por aislamiento.
- Agente pull/broker: alternativa si runner GitHub no obtiene conectividad restringida; requiere diseño de identidad y ejecución antes de seleccionarla.

## Addendum MVP 2.3 — scan/promoción y separación de secretos (2026-12-12)

CI/CD permanece propuesto y sin ejecutar en GitHub. Las imágenes finales se reconstruyeron localmente y pasaron Trivy 0.77.0 (0 CVE, 0 secretos); la evidencia está en [`MVP-23-trivy-remediation.md`](../testing/MVP-23-trivy-remediation.md) y los SBOM en `docs/testing/MVP-23-trivy/`. Para que el publisher satisfaga supply chain, escanear antes de publicar y subir exactamente esos mismos image IDs/digests; retener digest/digest response del registry y deploy por inmutable digest. No re-build entre scan y publicación/deploy. El test local no valida acceso, permisos ni despliegue remoto.

Secretos: mantener Actions limitado a deploy SSH/host key, nunca runtime Resend/Turnstile. Bitwarden Secrets Manager + machine account readonly por environment y provisioner systemd cifrado se propone en ADR 0006, pendiente decisión admin. Su integración GitHub Action expone valores como env en el job; no es el flujo runtime recomendado. OIDC sigue sin habilitar porque no hay broker receptor configurado.

No habilitar GHCR, workflows remotos, environments, secrets, gate variables ni despliegues hasta configuración/revisión aprobada. `CONTACT_MODE=disabled`, noindex/acceso staging y no push son invariantes.

## Addendum MVP 2.5 — acceso SSH de auditoría, sin deploy

El alias `mauva-audit` autenticó desde OpenSSH de Windows en BatchMode y ejecutó únicamente el forced-command existente `/usr/bin/id -un`, con resultado `mauva-audit`. Esto confirma autenticación restringida, no capacidad para desplegar ni auditar. El usuario no tiene terminal arbitraria según el administrador.

Se creó localmente [`infra/audit/vps-audit-readonly.sh`](../../infra/audit/vps-audit-readonly.sh) y [`vps-audit-install.md`](../ops/vps-audit-install.md). No se instalaron en el VPS ni se cambiaron authorized_keys/sudoers. Después de una revisión/hash por el administrador, se propone sudoers de un único script y sin argumentos, manteniendo `restrict`; no se concede grupo Docker. El deploy por GitHub Actions sigue sin configurar/ejecutar. Antes de una identidad deploy se deberán validar egress IP de runners, ingress, host keys, usuario separado, forced command independiente y pruebas de aislamiento. No usar el alias de auditoría para deploy.

## Addendum MVP 2.5 — auditoría real y camino de staging (2026-12-13)

El auditor root-managed se autenticó y completó una sola ejecución remota sin exponer el inventario al repo. El proxy Caddy se identificó como contenedor; el diseño de loopback/puerto publicado no se toma como la ruta para Caddy. Se propone una red proxy externa dedicada, compartida solo entre Caddy y Nginx MAUVA; web/API hablan por una red privada y Fastify conserva egreso separado; la API no publica puerto del host. Declarar la red en la fuente Compose de Caddy es un cambio administrativo único que puede recrear Caddy y necesita aprobación, ventana, revisión de todos sus upstreams y rollback. No modificar Caddy durante una actualización rutinaria de MAUVA. Ver diagrama/gates en [`MVP-25-infrastructure-consolidation.md`](../testing/MVP-25-infrastructure-consolidation.md).

Para GitHub Actions, mantener runners administrados por GitHub para CI y no instalar runners en el VPS. Los runners estándar no ofrecen una allowlist de origen estable pequeña; Larger Runners puede asignar IP estática en planes Team/Enterprise Cloud y es de pago por uso, sujeto a confirmar plan y costo. Hasta resolver conectividad de despliegue, no abrir SSH a rangos amplios: posponer despliegue automático o usar promoción manual aprobada. Cualquier deploy key será distinta de la de auditoría y tendrá host key estricta, usuario MAUVA exclusivo y wrapper fijo sin shell, forwarding, root ni acceso Docker general. Imágenes se promueven por digest inmutable; GHCR visibility, permisos, environments, approvals y rulesets quedan pendientes.

ADR 0007 sigue **propuesto/pendiente**. No se cambió GitHub, GHCR, workflows remotos, firewall, Caddy, NodeProx, VPS o Compose; no hubo despliegue, push ni ejecución de Actions.


## MVP 2.6 — base local autorizada (2026-12-13)

Cliente autoriza implementar localmente proxy dedicado, privada web/API, egreso API, límites 128/384 MiB y 0.25/0.50 CPU, CI/GHCR controlado y promoción manual por digest; Bitwarden Cloud con bootstrap manual por entorno. Implementados compose.staging.yaml standalone, overlay opcional _FILE, CLI bootstrap sin token persistente, Caddy candidato y helper de promoción con rollback. Se conserva desarrollo. CONTACT_MODE=disabled literal; sin secrets para primer staging. La adopción local no aprueba operaciones remotas ni persistencia Secret Zero; ADR 0006 continúa pendiente para activación administrativa.

Corrección al MVP2.5: Caddy en contenedor podría usar network_mode=host; comprobar modo antes de descartar loopback. Red bridge dedicada requiere persistencia en fuente Compose existente, ventana/rollback. Guía: [staging-implementation.md](../ops/staging-implementation.md). Evidencia: [MVP-26-infrastructure.md](../testing/MVP-26-infrastructure.md). Sin stage/commit/push/VPS; PSYWEB-23/3 abiertos.


## MVP2.7 — estado de publicación y promoción

Lecturas remotas confirman repo público, main en3e63c16cf80f838aff959ab615cd3d1c6fb6cbdc, protected=false, rulesets vacíos y lista de workflows vacía. Cinco commits locales existentes y cambios posteriores no publicados. No habilitar publicación de una versión distinta de la revisada; se requiere autorización explícita de commits/push, protección main, environment image-publication y gate. Se añadió resumen de SHA/digests para promoción manual. Runtime credentials cerradas en ADR0006; sin secrets de correo/SSH en Actions.

Incompatibilidad concreta: promote-staging.sh anterior arranca API con Compose directo sin overlay systemd. Para la integración ya instalada, usar systemd como propietario único de API y Compose solo para web; no alterar la instalación de secretos. Caddy candidato ahora exige import privado basic_auth para staging; no se modificó Caddy remoto. Manual administrativo: [MVP-27-release.md](../ops/MVP-27-release.md). No publicación GHCR ni despliegue real realizados.


## Publicación real de rama y CI — 2026-12-13 (America/Lima)

- Rama codex/mvp27 creada y subida con autorización; PR borrador #1: https://github.com/LeWallcroft/SistemaWeb-Psicologia-MAUVA/pull/1. Cinco commits previos conservados, sin force push ni reescritura. main remoto no se modificó.
- CI real aprobó sobre dddb7f8: https://github.com/LeWallcroft/SistemaWeb-Psicologia-MAUVA/actions/runs/49203505250. Build/tipos, unit27, API8, Playwright30/axe, npm audit0, Gitleaks y Docker aprobaron. Ambas imágenes finales: Trivy0 en todas las severidades y0 secretos. Simulaciones de despliegue y pruebas sintéticas systemd también aprobaron.
- Primera ejecución falló por limpieza de cache Trivy escrita como root, después de escaneo sin hallazgos. Se corrigió ejecutando escáner con UID/GID runner; controles permanecen bloqueantes. Un falso positivo en prosa de DESIGN usa solo huella exacta histórica en .gitleaksignore.
- Archivo local de claves detectado por nombre, no leído ni versionado; excluido de Git/Docker. Recursos gráficos no seguidos sin revisión de licencia se conservan fuera de commits; artefactos administrativos/inventarios privados no se publicaron. Repo sigue público; se recomienda privado antes de añadir más información operativa. No se cambió visibilidad.
- El workflow GHCR solo publica main/tags aprobados con gate. No hay merge autorizado ni imágenes/digests publicados de esta versión. No eludir política con rama de revisión. El próximo paso requiere revisión humana del PR y habilitación administrativa del gate/environment; luego publicación y promoción manual.
- VPS/Caddy/DNS/NodeProx no modificados. El administrador ejecuta los pasos de docs/ops/MVP-27-release.md. Paquete mínimo de tres archivos de despliegue y comandos preparados localmente en artifacts/release-review/ADMIN-STAGING.md. No se declara staging HTTPS ni correo real validados. CONTACT_MODE=disabled, noindex y PSYWEB-23/3 abiertos.
