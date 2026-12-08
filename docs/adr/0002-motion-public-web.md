# ADR-0002 — Movimiento progresivo para la web pública

- **Estado:** aceptado para implementación local MVP 1.1; pendiente de revisión visual del cliente antes de publicar.
- **Fecha:** 2026-12-08.
- **Ámbito:** sitio público Astro estático MAUVA.

## Contexto

MVP 1.0 conserva una jerarquía clara, pero las secciones de portada repiten una cuadrícula homogénea y el movimiento inicial se aplica sin relación con el desplazamiento. Se requiere enriquecer composición, secuencias y microinteracciones, manteniendo HTML ligero, contenido disponible sin JavaScript y accesibilidad de movimiento.

## Decisión

Usar tokens CSS, transiciones/animaciones nativas y un `IntersectionObserver` para reveals progresivos que solo añaden transformación vertical breve. Variar la composición de servicios mediante CSS Grid; reservar animación continua a motivos decorativos suaves. Respetar `prefers-reduced-motion` y preservar el hero visible de inmediato. No añadir librería de motion ni navegación de cliente.

## Consecuencias

- No se añade dependencia ni bundle JS externo; el script pequeño queda inline en el HTML estático.
- Se documenta un aumento medido de peso CSS/HTML y se comparan Lighthouse antes/después.
- La animación no mejora métricas de campo por sí misma y debe revisarse visualmente con el cliente.
- El contenido se conserva sin JavaScript, movimiento reducido y soporte de observador ausente.
