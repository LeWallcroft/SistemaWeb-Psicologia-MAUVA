# KNOWLEDGE — Índice de fuentes del proyecto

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



## MVP 2.5 — auditoría VPS y consolidación de infraestructura — 2026-12-13

- La única ejecución SSH autorizada del auditor restringido terminó con código 0. No guardar salida interna del host en GitHub/Notion; detalle bajo custodia administrativa. [`MVP-24-vps-audit.md`](../testing/MVP-24-vps-audit.md).
- Caddy fue detectado en contenedor. Propuesta: Caddy↔Nginx en red proxy externa dedicada y durable en Compose; web↔Fastify en red interna; API además en egress dedicado; ningún puerto host de API; evaluar retirar el port mapping web solo en cambio aprobado. Requiere ventana y rollback para Caddy. No aplicado.
- Presupuesto candidato local probado en contenedores aislados con imágenes existentes (sin rebuild, secretos ni acceso al VPS): Nginx 0.25 CPU/128 MiB, Fastify 0.50 CPU/384 MiB; ambos healthchecks y 200 requests sintéticas aprobaron; p95 67/92 ms y muestras finales 3/25 MiB. No son peak memory ni evidencia de convivencia. Compose conserva límites vigentes hasta medir OOM/uso máximo y aprobar.
- Staging TLS falla en el VPS y desde cliente local, causa desconocida. Diagnosticar por capas Cloudflare/DNS/edge/origen/Caddy/Access sin desactivar verificación y sin exponer IP/certs. `noindex` no es control de acceso.
- Sin TPM2 confirmado. CONTACT disabled para staging sin secretos. Bootstrap manual recomendado provisionalmente por menor persistencia; host-key `systemd-creds` ofrece reboot autónomo pero persiste ciphertext y su clave puede viajar en snapshots/backups. Bitwarden permanece candidato; ADR 0006 y 0007 siguen pendientes.
- [Informe MVP 2.5](../testing/MVP-25-infrastructure-consolidation.md) incluye arquitectura, criterios de recursos, diagnóstico TLS, gates, secuencia staging y pendientes administrativos. No hubo cambios VPS/Caddy/NodeProx/DNS/firewall/GitHub/GHCR, secreto, deploy, push ni workflows.

## MVP 2.6 — hardening auditor VPS — 2026-12-13

- Artefacto corregido: [`infra/audit/vps-audit-readonly.sh`](../../infra/audit/vps-audit-readonly.sh); instalación y digest sudoers/forced-command/revocación: [`docs/ops/vps-audit-install.md`](../ops/vps-audit-install.md).
- SHA-256 vigente: `0AEC2F4C23225745C1A142B5B7644AB295C744B01EFED88392192F41C2371F03`.
- Requiere revisar/instalar root-owned, directorio `DOCKER_CONFIG` vacío 0700, lock root-owned en `/run` recreado después de reboot, herramientas del sistema no escribibles, zero-args sudoers con digest si compatible. No hay modificación de SSH ni VPS desde Codex.
- Entorno limpio `env -i`, BASH sin perfiles, PATH fijo, `HOME=/`, variables de configuración eliminadas, cwd `/`, core limit 0, Bash reiniciado bajo timeout global, `flock`, Python `-I`. TLS chequea host/cert; HEAD de Resend/Turnstile no lleva credenciales y no verifica auth.
- El informe oculta CIDR/rutas exactos y solo muestra conteos/estado; los errores/parciales se mantienen desconocidos, especialmente CIDR nunca devuelve no con fuentes incompletas. Los detalles de infraestructura se mantienen fuera de Notion/GitHub.
- Sandbox Ubuntu sintético sin red ni Docker socket probó args 64, no-root 77, fuentes no disponibles/desconocidas, inventario parcial, lock ocupado 75 y timeout global 124 con `curl` mock. No es resultado del VPS. ShellCheck no disponible.

## MVP 2.5 — acceso restringido de auditoría — 2026-12-12

