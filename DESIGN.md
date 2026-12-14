# DESIGN — MAUVA

**Estado:** identidad adaptada con los activos y la paleta entregados por la cliente; revisión comercial del resultado final pendiente. Este documento describe la versión local, no autoriza publicación.

## Dirección visual

Una presencia cercana y clara para acompañamiento psicológico, capacitación empresarial y apoyo educativo. La marca aportó su logotipo y el PDF empresarial orienta una paleta violeta/lila con acento dorado. El diseño combina fotografía ilustrativa, titulares editoriales, superficies lilas suaves y llamadas directas. Las fotos de stock se identifican como referencias; no representan sedes ni clientes de MAUVA.

## Principios

- Lema de marca: «Escucharte es el primer paso».
- Dar rutas claras hacia cada uno de los tres grupos de servicios y sus páginas de detalle.
- Usar WhatsApp para acompañamiento y apoyo escolar; correo para servicios empresariales.
- Informar el alcance pendiente cuando MAUVA aún no ha confirmado detalles.
- El alcance comercial vigente excluye logotipos y escudos SEP, titulaciones, cédulas, constancias, acreditaciones y afirmaciones de respaldo institucional. Esta exclusión no sustituye verificaciones o requisitos legales que pudieran aplicar al negocio.
- El formulario empresarial se compila deshabilitado por defecto. El modo local de prueba acepta solo correos sintéticos `@example.test`, no genera llamadas externas y no guarda solicitudes. Modo live requiere enlaces de aviso aprobados, Turnstile y configuración privada del Worker.
- Mantener HTML estático y semántico; JavaScript progresivo se limita al diálogo y a reveals por desplazamiento.

## Tokens de color

| Token | Valor | Uso |
|---|---|---|
| `--color-ink` | `#292235` | Texto principal |
| `--color-brand` | `#53409E` | Violeta de marca muestreado del PDF |
| `--color-forest` | `#49347B` | Acciones, enlaces y tono primario |
| `--color-forest-hover` | `#392660` | Hover/active |
| `--color-mist` | `#F4F0FB` | Superficie clara |
| `--color-paper` | `#FFFEFE` | Fondo |
| `--color-sage` | `#E6E1F3` | Lila de marca y avisos |
| `--color-moss` | `#76649F` | Detalle secundario |
| `--color-honey` | `#D7A956` | Acento del PDF, uso limitado |
| `--color-muted` | `#514B5B` | Texto secundario accesible |
| `--color-line` | `#D3CCE2` | Bordes |
| `--color-focus` | `#803B79` | Foco visible |

La paleta usa el violeta muestreado `#53409E` y lila claro aproximado `#E6E1F3` observados en el PDF recibido; los tonos oscuros de texto/acción se ajustaron para contraste. Confirmar valores exactos con los originales vectoriales o archivos de marca antes de impresión/publicación final. Los pares se comprueban con axe automatizado, complementado por inspección manual.

## Tipografía y composición

- Pila de sistema: Arial, Helvetica, sans-serif; sin fuentes de terceros.
- Base 16 px / 1.65; h1 con `clamp()` hasta 5.65 rem; lectura máxima aproximada 48 rem.
- Contenedor máximo 75 rem; espaciado basado en 4 px; esquinas entre 0.5 y 1.25 rem.
- Hero editorial con fotografía ilustrativa; los grupos de servicio cambian de escala y alineación para crear ritmo. En móvil se apilan con leves sangrías alternas.
- Logotipo oficial provisto por la cliente, mostrado en encabezado y pie sin alteración.
- No se presentan distintivos institucionales ni acreditaciones en la página Nosotros.

## Activos

- `apps/web/public/images/mauva-logo.png`: copia sin edición de `docs/info/LOGO MAUVA PNG.png`.
- `espacio-referencial.webp` y `apoyo-educativo.webp`: imágenes Pexels ya inventariadas en `docs/design-references/descargas/README.md`, optimizadas localmente a WebP. La primera fotografía se señala como ilustrativa y no como sede real.
- No se integraron animaciones Lottie, vídeo automático ni librerías de motion. CSS y un `IntersectionObserver` pequeño coordinan las transiciones; los textos no dependen de opacidad y el contenido sigue visible sin JavaScript.

## Componentes y estados

`SiteHeader`, `SiteFooter`, grupos de servicios, detalle de servicio, enlaces directos de contacto, `ServiceContactDialog`, preguntas nativas `details/summary`, avisos provisionales y página 404. Los controles de solicitud empresarial aparecen deshabilitados hasta que se definan aviso de privacidad, responsable y tratamiento de datos.

El servicio de contacto ofrece estados de validación, procesamiento, aceptación del proveedor, fallo recuperable, rechazo anti-spam y servicio no disponible. El modo local indica expresamente que la solicitud fue simulada. El texto confirma aceptación del proveedor, no entrega en la bandeja de entrada. Turnstile usa renderizado compatible con el formulario estático; ante fallos recuperables renueva el token sin borrar los campos ni cambiar la clave de reintento. La recepción permanece deshabilitada en la compilación normal. La matriz de contactos y privacidad está en [`docs/adr/0004-contacto-propuesto.md`](docs/adr/0004-contacto-propuesto.md).

## Iconografía

Los indicadores de navegación usan SVG de trazo propio y coherente con la paleta MAUVA; el control de cierre también es SVG y el signo FAQ está dibujado con CSS. Las fotografías distinguen los seis servicios en su catálogo. No se carga una biblioteca de iconos en runtime ni se usa el Escudo SEP o un logotipo de WhatsApp como sello visual. Ver [`docs/design/ICONOGRAPHY.md`](docs/design/ICONOGRAPHY.md).

