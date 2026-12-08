# Motion design — MAUVA MVP 1.1

Fecha: 2026-12-08. Estado: implementado localmente para revisión visual; no publicado ni aprobado comercialmente.

## Decisiones

Actualización de contacto y tarjetas: se conservan las transiciones existentes y `prefers-reduced-motion`; esta intervención no añade dependencias ni animación continua.

- Mantener Astro estático y usar CSS nativo con un pequeño `IntersectionObserver` progresivo para revelar secciones al entrar en viewport.
- No añadir GSAP, ScrollTrigger, View Transitions, parallax, vídeo automático ni otras dependencias. La navegación conserva carga y comportamiento estándar del navegador.
- Mantener lema, paleta violeta/lila/dorada, contenido y restricciones comerciales existentes.
- El hero y todos los textos siguen disponibles sin JavaScript. Los reveals desplazan elementos un máximo aproximado de 20 px y no bajan la opacidad del texto.
- Movimiento ambiental decorativo y zoom de imagen son sutiles, no estructurales; `prefers-reduced-motion: reduce` desactiva animaciones continuas, reveals y desplazamiento suave.

## Tokens

Actualización: las órbitas del hero se ejecutan durante cuatro segundos en total y se detienen; no hay movimiento decorativo continuo. En el detalle empresarial la fotografía entra mediante una máscara CSS y los bloques inferiores usan el reveal progresivo existente. La máscara se elimina con movimiento reducido. Escala de hover de imágenes hasta 1.035, opacidad de texto 1, desplazamiento del reveal 20 px máximo (aprox. 10 px en móvil para grupos), desfase 90 ms. El movimiento de feedback de botones es de 2 px, con escala activa 0.985; no se requiere hover en dispositivos táctiles.

| Token | Valor | Uso |
|---|---:|---|
| `--motion-fast` | 180 ms | enlaces, botones y detalles |
| `--motion-standard` | 420 ms | estados de componentes |
| `--motion-emphasis` | 680 ms | reveals y entradas de bajo recorrido |
| `--ease-standard` | `cubic-bezier(.2, .7, .2, 1)` | transiciones funcionales |
| `--ease-emphasis` | `cubic-bezier(.16, 1, .3, 1)` | entradas y transformaciones visuales |
| `--motion-distance-sm` | 12 px | variaciones discretas |
| `--motion-distance-md` | 20 px | reveal de secciones |
| `--motion-stagger` | 90 ms | secuencia de grupos de servicios |

## Aplicación por superficie

- **Portada:** la tipografía entra con un recorrido breve; el título conserva contraste y no se oculta a la espera de JavaScript. Dos anillos decorativos y la imagen tienen movimiento ambiental y zoom bajo demanda.
- **Servicios en portada:** composición de doce columnas en escritorio, con tres escalas/posiciones distintas; tarjetas muestran índice, zoom leve de foto y revelado escalonado al desplazarse. En tableta se usan dos columnas y en teléfono una columna con sangrías pequeñas alternas.
- **Nosotros y contacto:** recorte de imagen responde al hover; anillos decorativos no capturan eventos ni afectan lectura.
- **Detalle y directorio:** encabezados, filas y media revelan con transformación corta. Fila, enlaces y sello tienen transiciones breves.
- **FAQ y navegación:** controles nativos `details/summary` se conservan; línea de enlace, símbolo de FAQ y botones dan feedback visual sin requerir hover como única señal.

## Accesibilidad y ciclo de vida

El código consulta `prefers-reduced-motion` antes de observar elementos. Los elementos sin soporte de IntersectionObserver o con JavaScript deshabilitado no reciben el estado de espera y conservan la posición normal. Un listener delegado revela un elemento si recibe foco antes de que intersecte; cada elemento se desobserva al mostrarse. No se usa router de cliente, por lo que no hay listeners/instancias que reinstalar al navegar.

La prueba automatizada cubre navegación por teclado, movimiento reducido, contenido sin JavaScript, scroll reveal y estado interactivo. axe se ejecuta sobre las nueve rutas. No se hizo prueba con lector de pantalla ni con participantes.

## Referencias externas: observación Playwright

Capturas puntuales Chromium a 1440 × 900 y 390 × 844 en `artifacts/references/`. Son observaciones de sesiones concretas, no auditorías de cada página.

- [CEMEPI](https://www.cemepi.com.mx/): composición tipográfica clara y CTAs que se apilan; menú hamburguesa en móvil. Se detectaron vídeo reproduciéndose y animaciones CSS registradas, sin concluir que el vídeo fuera fondo del hero.
- [Diferente](https://diferente.pe/): escritorio a dos columnas, adaptación móvil apilada; al cerrar el modal comercial se observó titular de escala grande, palabra de contraste turquesa y sello giratorio. El modal aparece automáticamente en la sesión capturada.
- [Egnyte](https://www.egnyte.com/): vídeo de fondo reproduciéndose en hero escritorio, cabecera persistente y título/CTA sobrepuestos; cabecera móvil compacta. Se observó un carrusel animado de marcas y un aviso de cookies que ocupa área considerable en móvil.

No se copiaron marcas, composiciones exactas ni activos. Su influencia se limita a estudiar claridad de secuencia, ritmo editorial, capas y adaptación por breakpoint. No se comprobó el ajuste de movimiento reducido de esas webs.

## Verificación MVP 1.1

- `npm run build`: correcto; Astro/TypeScript 0 errores ni avisos, 10 rutas estáticas.
- `npm run test:e2e`: 19/19 aprobadas. Incluye axe WCAG 2.2 A/AA en nueve rutas, cinco anchuras, ausencia de overflow, movimiento reducido, JS apagado, navegación atrás/adelante y evidencia de recorrido en video.
- Lighthouse laboratorio, antes/después sobre localhost: Performance 100, Accessibility 100, Best Practices 100 y SEO 66 (noindex deliberado) en escritorio y móvil. LCP escritorio 373 → 366 ms; móvil 1506 → 1506 ms; CLS 0 en ambos. Estos resultados no son datos de campo. JSON: `artifacts/lighthouse-mvp11-after-desktop.json` y `artifacts/lighthouse-mvp11-after-mobile.json`.
- Recurso de estilos: 24,814 → 32,901 bytes sin comprimir; transferencia estimada Lighthouse 6,262 → 7,750 bytes (+1,488). HTML de portada: 7,954 → 9,151 bytes (+1,197 sin comprimir); transferencia 2,626 → 3,053 (+427). No se añade archivo JavaScript externo; el script progresivo se incluye en HTML.
- Capturas comparativas: `artifacts/mvp1-home-1440.png` / `artifacts/mvp1-home-after-1440.png`; `artifacts/mvp1-home-390.png` / `artifacts/mvp1-home-after-390.png`. Video de recorrido: `artifacts/motion-evidence/home-services.webm`.

## Límites

Las pruebas del repositorio se ejecutaron en Chromium. Firefox y WebKit no están instalados/configurados; no se añadieron navegadores. La evaluación visual cubrió capturas escritorio/móvil y el recorrido grabado; no es análisis de RUM, INP, lectura de pantalla ni certificación WCAG. La paleta y la marca conservan la decisión vigente; esta iteración no solicita aprobación de branding.