- SSH desde Windows autenticó con alias `mauva-audit`; forced-command aún es `/usr/bin/id -un`, salida `mauva-audit`. No se obtuvo información del host ni se ejecutó una orden arbitraria.
- Script local de lectura [`infra/audit/vps-audit-readonly.sh`](../../infra/audit/vps-audit-readonly.sh), SHA256 `E4F08558465AC44AAC61D4AF2B423D2B21B5EE6499A0EE8B9A21B79557372F2E`; instalación no realizada. Runbook [`vps-audit-install.md`](../ops/vps-audit-install.md) requiere revisión/hash y acción admin.
- Bash syntax/argument refusal/static forbidden-pattern checks pasaron; ShellCheck unavailable. Script sin argumentos no fue ejecutado para no auditar el host equivocado. Infra VPS sigue desconocida.
- Mantener acceso `restrict`, un sudoers exacto y sin args; no grupo Docker/sudo general. Bitwarden/TPM Secret Zero sigue propuesta condicional, sin aprobación ADR 0006.

## MVP 2.4 — preparación de auditoría VPS — 2026-12-12

- Acceso remoto no disponible/verificado; no se abrió SSH. Resultado del VPS todavía desconocido. No simular CPU/RAM, redes, Caddy, DNS/TLS, firewall/egress, systemd/TPM, backup o storage. Procedimiento de solo lectura: [`docs/ops/vps-audit-readonly.md`](../ops/vps-audit-readonly.md); evidencia de no acceso y plantilla: [`docs/testing/MVP-24-vps-audit.md`](../testing/MVP-24-vps-audit.md).
- `origin/main...main` = `0 5`; cinco commits locales existentes, más cambios del árbol acumulados sin consolidar. Ver inventario/propuesta de separación en el reporte MVP 2.4. No hubo cambios de staging Git.
- La decisión de Bitwarden + systemd-creds/TPM2 sigue condicional y no aprobada hasta medir host y resolver Secret Zero; GitHub bootstrap no logra arranque autónomo post reboot. ADR 0006 conserva estado propuesto.
- Estado de seguridad de imágenes sigue siendo evidencia local MVP 2.3; no se publicaron digests. No deploy, contacto disabled, noindex y staging requiere control de acceso. PSYWEB-23/3 abiertos.

## MVP 2.3 — remediación de imágenes y decisión de Secret Zero — 2026-12-12

- Estado actual local: las imágenes API/Web reconstruidas reportan en Trivy 0.77.0 cero CRITICAL/HIGH/MEDIUM/LOW y cero secretos. Evidencia íntegra con reportes Trivy, DB versionada, SBOM, versiones/digests y causas en [`MVP-23-trivy-remediation.md`](../testing/MVP-23-trivy-remediation.md) y carpeta [`MVP-23-trivy/`](../testing/MVP-23-trivy/).
- Cambios: quitar npm/npx global del filesystem final API; cambiar runtime web de `nginxinc/nginx-unprivileged` a Docker Official Nginx/Alpine por digest, mantener UID 101 y listener 8080 con config para rootfs de solo lectura; fijar BusyBox y zlib parcheados.
- `MVP-22-cicd.md` conserva su snapshot original y contiene addendum vigente 2.3. Los gates Trivy siguen bloqueantes.
- Secret Zero: Bitwarden Secrets Manager es alternativa prioritaria, **sin aceptación**. Separar machine accounts read-only staging/prod; GitHub Actions conserva solo deploy SSH; systemd credentials cifradas a TPM2 preferidas para recuperación autónoma, o host-key/manual tras confirmar riesgos. VPS/TPM/systemd/swap sin auditar.
- `CONTACT_MODE=disabled`, noindex y protección staging permanecen. Ninguna imagen fue publicada; no hubo push, GitHub Actions remoto, VPS, NodeProx, Caddy, Resend o Turnstile en vivo.

