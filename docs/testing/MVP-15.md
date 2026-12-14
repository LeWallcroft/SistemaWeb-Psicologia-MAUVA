# Cierre funcional de la web pública — MVP 1.5

Fecha: 2026-12-08. Raíz autorizada `F:\Proyectos\Pagina psicologia CRM`, rama `main`. Esta intervención prepara una recepción serverless, sin habilitar datos reales ni publicar.

## Arquitectura y límites verificados

- Astro 7.4.14 genera seis rutas estáticas. Cloudflare Worker TypeScript + Static Assets se configura en `wrangler.jsonc` para servirlas y manejar `POST /api/consultas-empresariales` en el mismo origen.
- Wrangler 4.172.1 es una dependencia de desarrollo. El audit completo registra cero vulnerabilidades.
- El modo predeterminado es `CONTACT_MODE=disabled`: la ruta responde 503 sin leer ni transmitir el cuerpo. `npm run dev:contact` construye una interfaz exclusiva de prueba local; Worker mock requiere loopback, entorno `local` y correo `@example.test`, no llama proveedores ni guarda la solicitud.
- La ruta live preparada verifica origen, tipo MIME, tamaño, campos permitidos, lista de servicios, consentimiento, token Turnstile por servidor, límite por IP, campos de cabecera, destinatario fijo, reply-to validado y contenido HTML escapado. El límite en memoria del Worker no es idempotencia global; Resend es la protección de reintentos del proveedor durante la ventana documentada de 24 horas.
- Resend, Cloudflare, dominio remitente, secretos, aviso de privacidad y consentimiento no están configurados. No hubo correos ni tráfico real a proveedores. No hay base de datos, buzón expuesto, destino público ni despliegue.
- El namespace `1001` del binding de rate limit es ilustrativo/local y debe revisarse y asignarse dentro de una cuenta autorizada antes de desplegar. Cloudflare rate limiting es aproximado por ubicación, no un control exacto global.
- `PSYWEB-23` sigue parcial/pendiente porque no existe alta CRM idempotente. `PSYWEB-3` sigue pendiente de jurisdicción, responsable, finalidad, bases legales, retención y derechos. No se cambia el estado de ADR globales; ADR local 0004 continúa Propuesto y no es el ADR-004 global de segregación CRM/datos clínicos.

## Canales y piezas visuales

- Contacto general y acompañamiento llevan enlaces contextuales `wa.me`; los mensajes se encuentran centralizados en `apps/web/src/lib/contact-links.ts`. El número procedente del material del cliente queda pendiente de confirmación comercial. No se envía un mensaje sin acción del visitante.
- Consultoría NOM-035 y talleres mantienen como canal primario el formulario empresarial de recepción pausada. Pláticas escolares y clases continúan sin WhatsApp hasta confirmación comercial.
- Se incorporó un componente SVG propio de flecha y se sustituyeron símbolos improvisados de navegación/contacto. Cierre del diálogo usa SVG; el símbolo FAQ sigue siendo CSS. No se añadió una biblioteca de iconos.
- La constancia proporcionada es una Constancia de Situación Profesional, no el título o cédula original. No se verificó independientemente su código/registro. Se excluye la constancia y el logo SEP porque contiene el Escudo Nacional y no se documentó permiso específico. No se publica alegación de aval institucional.

## Pruebas y compilación

| Validación | Resultado |
|---|---|
| `npm run check` | Aprobado; Astro/TypeScript 0 errores, 0 advertencias, 0 sugerencias |
| `npm run build` | Aprobado; salida estática, seis rutas |
| `npm run test:unit` | 19/19 aprobado con valores sintéticos y mocks |
| `npm run test:e2e -- --workers=1` | 22/22 aprobado en Chromium |
| axe WCAG 2.2 A/AA | Cero violaciones detectadas en cinco rutas y diálogo |
| Responsive | Sin overflow en 320, 360, 390, 768, 1024 y 1440 px; home, servicios, detalles y diálogo de 320 px |
| Movimiento/teclado/sin JS/táctil | Movimiento reducido, teclado, Escape, historial nativo, contenido esencial sin JS y menú táctil aprobados |
| Consola/recursos | Sin errores de consola o página; las cinco rutas no cargan recursos externos; build sin buzón, secrets o endpoint Resend |
| `npm audit` | 0 vulnerabilidades en dependencias completas tras actualizar Wrangler 4.172.1 |
| `npx wrangler deploy --dry-run` | Compiló 77 assets y el Worker (9.99 KiB / 3.18 KiB gzip); se detuvo antes de upload. No es publicación. |

Firefox y WebKit no están disponibles y no se instalaron. No se hizo validación con lector de pantalla. axe, Lighthouse y la inspección visual no certifican WCAG 2.2 AA.

## Lighthouse de laboratorio local

