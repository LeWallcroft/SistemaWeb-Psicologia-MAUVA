# MAUVA MVP 2.3 — Remediación Trivy y preproducción

**Fecha:** 2026-12-12 (America/Lima)
**Estado:** remediación local y escaneo final completados; revisión administrativa y validación VPS siguen pendientes. No es una autorización de publicación/despliegue.

## Alcance y límites

Se revisaron los hallazgos de las imágenes finales de producción usando Trivy `0.77.0`, imagen escáner fijada por digest, base de vulnerabilidades con actualización `2026-12-12T19:19:00Z` y siguiente actualización indicada para `2026-12-13T19:19:00Z`. Los informes conservan la versión, metadatos de la imagen, fuente del aviso, identificador CVE/GHSA, paquete, versiones instalada/corregida, severidad, ruta y capa. Las matrices `Secrets` fueron excluidas del JSON guardado; el resumen seguro indica cero coincidencias. Se generó SBOM CycloneDX para cada imagen final.

`Metadata.ImageID` de Trivy es el digest de configuración OCI. Los digests de manifest list se tomaron del resultado BuildKit. Se registran por separado; no son intercambiables. La imagen anterior coincide con las capas del archivo Docker analizado, pero el ID de configuración difiere del campo de Docker Desktop mostrado por `docker image inspect` (manifest list local).

## Resultado consolidado

| Imagen | Antes: hallazgos (registros / CVE únicos) | Después: hallazgos | Causa y corrección |
|---|---|---|---|
| API | 22 HIGH / 22 CVE; 6 MEDIUM / 6 CVE; 0 CRITICAL; 0 secretos | 0 findings de todas las severidades; 0 secretos | 28 registros pertenecían a `npm` global de la imagen Node (principalmente `tar`, además `glob` y `minimatch`), no a dependencias de negocio. Se retiró npm/npx de la etapa runtime después de instalar dependencias. npm permanece en la etapa de build. |
| Web | 5 CRITICAL / 5 CVE; 28 HIGH / 22 CVE; 30 MEDIUM / 24 CVE; 57 LOW / 30 CVE; 0 secretos | 0 findings de todas las severidades; 0 secretos | La imagen `nginxinc/nginx-unprivileged` fijada incluía Alpine 3.24.2 y Nginx 1.30.6 más bibliotecas del sistema desactualizadas. Se mantuvo Alpine/Nginx, se cambió a la imagen oficial Nginx Alpine actualizada y se fijaron versiones corregidas de BusyBox y zlib. |

Los 148 hallazgos iniciales se listan fila por fila en [`findings.md`](MVP-23-trivy/findings.md); el resumen distingue registros de CVE únicos. API JSON: [`mauva-api-ci-trivy.json`](MVP-23-trivy/mauva-api-ci-trivy.json). Web JSON: [`mauva-web-ci-trivy.json`](MVP-23-trivy/mauva-web-ci-trivy.json). Informes de las imágenes remediadas: [`mauva-api-mvp23-trivy.json`](MVP-23-trivy/mauva-api-mvp23-trivy.json) y [`mauva-web-mvp23-trivy.json`](MVP-23-trivy/mauva-web-mvp23-trivy.json). Metadatos Trivy/DB y SBOM CycloneDX se guardan en la misma carpeta. Todos los resultados originales continúan incluidos, incluso severidades inferiores a HIGH y hallazgos sin corrección.

## Hallazgos originales y aplicabilidad

### API

- SO base reportado: Alpine 3.25.0; paquete de aplicación detectado: `node-pkg`; fuente: GitHub Security Advisory npm. Los 28 hallazgos estaban dentro de `/usr/local/lib/node_modules/npm/node_modules/` en la imagen runtime, no en `apps/api/package-lock.json`.
- `tar@7.5.22`: 22 registros HIGH y 1 MEDIUM. Correcciones reportadas: `8.0.0`, `8.0.2` y `7.5.24`, según el aviso; los IDs exactos y su versión corregida están en el JSON completo. El parser de archivos tar no es una funcionalidad de MAUVA, pero npm se encontraba materialmente en la imagen final y por tanto debía tratarse.
- `glob@13.0.6`: 3 MEDIUM; correcciones reportadas en `13.0.7` o `14.0.6`, según CVE.
- `minimatch@10.2.5`: 2 MEDIUM; correcciones reportadas en `11.0.1`/`11.0.8`.
- Ningún aviso se suprimió por falta de aplicabilidad. Se retiró el componente global no requerido del runtime, y se volvió a escanear la imagen final.

### Web