## CI/CD GitHub Actions — MVP 2.2 — propuesta 2026-12-11

- Workflow CI y release preparados en `.github/workflows/`; gates de GHCR y despliegue permanecen sin configurar. No hubo run remoto, secretos, imagen publicada, push, VPS, Caddy o DNS.
- Arquitectura, costes observables, plan público/privado, environments y pendientes: [`docs/security/CI-CD-SECURITY.md`](../security/CI-CD-SECURITY.md). Runbooks [`github-actions-setup.md`](../ops/github-actions-setup.md), [`vps-deploy-bootstrap.md`](../ops/vps-deploy-bootstrap.md). ADR 0007.
- OIDC GH Actions no se asume para SSH; runtime secrets no pasan Actions. Se conservaron `CONTACT_MODE=disabled`, noindex y ADR 0006 sin aceptación.
- Validación local posterior: build, unit 27/27, API 8/8, E2E/axe 26/26, npm audit y builds/Compose/simulaciones aprobaron. Gitleaks no encontró leaks. Trivy bloqueó las imágenes (API 22 HIGH; web 28 HIGH + 5 CRITICAL; cero secretos); antes de publicar deben remediarse vulnerabilidades y repetirse el scan. Evidencia: [`MVP-22-cicd.md`](../testing/MVP-22-cicd.md).

### Custodia y hostname confirmados (2026-12-11)

- Cliente confirma `mauva.nodeprox.org` creado, credenciales Turnstile existentes bajo custodia, Resend Sending API Key creada y dominio remitente verificado. Ninguna clave fue entregada ni usada.
- Inspección administrativa pendiente: allowlist Turnstile específica y restricción de API Key Resend al dominio autorizado. FQDN/nombre del dominio remitente no se validaron en esta sesión.
- Procedimiento sin texto plano persistente y `_FILE` en [`secret-bootstrap.md`](../ops/secret-bootstrap.md). Noindex y API disabled continúan. La protección de acceso adicional al staging es requisito que aún debe verificarse/configurarse por el administrador; ADR 0006 sigue propuesto.

## Arquitectura de secretos/DevSecOps — MVP 2.1 — propuesta 2026-12-11

- ADR propuesto (no aceptado): [`docs/adr/0006-gestion-secretos-propuesta.md`](../adr/0006-gestion-secretos-propuesta.md). Arquitectura, inventario y comparación: [`docs/security/SECRETS-MANAGEMENT.md`](../security/SECRETS-MANAGEMENT.md); amenaza: [`docs/security/THREAT-MODEL.md`](../security/THREAT-MODEL.md).
- Runbooks: [`docs/ops/secret-bootstrap.md`](../ops/secret-bootstrap.md), [`secret-rotation.md`](../ops/secret-rotation.md), [`secret-incident-response.md`](../ops/secret-incident-response.md); extensión de auditoría del VPS en [`vps-audit-readonly.md`](../ops/vps-audit-readonly.md); resultados en [`docs/testing/secret-security-validation.md`](../testing/secret-security-validation.md).
- Compose secret file source actual apunta por defecto a `./.secrets`; Compose local es bind mount, no cifra su origen. Producción propuesta: gestor externo + identidad OIDC si está disponible; si no, evaluación de systemd-creds/TPM o bootstrap manual y entrega desde `/run` tmpfs al Fastify únicamente.
- Infisical Cloud es candidato recomendado de forma condicional por OIDC/machine identities y controles/auditoría de plan; Bitwarden SM es alternativa con machine account `Can read`. No hay proveedor, cuenta, costo, VPS identity, TPM o OIDC verificados; no crear recursos hasta aceptación del ADR.
- Escaneo local heurístico checkout e historial: sin candidatos conocidos. Gitleaks/Trivy no están instalados; GitHub Secret Scanning remoto no se consultó/cambió. Build Astro con canary privado sintético no lo incluyó; imágenes locales no contienen nombres de secretos, env sensibles o patrones de credencial exactos. TMPFS interno de contenedor probado; host `/run`, Compose bind source, swap y systemd VPS no validados.
- Se mantiene contacto disabled, ningún secret real fue usado. PSYWEB-23 y PSYWEB-3 siguen pendientes.

