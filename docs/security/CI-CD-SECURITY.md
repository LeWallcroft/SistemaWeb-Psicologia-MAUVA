> Decisión vigente: systemd-creds --with-key=host y LoadCredentialEncrypted. Bitwarden/bws y Actions Secrets no son dependencias runtime. Ver [procedimiento actual](../ops/systemd-credentials.md); propuestas previas históricas.

# MAUVA CI/CD y seguridad del pipeline

**Estado:** arquitectura y workflows locales preparados; aún no habilitados ni ejecutados en GitHub. No se han publicado imágenes, configurado secretos, abierto SSH ni accedido al VPS.

## Decisiones y límites

- La raíz GitHub consultada en modo lectura es `LeWallcroft/SistemaWeb-Psicologia-MAUVA`, pública, con `main` como rama predeterminada. No se inspeccionaron reglas de rama/tag, Actions, Secret Scanning ni settings de paquetes; requieren acceso administrativo y siguen pendientes.
- La aplicación permanece separada de NodeProx. El VPS, Docker Engine y proxy podrán ser compartidos solo después de auditoría y con usuario restringido, configuración, secretos y proyectos Compose exclusivos de MAUVA. No usar runner autoalojado en el VPS compartido.
- La CI usa datos sintéticos, token sin permisos de escritura, secretos vacíos, lockfiles y Chromium. Publicación/despliegue se bloquea mientras las variables no existan con valor exacto `true`.
- `CONTACT_MODE=disabled` se valida al aplicar una release, permanece como default del servicio y también en el Dockerfile. Staging construye sin `PUBLIC_INDEXABLE=true`; se exige `noindex`. No se modifica el flujo de correo ni se activa Turnstile.
- Permisos por job: CI (`contents: read`), publicación (`contents: read`, `packages: write`) y deploy (`contents: read`). No hay `id-token: write`; GitHub OIDC no se conecta a GHCR ni a un VPS genérico. Resend/Turnstile y el buzón no entran a CI ni al deploy job.
- Acciones directas están fijadas por SHA completo. Gitleaks y Trivy usan imágenes por digest. Revisar versiones/pins mediante PR periódico.
- No se publica `latest`; las referencias durables son Git SHA y digests GHCR. La promoción futura debe reutilizar mismos digests.
- Runners administrados por GitHub. La disponibilidad desde estos runners depende de una ruta SSH aprobada; no permitir `0.0.0.0/0`. Si el VPS no ofrece allowlist de egress estático o canal seguro equivalente, detener esta vía y evaluar broker SSH con certificados cortos o agente pull fuera del VPS compartido.

## Flujo propuesto

```text
pull request ──> CI sin secretos ──> revisión/cambio protegido a main
                                      │
                                      ├─> pruebas y escaneos repetidos
                                      ├─> publicar MAUVA Web/API con SHA y capturar digests
                                      └─> staging (automático solo tras gate explícito)
tag v* protegido ──> mismas pruebas ──> imágenes por SHA/digest ──> aprobación production ──> health/smoke
```

`release.yml` llama `ci.yml` y `publish` espera la CI. Las imágenes candidatas se escanean antes del login GHCR. El SSH key y `known_hosts` aparecen solo en jobs con `environment: staging` o `production`, tras la aprobación configurada.

Hay una limitación de supply chain: el job de quality construye imágenes de comprobación que no se promueven. El publisher luego reconstruye desde el mismo SHA, escanea esa imagen local y publica esa misma imagen por SHA; por tanto el artefacto publicado sí es el escaneado, aunque no sea byte-idéntico al build de CI. Firma/attestation no implementada; BuildKit provenance/SBOM y GitHub Artifact Attestations se evaluaron y quedan para una fase que defina verificador en VPS. Una attestation sin verificación no demuestra autenticidad al desplegar.

## Modelos de secretos

| Modelo | Ventajas | Límites y recomendación |
|---|---|---|
| A. GitHub Secrets como único almacén | Environments pueden aislar secrets por job; poca operación inicial. | Si entrega credenciales runtime al VPS, estas deben persistir fuera de GitHub o reenviarse tras reinicios; runner/workflow custodia Resend/Turnstile. No recomendado para secretos de aplicación. |
| B. GitHub para CI/deploy + Secret Manager en runtime | Separa cadena de publicación de Resend/Turnstile; rotación/auditoría aparte; preserva `_FILE` y provisioning bajo `/run`. | Añade costo/operación y Secret Zero en VPS. Preferido condicional a ADR 0006, plan, jurisdicción, recuperación y prueba Linux. GitHub guarda solo identidad deploy limitada y host-key pin. |
| C. GitHub OIDC a infraestructura | Credenciales cortas sin llave cloud estática. | Solo si proveedor/broker valida `iss/aud/sub`. GitHub OIDC no es SSH para un VPS genérico. No existe trust configurado; no agregar `id-token: write` aún. |

Clases de credenciales: (1) identidad SSH exclusiva MAUVA bajo Environment; (2) secretos runtime solo en gestor/provisioner del host; (3) Site Key Turnstile pública solo cuando se habilite, no secret; (4) no Resend/Turnstile secret en Actions.

