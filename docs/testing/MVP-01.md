# Validación — MVP-01

> Para resultados vigentes de estabilización, consulte [`MVP-14.md`](MVP-14.md). Las secciones siguientes son el registro histórico de sus versiones.

Fecha: 2026-12-07. Entorno: Windows, Node 24.14.1, npm 11.11.0. Dependencias instaladas de forma reproducible con `npm ci --no-audit --no-fund` y lockfile.

## Verificaciones ejecutadas

- `npm run build`: correcto; `astro check` informó 0 errores, 0 advertencias y 0 sugerencias en 17 archivos; TypeScript sin errores; Astro generó 4 páginas estáticas.
- `npm run test:e2e -- --workers=1`: 11/11 aprobadas con Playwright 1.65.2.
- E2E comprueba rutas, CTAs, contenido provisional, menú nativo por teclado, FAQ, respuesta 404 real, favicon local, errores de consola, ausencia de JavaScript de cliente y solicitudes a terceros, y ausencia de desplazamiento horizontal en 360, 390, 768, 1024 y 1440 px.
- axe-core 4.14.1: sin infracciones WCAG 2.2 A/AA automatizadas en `/`, `/servicios/` y `/equipo/`. No equivale a una auditoría completa ni certifica conformidad WCAG.
- Lighthouse 13.7.0 sobre una compilación temporal local con origen de laboratorio reservado `https://mauva.example`, `PUBLIC_INDEXABLE=true` y robots/sitemap indexables. Escritorio y móvil obtuvieron Performance 100, Accessibility 100, Best Practices 100 y SEO 100. LCP: 260 ms escritorio y 810 ms móvil; CLS 0; TBT 0 ms escritorio y 1 ms móvil. Informes: `artifacts/lighthouse-home-desktop.json` y `artifacts/lighthouse-home-mobile.json` (ignorados por Git).
- Lighthouse es medición sintética local; INP no está disponible sin interacción/medición de campo. No hay datos de usuarios reales ni entorno de producción.
- Recompilación final tras las mediciones: se eliminaron las variables de indexación y sitio; la salida final tiene `noindex`, `robots.txt` con `Disallow: /` y sitemap sin URLs. No usar la salida actual para publicación.
- La salida estática ocupa 42,637 bytes en 8 archivos; contiene 0 archivos JavaScript y 1 CSS.
- Demo Sites publicada (versión 1) el 2026-12-07: <https://mauva-psychology-demo.maroonpepper64.chatgpt.site/>. Smoke HTTP remoto: `/`, `/servicios/`, `/equipo/` y `/robots.txt` respondieron 200. El contenido conserva aviso de provisionalidad y canal pendiente; `robots.txt` tiene `Disallow: /` y la portada usa `noindex, nofollow`. No se ejecutó Lighthouse ni Playwright contra el hosting remoto.

## Capturas

- Escritorio, 1440 px: `artifacts/mvp1-home-desktop-1440.png`.
- Móvil, 390 px: `artifacts/mvp1-home-mobile-390.png`.

## Limitaciones

No se verificaron lectores de pantalla con usuarios, cumplimiento legal, rendimiento de campo, contenido comercial, dominio real ni comportamiento en navegadores adicionales. Las puntuaciones Lighthouse son laboratorio y las comprobaciones axe son automatizadas.
# Revalidación tras cambios solicitados por la cliente — 2026-12-08

Se actualizaron rutas, copy, logo, paleta, imágenes y diálogo de contacto; por ello, los resultados históricos de la versión original que puedan aparecer abajo no aplican automáticamente a este código.

- `npm run check`: 0 errores, 0 avisos en Astro/TypeScript.
- `npm run build`: correcto; genera 10 páginas estáticas, incluidas las seis páginas de servicio.
- Playwright: 16/16 aprobadas. Incluye navegación por teclado, modal con servicio seleccionado y controles inactivos, rutas eliminadas, rutas de detalle, noindex, ausencia de overflow a 360/390/768/1024/1440 y axe en nueve páginas.
- axe: cero infracciones WCAG 2.2 A/AA detectadas en las nueve rutas probadas. Esto no demuestra cumplimiento total ni sustituye revisión manual.
- Lighthouse local (laboratorio, portada): escritorio Performance 100, Accessibility 100, Best Practices 100, SEO 66, LCP 0.4 s, CLS 0; móvil 100/100/100/66, LCP 1.5 s, CLS 0. Informes completos `artifacts/lighthouse-client-desktop.json` y `artifacts/lighthouse-client-mobile.json` (ignorados por Git). SEO 66 es consistente con la portada configurada intencionalmente como `noindex` y robots bloqueado en este entorno; no se habilitó rastreo para mejorar la métrica.
- Capturas revisadas: `artifacts/mvp1-home-1440.png` y `artifacts/mvp1-home-390.png`.
- Publicación autorizada en Sites: versión 2 quedó en estado `succeeded`. Smoke HTTP remoto: inicio, servicios, Nosotros, detalle escolar, detalle NOM-035 y robots 200; `/equipo/` 404. `robots.txt` mantiene `Disallow: /`. No se corrieron Playwright, Lighthouse ni axe sobre el dominio remoto.
- No se ha probado lectura manual con tecnología asistiva ni la activación de enlaces mailto/WhatsApp en dispositivos reales.