## Actualización de infraestructura staging — 2026-12-11

- Nota histórica reemplazada por la actualización de custodia/CI/CD del 2026-12-11 arriba: el cliente confirmó creado `mauva.nodeprox.org`, el widget/keys Turnstile existentes y el dominio remitente Resend creado/verificado. No repetir como pendientes esas creaciones; falta la verificación administrativa de hostname allowlist y domain restriction de la key.
- Mantener credenciales distintas para staging/producción y validar hostname/action en API. Nunca autorizar `nodeprox.org` completo ni cambiar registros de correo de NodeProx.
- Mantener disabled + noindex. noindex no evita el acceso; evaluar auth de proxy o Cloudflare Access sujeto a topología real y cierre de acceso directo al origen.
- Referencias de operación: HANDOFF actual, ADR 0005/0006, `docs/security/SECRETS-MANAGEMENT.md`, bootstrap y runbook VPS. Ninguna auditoría previa fue repetida.

## Preproducción de Resend — MVP 2.0 — estado 2026-12-11

- Informe de verificación y requisitos de prueba: [`docs/testing/MVP-20-resend.md`](../testing/MVP-20-resend.md).
- Herramientas MCP de Resend operativas en lectura. La cuenta consultada no muestra dominios ni plantillas; existe una clave cuyo permiso/alcance no está expuesto y no se atribuye a MAUVA. El uso observado es agregado de cuenta.
- Fastify conserva el envío REST existente, con modo `disabled` predeterminado, destinatario del servidor, Reply-To validado, Turnstile, rate limit, timeout e idempotencia. No hay secreto privado local para ejercitar un envío real. Typecheck y 8 pruebas API aprobaron; no hubo envío.
- Para una prueba real aislada: aprobación para clave MAUVA de `Sending access`, secreto ubicado fuera de Git en `RESEND_API_KEY_FILE`, instancia Fastify local sin exposición y destinatario de prueba Resend. Crear dominios y cambiar DNS requiere aprobación adicional.
- No se alteran PSYWEB-23/PSYWEB-3 (siguen Pendientes), el endpoint, la infraestructura ni el modo de producción.

## Contacto Node/VPS — estado 2026-12-11

- Decisión confirmada por cliente: VPS actual de NodeProx, dominio MAUVA independiente. No hay conexión ni modificación remota.
- ADR local 0004 describe la propuesta Worker histórica; ADR 0005 registra el candidato VPS/Fastify. Ninguno altera el ADR-004 global de Notion.
- Worker y Fastify consumen `packages/contact-core/index.ts`; API `POST /api/consultas-empresariales`; proveedores solo se contactan en `live`.
- `CONTACT_MODE=disabled` predeterminado; mock local solo para `@example.test`. Compose live separado y montaje de secretos por archivo.
- Topología candidata: Nginx en loopback 18080 -> API privada 3000; red privada web/API y egress API. `172.30.42.0/24` solo laboratorio; elegir CIDR libre tras auditoría y no publicar el puerto API.
- Fastify confía únicamente en `TRUSTED_PROXY_CIDRS`. Validar cadena de XFF y CIDR real de proxy antes de activar limitación por IP.
- Estabilización MVP 1.9: auditorías `npm audit`, `npm audit --omit=dev` y API dan 0. Fix anidado en Astro→SVGO: css-select 7.0.0 + css-what 8.1.0. Ver análisis y límites en [`docs/testing/MVP-19.md`](../testing/MVP-19.md).
- Validados: API build, 8 tests API, 27 unitarios raíz, Playwright 26/26, Astro build de 7 rutas, Compose config/builds y smoke Compose mock (home 200, healthz 200, contacto 202). El stack/redes MAUVA se retiraron; contenedores NodeProx locales detenidos no se tocaron.
- Pendiente: operador ejecuta auditoría VPS de solo lectura; determinar Caddy host/contenedor, capacidad, puertos, redes, TLS/DNS y dominio de Resend; obtener claves y aprobación legal. PSYWEB-3 y PSYWEB-23 siguen pendientes.

