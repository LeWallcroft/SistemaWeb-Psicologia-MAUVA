# MVP 2.2 — Evidencia local de CI/CD

**Fecha:** 2026-12-11/12
**Alcance:** workflows/scripting local; datos sintéticos y servicios Docker locales. No es una ejecución en GitHub ni validación VPS.

## Preparación y pruebas

| Control | Resultado | Evidencia / límite |
|---|---|---|
| Build y TypeScript Astro | Aprobado | `npm run build`; Astro check 23 archivos, 0 errores/avisos; 7 rutas. |
| Unitarias | Aprobado | `npm run test:unit`: 27/27. |
| API | Aprobado | `npm run check:api`; `npm run test:api`: 8/8. |
| Playwright y axe | Aprobado | `npm run test:e2e`: 26/26 en Chromium, incluyendo accesibilidad automatizada y responsive de 320px. |
| npm audit | Aprobado | Raíz y `apps/api`: 0 avisos según el nivel configurado (`high`). |
| Compose | Aprobado | Sintaxis base y overlay de releases por digest con referencias dummy. |
| Scripts shell | Aprobado | `bash -n` para scripts de deploy; simulaciones Docker completadas. |
| Guardas deploy/rollback | Aprobado en simulación | Healthy deploy, digest inválido, descarga fallida, gate `CONTACT_MODE`, fallo de healthcheck/recuperación, rollback, concurrencia, credenciales SSH ausentes y rechazo de comando arbitrario. Todo con mocks sintéticos; no ejercita SSH ni VPS real. |
| Build API Docker | Aprobado | Imagen local `mauva-api:ci`. |
| Build web Docker | Aprobado | Imagen local `mauva-web:ci`. |
| Secret scan local | Aprobado | Gitleaks pinned sobre checkout y commits alcanzables: 6 commits/~833 KB, sin leaks. No inspecciona GitHub Secret Scanning ni secretos fuera del repo. |
| Scan imagen API | **Bloqueado** | Trivy reportó 22 HIGH, 0 CRITICAL, 0 secretos. El resumen seguro incluyó `tar` 7.5.22 y fixes reportados 7.5.24/8.0.x. Requiere clasificar procedencia (dependencia de runtime/base) y actualizar/remediar antes de publicar. Reportes detallados temporales se borraron al acabar cada escaneo. |
| Scan imagen web | **Bloqueado** | Trivy reportó 28 HIGH, 5 CRITICAL, 0 secretos. Hallazgos listados incluyen paquetes de Alpine/nginx (por ejemplo `brotli-libs` 1.2.0-r1 → 1.2.1-r0 y `nginx` 1.30.6-r1 → 1.30.7-r0). Deben actualizarse las imágenes base fijadas y repetirse build/scan antes de publicar. |
| Workflows YAML | Parcial | Los archivos se parsearon con el parser YAML instalado; no se ejecutaron en GitHub ni se hizo validación con actionlint/schema completa. |

## Limitaciones y decisión de salida

- Los gates de release detienen publicación al detectar HIGH/CRITICAL o secretos; el fallo de Trivy está previsto y **bloquea** promoción. No se desactivó ni se creó excepción.
- En la primera prueba local Trivy tuvo un problema de conversión de rutas Git Bash/Windows. Se corrigieron los argumentos de bind/input/output y el paso de reporte a Node; los escaneos posteriores completaron y devolvieron los hallazgos anteriores.
- No hubo push, commit, ejecución de Actions, login/push a GHCR, acceso SSH, VPS/Caddy/DNS, despliegue o activación de contacto.
- No se usaron claves reales ni se enviaron correos; `CONTACT_MODE=disabled` y `noindex` siguen siendo obligatorios.
- No se actualizaron dependencias ni digests base en esta tarea. Los CVE/paquetes requieren cambio controlado de las imágenes base y análisis de compatibilidad con nueva evidencia.
- Secret Manager y mecanismo Secret Zero siguen sin aprobación. La secuencia de ingreso de credenciales bajo custodia, una vez aprobados, está en [`secret-bootstrap.md`](../ops/secret-bootstrap.md); no usar `.env`, CLI, chat, Actions ni plaintext persistente.

## Addendum MVP 2.3 — remediación de imágenes (2026-12-12)

El bloqueo inicial descrito arriba queda como evidencia histórica, no como estado vigente. Trivy 0.77.0 y DB actualizada 2026-12-12 reportó antes API 22 HIGH/22 CVE y 6 MEDIUM/6 CVE; web 5 CRITICAL/5 CVE, 28 HIGH/22 CVE, 30 MEDIUM/24 CVE y 57 LOW/30 CVE. Se guardaron informes sanitizados completos y versión/DB en [`MVP-23-trivy/`](MVP-23-trivy/).

Se reconstruyó API eliminando npm/npx del runtime (sin quitarlo del build); se actualizó la base web a Docker Official `nginx:stable-alpine` por digest, manteniendo Alpine/Nginx y configurando usuario 101, puerto 8080, rootfs de solo lectura y logs/temp compatibles; se fijaron BusyBox `1.37.0-r32` y zlib `1.4-r0`. El último scan completado confirma 0 CRITICAL/HIGH/MEDIUM/LOW y 0 secretos en ambas imágenes. Ver [`MVP-23-trivy-remediation.md`](MVP-23-trivy-remediation.md), que conserva causas, conteos por registros/CVE únicos, comparativa, SBOM y pendientes.

Esta actualización no valida la publicación/identidad de un digest en GHCR ni el despliegue en GitHub/VPS. El gate Trivy sigue activo. CI, aprobación de secretos, noindex/acceso remoto y VPS siguen sin validar; no hubo push, publicación, deploy, envío de correo ni datos personales.