- SO base reportado antes: Alpine 3.24.2. Fuente de los paquetes OS: Alpine Secdb. Los hallazgos aparecían en paquetes de la imagen final (incluidos Nginx, BusyBox, OpenSSL, curl, Expat, libxml2/libxslt, musl, zlib y Brotli); no eran dependencias de build exclusivamente.
- Los cinco CRITICAL correspondían a `brotli-libs 1.2.0-r1` (`CVE-2026-111497`, fix `1.2.1-r0`) y Nginx `1.30.6-r1` (`CVE-2026-113425`, `CVE-2026-121810`, `CVE-2026-123007`, `CVE-2026-123633`, fix reportado `1.30.7-r0`).
- Los 28 registros HIGH (22 CVE únicos) y 30 MEDIUM (24 únicos) incluyen alias/paquetes binarios que producen más de un registro para el mismo CVE. Los 57 LOW (30 únicos) también permanecen documentados en el informe original. Cada registro y ruta/capa queda en el JSON completo.
- La configuración de MAUVA no habilita el mail proxy de Nginx; por tanto el alcance de `CVE-2026-113425` no corresponde al flujo configurado. Aun así, el paquete fue actualizado. Los CVE de HTTP/2 y HTTP/3 se corrigieron igualmente mediante Nginx actualizado; reducir la aplicabilidad por módulos/protocolos no reemplazó el parche.
- En la imagen final se actualizó BusyBox a `1.37.0-r32` y zlib a `1.4-r0`; el escaneo final confirma que los hallazgos anteriores reportados para dichos paquetes ya no aparecen.

## Imágenes, digests, tamaño y ejecución

| Rol | Antes | Nueva imagen local MVP 2.3 | Observación |
|---|---|---|---|
| API | `node:24-alpine@sha256:0b019592717d952c939500c73f855a8441f7b6d0b9ad4b4cdcaf086c7de477c4`; anterior `sha256:30d479409ba13ed8f3fd999a37e8ab0c9c7a559b80e4d0a8b936945706d0bb9d`; 266,290,074 bytes; usuario `node` | Misma base; tag `mauva-api:mvp23`; manifest list BuildKit `sha256:9486085bb20cd387d2626e51b997e2fb9db61cb0069a26e29d4c9d4b36c46bfb`; config Trivy `sha256:16e01d1f66b36256cd5e5f77f55959a810934c1373c62ee6b8e6e7fc9f173c23`; 266,310,772 bytes; usuario `node` | +20,698 bytes (+0.008%). La capa inferior conserva sus bytes; se verificó ausencia de npm/npx del filesystem final. |
| Web | `nginxinc/nginx-unprivileged:stable-alpine@sha256:f5116ed4606f3eb015dd4a8e28cb9b351476dc0ad4bc6e9f93b19cec130cdf03`; anterior `sha256:ad5ad8435517bc22c7b8a11edbc2ae11186fd37f28c4b205529659c4bd315548`; Nginx 1.30.6 / Alpine 3.24.2; 98,367,550 bytes; UID 101 | `nginx:stable-alpine@sha256:f0727776f9401cbf050049551a438f4a5343b007220b14c9432af54a0bb9a849`; Nginx 1.30.9 / Alpine 3.24.4; BusyBox `1.37.0-r32`, zlib `1.4-r0`; manifest list BuildKit `sha256:0750f5a9fdffefd4a4ead65e7adab631f8978d04c351017fdf0f6194b971626c`; config Trivy `sha256:607b696ba1927c098bcfedd1b0b6c48476965fb68f3ffefd073e385c145db986`; UID:GID `101:101`; 111,285,414 bytes | +12,917,864 bytes (+13.1%). Nginx escucha en 8080. |

Los digests completos están en la salida de build / JSON Trivy y no se sustituyen por `latest`. Los tags `mvp23-before`, `mvp23-trivy1` y `mvp23-trivy2` son artefactos de comparación exclusivamente locales.

## Comparativa de bases evaluadas

