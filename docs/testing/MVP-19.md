# Estabilización previa a la auditoría VPS — MVP 1.9

**Fecha:** 2026-12-11. **Alcance:** dependencias, higiene Git, revisión local de contenedores y preparación de una futura auditoría. No se conectó al VPS, no se cambió NodeProx y no se habilitó envío real.

## Auditoría y corrección de dependencias

La auditoría del lockfile raíz reportaba cuatro paquetes moderados: `astro@7.4.14` (dependencia directa, afectada por SVGO transitivo), `svgo@4.1.0`, `css-select@6.0.0` y `css-what@7.0.0`. No son cuatro avisos independientes: los cuatro nodos forman una rama de dependencias afectada por tres avisos de `css-what`:

| Aviso | Paquete y condición | Corrección publicada |
|---|---|---|
| [GHSA-4x64-245j-54h4 / CVE-2026-141401](https://github.com/advisories/GHSA-4x64-245j-54h4) | `css-what` acepta y vuelve a serializar delimitadores CSS crudos; impacto si se procesa selector no confiable y se emite a una hoja de estilos | `css-what` 8.1.0 |
| [GHSA-2xp8-p559-r942 / CVE-2026-141400](https://github.com/advisories/GHSA-2xp8-p559-r942) | Selectores anidados profundamente provocan agotamiento de pila en parseo | `css-what` 8.1.0 |
| [GHSA-9j36-46c5-8qff / CVE-2026-141399](https://github.com/advisories/GHSA-9j36-46c5-8qff) | AST de selectores anidados profundamente provocan agotamiento de pila al serializar | `css-what` 8.1.0 |

`npm audit` proponía bajar Astro a `5.15.9`, lo cual supone un retroceso mayor desde Astro 7 y pierde la optimización SVG incorporada a partir de 5.16. No se aplicó ese downgrade. Se añadió un override anidado exclusivamente en la rama `astro > svgo`: `css-select@7.0.0` y `css-what@8.1.0`. Ambos cambios de versión mayor quedan acotados a SVGO; el resto del árbol no se altera. Build, pruebas de contenido/UI y build de contenedor aprobaron esta combinación. Se debe retirar o ajustar el override cuando SVGO actualice sus rangos.

**Impacto real:** `astro` está declarado como dependencia del proyecto y se instala en la etapa de compilación, pero la imagen pública final ejecuta Nginx con archivos estáticos; no incluye Astro/SVGO. La API tiene lockfile separado y no contiene estas dependencias. No se procesan selectores CSS o SVG subidos por usuarios en una petición pública; la exposición durante producción es baja y se concentra en el pipeline de build y entradas SVG versionadas. La severidad de npm se conserva como Moderate hasta que las versiones vulnerables dejan de aparecer en el árbol.

| Auditoría posterior | Resultado |
|---|---|
| `npm audit` (lockfile completo raíz) | 0 vulnerabilidades |
| `npm audit --omit=dev` (raíz) | 0 vulnerabilidades |
| `npm --prefix apps/api audit` | 0 vulnerabilidades |
| Árbol resuelto | Astro 7.4.14 → SVGO 4.1.0 → css-select 7.0.0 / css-what 8.1.0 |

## Higiene de Git

- Punto inicial: raíz autorizada, rama `main`, HEAD `c655ecd`; `origin/main` estaba dos commits detrás. No se consultó ni modificó remoto.
- Había cambios acumulados de MVP 1.6–1.8 en el árbol. Se añadieron exclusiones para `artifacts/`, `docs/info/`, descargas originales de referencias, PDFs de pruebas y exportaciones HTML de Sites. Los `.env.example` quedan permitidos.
- Material observado y excluido del commit: constancia profesional y documentos comerciales en `docs/info/`, PDF Lighthouse, HTML exportado de Sites, capturas, grabaciones, paquetes de revisión y originales de referencia sin necesidad de runtime. No se borraron ni movieron.
- Las imágenes publicadas que sí se requieren están relacionadas con fuentes y licencia de Pexels en `docs/design-references/FOTOS-MVP12.md` y el informe MVP-17. Los archivos duplicados/no referenciados y descargas fuente no se agregaron.
- Los commits locales se separan por alcance de web (MVP 1.6–1.7) y preparación de VPS/estabilización (MVP 1.8–1.9). No se reescribe historia publicada y no se hace push.

## Revisión local de producción

- Compose por defecto fija `CONTACT_MODE=disabled`; el perfil live separado requiere activación explícita y secretos externos. El modo mock no puede aceptar direcciones reales y la configuración de producción desactiva el mock.
- Nginx se publica únicamente en loopback `127.0.0.1:18080`; Fastify solo está expuesto dentro de redes Docker (`3000/tcp`). Redes MAUVA separadas; API con egress para Resend/Turnstile. No se comparte red NodeProx.
- Web y API usan imágenes/usuarios sin privilegios; ambos tienen healthcheck, `read_only`, capacidades eliminadas, límites de recursos, política `unless-stopped` y rotación de logs. Los secretos se montan por archivo solo en `compose.live.yaml`; no existen valores reales en el repo.
- Fastify desactiva el log de solicitudes; errores de petición no vuelcan cuerpo ni valores del formulario. Se mantienen límites de payload y tasa, control de origen, allowlist y respuestas sanitizadas.
- El rollback se describe en el runbook: detener solo el proyecto MAUVA, restaurar imágenes/configuración MAUVA versionadas. Aún debe adaptarse a la topología y procedimiento real del VPS.

## Validación ejecutada

| Control | Resultado |
|---|---|
| `npm run check:api` | Aprobado |
| `npm run test:api` | 8/8 aprobadas |
| `npm run test:unit` | 27/27 aprobadas |
| `npm run build` | Aprobado; Astro/TypeScript sin errores/avisos; 7 rutas estáticas |
| `npm run test:e2e` | 26/26 aprobadas en Chromium; incluye axe en rutas auditadas, navegación, motion reducido y responsive |
| `docker compose config --quiet` | Aprobado |
| `docker compose build api web` | Aprobado; npm audit dentro del build web reportó 0 vulnerabilidades |
| Smoke Compose local | Aprobado con datos sintéticos: home 200, health 200, POST 202 `local-mock`; API sin puerto host, web solo loopback |
| VPS/NodeProx/Caddy remoto | No ejecutado por alcance |
| Lighthouse | No ejecutado: esta intervención no cambió interfaz ni salida HTML/CSS |

Un primer smoke local no incluyó `Origin` y fue rechazado correctamente; el siguiente usó el origen esperado y aprobó. No se hizo solicitud real a Resend/Turnstile ni se almacenaron datos personales.

## Decisión de preparación

MAUVA queda **preparada para iniciar la auditoría de solo lectura del VPS**, no para desplegar ni activar correo. La auditoría debe confirmar recursos, puertos, redes/CIDR, ubicación de Caddy, conectividad del proxy al loopback, TLS/DNS y capacidad. El procedimiento vigente está en [`docs/ops/vps-audit-readonly.md`](../ops/vps-audit-readonly.md). PSYWEB-23 y PSYWEB-3 siguen pendientes.
