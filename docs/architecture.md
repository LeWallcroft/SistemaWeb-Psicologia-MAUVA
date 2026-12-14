# Arquitectura operativa — MVP-01

## Implementación

- Un proyecto Astro con TypeScript en `apps/web`, contenido de marketing estático y rutas prerenderizadas.
- Componentes `.astro` y HTML/CSS; sin framework de islas. JavaScript cliente se limita al diálogo/formulario empresarial (inactivo en build normal) y a reveals visuales progresivos.
- Configuración de dependencias y validaciones en la raíz para mantener un único punto de ejecución local.
- Contenido centralizado en `apps/web/src/content/site.ts`; identidad visual en `apps/web/src/styles/tokens.css`.
- No hay CRM, reservas ni base de datos. Existe una función Cloudflare Worker del mismo origen para el endpoint de consulta empresarial; la configuración de despliegue mantiene `CONTACT_MODE=disabled`. Solo el modo de pruebas local de Wrangler simula una aceptación con datos sintéticos `@example.test`.
- Las animaciones usan CSS nativo e `IntersectionObserver`; ver [`design/MOTION.md`](design/MOTION.md) y ADR-0002. No hay bundle JavaScript externo para motion.

## Evolución sin compromiso global

El sitio está separado bajo `apps/web` para que pueda convivir más adelante con otras aplicaciones. No quedan decididos el monorepo definitivo, el panel, el CMS, la API, PostgreSQL, autenticación, hosting ni despliegue. Al incorporar backend/CMS deberán acordarse contratos de contenido y tratamientos de datos antes de implementar.

## Reglas SEO del entorno

- `PUBLIC_SITE_URL` es opcional y no se inventa un dominio.
- Por defecto se emite `noindex` y `robots.txt` bloquea rastreo.
- `PUBLIC_INDEXABLE=true` junto con `PUBLIC_SITE_URL` habilita indexación y entradas del sitemap.
- No se emite JSON-LD hasta contar con datos empresariales reales y verificables.

## Dependencias

Astro es la dependencia de producción del frontend. Wrangler permite probar Worker + Static Assets. `apps/api` mantiene manifiesto/lockfile independiente con Fastify y `@fastify/rate-limit`; Resend y Turnstile usan `fetch` nativo solo en modo live. Playwright y axe se limitan a validación local. No se cargan tipografías, analítica, mapas, bibliotecas de iconos ni imágenes desde terceros.

## Preparación serverless de contacto — MVP 1.5

- `worker/index.ts` atiende `/api/consultas-empresariales`; las demás rutas se delegan a `ASSETS`.
- `wrangler.jsonc` define un build estático Astro, `404.html` y un limitador Worker; la configuración base permanece desactivada y los secretos no están en Git.
- La prueba local se ejecuta con `npm run dev:contact` (`CONTACT_MODE=mock`, solo localhost y `example.test`). El envío real requiere modo live, cuenta y dominio verificado, aviso/consentimiento aprobados, TURNSTILE_SECRET, RESEND_API_KEY, destinatario fijo privado, remitente del dominio y binding de rate limit operativo.
- Esta configuración no representa un despliegue ni una aprobación de arquitectura global; el ADR local 0004 sigue propuesto y la demo Sites no incluye el Worker.

## Contacto en VPS MAUVA — MVP 1.8

- **Decisión confirmada por cliente:** alojar MAUVA en el VPS existente de NodeProx usando un dominio independiente. Esto no autoriza acceso remoto, cambios de NodeProx, auditoría ejecutada ni despliegue.
- **Implementación local candidata:** Astro conserva la salida estática; Nginx sirve esos archivos y proxifica `/api/*` por una red privada MAUVA a una API Node.js Fastify. El frontend usa además una bridge MAUVA para el puerto loopback publicado por el host; no comparte red con NodeProx. La API no publica puerto al host y usa una red de egreso separada solo para llamadas Turnstile/Resend. Caddy puede proxificar al loopback del host si su topología y confianza de headers se verifican.
- La lógica portable de validación, origen, límites, honeypot, Turnstile, plantilla, Resend, errores e idempotencia vive en `packages/contact-core/`. El Worker anterior sigue disponible como adaptador alternativo y usa el mismo núcleo; no se activan ambos a la vez.
- **Pendiente de validación técnica:** Fastify para producción, CIDR, versiones/digests de imágenes, topología del proxy, recursos disponibles y Caddy. `172.30.42.0/24` es un valor de laboratorio para la red interna; comprobar solapamientos antes de usar en VPS.
- Modos API: `disabled` por defecto; `mock` solo local con dirección `@example.test`; `live` requiere HTTPS, secretos, remitente autorizado, hostname Turnstile y CIDR proxy explícito. `compose.live.yaml` monta secretos de archivo; no contiene credenciales reales.
- Rate limit Fastify (5/min/IP) y deduplicación en memoria son por proceso/replica. Resend `Idempotency-Key` tiene una ventana documentada de 24 h, pero no sustituye almacenamiento duradero ni integración CRM.
- No hay CRM, persistencia, PostgreSQL, agenda, autenticación ni puerto API expuesto. PSYWEB-23 continúa pendiente por la alta CRM y aprobaciones de tratamiento; PSYWEB-3 también sigue pendiente.
- Ver [ADR 0005](adr/0005-contacto-vps-fastify.md), [procedimiento de auditoría de solo lectura](ops/vps-audit-readonly.md) y [validación MVP 1.8](testing/MVP-18.md).

## CI/CD propuesto — MVP 2.2

- `.github/workflows/ci.yml` define controles sin secrets; `.github/workflows/release.yml` solo puede publicar/desplegar con gates explícitos después de CI. Workflows preparados localmente, sin GitHub run ni settings remotos.
- `compose.release.yaml` referencia imágenes inmutables GHCR por digest en dos proyectos Compose. Staging y producción requieren config, redes, usuario y credenciales separadas. CI/build no recibe secrets Resend/Turnstile; runtime conserva ADR 0006.
- SSH con host verificado y comando limitado, runner GitHub-managed; egress, forced command, privilegios y rollback requieren validar tras autorizar auditoría VPS. No acceder ni alterar NodeProx/Caddy.
- Referencias: [ADR 0007](adr/0007-ci-cd-github-actions-vps.md), [seguridad CI/CD](security/CI-CD-SECURITY.md), [setup GitHub](ops/github-actions-setup.md) y [bootstrap VPS](ops/vps-deploy-bootstrap.md).

## Propuesta posterior a auditoría — staging VPS (MVP 2.5)

La auditoría restringida ya se completó; los datos internos del host se excluyen del repositorio. Caddy está en contenedor, por lo que el upstream de loopback/18080 no aplica a su contenedor. Diseño a evaluar: Caddy↔Nginx mediante red proxy externa dedicada; Nginx↔Fastify mediante red privada; Fastify con una red egress aparte; API sin puerto host publicado. Una conexión duradera requiere actualización coordinada de la fuente Compose de Caddy y de MAUVA, con aprobación/ventana/rollback por el impacto posible en NodeProx. Compose actual no se ha cambiado.

En la prueba Docker local aislada, las imágenes existentes pasaron healthchecks y solicitudes sintéticas bajo los límites candidatos documentados en [MVP 2.5](testing/MVP-25-infrastructure-consolidation.md). Esa evidencia no acredita límites máximos ni coexistencia en el VPS. TLS del staging aún requiere diagnóstico de DNS/proxy/edge/origen/Access. Sin TPM2 confirmado, no se ha aceptado mecanismo de Secret Zero; ADR 0006/0007 siguen propuestos. Contacto permanece disabled y staging noindex/protegido.
