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

Astro es la única dependencia de producción. Wrangler es dependencia de desarrollo para probar la combinación Worker + Static Assets sin cuenta ni publicación. Resend y Turnstile se consumen mediante `fetch` nativo solo si se autoriza y configura el modo live. Playwright y axe se limitan a validación local. No se cargan tipografías, analítica, mapas, bibliotecas de iconos ni imágenes desde terceros.

## Preparación serverless de contacto — MVP 1.5

- `worker/index.ts` atiende `/api/consultas-empresariales`; las demás rutas se delegan a `ASSETS`.
- `wrangler.jsonc` define un build estático Astro, `404.html` y un limitador Worker; la configuración base permanece desactivada y los secretos no están en Git.
- La prueba local se ejecuta con `npm run dev:contact` (`CONTACT_MODE=mock`, solo localhost y `example.test`). El envío real requiere modo live, cuenta y dominio verificado, aviso/consentimiento aprobados, TURNSTILE_SECRET, RESEND_API_KEY, destinatario fijo privado, remitente del dominio y binding de rate limit operativo.
- Esta configuración no representa un despliegue ni una aprobación de arquitectura global; el ADR local 0004 sigue propuesto y la demo Sites no incluye el Worker.