## Revalidación de movimiento MVP 1.1 — 2026-12-08

### Rediseño posterior de servicios

#### Paleta y tarjetas — actualización posterior

- `npm run build`: aprobado con 0 errores/avisos. Playwright Chromium: 17/17 aprobadas, axe sin infracciones automatizadas en cinco rutas. Revisión visual en 390 y 1440 px; tarjetas y fotos cargan al desplazarse. El frontend detectó desbordamiento en cabecera a 320 px; queda pendiente. Firefox/WebKit y lectores de pantalla no se verificaron.
- Lighthouse móvil local: Performance 99, Accessibility 100, Best Practices 100, SEO 66 por noindex, LCP 2043 ms, CLS 0. Previo 99/100/100/66, LCP 2041 ms, CLS 0. CSS compartido 33,684 bytes sin comprimir frente a 32,839; CSS de servicios 5,544 frente a 5,642 bytes. Sin nueva dependencia ni JS adicional. No son métricas de campo.
- Evidencia: `artifacts/mvp1-home-after-390.png`, `artifacts/mvp1-home-after-1440.png`, `artifacts/revision-services-loaded-390.png`, `artifacts/revision-services-loaded-1440.png`. No se generó nueva grabación de movimiento.

- `npm run build`: correcto, 0 errores/avisos, seis páginas estáticas.
- Playwright Chromium: 17/17 aprobadas; axe sin infracciones detectadas en cinco rutas. Se cubren 360, 390, 768, 1024 y 1440 px, contacto deshabilitado, teclado, navegación e interacción táctil, preferencia de movimiento reducido y contenido esencial sin JavaScript.
- Revisión visual independiente en 390 y 1440 px; ver `artifacts/mvp12-servicios-390.png`, `artifacts/mvp12-servicios-1440.png`, `artifacts/mvp12-detalle-390.png`, `artifacts/mvp12-detalle-1440.png`. Algunas fotos con carga diferida no aparecen en capturas de página completa sin scroll; el frontend comprobó su carga por separado en un recorrido de las tres rutas a cinco anchos.
- Lighthouse móvil local: P/A/BP/SEO 99/100/100/66, LCP 2041 ms y CLS 0. Línea base previa: 100/100/100/66, LCP 1506 ms y CLS 0. CSS compartido transferido 7,735 bytes frente a 7,750 anterior; CSS de servicios adicional 5,642 bytes sin comprimir. Sin biblioteca ni archivo JS adicional. La portada solicita tres fotos nuevas (41,206 / 63,066 / 60,920 bytes transferidos); incrementan el peso frente a la foto repetida previa.
- No se ejecutaron Firefox ni WebKit, métricas de campo, pruebas manuales con lectores de pantalla o medición de tareas largas de animación. Los resultados automáticos no certifican WCAG.

- `npm run build`: aprobado; 0 errores/avisos de Astro/TypeScript y 10 páginas estáticas.
- `npm run test:e2e`: 19/19 aprobadas en Chromium. axe WCAG 2.2 A/AA: sin infracciones detectadas en las nueve rutas. Se verificó contenido tras scroll, movimiento reducido, contenido sin JavaScript, navegación atrás/adelante, 360/390/768/1024/1440 px y ausencia de overflow.
- Lighthouse 13.7.0, medición local antes/después con igual URL/opciones: Performance/Accessibility/Best Practices/SEO 100/100/100/66 en escritorio y móvil; SEO 66 corresponde a noindex intencional. LCP: escritorio 373/366 ms, móvil 1506/1506 ms; CLS 0/0. Informes: `artifacts/lighthouse-mvp11-after-desktop.json` y `artifacts/lighthouse-mvp11-after-mobile.json`. Son mediciones de laboratorio, no métricas de campo.
- Peso medido Lighthouse: CSS sin comprimir 24,814 → 32,901 bytes (+8,087); transferencia CSS 6,262 → 7,750 (+1,488). HTML portada sin comprimir 7,954 → 9,151 (+1,197); transferencia 2,626 → 3,053 (+427). No se genera archivo JS externo adicional; la mejora progressive-enhancement es inline en HTML.
- Capturas antes/después: `artifacts/mvp1-home-1440.png`, `artifacts/mvp1-home-after-1440.png`, `artifacts/mvp1-home-390.png` y `artifacts/mvp1-home-after-390.png`. Recorrido corto con Playwright: `artifacts/motion-evidence/home-services.webm`.
- Revisión visual en Playwright Chromium, escritorio y móvil. Firefox/WebKit no estaban instalados/configurados, así que no se ejecutaron. Movimiento reducido comprobado mediante emulación del medio; no es prueba con usuario ni lector de pantalla.

## Historial de la versión inicial

