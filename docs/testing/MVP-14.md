# Estabilización y optimización — MVP 1.4

Fecha: 2026-12-08. Rama `main`. Objetivo: conservar el sitio público y sus decisiones vigentes mientras se verifica la respuesta adaptable y se reduce la transferencia de imágenes.

## Línea base y método

- Lighthouse 13.7.0; Playwright 1.65.2; Chromium for Testing 159.0.8154.6; Node 24.14.1; npm 11.11.0; Astro 7.4.14.
- Navegador limpio de Lighthouse: headless, sin extensiones, sin background networking, perfil temporal; DevTools throttling y categorías Performance, Accessibility, Best Practices y SEO. Móvil 412×823, DPR 1.75, Moto G Power 2022, RTT 150 ms y CPU ×4. Escritorio 1350×940, DPR 1, RTT 40 ms y CPU ×1. Referencias completas en JSON.
- Las mediciones locales se hicieron sobre `astro preview` de la compilación estática. Las pruebas Playwright usan el preview aislado en localhost:4322. Se descubrió que el puerto 4321 estaba ocupado por un servidor de desarrollo ajeno a esta corrida; no se detuvo ni reutilizó.
- Se guardaron informes locales y remotos antes y después en `artifacts/mvp14/{baseline,after}/`. Los dos informes `local-dev-contamination-*` conservan auditorías iniciales accidentales de desarrollo y no forman parte de la comparación válida.

## Lighthouse

Scores Performance / Accessibility / Best Practices / SEO; métricas de laboratorio, no datos de campo.

| Entorno | Antes | Después | LCP antes → después | TBT después | CLS después |
|---|---:|---:|---:|---:|---:|
| Local escritorio | 100 / 100 / 100 / 66 | 100 / 100 / 100 / 66 | 436 → 429 ms | 0 ms | 0 |
| Local móvil | 98 / 100 / 100 / 66 | 98 / 100 / 100 / 66 | 2018 → 1902 ms | 0 ms | 0 |
| Sites escritorio | 94 / 100 / 81 / 66 | 91 / 100 / 81 / 66 | 1211 → 1444 ms | 2 ms | 0 |
| Sites móvil | 91 / 100 / 81 / 66 | 91 / 100 / 81 / 66 | 2332 → 2280 ms | 254 ms | 0 |

SEO 66 se conserva porque `noindex` es una decisión vigente. Sites no se actualizó; reporta prácticamente los mismos bytes y rutas originales, por lo que sus diferencias de puntuación son variación de ejecución/hosting y no resultado del código optimizado. El 81 de Best Practices remoto permanece asociado a controles/cabeceras administrados por hosting. La versión de escritorio remoto mostró variación mayor; no se atribuye al código sin una publicación y medición en entorno idéntico.

Transferencias en la ruta de inicio según Lighthouse (9 solicitudes locales):

| Dispositivo | Recursos antes → después | Imágenes antes → después | Reducción imágenes |
|---|---:|---:|---:|
| Escritorio | 437,571 → 152,799 B | 425,924 → 140,892 B | 66.9% |
| Móvil | 437,571 → 205,161 B | 425,924 → 193,254 B | 54.6% |

## Recursos gráficos

Se mantuvieron los archivos fuente. Se crearon variantes 480w y 768w para las 14 fotografías WebP activas y tamaños 128/192 para el logotipo. Las imágenes usan `srcset` y `sizes`; la marca sirve WebP y conserva PNG responsive como fallback. El archivo logo original sigue RGBA/transparente. Las cinco imágenes más visibles del requerimiento:

| Imagen | Fuente | Variante servida en móvil Lighthouse | Transferencia antes → después |
|---|---:|---:|---:|
| `mauva-logo.png` | 164,749 B | `mauva-logo-128.webp` (6,534 B; 6,800 B transferidos) | 165,018 → 6,800 B |
| `espacio-referencial.webp` (LCP) | 66,212 B | `espacio-referencial-768.webp` (49,276 B) | 66,480 → 49,544 B |
| `home-acompanamiento.webp` | 40,938 B | `home-acompanamiento-768.webp` (28,846 B) | 41,206 → 29,114 B |
| `home-empresas.webp` | 62,798 B | `home-empresas-768.webp` (41,898 B) | 63,066 → 42,166 B |
| `home-educacion.webp` | 60,652 B | `home-educacion-768.webp` (43,220 B) | 60,920 → 43,488 B |
| `apoyo-educativo.webp` | 28,966 B | `apoyo-educativo-768.webp` (21,874 B) | 29,234 → 22,142 B |

El LCP permanece eager, con `fetchpriority="high"`; no se añadió lazy loading al hero. Las imágenes fuera de pantalla conservan carga diferida. Los originales no se sobrescribieron. Las imágenes ilustrativas y sus licencias/procedencia no se cambiaron en esta intervención.

Se revisó la [licencia oficial de Pexels](https://www.pexels.com/license/) el 2026-12-08 para los recursos inventariados en [`FOTOS-MVP12.md`](../design-references/FOTOS-MVP12.md): permite uso y edición en sitios web sin crédito obligatorio, y prohíbe sugerir aval de las personas/marcas representadas. Las fotos se conservan como ilustrativas, no son testimonios, clientes ni instalaciones de MAUVA.

## Responsive, movimiento y accesibilidad

- Capturas de portada, Servicios y detalle NOM-035 a 320, 360, 390, 768, 1024 y 1440 px están en `artifacts/mvp14/{before,after}/`. La auditoría reportó `scrollWidth === viewport` en las 18 combinaciones; el desbordamiento de cabecera a 320 px no se reprodujo en el checkout actual. Se añadió cobertura para que no regrese.
- Playwright: 19/19 aprobado en Chromium. Incluye elección de imágenes 1×/2× y prioridad LCP; modal limitado a 320 px y Escape; navegación, historial, teclado, táctil, movimiento reducido, contenido sin JavaScript y rutas; cero overflow a los seis anchos; axe WCAG 2.2 A/AA sin infracciones en cinco páginas.
- Firefox y WebKit no están instalados en este entorno; no se ejecutaron ni se instalaron. La comprobación de lectores de pantalla fue manualmente no disponible. Axe y Lighthouse son automatizados y no certifican conformidad completa WCAG.
- Motion Design System no se alteró. Se conserva CSS/IntersectionObserver, prefers-reduced-motion y contenido visible sin JavaScript.

## Artefactos de validación

- Antes: `artifacts/mvp14/baseline/` y `artifacts/mvp14/before/`.
- Después: `artifacts/mvp14/after/` (4 JSON Lighthouse, capturas responsive y `responsive-widths.json`).
- Lighthouse de Sites verifica la versión remota existente. No se hizo publicación ni cambio en el hosting.

## Resultado

- `npm run build`: aprobado; Astro/TypeScript informa 0 errores, advertencias o sugerencias y genera seis rutas estáticas.
- `npm run test:e2e -- --workers=1`: 19/19 aprobado.
- No se agregaron dependencias. No se habilitó formulario, no se expuso correo, no se agregó afirmación SEP ni se alteró `noindex`.
- Límite de aceptación: Performance local supera 95 en ambas configuraciones, pero el hosting remoto no alcanza 95 de manera reproducible y no se intentó corregir con cambios de código ni configuración artificial.