## Ramas, tags y entornos GitHub

El repo es público, por lo que Environments, secrets y required reviewers están disponibles en los planes actuales según documentación. El plan exacto no se comprobó. Si el repo se hace privado, validar el plan antes: Free no habilita el mismo flujo de environments/protection para privados.

Antes de habilitar gates:

1. Proteger `main`: PR/review, CI obligatoria, CODEOWNERS para `.github/`, `scripts/deploy/` y Compose, bloquear force push/borrado y revisar bypass.
2. Proteger `v*`: creación/actualización solo mantenedores; no mover/borrar tags publicados. Settings no fueron consultados ni cambiados.
3. Crear `staging` y `production` con reglas antes de ejecutar jobs; la referencia YAML por sí sola no instala la revisión requerida.
4. `staging`: solo `main`, acceso adicional, noindex, puerta de autenticación y secretos de staging.
5. `production`: solo `v*`, reviewer distinto del iniciador, prevenir autoaprobación/bypass cuando esté disponible; credenciales separadas.
6. Variables gates `MAUVA_PUBLISH_IMAGES_ENABLED`, `MAUVA_STAGING_DEPLOY_ENABLED`, `MAUVA_PRODUCTION_DEPLOY_ENABLED` inicialmente ausentes. Activarlas solo al cerrar prerequisites y revisión autorizada.

Runners estándar GitHub-hosted son gratis para repos públicos según política vigente. El costo depende de runner/retención/artefactos. GitHub Container Registry declara almacenamiento y ancho de banda actualmente gratuitos para container images; revalidar antes de activar. Visibilidad del paquete es independiente del repo: imágenes públicas admiten pull anónimo y exponen artefactos; paquetes privados requieren credencial de solo lectura en VPS, nunca el token de publicación. Sin uso real no hay estimación mensual fiable.

## Imágenes y supply chain

- Construir web/API separadas (`apps/web/Dockerfile`, `apps/api/Dockerfile`); `.dockerignore` excluye `docs/info`, PDFs, Stylo y `.secrets`; Dockerfiles copian solo manifiestos/código usados.
- Tags `ghcr.io/lewallcroft/mauva-web:<full SHA>` y `mauva-api:<full SHA>`; obtener OCI digests para deploy. Retener al menos activa/anterior por ambiente; sin limpieza Docker global.
- `GITHUB_TOKEN` con `packages: write` solo publisher; sin `packages: delete`. Login GHCR posterior a build y scan; no interpolar el token en logs/args.
- npm audit raíz/API, Gitleaks historia completa (`--all`, redactado total), Trivy en vulnerabilidades alta/crítica y secretos. Los escáneres corren desde digest fijado.
- BuildKit secret mounts solo si un build futuro necesita credenciales; hoy ninguno. Nunca `ARG`, `ENV`, `.env`, cache, capa, artefacto ni log.
- Las acciones fijadas se actualizan por PR. `docker/setup-buildx-action@v3.11.1` SHA se cotejó en consulta remota de lectura.
- Firma y attestation: evaluar Cosign/GitHub attestations y SBOM como mejora. Antes definir issuer, identidad del workflow/repos/commit y rechazo del artefacto falsificado en host.

## Protocolo remoto y aislamiento

`ssh-dispatch.sh` valida ambiente/SHA/digests, exige `StrictHostKeyChecking=yes`, no forwarding/agent/túneles y usa `known_hosts` enviado por administrador por environment. No realiza `ssh-keyscan`. Runtime secrets no viajan por SSH.

El usuario del VPS debe estar fuera de `docker` y sin sudo general. `authorized_keys` forzaría un root-owned gate que admite dos gramáticas exactas; helper sudo solo invocaría ese entrypoint. Revisar `authorized_keys`, sudoers, shell, forwarding, `PermitRootLogin` y logs en bootstrap aprobado. SSH CA corta es alternativa si hay autoridad administrada. Un runner dinámico no justifica abrir SSH global.

Scripts usan `flock` por entorno, Compose projects `mauva-staging`/`mauva-production`, validan IDs/digests y `CONTACT_MODE=disabled`, traen solo dos imágenes propias, esperan healthchecks, consultan `/healthz` y `/`, y restauran release actual si el smoke falla. Rollback usa digest previo. No modifican Caddy ni hacen prune. Son plantilla no probada en Linux real. Requieren `flock`, `curl`, Compose con `--wait`, configuración privada por ambiente, espacio para versiones y una estrategia aprobada de `_FILE`.

Compose permite configurar subnet/IP/puerto y no nombra redes globalmente. Defaults actuales siguen siendo laboratorio: revisar solapamientos y el camino Caddy después de auditar; no afirmar aislamiento probado en VPS.

## Recuperación

- Retener imágenes activa/anterior; no cron de `docker image prune` global.
- Host provisioner prepara `/run/mauva-secrets` según ADR 0006 antes de que API live arranque. Hasta tener recuperación segura, API inicia `disabled`; no guardar secretos en archivo persistente para mantener envío.
- `restart: unless-stopped`; `up --wait`, healthchecks/smoke comprueban arranque. Reinicio host y manager outage no se han probado.
- En primera instalación no hay digest previo: si health gate falla, script detiene solo MAUVA y requiere intervención.