- **Docker Official Node Alpine:** conserva runtime Node 24, musl y la base existente. Elegida para API; se retira el package manager global de la etapa runtime que no ejecuta npm.
- **Docker Official Nginx Alpine:** conserva Nginx y Alpine, con Nginx 1.30.9 y Alpine 3.24.4 en el digest probado. Elegida; se configuró UID 101, puerto 8080, PID/temp en `/tmp`, logs por stdout/stderr y API proxy. La imagen oficial trae configuración root por defecto, por eso la configuración de MAUVA se hizo explícita y se ejecutó smoke test en lectura solamente.
- **nginx-unprivileged:** sus tags se fijan por digest; la etiqueta consultada seguía en Nginx 1.30.6 y Alpine 3.24.2. La actualización solo con `apk upgrade` no corregía Nginx porque los módulos nginxinc estaban ligados a esa versión. No se modificó el escáner ni se supusieron falsos positivos.
- **Alpine / Debian Slim personalizados:** aportarían control, pero trasladan al proyecto mantenimiento de runtime y paquetes; no se justifican frente a conservar las bases actuales.
- **Docker Hardened Images:** Community ofrece imágenes minimizadas, no-root, SBOM y provenance; la documentación actual requiere autenticación `dhi.io` incluso para Community y algunas variantes carecen de shell/package manager. No se eligió en esta remediación para evitar nueva fuente y migración sin ensayo autenticado.
- **Google Distroless Node:** imágenes Node 24 existen, firmadas y sin shell/package manager, pero implica migrar de Alpine/musl a Debian/glibc y cambiar operaciones de diagnóstico/healthcheck. Alternativa futura evaluable en un PR aislado.
- **Chainguard:** no se probó una imagen concreta ni se validaron accesos/etiquetas; no se selecciona sin comparar disponibilidad, mantenimiento y compatibilidad.

## Controles operativos y gates

- Trivy permanece bloqueante para HIGH, CRITICAL y hallazgos secretos; no se añadió ignore, suppress ni excepción general. Informes completos incluyen también MEDIUM/LOW y CVE sin fix.
- Trivy `0.77.0` pinned por digest; los JSON finales almacenan timestamp de actualización de la DB. Un escaneo sin findings no certifica seguridad completa.
- El scanner conserva un JSON sanitizado de findings, metadatos de versión/DB y CycloneDX SBOM si `TRIVY_REPORT_DIR` se configura. Las coincidencias/payloads del detector de secretos nunca se guardan.
- El digest exacto que pasa el scan debe ser la misma imagen promovida. Pipeline actual publica luego del scan de las imágenes locales del job `publish`; no se publicó nada aquí. Aún hace falta prueba en GitHub con digest OCI y verificar el deploy consume exactamente el digest (no reconstruye).
- Nginx y API continúan no-root, filesystem solo lectura, healthchecks y límites Compose. La API sigue privada; contactos están en `disabled`; no se usaron valores reales.

## Secret Zero — evaluación no aprobada

### Propuesta prioritaria (requiere decisión administrativa)

Bitwarden Secrets Manager Cloud con un proyecto por entorno, machine account independiente por staging/producción con permiso **Can read** únicamente, y valores runtime limitados a API MAUVA. GitHub Actions conservaría solo identidad SSH de despliegue por Environment y `known_hosts`; no Resend ni secreto Turnstile. Bitwarden documenta el scope por machine account/project y que los tokens no son recuperables, tienen expiración `Never` por defecto si no se cambia, y revocar no invalida una sesión ya autenticada hasta que expire (hasta una hora). Por eso los tokens deben nacer con vencimiento y la revocación debe acompañarse de invalidar/reiniciar el provisioner.

