# Arquitectura operativa — MVP-01

## Implementación

- Un proyecto Astro con TypeScript en `apps/web`, contenido de marketing estático y rutas prerenderizadas.
- Componentes `.astro` y HTML/CSS; sin framework de islas. JavaScript cliente se limita al diálogo empresarial deshabilitado y a reveals visuales progresivos.
- Configuración de dependencias y validaciones en la raíz para mantener un único punto de ejecución local.
- Contenido centralizado en `apps/web/src/content/site.ts`; identidad visual en `apps/web/src/styles/tokens.css`.
- Formularios, CRM, reservas, identidad y persistencia no forman parte de esta arquitectura.
- Las animaciones usan CSS nativo e `IntersectionObserver`; ver [`design/MOTION.md`](design/MOTION.md) y ADR-0002. No hay bundle JavaScript externo para motion.

## Evolución sin compromiso global

El sitio está separado bajo `apps/web` para que pueda convivir más adelante con otras aplicaciones. No quedan decididos el monorepo definitivo, el panel, el CMS, la API, PostgreSQL, autenticación, hosting ni despliegue. Al incorporar backend/CMS deberán acordarse contratos de contenido y tratamientos de datos antes de implementar.

## Reglas SEO del entorno

- `PUBLIC_SITE_URL` es opcional y no se inventa un dominio.
- Por defecto se emite `noindex` y `robots.txt` bloquea rastreo.
- `PUBLIC_INDEXABLE=true` junto con `PUBLIC_SITE_URL` habilita indexación y entradas del sitemap.
- No se emite JSON-LD hasta contar con datos empresariales reales y verificables.

## Dependencias

Astro es la única dependencia de producción. Playwright y axe se limitan a validación local. No se cargan tipografías, analítica, mapas, iconos ni imágenes desde terceros.