Lighthouse 13.7.0 con Chromium for Testing Headless 158.0. DevTools throttling, perfil temporal limpio, sin extensiones ni background networking. `astro preview` estático en `127.0.0.1:4323`, salida de producción `CONTACT_MODE=disabled`. Móvil: 412×823, DPR 1.75, Moto G Power 2022, RTT 150 ms y CPU ×4. Escritorio: 1350×940, DPR 1, RTT 40 ms, CPU ×1. Las puntuaciones son métricas de laboratorio, no datos reales de usuarios.

| Ejecución | Perf. | Accesibilidad | Best Practices | SEO | LCP | TBT | CLS | Total transferido / imágenes |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| MVP 1.4 local, móvil (baseline) | 98 | 100 | 100 | 66 | 1,902 ms | 0 ms | 0 | 205,161 B / 193,254 B |
| MVP 1.5 local, móvil (corrida 1) | 94 | 100 | 100 | 66 | 2,449 ms | 3 ms | 0 | 205,601 B / 193,254 B |
| MVP 1.5 local, móvil (corrida repetida) | 96 | 100 | 100 | 66 | 2,240 ms | 0 ms | 0 | 205,601 B / 193,254 B |
| MVP 1.4 local, escritorio (baseline) | 100 | 100 | 100 | 66 | 429 ms | 0 ms | 0 | 152,799 B / 140,892 B |
| MVP 1.5 local, escritorio | 100 | 100 | 100 | 66 | 561 ms | 0 ms | 0 | 153,239 B / 140,892 B |

La variación móvil fue de 94 a 96 en corridas consecutivas; una corrida no alcanzó el objetivo Performance ≥95 y la repetición sí. Ambas quedaron bajo LCP 2.5 s. Imágenes y transferencia de imagen coinciden con MVP1.4; el total difiere +440 B (≈0.2%). No se afirma regresión ni mejora causal de una intervención que no cambió los recursos gráficos. Se recomienda repetir el Lighthouse móvil en el entorno de staging antes del cierre comercial; no se retocó el código para alterar la puntuación. SEO 66 es intencional por `noindex`.

Una corrida inicial contra `wrangler dev` obtuvo 89 Performance y LCP 2,845 ms; no se usa como baseline porque mide el runtime Worker de desarrollo y su runner difiere de las mediciones previas sobre `astro preview`. Sus capturas y JSON permiten rastrear esa condición; no representa el hosting Cloudflare desplegado.

## Capturas y artefactos locales

Los recursos en `artifacts/mvp15/` y `artifacts/motion-evidence/` están excluidos de Git por política de artefactos locales. Se generaron: `home-desktop.png` (1440 px), `services-mobile.png` (390 px), `contact-dialog-desktop.png`, `contact-dialog-mobile.png` y el video `home-services.webm`.

JSON Lighthouse local: `lighthouse-preview-mobile.json`, `lighthouse-preview-mobile-repeat.json`, `lighthouse-preview-desktop.json`. Las dos corridas contra Wrangler dev están etiquetadas `lighthouse-local-*` y no se comparan con la línea base.

## Pendientes antes de activación o producción

1. Confirmar jurisdicción, responsable, finalidad, base legal, campos permitidos y aviso aprobado; definir plazos y mecanismo de eliminación en Resend y buzón, derechos y manejo de solicitudes.
2. Aprobar si el campo opcional admite información institucional y configurar advertencias para evitar datos sensibles.
3. Aprobar cuenta Cloudflare, dominio, email sender verificado, tracking desactivado, Turnstile, rate limit y cada secreto en el entorno protegido; sustituir/validar `namespace_id` placeholder.
4. Confirmar el teléfono WhatsApp y canales para servicios escolares; revisar comercialmente textos y disponibilidad.
5. La demo Sites sigue estática y no contiene Worker. No hay entorno de staging conectado a proveedores. No publicar ni activar `live` hasta completar las puertas anteriores.
6. Si se implementa alta CRM, definir el contrato y evitar guardar historia clínica/datos terapéuticos; PSYWEB-23 no se completa con correo únicamente.

## Agentes, skills y herramientas

- Agentes: revisión independiente de seguridad (`security_engineer`, lectura/recomendaciones; sin cambios concurrentes); integración e implementación a cargo del agente principal. No se usaron perfiles adicionales.
- Skills aplicadas: `context-retrieval`, `efficient-model-routing`, `architecture-decision-records`, `frontend-design`, `impeccable`, `api-design-principles`, `secrets-management`, `e2e-testing-patterns`, `wcag-audit-patterns`, `verification-before-completion` y PDF.
- Herramientas: Serena se intentó, pero su inicialización devolvió un error de tipo; navegación se hizo con `rg`/lectura puntual. Context7 verificó la configuración Wrangler; Notion se consultó antes de actualizar. Playwright/Chromium, axe, Lighthouse, npm audit y Wrangler dry-run se ejecutaron localmente.
