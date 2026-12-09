# Iconografía MAUVA

**Estado:** sistema técnico aplicado en la web local; revisión visual comercial pendiente.

## Decisiones

- Los indicadores de navegación y el control de cierre son SVG inline de trazo redondo, sin librería en el navegador.
- El FAQ dibuja el más con CSS, alineado con el violeta de marca. Los números decorativos de agrupación permanecen texto, no iconos.
- Las seis tarjetas de servicio usan fotografías únicas y rótulos descriptivos; no añaden pictogramas genéricos ni emojis.
- Los enlaces a WhatsApp se representan con texto claro y URL contextual. El logo de WhatsApp no se usa porque no se incorporó un recurso oficial/licencia verificado.
- El recurso SEP entregado incorpora el Escudo Nacional y no se emplea en el sitio. No se verificó autorización específica para su reproducción comercial.

## Sistema

- Trazo: 1.7–1.8 unidades por cada vista de 24 × 24.
- Tamaño de navegación: 17 × 17 px; cierre: 20 × 20 px.
- Color: `currentColor`, heredado de tokens violeta/ink; sin colores ajenos a la paleta.
- Uso: iconos de flecha son decorativos y llevan `aria-hidden="true"`; el texto del enlace conserva la etiqueta accesible.
- Estados: heredan color, foco visible del control contenedor y transición corta; no se depende de hover.

## Archivos

- `apps/web/src/components/ArrowIcon.astro`: avance, regreso, arriba, abajo y diagonal.
- `apps/web/src/components/ServiceContactDialog.astro`: cierre accesible en SVG.
- `apps/web/src/styles/site.css`: símbolo expandir/contraer del FAQ en pseudo-elementos CSS.