## Pendientes

- El cliente confirmó creación de `mauva.nodeprox.org`; validar DNS/TLS/proxy, arquitectura VPS amd64, SSH/egress del runner, fingerprint por canal independiente, host paths, redes y Caddy; no se accedió al VPS.
- Decidir visibilidad GHCR, nombres y política pull. Ningún paquete publicado.
- Proteger branch/tags, configurar environments/CODEOWNERS/reviewers, gates/secretos/variables y presupuesto en GitHub; no se cambió nada remoto.
- Verificar Secret Scanning/Push Protection (no inspeccionados) y no reemplazar Gitleaks.
- Site Key/Secret Key Turnstile disponibles bajo custodia; confirmar allowlist al hostname preciso. Resend Sending API Key y dominio remitente creados/verificados bajo custodia; validar restricción exacta de la key al dominio MAUVA. No se inspeccionó ningún valor ni se activó proveedor. El nombre exacto del dominio remitente no se registró.
- Probar YAML/acciones y scripts en sandbox autorizado, forced command/privilegios en Linux segregado, fallos pull/health, rollback/locks/reboot/manager outage. Esta revisión local no es un despliegue validado.

## Fuentes oficiales consultadas

- [GitHub secure use](https://docs.github.com/en/actions/reference/security/secure-use), [environments](https://docs.github.com/en/actions/concepts/workflows-and-actions/deployment-environments), [reviews y disponibilidad de plan](https://docs.github.com/en/actions/how-tos/deploy/configure-and-manage-deployments/review-deployments), [OIDC](https://docs.github.com/en/actions/reference/security/oidc), [GHCR](https://docs.github.com/en/packages/working-with-a-github-packages-registry/working-with-the-container-registry), [billing Actions](https://docs.github.com/en/actions/concepts/billing-and-usage), [billing Packages](https://docs.github.com/en/billing/concepts/product-billing/github-packages).
- [Compose production](https://docs.docker.com/compose/how-tos/production/), [BuildKit secrets](https://docs.docker.com/build/building/secrets/), [attestations](https://docs.docker.com/build/metadata/attestations/).
- [OWASP CI/CD](https://cheatsheetseries.owasp.org/cheatsheets/CI_CD_Security_Cheat_Sheet.html), [Caddy basic_auth](https://caddyserver.com/docs/caddyfile/directives/basic_auth), [Gitleaks](https://github.com/gitleaks/gitleaks), [Trivy](https://github.com/aquasecurity/trivy).

## Addendum MVP 2.3 — remediación imágenes y Secret Zero — 2026-12-12

- Snapshot MVP 2.2 en [`docs/testing/MVP-22-cicd.md`](../testing/MVP-22-cicd.md) conserva los counts originales. Estado vigente y detalle por CVE en [`MVP-23-trivy-remediation.md`](../testing/MVP-23-trivy-remediation.md) y `docs/testing/MVP-23-trivy/`: API/web finales Trivy 0.77.0 reportan cero CVE en todas las severidades y cero secretos; CycloneDX SBOM por imagen. Trivy continúa bloqueando CRITICAL/HIGH/secret findings. No se publica un artefacto distinto del que se escanea.
- Versiones inmutables locales verificadas: API image ID/manifest list `sha256:9486085bb20cd387d2626e51b997e2fb9db61cb0069a26e29d4c9d4b36c46bfb`; Web `sha256:0750f5a9fdffefd4a4ead65e7adab631f8978d04c351017fdf0f6194b971626c`. No están publicados y no se aprobaron para deploy remoto. Promoción debe transferir estos mismos digests al registry y desplegarlos por digest, no reconstruirlos.
- API no contiene npm/npx en runtime; web usa Docker Official Nginx/Alpine actualizado con package versions BusyBox/zlib fijadas. `.dockerignore` y contextos actuales mantienen `docs/info`/secrets fuera del build. Build final sin secrets.
- Bitwarden Secrets Manager Cloud es candidato principal para runtime, aún no aprobado. GitHub Actions Secrets contiene solo credenciales de despliegue bajo environment; no se usa Bitwarden Action para transferir Resend/Turnstile a Actions porque inyecta secretos como variables del job. BWS machine account read-only por entorno + systemd encrypted credentials/TPM es la ruta de arranque autónomo condicional. Sin TPM, evaluar host-key o bootstrap manual; administrador aprueba.
- GitHub OIDC no está conectado al VPS ni se autoriza `id-token: write` hasta validar un receptor con claims estrictos. Runners administrados por GitHub, SSH identity única de MAUVA, StrictHostKeyChecking y usuario restricted siguen propuestos, sin acceso configurado.
- Cambios locales y test no cambian GHCR, workflows remotos, Docker Engine/VPS, NodeProx, Caddy o DNS. Contacto sigue disabled, noindex y acceso staging requieren verificación administrativa. La integración Compose live aún fuerza `CONTACT_MODE=live`; no se debe usar hasta que un camino fail-closed y privacy sean aprobados.