Plan/costo: Free ofrece hasta 2 usuarios, 3 proyectos y 3 machine accounts, sin audit/event logs; Teams incluye hasta 20 machine accounts y event logs, con precio por usuario; Enterprise hasta 50 machine accounts y controles avanzados, también por usuario. La página oficial no muestra un monto numérico; confirmar cotización, impuestos y periodicidad. Teams sería el mínimo si auditoría de eventos es obligatoria, pero no es una compra aprobada. [Planes Bitwarden](https://bitwarden.com/help/secrets-manager-plans/).

Para recuperar secretos tras reinicio completo del VPS sin depender de GitHub, se propone un provisioner **systemd** con `LoadCredentialEncrypted`/`systemd-creds`, preferentemente cifrado a TPM2 + clave local. El provisioner consulta Bitwarden al arrancar y escribe solo los archivos `_FILE` necesarios bajo `/run/mauva-secrets` (tmpfs); solo API recibe los mounts. Esto deja un token de acceso persistido como ciphertext y plaintext durante el proceso de aprovisionamiento; root/kernel comprometidos, RAM/hypervisor, swap no controlado o disponibilidad del gestor siguen siendo riesgos.

Si no hay TPM/vTPM compatible, systemd host-key protege ante robo offline del disco bajo ciertas condiciones, pero no frente a root en el host. Alternativa más restrictiva: bootstrap manual administrado tras cada reinicio, o bootstrap temporal desde Actions por SSH restringido: ningún token queda persistido en host, pero el secreto queda en memoria del runner y un reboot necesita GitHub/ruta de red disponible; no satisface recuperación automática independiente. Ninguna opción queda aprobada hasta auditar el VPS.

### Decisiones pendientes

1. Bitwarden Cloud y plan/costo/retención/DPA/región, titular de cuenta, administradores y recuperación break-glass.
2. Confirmar si el VPS soporta systemd compatible, TPM/vTPM y `LoadCredentialEncrypted`; medir swap/core dump y probar ciclo de reinicio/rotación. Elegir TPM, host key o bootstrap manual.
3. Aceptar conscientemente que una identidad BWS duradera cifrada en el host es Secret Zero, su expiración/rotación, alcance y alertas. No fijar `Never` por omisión.
4. Crear proyectos/identidades separadas por ambiente, después de aprobación. No se creó nada durante este trabajo.
5. Confirmar el dominio remitente y su restricción de API Key Resend; verificar Turnstile allowlist exacta `mauva.nodeprox.org` y credencial separada de producción. Claves existentes bajo custodia administrativa, no revisadas ni copiadas.
6. Definir legalmente responsable, aviso, campos y retención; mantener `CONTACT_MODE=disabled`.

## Validaciones y limitaciones

Las compilaciones de API/web finalizaron. Compose aislado local `mauva-mvp23` usa los mismos image IDs que los tags escaneados; API y web reportaron `healthy`, usaron `node` y `101:101`, rootfs de solo lectura y `cap_drop: ALL`. Web y `/healthz` respondieron HTTP 200. El POST sintético al endpoint de contacto devolvió 503 con contacto deshabilitado; no se enviaron datos ni correo. Trivy final reporta 0 findings en ambas imágenes, cero secretos; SBOM CycloneDX presentes. Build/TypeScript, 27 unitarias, 8 API, 26 Playwright+axe, npm audit (raíz/API 0), Gitleaks (6 commits/832,979 bytes y checkout/archivos 65.71 MB, 0 leaks) y despliegue/rollback simulado con mocks aprobaron.

Arranque frío comparativo local, contenedores API+web en red aislada y ejecución concurrente hasta ambos healthchecks: imagen anterior `6.764 s`; imagen final `6.629 s`. Incluye sondeo cada 500 ms. La medición fue en Docker Desktop/WSL2 Linux amd64 y no representa el tiempo en VPS ni arranque bajo carga.

No se accedió al VPS ni se verificaron CPU, RAM, discos, Docker, redes, Caddy, puertos, systemd, TPM, swap, noindex efectivo remoto, firewall o autenticación de staging. No se inició GitHub Actions, GHCR, Resend, Turnstile, SSH ni deploy. El estado anterior Git incluye cambios acumulados de otras intervenciones, recursos y docs sin seguimiento; no se reordenó, limpió, stageó ni confirmó en commits para no mezclar MVP 2.3 con esos archivos.

## Referencias oficiales

- [Trivy: escanear imagen desde archivo y generar CycloneDX](https://github.com/aquasecurity/trivy/blob/main/docs/guide/supply-chain/sbom.md) y [CLI `trivy image`](https://github.com/aquasecurity/trivy/blob/main/docs/guide/references/configuration/cli/trivy_image.md).
- [Docker pinning por digest y actualización controlada](https://docs.docker.com/build/building/best-practices/) y [Docker Official Images](https://docs.docker.com/docker-hub/repos/manage/trusted-content/official-images/).
- [NGINX Security Advisories](https://nginx.org/en/security_advisories.html); [descripción de fixes NGINX](https://blog.nginx.org/blog/nginx-1-31-9-stricter-header-parsing-flood-detection-for-chunked-request-bodies-and-protocol-fixes-for-http-2-and-http-3); [CVE-2026-140044](https://www.cve.org/CVERecord?id=CVE-2026-140044); [GitHub Advisory Database](https://github.com/advisories).
- [Docker Hardened Images](https://docs.docker.com/dhi), [requisitos de autenticación](https://docs.docker.com/dhi/how-to/use/) y [Google Distroless](https://github.com/GoogleContainerTools/distroless).
- [Bitwarden machine accounts](https://bitwarden.com/help/machine-accounts/), [access tokens/expiry/revocation](https://bitwarden.com/help/access-tokens/), [systemd credentials](https://systemd.io/CREDENTIALS/).
- [GitHub Actions secure use](https://docs.github.com/en/actions/reference/security/secure-use) y [OIDC](https://docs.github.com/en/actions/reference/security/oidc).
