# KNOWLEDGE — Índice de fuentes del proyecto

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