## Fuentes de producto autorizadas

- Notion — [Fuente de verdad](https://app.notion.com/p/Plataforma-Integral-de-Psicolog-a-Fuente-de-Verdad-422e75fe742681c5b23afa07ee9ccebb): visión, alcance y principios de privacidad; documento no verificado, actualizado 2026-11-23 según Notion.
- [PRD v0.1](https://app.notion.com/p/422e75fe74268149b918e36e93755e5e): historias PUB/CMS, mapa y exclusiones del MVP.
- [Arquitectura/ADR propuesta](https://app.notion.com/p/422e75fe74268156b5e0f0b7614ac074): stack candidato aún no aprobado globalmente.
- [CMS/web/SEO](https://app.notion.com/p/422e75fe742681b6adabd62c234de1b6): especificación propuesta del sitio público.
- [Diseño UX/UI](https://app.notion.com/p/422e75fe742681af9ba2ccb87fc3a45d): guía inicial; no branding aprobado.
- [Roadmap](https://app.notion.com/p/422e75fe7426819e92e5cc0eb5b9eccb): etapas orientativas, puertas de decisión y primer sprint.
- Backlog y registro ADR en la fuente principal: tareas inicializan pendientes; ningún ADR figura aceptado en el estado consultado antes del inicio.

## Fuentes técnicas locales

- [`docs/requirements/MVP-01.md`](../requirements/MVP-01.md): corte ejecutable de esta fase.
- [`docs/architecture.md`](../architecture.md): arquitectura realmente implementada.
- [`docs/adr/`](../adr): decisiones locales y su alcance.
- [`DESIGN.md`](../../DESIGN.md): tokens y reglas visuales de la actualización entregada a revisión de cliente.
- [`docs/design-references/INVENTORY.md`](../design-references/INVENTORY.md): inventario de referencias revisadas y restricciones.
- [`docs/testing/MVP-01.md`](../testing/MVP-01.md): validaciones y límites observados.
- [`docs/testing/MVP-14.md`](../testing/MVP-14.md): auditoría Git, comparación Lighthouse, optimización de imágenes y responsive 320–1440 px.

## Invariantes de privacidad

El CRM futuro será comercial y de contacto mínimo; no almacenar diagnósticos, historias ni notas terapéuticas. No enviar PII o datos de salud a URLs, analítica, píxeles, logs o mensajes genéricos. Esta web MVP no recolecta datos ni implementa CRM, agenda o formularios persistentes.

## Estado documental

Notion es producto/planificación; el repositorio es la fuente de la arquitectura y del estado técnico. Las propuestas globales de Notion no se consideran ratificadas por implementar este MVP.

## Cierre funcional MVP 1.5

- [`docs/adr/0004-contacto-propuesto.md`](../adr/0004-contacto-propuesto.md): Worker same-origin + Static Assets, Resend/Turnstile propuestos, costes y requisitos de activación; continúa Propuesto. No confundir con el ADR-004 global de privacidad en Notion.
- `worker/index.ts` y `wrangler.jsonc`: función de contacto, límite y estado base desactivado; no contienen secretos ni destinatario. `npm run dev:contact` hace prueba mock de loopback con fixtures `example.test`, sin egress ni almacenamiento.
- `apps/web/src/lib/contact-links.ts`: número y mensajes por contexto; `apps/web/src/components/ArrowIcon.astro`, [`docs/design/ICONOGRAPHY.md`](../design/ICONOGRAPHY.md): iconos SVG/CSS sin biblioteca.
- [`docs/testing/MVP-15.md`](../testing/MVP-15.md): endpoint, privacidad, pruebas, capturas y Lighthouse de esta intervención. Incluye comparación con MVP 1.4 y variación móvil.
- La constancia de situación profesional local contiene datos identificatorios y una ruta oficial QR, pero no se hizo validación independiente. No guardar su nombre, folio, cédula ni PDF en fuentes públicas/Notion; no mostrar logo SEP porque incluye Escudo Nacional y no se documentó autorización específica.
- No habilitar `CONTACT_MODE=live` hasta resolver PSYWEB-3, responsable/aviso, campos/finalidad, retención, dominio, secretos, Turnstile, rate limiting y revisión legal. El destinatario autorizado permanece solo como configuración privada externa; nunca en HTML, JS, tests o docs. PSYWEB-23 no está completo porque no se integra CRM.

## MVP 1.6 — identidad corporativa

## MVP 1.7 — detalles de servicios y evaluación de contacto

- Los detalles empresariales actuales siguen en `apps/web/src/pages/servicios/[...slug].astro`; la página de Pláticas escolares vive aparte en `apps/web/src/pages/servicios/especializados/platicas-gratuitas-escuelas.astro`.
- Contenido centralizado: `schoolTalks` y `nom035Content` en `apps/web/src/content/site.ts`; mensaje contextual escolar en `apps/web/src/lib/contact-links.ts`.
- La síntesis NOM-035 se verifica contra SIDOF, especialmente capítulos 5/7/8; no debe publicarse como dictamen o cumplimiento garantizado.
- Evaluación y decisión abierta de proveedores: [`docs/testing/MVP-17.md`](../testing/MVP-17.md) y adenda en [`docs/adr/0004-contacto-propuesto.md`](../adr/0004-contacto-propuesto.md). ADR continúa Propuesto; la demo seguía sin cambiar al registrar inicialmente esta decisión; la publicación posterior está documentada más abajo.
- Imagen escolar Pexels (Jessica Olivella, foto 37829294), original preservado y WebP responsivos en `apps/web/public/images/platicas-escolares*.webp`; licencia y procedencia en `docs/design-references/descargas/README.md`.
- Validación final: build/check aprobados; unit 19/19; Playwright 26/26 en Chromium; axe sin violaciones automáticas en rutas auditadas; responsive 320–1440 sin overflow. Capturas, JSON Lighthouse y detalle están en [`docs/testing/MVP-17.md`](../testing/MVP-17.md) y `artifacts/mvp17/after/` (artefactos locales). El Lighthouse NOM escritorio quedó en Performance 91 por una tarea larga sin atribución; móvil 100. La lectura Lighthouse escolar falló durante captura y su repetición no llegó a FCP; resultado no concluyente. No marcar provider live ni PSYWEB-23 completo.
- Después se publicó la demo existente en Sites, versión 4, para revisión: <https://mauva-psychology-demo.maroonpepper64.chatgpt.site/>. Conserva noindex/Disallow y formulario disabled; smoke remoto, source commit interno y límites están registrados en `docs/testing/MVP-17.md`. No se modificó el remoto GitHub del repo MAUVA.

- La página Nosotros centraliza misión, visión y valores oficiales en `apps/web/src/content/site.ts`; los símbolos decorativos están en `apps/web/src/components/AboutSymbol.astro`.
- El cliente descartó definitivamente la inclusión pública de logotipo/escudo SEP, titulaciones, cédulas, constancias, acreditaciones y afirmaciones de respaldo institucional. No presentar avisos de pendiente ni sustituirlo por otra sección de acreditaciones. La decisión no elimina requisitos legales aplicables al negocio.
- Historial de decisiones previas: [`HANDOFF.md`](HANDOFF.md) y [`HISTORIAL_DESARROLLO_MAUVA.md`](../../HISTORIAL_DESARROLLO_MAUVA.md). Evidencia de validación MVP 1.6: [`docs/testing/MVP-16.md`](../testing/MVP-16.md).

## Evidencia de la actualización de cliente — 2026-12-08

- `docs/info/Copia de Gestión del estrés y competencias interpersonales en el trabajo (1).pdf`: referencia entregada por cliente para paleta y tema empresarial; no acredita títulos ni afiliación institucional.
- `docs/info/LOGO MAUVA PNG.png` y `docs/info/851925369_122208418094829763_694427234670197948_n.jpg.jpeg`: marca, servicios, teléfono y dirección vienen del material comercial entregado. El número telefónico usado como destino WhatsApp debe confirmarse como canal vigente.
- `docs/info/SEP_Logo_2019.svg.webp`: analizado, pero excluido del sitio. No se ha facilitado cédula verificable ni autorización para reproducir el Escudo Nacional.
- Servicios y alcance actuales: `apps/web/src/content/site.ts`; requisitos pendientes de privacidad y publicación: `docs/requirements/MVP-01.md` y `docs/context/HANDOFF.md`.
- El diálogo empresarial es solo una maqueta con controles deshabilitados. No se modificó Notion en esta actualización; el repositorio contiene el estado local verificado.

## MVP 1.1 — sistema visual de movimiento

Revisión de cliente posterior: texto de Nosotros procede del PDF comercial en `docs/info`; decisión propuesta de contacto servidor en `docs/adr/0004-contacto-propuesto.md`. El correo empresarial no aparece en la salida HTML. La constancia no se ha podido comprobar por la política de acceso del navegador; no se publica la afirmación SEP.

Actualización posterior: el directorio expone solo detalles empresariales. El contenido de NOM-035 cita la versión del Diario Oficial; las fotos distintas y sus fuentes están en `docs/design-references/FOTOS-MVP12.md`. La constancia local requiere revisión independiente: el acceso del navegador al PDF local fue bloqueado por política y no se ha comprobado su contenido.

- [`docs/design/MOTION.md`](../design/MOTION.md): decisiones de movimiento, Motion Tokens, observaciones Playwright de CEMEPI/Diferente/Egnyte, métricas y limitaciones.
- Evidencia de MVP 1.4: informes Lighthouse y capturas locales en `artifacts/mvp14/{baseline,after}/`.
- [`docs/adr/0002-motion-public-web.md`](../adr/0002-motion-public-web.md): decisión local de CSS nativo + IntersectionObserver progresivo, sin librería ni navegación de cliente.
- [`DESIGN.md`](../../DESIGN.md): sistema visual actual y principios de movimiento de la versión cliente.
- Evidencia visual: capturas comparativas en `artifacts/mvp1-home-*-*.png`, grabación `artifacts/motion-evidence/home-services.webm`; referencias en `artifacts/references/`.
- La versión 1.1 quedó local para revisión; esta intervención no modificó el Site remoto ni publicó la web.


## MVP 2.6 — base local autorizada (2026-12-13)

Cliente autoriza implementar localmente proxy dedicado, privada web/API, egreso API, límites 128/384 MiB y 0.25/0.50 CPU, CI/GHCR controlado y promoción manual por digest; Bitwarden Cloud con bootstrap manual por entorno. Implementados compose.staging.yaml standalone, overlay opcional _FILE, CLI bootstrap sin token persistente, Caddy candidato y helper de promoción con rollback. Se conserva desarrollo. CONTACT_MODE=disabled literal; sin secrets para primer staging. La adopción local no aprueba operaciones remotas ni persistencia Secret Zero; ADR 0006 continúa pendiente para activación administrativa.

Corrección al MVP2.5: Caddy en contenedor podría usar network_mode=host; comprobar modo antes de descartar loopback. Red bridge dedicada requiere persistencia en fuente Compose existente, ventana/rollback. Guía: [staging-implementation.md](../ops/staging-implementation.md). Evidencia: [MVP-26-infrastructure.md](../testing/MVP-26-infrastructure.md). Sin stage/commit/push/VPS; PSYWEB-23/3 abiertos.
