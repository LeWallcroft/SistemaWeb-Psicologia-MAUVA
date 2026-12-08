# MVP-01 Web pública — Plan de implementación

> Ejecución inline autorizada por la solicitud de continuar con el desarrollo y validar localmente.

**Meta:** entregar una web pública estática de presentación ejecutable en local y validada en los recorridos principales.

**Arquitectura:** Astro + TypeScript, componentes estáticos, contenido centralizado, SEO noindex por defecto y sin backend. Playwright/axe comprueban navegación, responsive y accesibilidad automatizada.

**Stack:** Astro 7.4.14, TypeScript 5.9.3, Playwright 1.65.2, axe-core Playwright 4.14.1.

**Spec:** `docs/requirements/MVP-01.md`.

## Restricciones globales

- No usar React, Preact, API, CMS, CRM, autenticación o base de datos en este MVP.
- No inventar servicios reales, nombres de profesionales, credenciales, sedes, teléfonos, precios, testimonios o resultados.
- No capturar datos personales ni publicar/indexar sin URL pública y aprobación explícitas.
- Mantener `Stylo-skills/` intacto y fuera de Git mientras no haya licencias verificadas.

## Foco de revisión

- CTA de contacto sin canal — debe explicar estado pendiente y no fingir una reserva.
- Servicio y marca de muestra — deben identificarse como provisionales.
- Rutas con URL pública vacía — deben mantener noindex, robots restrictivo y sitemap sin URLs.
- Viewport móvil estrecho — sin desbordamiento horizontal y con navegación utilizable.
- Preferencia de movimiento reducido — sin animación esencial ni contenido oculto a la espera de JS.

## Tareas

1. Bootstrap con Astro, configuración, scripts, ignore y ADR local.
2. Identidad provisional, contenido centralizado, layout y componentes.
3. Home, servicios, equipo, contacto informativo y 404.
4. Metadatos, Open Graph, robots, sitemap condicional y responsive.
5. Pruebas Playwright/axe, build, capturas y documentación de resultados.

## Verificación

- `npm run build` incluye `astro check` y genera estáticos.
- `npm run test:e2e` sobre preview verifica rutas, enlaces, 404, cinco anchos y axe WCAG 2.2 AA automatizado.
- Capturas se guardan en `artifacts/`; las métricas Lighthouse no se inventan ni se sustituyen por axe.