## Nosotros — identidad corporativa MVP 1.6

Se conserva la presentación principal de MAUVA. La misión y la visión forman una composición editorial en dos columnas sobre lila de marca, separadas por una línea violeta sutil y con símbolos vectoriales propios. En móvil se apilan con divisores horizontales. Los cuatro valores se presentan en una cuadrícula editorial abierta sobre fondo claro; cada uno combina un SVG de trazo uniforme, nombre, frase institucional y descripción. No se usan tarjetas con sombras repetidas.

Misión, visión y valores oficiales viven centralizados en `apps/web/src/content/site.ts`. Los reveals existentes admiten desfase escalonado, sin ocultar el contenido si JavaScript no se inicializa y sin desplazamiento con `prefers-reduced-motion`. El conjunto no requiere nuevas dependencias. El alcance comercial público excluye definitivamente logotipos/escudos SEP, titulaciones, cédulas, constancias, acreditaciones y afirmaciones de respaldo institucional; posibles obligaciones profesionales se evalúan por separado.

## Responsive y accesibilidad

Diseño mobile-first y comprobación en 360, 390, 768, 1024 y 1440 px. Navegación móvil con `details/summary`; enlaces descriptivos, foco visible, HTML semántico, alt y dimensiones explícitas en imágenes, teclado y `prefers-reduced-motion`. WCAG 2.2 AA es objetivo; el resultado axe no equivale a certificación ni sustituye revisión manual.

## Sistema de movimiento MVP 1.1

Los tokens `--motion-*` y `--ease-*` controlan duraciones, curvas, distancias y desfases. El hero conserva el lema y texto visibles en la carga inicial; solo usa movimiento corto de entrada, recorte fotográfico y órbitas decorativas suaves. Los servicios alternan composición en escritorio y apilan en móvil. Reveals progresivos usan desplazamiento vertical pequeño, sin desvanecer texto; los enlaces, imágenes, botones, FAQ y sello de página responden con microinteracciones. La especificación completa y límites se encuentran en [`docs/design/MOTION.md`](docs/design/MOTION.md).

## Revisión de servicios

Actualización de cliente: cada servicio tiene su propia tarjeta e imagen, dos columnas en escritorio y una en móvil. FAQ usa superficie lila; enlaces y estados de interacción siguen los tokens violeta. Contacto destaca WhatsApp y señala que el canal empresarial está pendiente. No mostrar el buzón interno en HTML.

El directorio agrupa acompañamiento, empresas y apoyo educativo en composiciones editoriales con fotografía distinta por contexto. Los contenidos de acompañamiento y apoyo educativo se leen en el directorio; únicamente los dos servicios empresariales cuentan con detalle. Los detalles incorporan una portada fotográfica y bloques de lectura, conservando los colores y controles establecidos. Las fotografías de stock no representan personas ni sedes de MAUVA; su procedencia está en `docs/design-references/FOTOS-MVP12.md`.

### Optimización de medios — MVP 1.4

Se preservan las imágenes fuente. Las 14 fotografías WebP activas tienen variantes 480w/768w; `srcset` y `sizes` eligen según ancho y densidad. El logotipo mantiene transparencia y fallback PNG con variantes PNG/WebP de 128/192 px. El hero conserva carga eager prioritaria (`fetchpriority="high"`); las imágenes bajo el primer viewport conservan carga diferida. La evidencia y tabla de tamaños está en [`docs/testing/MVP-14.md`](docs/testing/MVP-14.md).

La validación responsiva incluye 320 px; el overflow de cabecera reportado antes no se reprodujo en el checkout actual. No se alteraron paleta, composición ni Motion Design System.

## MVP 1.7 — contenido de servicios

La página de Consultoría NOM-035 amplía el detalle existente con secciones editoriales de finalidad, factores, beneficios potenciales, alcance por tamaño de centro, proceso propuesto, FAQ y referencias oficiales. La foto, las listas y preguntas no convierten la página en una secuencia de tarjetas. Toda la información conserva violeta/lila/dorado, HTML semántico, animación de imagen reducida con `prefers-reduced-motion` y lectura sin JavaScript.

Pláticas gratuitas para escuelas tiene una ruta de detalle propia y separada del catálogo de talleres empresariales. Usa fotografía escolar Pexels exclusiva, con derivados WebP responsivos, una cuadrícula editorial de temas y una llamada contextual de WhatsApp. El público, duración, modalidad y gratuidad describen solo las sesiones escolares; el enlace abre WhatsApp con un mensaje precargado, no envía nada automáticamente y el canal sigue pendiente de confirmación comercial. Ver [`docs/testing/MVP-17.md`](docs/testing/MVP-17.md) y [`docs/design-references/descargas/README.md`](docs/design-references/descargas/README.md).


## MVP 2.7 — lectura legal y contacto

Los documentos legales se centralizan en content/legal.ts con responsable/domicilio/WhatsApp ARCO y conservación90 días autorizados. LegalDocumentContent sirve páginas completas y modales; LegalDialogs usa dialog nativo, encabezado lila, lectura editorial e índice, foco al título y retorno al enlace, cierre con Escape/backdrop y regreso al formulario sin perder los datos. Enlaces reales /terminos/ y /privacidad/ funcionan sin JavaScript; Ctrl/Meta click conserva su comportamiento. IDs separados entre página y modal.

Entrada de 420 ms con las variables de movimiento existentes, desplazamiento de 12 px y escala de 0.99; sin animación para reduced-motion. No dependencias nuevas, mismo violeta/lila/dorado. Envío disabled conserva aviso de disponibilidad honesto; se retiraron textos públicos sobre aprobación del cliente. La aceptación de datos corporativos no autoriza activar correo.
