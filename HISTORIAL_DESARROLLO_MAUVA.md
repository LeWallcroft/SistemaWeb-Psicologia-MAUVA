# Historial de desarrollo — Plataforma web MAUVA

> Consolidación cronológica basada en las solicitudes visibles de esta conversación, las evidencias locales disponibles y los checkpoints de continuidad. Las fechas se muestran como constan en esos registros (7–8 de diciembre de 2026). Cuando un detalle exacto del intercambio o una validación no está disponible, se señala como límite en vez de inferirlo.

## 1. Alcance y estado del registro

- **Proyecto:** plataforma web de psicología MAUVA.
- **Raíz autorizada:** `F:\Proyectos\Pagina psicologia CRM`.
- **Repositorio remoto mencionado por la persona usuaria:** `https://github.com/LeWallcroft/SistemaWeb-Psicologia-MAUVA.git`; no se conectó desde el repositorio local ni se hizo push.
- **Estado Git confirmado en la última revisión:** rama `main`, sin commits; no hay HEAD que mostrar. Los archivos del proyecto figuran como no seguidos. La carpeta de referencias `Stylo-skills/` se preservó y se mantuvo fuera del control de versiones por no contar con licencia verificable.
- **Demo Sites:** `https://mauva-psychology-demo.maroonpepper64.chatgpt.site/`. Las publicaciones a Sites usaron un repositorio interno aislado de la plataforma; no equivalen a un push al remoto GitHub del proyecto.
- Este archivo registra solicitudes, decisiones y resultados con distinto grado de verificación. No convierte propuestas, contenido provisional o puntuaciones automáticas en aprobaciones humanas.

## 2. Cronología

### 2.1 Retomar el proyecto y recuperar decisiones

La solicitud inicial pidió identificar el estado del desarrollo, recuperar requisitos y decisiones existentes, localizar `HANDOFF.md`, `KNOWLEDGE.md`, arquitectura, requisitos y ADR, contrastar Notion con el código, confirmar raíz/rama/estado Git y recomendar el siguiente bloque. Se señaló como fuente de producto el espacio de Notion “Plataforma Integral de Psicología — Fuente de Verdad”.

También se establecieron restricciones que continúan vigentes:

- El CRM futuro debe respetar la privacidad; no añadir historias clínicas, diagnósticos ni información terapéutica sin requisitos y autorización específicos.
- Una tecnología descrita como propuesta no se debe presentar como aprobada.
- La evaluación debía distinguir funcionalidades implementadas, parciales, pendientes y no verificadas.
- Se autorizó reutilizar o crear un índice `KNOWLEDGE.md` local, sin ampliar el alcance de implementación.

La solicitud siguiente formalizó el inicio desde cero del MVP-01, exclusivamente en la raíz indicada. El directorio inicial se describió como una carpeta sin proyecto ni Git, salvo las referencias visuales `Stylo-skills/August Health EHR`, `Ease Health` y `Relate`. Se autorizó inicializar Git local, construir la aplicación, añadir dependencias justificadas, validar localmente y actualizar Notion con hechos comprobables. Se prohibieron cambios a configuración global, push, creación de remoto, publicación no autorizada, eliminación de archivos existentes y ejecución automática de scripts de referencias externas.

### 2.2 MVP-01: sitio público inicial

El objetivo fue una web pública de presentación, ejecutable localmente. El alcance incluía portada, navegación, servicios, profesionales, enfoque, FAQ, contacto, navegación móvil, acciones principales y 404. Se requirió diseño mobile-first, SEO, accesibilidad, rendimiento y navegación por teclado; WCAG 2.2 AA fue definido como objetivo, no como certificación automática.

Decisiones y límites aprobados para este corte:

- Se implementó **Astro + TypeScript**, salida estática y HTML semántico. No se incorporaron React, Preact, backend, CRM, panel administrativo, autenticación, agenda, pagos ni base de datos.
- Se evitó recolectar o persistir datos personales y clínicos; tampoco se incluyeron historias clínicas, diagnósticos, teleconsulta ni analítica/trackers de terceros.
- El contenido de marca, profesionales, credenciales, ubicación, precios, testimonios, resultados y canales de contacto debía ser verificable. Los datos faltantes se marcarían provisionales, sin inventar afirmaciones.
- El entorno local quedó deliberadamente `noindex` por defecto: meta robots y `robots.txt` bloquean rastreo mientras no exista autorización para indexar y una URL final.
- Las carpetas de referencia visual originales se conservaron. Su licencia no estaba verificada, por lo que no se incorporaron al repositorio.

La documentación operativa creada incluyó `AGENTS.md`, `README.md`, `DESIGN.md`, `docs/architecture.md`, `docs/requirements/MVP-01.md`, ADR locales, `docs/context/KNOWLEDGE.md`, `docs/context/HANDOFF.md` y `docs/testing/MVP-01.md`. También se mantuvieron manifiestos y lockfile npm, configuración TypeScript, Playwright y `.gitignore`/`.npmrc`.

#### Validación registrada del MVP inicial (7 de diciembre de 2026)

- `npm ci --no-audit --no-fund`, `npm run build` y comprobación Astro/TypeScript: satisfactorios, cero errores o avisos en el checkpoint.
- Playwright: 11/11 pruebas aprobadas.
- axe-core: cero infracciones WCAG 2.2 A/AA detectadas en las tres rutas entonces probadas; esto no certifica conformidad completa.
- Responsive: no se detectó desbordamiento a 360, 390, 768, 1024 y 1440 px.
- Lighthouse de laboratorio local: puntuaciones 100 en Performance, Accessibility, Best Practices y SEO bajo una compilación temporal indexable; LCP 260 ms escritorio y 810 ms móvil; CLS 0. Esta medición usó una configuración de laboratorio temporal y no representa métricas de producción/campo.
- La salida final se recompiló con `noindex`, `Disallow: /` y sitemap sin URLs.
- Se publicó una demostración en Sites (versión 1). Smoke HTTP de portada, servicios, equipo y `robots.txt`: 200. No se ejecutaron Lighthouse ni Playwright contra ese hosting en esa etapa.

Se respondió además a la pregunta de cómo iniciar el sistema para una prueba smoke manual. El texto exacto de esa respuesta no está disponible en el checkpoint consolidado; por eso no se transcribe un comando como cita histórica.

### 2.3 Primera demostración al cliente y cambios solicitados

La persona usuaria informó que el MVP-01 público se había mostrado al cliente y que el diseño y estructura eran satisfactorios hasta entonces. Entregó un PDF comercial, el logotipo de MAUVA, una imagen promocional y un recurso gráfico SEP, y pidió:

- Cambiar “Un espacio para empezar a escucharte” por el lema **“Escucharte es el primer paso”**.
- Sustituir la paleta por los colores de la empresa; retirar Equipo y renombrar Enfoque como Nosotros.
- Actualizar los servicios a tres grupos: acompañamiento, empresariales y especializados. Se detallaron seis servicios: acompañamiento individual; niñez y adolescencia; consultoría NOM-035; talleres de desarrollo de equipo; pláticas gratuitas escolares; clases de apoyo.
- Dar detalle solamente a servicios empresariales, con información específica y CTA contextual. El texto sobre pláticas de 35–45 minutos, sus temas y gratuidad debía corresponder solo a escuelas, no a talleres empresariales.
- Usar fotografías pertinentes y diferentes; animación y composición más dinámicas.
- Habilitar contacto por WhatsApp para acompañamiento y proponer un formulario de contacto empresarial que preseleccionara el servicio.
- Añadir un apartado de credenciales SEP con el logo proporcionado, evitando inventar información y dejando políticas legales para una etapa posterior.
- Añadir Inicio al menú.
- Revisar referencias web (CEMEPI, Diferente y Egnyte) y referencias locales, respetar arquitectura y ejecutar validaciones.

#### Aclaraciones de contenido, correo y SEP

Se aclaró que la descripción extensa de actividades escolares y adolescentes debía utilizarse solo en “Pláticas gratuitas para escuelas”; la información de los talleres empresariales seguía pendiente. La cliente autorizó un correo para contacto empresarial, cuyo valor se omite de la documentación versionada por privacidad, y solicitaría la cédula verificable.

Una petición posterior dijo que existía una constancia local de titulación. El acceso a esa constancia fue bloqueado por la política del navegador, y no se validó su contenido. Por ello no se afirmó titulación o respaldo SEP ni se publicó el escudo. En checkpoints posteriores se mantuvo la constancia como pendiente de revisión independiente; la autorización para reproducir el escudo tampoco se consideró resuelta.

#### Cambios implementados para la revisión de cliente

- Lema, logo y paleta provisional violeta/lila/dorada guiada por el material entregado.
- Eliminación de Equipo y su ruta pública; menú con Inicio y Nosotros.
- Tres grupos y seis servicios, cada uno con tarjeta e imagen. Solo consultoría NOM-035 y talleres empresariales tienen página de detalle.
- Información de pláticas escolares gratuitas aislada en su servicio; alcance de los talleres empresariales marcado pendiente.
- WhatsApp normalizado desde el número provisto en el flyer, como enlace para que la persona visitante inicie el contacto. Quedó pendiente confirmar que la línea siga vigente y acepte WhatsApp.
- Maqueta de diálogo/formulario empresarial con selección del servicio y campos deshabilitados: no es un formulario HTML funcional, no envía ni almacena datos.
- El buzón empresarial se ocultó del HTML público; no se agregó `mailto:`. El contacto empresarial quedó identificado como pendiente de integración efectiva.
- No se añadió el escudo SEP ni se hicieron afirmaciones no verificadas.
- Se inventariaron y documentaron fotos Pexels distintas en `docs/design-references/FOTOS-MVP12.md`; los originales de referencia permanecieron intactos.

El PDF comercial se utilizó como fuente de descripción del negocio y orientación visual; no como prueba de cédulas o credenciales. La fuente del contenido NOM-035 se contrastó con la publicación oficial del Diario Oficial de la Federación, según el registro local. No se creó un formulario activo porque faltaban el tratamiento/aviso de privacidad aprobado, responsable, infraestructura y definición del proveedor.

#### Validación y publicación de esta actualización

- Build: correcto, cero errores/avisos; se generaron diez páginas estáticas.
- Playwright: inicialmente 16/16; luego 17/17 tras cambios siguientes.
- axe: cero infracciones automatizadas detectadas en hasta nueve rutas, según checkpoint.
- Capturas visuales revisadas en Chromium, 390 y 1440 px.
- Lighthouse local: Performance/Accessibility/Best Practices/SEO 100/100/100/66 en uno de los checkpoints; LCP móvil 1,5 s y escritorio 0,4 s; CLS 0. La puntuación SEO reducida corresponde a `noindex` deliberado.
- Sites: se publicó la versión 2 después de autorización expresa. Smoke HTTP de rutas públicas incluyendo Inicio, Servicios, Nosotros, detalle escolar, NOM-035 y `robots.txt`: 200; ruta eliminada `/equipo/`: 404. La demo mantiene `Disallow: /`. No fue publicación a producción ni push a GitHub.

### 2.4 MVP 1.1: movimiento y composición visual

La solicitud para MVP 1.1 pidió una experiencia más sofisticada y dinámica, con análisis real en Playwright de CEMEPI, Diferente y Egnyte, inspección móvil/escritorio y capturas. Se autorizó reorganizar secciones y refactorizar componentes sin cambiar marca, paleta, lema o contenido comercial. Se pidió comparar una línea base, crear Motion Tokens, respetar `prefers-reduced-motion`, comprobar contenido sin JavaScript y no instalar librerías de animación sin justificarlo.

También se prohibió explícitamente en esa fase:

- Reintroducir Equipo; alterar Inicio/Nosotros o las seis páginas de servicio.
- Habilitar formulario/captura de datos, añadir credenciales SEP no verificadas, incluir el escudo, CRM/panel o publicar la demo remota sin autorización expresa.
- Usar animaciones de scroll agresivas, scroll hijacking, vídeos automáticos pesados o movimientos que oculten/impidan leer contenido.

#### Decisión y diseño implementado

Se aprobó localmente para MVP 1.1 una estrategia de movimiento CSS nativo, transiciones y un `IntersectionObserver` pequeño y progresivo. No se incorporaron GSAP, ScrollTrigger, View Transitions, React, librería UI, dependencia nueva ni bundle JS externo para motion. El HTML sigue disponible si JavaScript no está habilitado o el observador no existe. Se respetan movimiento reducido, teclado y contenido esencial visible.

Los tokens se documentaron en `docs/design/MOTION.md` y `DESIGN.md`: duraciones 180/420/680 ms; curvas cúbicas estándar y de énfasis; distancias de 12 y 20 px; desfase escalonado 90 ms; zoom de imagen hasta 1,035; feedback de botón de 2 px y escala activa 0,985. Las animaciones continuas decorativas son breves y limitadas; movimiento reducido suprime reveals/recorridos decorativos y desplazamiento suave.

Se variaron composición, tamaño y posición de los tres grupos de servicios, se incorporaron recursos orgánicos, entrada con recorte fotográfico, estados hover/focus/active, microinteracciones, navegación y FAQ. Se documentaron como influencias, sin copiar activos ni componentes exactos:

- **CEMEPI:** claridad tipográfica y CTA que se apilan; menú hamburguesa móvil; se observó video reproduciéndose y reglas de animación CSS.
- **Diferente:** composición editorial de dos columnas y adaptación apilada; gran titular, palabra en contraste y sello rotatorio luego de cerrar un modal comercial.
- **Egnyte:** hero corporativo con video de fondo, cabecera persistente, titular/CTA superpuestos, carrusel de marcas y aviso de cookies; se observó cabecera móvil compacta.

Las observaciones se tomaron en Chromium a 1440 × 900 y 390 × 844 y se registraron en `docs/design/MOTION.md`, con capturas bajo `artifacts/references/`. No se verificó cómo esas referencias se comportan con movimiento reducido.

#### Validaciones de movimiento registradas

- `npm run build`: correcto; Astro/TypeScript sin errores ni avisos; diez rutas estáticas en el checkpoint.
- Playwright: 19/19 aprobadas en Chromium; navegación, atrás/adelante, movimiento reducido, contenido sin JavaScript, scroll reveal, teclado y cinco anchos (360, 390, 768, 1024, 1440 px).
- axe WCAG 2.2 A/AA: sin infracciones detectadas en nueve rutas; no es certificación WCAG.
- Lighthouse local antes/después: 100/100/100/66 escritorio y móvil; SEO 66 se mantuvo por noindex intencional. LCP escritorio 373 → 366 ms; móvil 1506 → 1506 ms; CLS 0.
- CSS sin comprimir: 24.814 → 32.901 bytes (+8.087); transferencia CSS estimada 6.262 → 7.750 bytes (+1.488). HTML inicial: 7.954 → 9.151 bytes sin comprimir (+1.197), transferencia 2.626 → 3.053 (+427). No se generó un archivo JS externo adicional.
- Capturas antes/después en `artifacts/mvp1-home-1440.png`, `artifacts/mvp1-home-after-1440.png`, `artifacts/mvp1-home-390.png` y `artifacts/mvp1-home-after-390.png`; recorrido grabado `artifacts/motion-evidence/home-services.webm`.
- Firefox y WebKit no estaban instalados/configurados y no se ejecutaron. No se realizaron mediciones RUM/INP ni sesiones con lectores de pantalla.

Al concluir esta solicitud se mantuvo la demo remota sin cambios, conforme a la restricción de no publicar sin autorización en esa fase.

### 2.5 Rediseño adicional de Servicios y detalle NOM-035

La persona usuaria reiteró que la lista de servicios debía cambiar de composición: las seis ofertas se mostrarían como tarjetas con su imagen; los únicos servicios con páginas de detalle seguirían siendo los empresariales. Solicitó revisar el diseño de detalle con referencia a `consultorianom035.com/consultoria-nom035/`, consultar información de NOM-035-STPS en línea y buscar fotografías en Pexels sin repetir ninguna. Reiteró evitar plantillas genéricas y efectos excesivos, mantener paleta MAUVA y respetar WCAG/movimiento reducido.

También aclaró que podría usarse únicamente el logo de la institución SEP, sin número de cédula, ya que esta se pediría al cliente. Sin embargo, la documentación local continuó registrando que la constancia no había podido verificarse y que el permiso de reproducción del escudo estaba pendiente; por tanto no se publicó ni el escudo ni una acreditación.

La composición de servicios se reorganizó en tres grupos, con fotos distintas y seis tarjetas; el detalle quedó limitado a las dos páginas empresariales. Las imágenes y procedencia quedaron en `docs/design-references/FOTOS-MVP12.md`. La implementación cita la versión de NOM-035-STPS-2018 y el Diario Oficial como fuente. No se copió literalmente el diseño de referencia.

Validación registrada: seis páginas estáticas en ese checkpoint; Playwright 17/17; axe sin infracciones detectadas en cinco rutas seleccionadas; capturas de servicios y detalles en 390/1440 px. Lighthouse local móvil 99/100/100/66, LCP 2,041 ms, CLS 0. Las fotos diferidas requerían scroll para aparecer en capturas de página completa; se revisaron adicionalmente durante un recorrido. No se probó Firefox/WebKit ni lector de pantalla. El handoff registra desbordamiento de cabecera a 320 px como pendiente (las pruebas aceptadas cubrían 360 px o más).

En un momento se añadió una nota técnica sobre el avance a la guía de diseño del proyecto en Notion; no se modificó el estado de ADR globales ni se publicó la demo durante esa iteración.

### 2.6 Ajustes de paleta, llamadas a la acción, Nosotros y contacto

Se pidió después corregir el fondo de FAQ y cualquier botón/enlace que no respetara la paleta; cambiar llamadas a la acción a textos más atractivos y orientados al contacto, sin textos explicativos; actualizar Nosotros desde el PDF comercial; añadir una sección de titulación SEP; sustituir el modelo de Servicios por tarjetas en dos columnas con contenido e imagen; diseñar Contacto con más claridad y analizar cómo recibir correo sin exponer el buzón en la web.

La respuesta técnica registrada aplicó:

- FAQ y enlaces en superficies/tonos lila-violeta; tokens de acción, hover y foco en `DESIGN.md`/CSS.
- Contacto visualmente más completo con canales diferenciados y CTA de WhatsApp.
- Seis tarjetas individuales con imágenes distintas; solo dos detalles empresariales.
- Buzón retirado del código HTML publicado; no se habilitó envío ni almacenamiento.
- Se mantuvo el correo como configuración/destino interno previsto, no como dirección revelada a visitantes.
- El texto de “Nosotros” se tomó del PDF comercial: empresa de bienestar psicológico, capacitación empresarial y apoyo educativo, con atención individual, talleres, conferencias y recursos educativos adaptados. El PDF no se usó como evidencia de títulos profesionales.
- No se añadió la afirmación SEP ni el sello: la verificación de la constancia y autorización de uso permanecían pendientes.

El diseño de la recepción de consultas se dejó como propuesta en `docs/adr/0004-contacto-propuesto.md`, con endpoint sugerido `POST /api/consultas-empresariales`, destinatario secreto en servidor, proveedor/hosting aprobados, campos mínimos, límites de tamaño, control de origen/frecuencia, privacidad, no-cache y manejo de errores/reintentos. ADR-0004 sigue **propuesto**, no aceptado. Para activarlo faltan aviso de privacidad y tratamiento aprobado, responsable, infraestructura, proveedor/remitente verificados y reglas de retención. No se recolectan datos personales ni clínicos.

Se autorizó actualizar la demostración Sites. El registro consolidado indica despliegue de la **versión 3** a `https://mauva-psychology-demo.maroonpepper64.chatgpt.site`. El checkout de publicación quedó aislado bajo `artifacts/sites-demo-work/update-current/`; deployment en estado `succeeded`, URL pública existente preservada. No hubo push al repositorio GitHub ni cambio a producción.

Resultados asociados a la iteración: build satisfactorio; Playwright 17/17; axe sin infracciones automatizadas en cinco rutas; revisión visual independiente en 390/1440. Lighthouse local móvil 99/100/100/66, LCP 2.043 s y CLS 0. No se añadió dependencia. Se documentaron cambios en `DESIGN.md`, `docs/design/MOTION.md`, `docs/context/KNOWLEDGE.md`, `docs/context/HANDOFF.md`, `docs/testing/MVP-01.md`, ADR-0004 y una nota técnica de Notion. Una medición de frontend a 320 px detectó desbordamiento de cabecera, que quedó anotado como pendiente; no se afirmó que esa anchura estuviera corregida.

### 2.7 Informe Lighthouse de la demo y evaluación (8 de diciembre de 2026)

La persona usuaria aportó `tests/light house.pdf` y pidió analizar y evaluar las correcciones que sugieren los valores actuales. La auditoría se hizo sobre la demo pública, portada `/#contacto`, Lighthouse 13.5.0, Chromium 158, sesión de escritorio con throttling personalizado, capturada alrededor de 16:58 (GMT-5). El mismo reporte advierte que extensiones de Chrome afectan negativamente el rendimiento.

Puntuaciones y métricas observadas:

- Performance **86**; Accessibility **100**; Best Practices **77**; SEO **66**.
- FCP 0,5 s; LCP 0,5 s; TBT 320 ms; CLS 0; Speed Index 0,9 s.
- LCP: la imagen `espacio-referencial.webp` se descubre desde el documento y tiene `fetchpriority=high`; el informe además presenta el recordatorio general de no lazy-load al recurso LCP.
- La entrega de imágenes estimó 301 KiB de ahorro, incluido el logo PNG de 1080 × 1080 mostrado a 49 × 49 px (aprox. 161 KiB), y fotos por encima de la resolución de visualización. El informe menciona `home-educacion.webp`, `home-empresas.webp`, `home-acompanamiento.webp` y `apoyo-educativo.webp`.
- CSS render-blocking: hoja de 7,7 KiB. DOM: 145 elementos, profundidad máxima 9.
- Se registran cuatro tareas largas; extensiones detectadas aportan scripts pesados, alrededor de 2,3 MiB para una extensión, y tiempos de tarea. El informe les atribuye la mayor parte de scripts “no usados”, minificación y actividad de terceros. El JavaScript de plataforma de Sites también aparece como tercero; no todo corresponde al proyecto Astro.
- Best Practices menciona una API obsoleta `StorageType.persistent` en un script/challenge de `chatgpt.site`, y ausencia de CSP en enforcement, HSTS, COOP, política de framing y Trusted Types. Son cabeceras y runtime que debe controlar el proveedor de hosting, si ofrece esa configuración.
- SEO 66 se explica por “Page is blocked from indexing”: `robots.txt` y meta robots. La demo fue deliberadamente publicada como no indexable.
- No hay candidatos útiles a preconnect. La auditoría de accesibilidad no presenta fallos y la puntuación es 100.

La evaluación respondió que la acción directa más valiosa es reducir imágenes (logo de tamaño apropiado con transparencia y derivados responsivos `srcset`/`sizes`). No se recomendó alterar la prioridad del hero, diferir CSS esencial, quitar `noindex` o intentar corregir desde Astro cabeceras del servidor. Se recomendó repetir Lighthouse sin extensiones y en condiciones consistentes. También se advirtió que algunas dimensiones/variantes del informe remoto no coinciden con los assets locales inspeccionados, por lo que no debe asumirse que representan exactamente el build actual local.

En esa evaluación no se modificó el código ni se publicó una nueva versión. El usuario de la sesión siguiente solicitó exclusivamente exportar el historial.

## 3. Arquitectura, tecnologías y dependencias

- **Stack real:** Astro 7.4.14 + TypeScript 5.9.3; sitio estático en `apps/web`; componentes Astro, HTML y CSS.
- **Runtime:** JavaScript progresivo inline para reveals `IntersectionObserver` y diálogo visual deshabilitado; no se incluye framework de componentes ni bundle de motion separado.
- **Producción:** Astro es la única dependencia de runtime del proyecto. Dependencias de desarrollo incluyen Playwright 1.65.2, axe-core Playwright 4.14.1, Lighthouse 13.7.0, TypeScript 5.9.3 y `@astrojs/check`.
- **Imagen y activos:** logo entregado y fotografías Pexels optimizadas como WebP; las fuentes de imágenes se registran en documentación. Referencias Stylo se mantienen externas.
- **Backend/correo:** inexistente. La ruta de recepción es propuesta en ADR-0004.
- **Persistencia:** inexistente; no hay base de datos ni CRM.
- **Indexación:** `PUBLIC_INDEXABLE=true` junto con URL de sitio puede activar indexación en la compilación adecuada; el estado por defecto y demo continúa bloqueado deliberadamente.
- **Hosting:** Sites aloja una copia aislada para demostración; hosting de producción, headers de seguridad y backend no están aprobados.

## 4. Decisiones pendientes o no aprobadas

1. Aprobación comercial final de branding, paleta exacta, fotos y contenido provisional.
2. Confirmación de que WhatsApp `+52 868 393 0824` sigue vigente y autorizado.
3. Verificación documental independiente de la cédula/título profesional y autorización para usar cualquier símbolo oficial SEP/Escudo Nacional. No publicar alegación de acreditación hasta entonces.
4. Alcance y contenidos definitivos de talleres empresariales.
5. Aviso de privacidad, responsable, finalidad, minimización y retención para contacto por formulario.
6. Aceptación o rechazo de ADR-0004; elección de hosting compatible, función/backend, correo saliente, destinatario privado, remitente y políticas antiabuso.
7. Decisión sobre publicar e indexar fuera de la demo. El `noindex` actual permanece intencional.
8. Configuración de cabeceras CSP/HSTS/COOP/frame control en Sites o futura infraestructura, sujeta a compatibilidad y autorización del hosting.
9. Cierre del overflow encontrado a 320 px; los breakpoints de validación registrados parten de 360 px.
10. Aceptación visual del cliente para la versión de movimiento y para la última demo publicada.
11. Futuro CMS, API global, CRM, panel, PostgreSQL, autenticación y agenda siguen fuera de decisiones aprobadas.

## 5. Funcionalidades: implementadas, parciales y pendientes

### Implementadas en el sitio público

- Portada, navegación, Inicio/Nosotros, servicios, FAQ, contacto visual, pie, responsive, 404.
- Seis tarjetas, tres categorías, seis rutas del catálogo en el registro de MVP-01; solamente dos detalles empresariales activos en el catálogo actual; las rutas no empresariales no tienen detalle.
- Lema de marca, paleta MAUVA provisional violeta/lila/dorada, fotografías sin repetir en el conjunto documentado, enlaces directos de WhatsApp donde corresponde.
- Contenido de NOM-035 con fuente oficial referenciada en detalle empresarial.
- Motions CSS/Observer con movimiento reducido, estados de foco, navegación por teclado, HTML esencial disponible sin JavaScript.
- Meta description, Open Graph básico, robots y sitemap condicionados al entorno, imágenes con texto alternativo y dimensiones declaradas.

### Parciales o maqueta

- Diálogo de contacto empresarial muestra campos y servicio seleccionado, pero sus controles están deshabilitados; no existe envío, recepción ni persistencia.
- Contacto WhatsApp es un enlace externo y depende de confirmar que el número y canal estén vigentes. No se validó su funcionamiento con una cuenta/dispositivo real.
- SEO de producción no está habilitado por diseño. La puntuación 66 remota no representa un defecto mientras la demo siga siendo no indexable.
- Acreditaciones SEP no se muestran mientras no se validen constancia y permisos.

### Pendiente

- Backend/canal real de correo, tratamiento de PII y formulario aprobado.
- Validación de títulos/cédulas, escudo y textos comerciales.
- Confirmación de dominio/producción y rastreo de buscadores.
- Optimizar assets de imagen detectados por Lighthouse y volver a medir en entorno limpio.
- Revisar las cabeceras de seguridad con el proveedor Sites.
- Revisar cabecera a 320 px, probar Firefox/WebKit y tecnología asistiva manualmente.
- Aprobar el diseño final en revisión humana.

## 6. Agentes, skills y herramientas registradas

### Agentes especializados utilizados en las intervenciones de implementación

El checkpoint de la iteración de cambios y publicación registra tres delegaciones, sin trabajo anidado:

- Perfil frontend para revisión/dirección de interfaz (`ui`), modelo Terra Medium.
- Perfil frontend para páginas/componentes de servicios (`services`), modelo Sol High.
- Perfil de arquitectura/backend para evaluar recepción de consultas (`backend`), modelo Sol High.

El agente principal integró y revisó el conjunto. No se registra que los nueve perfiles se activaran indiscriminadamente. Los modelos anteriores describen el registro de ejecución, no una decisión de configuración global.

### Skills/herramientas con uso comprobado en el registro

- **Sites skill / plugin Sites:** lectura de su procedimiento y gestión del site existente para publicaciones expresamente autorizadas. Versiones 1, 2 y 3 constan en los checkpoints.
- **Context retrieval:** consultado en la tarea actual para recuperar instrucciones y documentación de continuidad.
- **PDF skill / extracción PDF:** usado en esta tarea para leer el informe Lighthouse proporcionado.
- **Playwright:** inspección visual de referencias y web local; E2E en Chromium.
- **axe-core:** validaciones automatizadas WCAG 2.2 A/AA.
- **Lighthouse:** mediciones locales y lectura de informe remoto aportado.
- **PowerShell, npm, Astro/TypeScript, `rg`, pypdf/Pillow:** inspección, compilación, pruebas, extracción de informe y lectura de dimensiones/pesos de imágenes.
- **Notion:** recuperación de proyecto durante fases previas; checkpoint registra una nota de avance en la guía UX/UI. No se afirma que todos los requisitos de Notion se hayan sincronizado en todas las iteraciones.
- **CUA/navegador:** inspección de referencias visuales en las fases MVP 1.1; las referencias se registraron en capturas y documento Motion.

No consta uso de Serena en la última evaluación Lighthouse ni en la creación de este historial. Tampoco consta una consulta de Context7 para esta tarea. La presencia de skills en el entorno no significa que todas se hayan usado en cada intervención.

## 7. Archivos y artefactos principales

### Código y configuración

- `apps/web/src/content/site.ts` — contenido estructurado de marca/servicios/FAQ/contacto.
- `apps/web/src/layouts/SiteLayout.astro` — estructura HTML, metadatos y reveals progresivos.
- `apps/web/src/pages/index.astro`, `servicios/index.astro`, `servicios/[...slug].astro`, `nosotros/index.astro`, `404.astro`, `robots.txt.ts` — páginas públicas, dos detalles empresariales, 404 y rastreo.
- `apps/web/src/components/SiteHeader.astro`, `SiteFooter.astro`, `BrandMark.astro`, `ContactNote.astro`, `ServiceContactDialog.astro`, `ProvisionalNotice.astro` — componentes comunes.
- `apps/web/src/styles/tokens.css`, `site.css`, `services.css` — paleta, layout, estados, componentes y movimiento.
- `apps/web/public/images/` — logo y activos WebP; se conservaron originales en `docs/info/`.
- `package.json`, `package-lock.json`, `playwright.config.ts`, `tsconfig.json`, `.gitignore`, `.npmrc` — ejecución y validación reproducible.

### Documentación

- `AGENTS.md`, `README.md`, `DESIGN.md`.
- `docs/architecture.md`, `docs/requirements/MVP-01.md`.
- `docs/adr/0001-web-publica-astro-estatico.md`, `0002-motion-public-web.md`, `0003-directorio-servicios.md`, `0004-contacto-propuesto.md`.
- `docs/context/KNOWLEDGE.md`, `docs/context/HANDOFF.md`.
- `docs/design/MOTION.md`, `docs/design-references/INVENTORY.md`, `FOTOS-MVP12.md`.
- `docs/testing/MVP-01.md`.

### Evidencia visual y métricas

- Capturas MVP inicial: `artifacts/mvp1-home-desktop-1440.png`, `mvp1-home-mobile-390.png`.
- Capturas antes/después del movimiento y servicios: `artifacts/mvp1-home-*.png`, `mvp1-home-after-*.png`, `mvp12-servicios-*.png`, `mvp12-detalle-*.png`, `revision-services-loaded-*.png`.
- Recorrido grabado: `artifacts/motion-evidence/home-services.webm`.
- Referencias visuales: `artifacts/references/`.
- Informes Lighthouse locales: `artifacts/lighthouse-home-*.json`, `lighthouse-client-*.json`, `lighthouse-mvp11-after-*.json`, `lighthouse-mvp12-mobile.json`, `lighthouse-mvp13-mobile.json` (varios ignorados por Git, según configuración).
- PDF Lighthouse remoto aportado: `tests/light house.pdf`.

## 8. Estado actual consolidado

- MVP-01 del sitio público está implementado localmente y la demo Sites existente recibió publicación hasta la versión 3, con estado reportado `succeeded`.
- El sitio local continúa en Astro estático. No hay backend, formulario de correo funcional, CRM, panel, CMS, agenda ni persistencia.
- Contacto empresarial es una maqueta; el canal de correo está propuesto, no aprobado/implementado. WhatsApp es un enlace directo pendiente de confirmación comercial del canal.
- No se muestran alegaciones ni sello SEP; la constancia y permiso siguen pendientes de verificación.
- La demo sigue con `noindex` y bloqueada para rastreo; no debe confundirse con producción.
- Último informe Lighthouse aportado: 86/100/77/66 (Performance/Accessibility/Best Practices/SEO); sesión contaminada por extensiones de navegador. La evaluación concluyó optimizar imágenes primero y repetir Lighthouse sin extensiones antes de atribuir scripts/tareas a la app.
- Repositorio local sigue en `main`, sin commits ni remoto conectado; actualmente los archivos están no seguidos. Sin push al GitHub remoto del proyecto.
- La solicitud más reciente autoriza crear solamente este historial Markdown; no amplía el alcance de implementación, publicación ni configuración.

## 9. Registro de este archivo

Se creó `HISTORIAL_DESARROLLO_MAUVA.md` en la raíz autorizada para reunir los hitos del chat y evidencia documental disponible. La creación de este archivo es el único cambio realizado en respuesta a la solicitud actual; el estado de Git fue consultado y no se creó commit.

## 10. Estabilización técnica MVP 1.4 — 2026-12-08

- Solicitud: auditar Git sin push/publicación; retener Lighthouse local/remoto antes/después; optimizar imágenes preservando originales y prioridad LCP; validar 320 px y otros anchos; mantener Motion, noindex, catálogo y privacidad; correr build/E2E/a11y y actualizar documentación/Notion.
- Estado inicial: rama `main`, commit `3e63c16` (`feat: implementa sitio público MVP de MAUVA`). `origin` ya estaba configurado por acción anterior del usuario y apuntaba al mismo HEAD; no se consultó ni alteró remotamente. Había recursos no seguidos (material en `docs/info`, Stylo, PDF Lighthouse, export HTML, imágenes antiguas y artefactos); se preservaron y excluirán del commit.
- Lighthouse se guardó antes de tocar código. Una primera corrida local apuntó por accidente a Astro dev y quedó marcada como inválida. Comparación válida sobre `astro preview`, Chromium 159 limpio y Lighthouse 13.7.0: informes en `artifacts/mvp14/{baseline,after}/`.
- Se generaron variantes 480w/768w para 14 fotos WebP activas y 128/192 para logo PNG/WebP; se integró `srcset`/`sizes` en portada, Nosotros, directorio y detalles empresariales. Hero sigue eager y con `fetchpriority=high`. Fuentes intactas, PNG transparente preservado.
- Bytes de imagen en Lighthouse bajaron 425,924→140,892 (escritorio) y 425,924→193,254 (móvil). Performance local 100 desktop y 98 móvil; Accessibility/Best Practices 100; SEO 66 por `noindex`; CLS/TBT cero. Sites quedó sin cambios y conserva recursos anteriores.
- Playwright detectó el puerto 4321 ocupado por un servidor Astro dev. E2E ahora usa preview separado en localhost:4322, sin detener el servidor existente. Se añadieron guardas responsive y de imágenes/diálogo a 320 px; las 18 mediciones/capturas de inicio, Servicios y detalle NOM-035 no muestran overflow.
- Build correcto; Playwright 19/19; axe sin infracciones automáticas en cinco rutas. Movimiento reducido, teclado, diálogo en ancho estrecho, contenido sin JS y carga responsiva cubiertos. Firefox/WebKit no estaban disponibles; lector de pantalla y métricas de campo no se probaron.
- Resultados en `docs/testing/MVP-14.md`, `DESIGN.md`, `docs/context/KNOWLEDGE.md`, `docs/context/HANDOFF.md` y este historial. Notion recibe una nota factual sin cambiar ADR/propuestas.
- No se inició CRM, no se habilitó formulario, no se hizo push/publicación ni se alteró `noindex`. Se autorizó commit local; su SHA se registra después de crearlo.

## Cierre funcional MVP 1.5 — 2026-12-08

### Solicitud y límites

- El usuario solicitó completar el sitio público con formulario empresarial, arquitectura serverless, correo transaccional, enlaces/mensajes de WhatsApp centralizados, iconografía consistente, evaluación profesional/SEP, solución de pendientes MVP 1.4, pruebas y actualización documental/Notion.
- Límites mantenidos: Astro estático; no iniciar CRM/CMS/panel/agenda/autenticación/base de datos; no desplegar ni hacer push; no activar envío real, no contactar a la responsable, no exponer el buzón ni hacer captura PII real; conservar noindex; no divulgar la constancia ni alegar aval SEP.
- Estado inicial en la raíz autorizada `F:\Proyectos\Pagina psicologia CRM`, rama `main`, HEAD `28a3fb4 perf: estabiliza web y optimiza imágenes`, archivos versionados limpios. No se cambió de checkout. Existían recursos y documentos no seguidos; se preservaron y excluyeron de staging.

### Implementación técnica y funcional

- Astro 7.4.14 continúa generando páginas estáticas. `worker/index.ts` añade `POST /api/consultas-empresariales` same-origin y delega las rutas estáticas al binding `ASSETS` de Cloudflare Workers Static Assets. `wrangler.jsonc` mantiene `CONTACT_MODE=disabled`, API antes de assets y 404 propio.
- Se propone Worker + Static Assets + Resend + Turnstile para staging/producción, sin aprobación global ni configuración de cuentas. `CONTACT_TO` se lee solo desde configuración privada del servidor; no se guarda en código. Remitente fijo y verificado, Reply-To validado, allowlist empresarial, texto/HTML seguros, cuerpo 8 KiB, rate limiting, honeypot, Siteverify, respuestas no-store y error genérico. Sin DB y sin logs de PII.
- `npm run dev:contact` crea una prueba únicamente local: entorno loopback y fixture `@example.test`; simula aceptación, no hace egress, no guarda solicitudes ni avisa al buzón. Live no está disponible desde el build normal. El API de Resend y Turnstile no se probó con credenciales/cuentas reales.
- El formulario selecciona servicio desde el botón, conserva entradas en fallos recuperables, indica carga/error/éxito simulado/aceptación del proveedor, no afirma entrega de bandeja y renueva el token anti-bot sin cambiar el identificador de reintento.
- `apps/web/src/lib/contact-links.ts` centraliza el teléfono y los textos de WhatsApp de los siete contextos autorizados. Navegación sigue como navegación; CTA general/acompañamiento usa WhatsApp; empresas conserva formulario primario; WhatsApp de escuelas/clases queda pendiente de confirmación. No se mandan mensajes automáticamente. El número +52 868 393 0824 requiere confirmación comercial.
- `ArrowIcon.astro` ofrece SVG funcional de trazo propio; iconos flecha/cerrar dejaron símbolos improvisados; FAQ mantiene el signo CSS. No hay biblioteca de iconos en runtime ni logos de terceros.
- Constancia recibida: Constancia de Situación Profesional de dos páginas, con campos de registro y ruta de verificación; no es el título original ni se autenticó externamente su QR/registro. No se divulgaron identificadores. El recurso de logotipo SEP incorpora el Escudo Nacional; no se proporcionó autorización específica para reproducirlo. Se excluyó y no se afirma aval, certificación o patrocinio institucional.

### Correcciones y revisión independiente

- Revisión de seguridad independiente reportó: `application/json` validado solo por prefijo, mock remoto con honeypot respondía aceptación, configuración explícita Turnstile no ejecutaba `render`, token del captcha afectaba la clave de reintento, rate limit tras parsear el cuerpo, y `.dev.vars`/`.wrangler` sin exclusión.
- Se escribieron/revisaron pruebas negativas; antes del arreglo, dos pruebas fallaron de forma reproducible. Se cambiaron los controles para exigir tipo MIME exacto, rechazar mock fuera de loopback antes de leer el body, limitar live antes de parsear, renderizar Turnstile implícitamente y reiniciarlo al fallar, excluir token del fingerprint y excluir variables/estado local de Git. El mensaje de duplicado evita afirmar que el correo ya llegó.
- Wrangler se actualizó de 4.39.0 a 4.172.1 por auditoría de vulnerabilidades; `npm audit` pasó de seis hallazgos altos en la dependencia anterior a cero en el audit completo actual.

### Pruebas y métricas observadas

- `npm run check`: cero errores/avisos/sugerencias. `npm run build`: build estático de seis rutas. `npm run test:unit`: 19/19. `npm run test:e2e -- --workers=1`: 22/22 Chromium, incluyendo links WhatsApp, selección de servicio, reintento estable, fallo de red/proveedor simulado, responsive, movimiento reducido, navegación, JS deshabilitado y revisión axe.
- Responsive: sin overflow en 320, 360, 390, 768, 1024, 1440 px. axe WCAG 2.2 A/AA no detectó violaciones en cinco rutas y diálogo; esta prueba no es certificación. Consola sin errores; las cinco rutas no cargaron recursos externos. Build escaneado sin buzón/secretos/endpoint Resend.
- `npx wrangler deploy --dry-run`: Wrangler 4.172.1 compiló 77 assets; Worker 9.99 KiB (3.18 KiB gzip); salida explícita previa al upload. No es deploy/publicación. `namespace_id=1001` es marcador local y debe revisarse/configurarse antes de usar una cuenta.
- Lighthouse 13.7.0, Headless Chromium 158, `astro preview`, escritorio 1350×940 (RTT40/CPU×1), móvil Moto G Power 2022 412×823 DPR1.75 (RTT150/CPU×4), perfil temporal sin extensiones/background networking. Escritorio 100/100/100/66, LCP561 ms, TBT/CLS0. Móvil en dos corridas: Perf94 y 96, A11y100, BP100, SEO66, LCP2449/2240 ms, CLS0, TBT3/0 ms. Una corrida móvil queda bajo objetivo 95; repetida supera. SEO66 mantiene noindex. Total transferencia móvil +440 B vs MVP1.4 y las imágenes iguales (193254 B); escritorio imágenes iguales (140892 B). Diferencias dentro de la variación de laboratorio; no se atribuye causalidad.
- Una ejecución Lighthouse contra `wrangler dev` dio Perf89/LCP2845 ms; documentada como diagnóstico no comparable al baseline `astro preview`, no presentada como resultado de producción.
- Capturas generadas y revisadas: home desktop 1440, servicios móvil 390, diálogo empresarial desktop y móvil. Grabación Playwright `home-services.webm`. Los artefactos bajo `artifacts/` están excluidos del commit.
- Firefox y WebKit no se instalaron ni ejecutaron; lector de pantalla manual no disponible. No se hizo envío real ni prueba de integración con Cloudflare/Resend.

### Documentación y Notion

- Actualizados: `DESIGN.md`, `README.md`, `docs/architecture.md`, `docs/adr/0004-contacto-propuesto.md` (sigue Propuesto), `docs/context/HANDOFF.md`, `docs/context/KNOWLEDGE.md`, `docs/requirements/MVP-01.md`, iconografía y `docs/testing/MVP-15.md`.
- Notion se consultó antes de añadir notas factuales a PSYWEB-23, PSYWEB-3, PUB/web pública, UX/UI y seguridad/privacidad. Estados de tareas se conservan; PSYWEB-23 no se completa por falta de CRM, PSYWEB-3 sigue pendiente. ADR-004 global CRM/clínico quedó intacto.
- El informe y sus limitaciones están en [`docs/testing/MVP-15.md`](docs/testing/MVP-15.md); capturas/JSON permanecen locales en `artifacts/mvp15/`.

### Estado al cierre de la implementación

- No hay servicio real de contacto activado, proveedor/dominio/secretos configurados o entorno de staging; Sites no se modificó. El sitio sigue en `noindex`.
- Pendiente cliente/legal/operaciones: jurisdicción y responsable, finalidad/base legal, consentimiento y aviso, límites/campos, retención/borrado y derechos, DPA/transferencias, remitente verificado y tracking, proveedor y claves, namespace rate limit, número/canales WhatsApp y confirmación de datos profesionales. No activar live hasta cumplirlo.
- Agente: un security engineer hizo revisión independiente read-only; agente principal integró/corrigió/verificó. Skills: context-retrieval, efficient-model-routing, architecture-decision-records, frontend-design, impeccable, api-design-principles, secrets-management, e2e-testing-patterns, wcag-audit-patterns, verification-before-completion y PDF. Serena se intentó; herramienta falló con TypeError y se navegó mediante `rg`/lecturas focalizadas. Herramientas verificadas: Context7, Notion, npm audit, Playwright/axe/Chromium, Lighthouse y Wrangler dry-run.
- Git: commit local de cierre creado en `main` tras revisar el staging selectivo. Quedaron fuera documentos comerciales, recursos gráficos no seguidos y artefactos; se preservaron intactos. No se conectó remoto, no hubo push ni publicación.
# MVP 1.6 — Identidad corporativa — 2026-12-08

- El cliente descartó totalmente para la web pública logotipo y escudos SEP, referencias a títulos, cédulas, constancias, acreditaciones y respaldo institucional. La instrucción reemplaza el alcance comercial público previo que mantenía esos datos pendientes de verificación; se conserva el registro histórico de aquella decisión en las entradas anteriores. No se creó sección alternativa ni placeholder. Los originales entregados no se eliminaron. Requisitos legales aplicables permanecen como asunto separado.
- Se conservó la presentación visual existente de Nosotros y se incorporaron misión, visión y cuatro valores oficiales sin alterar el contenido. Contenido tipado centralizado en `apps/web/src/content/site.ts`.
- La nueva sección de propósito usa composición de dos columnas en escritorio, apilamiento en móvil, iconos SVG propios y los tokens actuales violeta/lila; los cuatro valores usan cuadrícula editorial abierta. Motion progresivo usa los reveals existentes y mantiene contenido legible sin JavaScript o con movimiento reducido. No se añadió dependencia.
- Implementación: `apps/web/src/content/site.ts`, `apps/web/src/pages/nosotros/index.astro`, `apps/web/src/components/AboutSymbol.astro`, `apps/web/src/styles/site.css`; documentación y evidencia en `docs/testing/MVP-16.md`.
- Validación ejecutada: `npm run check` y build aprobados; unit 19/19; E2E Chromium 23/23 después de reiniciar el servidor local; axe sin violaciones automáticas en cinco rutas; responsive sin overflow en la matriz 320/360/390/768/1024/1440; movimiento reducido y página sin JavaScript verificados. Capturas antes/después de Nosotros en 1440/390 px, revisadas visualmente.
- Lighthouse 13.7.0 / Headless Chrome 158 en la ruta Nosotros: escritorio 100/100/100/66, LCP 0.5 s, CLS 0; móvil final 91/100/100/66, LCP 2.8 s, TBT 20 ms, CLS 0, transferencia 222 KiB. La foto LCP móvil se cambió de lazy a eager/high; LCP mejoró respecto a corridas previas (3.5–3.7 s) pero aún excede el umbral 2.5 s. La optimización restante es pendiente y no bloqueó cambios visuales; revisar en staging.
- Actualizaciones locales y de Notion terminadas; no se publicó demo, no se hizo push ni commit. El formulario real sigue deshabilitado y sus precondiciones se mantienen pendientes.

## MVP 1.7 — Ampliación de servicios y evaluación de contacto — 2026-12-09

- Se amplió la página de Consultoría NOM-035 con introducción, finalidad, riesgos, beneficios potenciales, obligaciones por tamaño de centro, recorrido de acompañamiento identificado como propuesta, FAQ y fuentes oficiales SIDOF/STPS. No se prometen certificaciones ni cumplimiento garantizado.
- Se creó el detalle `servicios/especializados/platicas-gratuitas-escuelas/` con los diez temas del cliente, público escolar adolescente, gratuidad, modalidad presencial, duración aproximada 35–45 minutos y coordinación de fecha. El CTA prepara WhatsApp contextual; el canal permanece sujeto a confirmación comercial. Talleres empresariales conservaron su contenido, sin atribuirle la oferta escolar.
- Se incorporó una imagen distinta de Pexels (foto 37829294, Jessica Olivella) y derivados WebP responsivos; procedencia, licencia y contexto ilustrativo quedaron documentados. No se copió el sitio comercial de referencia. La página consultorianom035.com no pudo cargarse en la herramienta de consulta y no se afirma inspección visual.
- Comparativa de proveedores y PoC mock están documentadas en `docs/testing/MVP-17.md` y ADR local `0004-contacto-propuesto.md`. Web3Forms se recomienda solo como candidato de staging condicionado; Worker + Resend se conserva como alternativa de mejor control. No se creó cuenta, configuró clave ni habilitó envío real.
- Validación final: `npm run check`, build, unit 19/19 y Playwright 26/26 aprobados; axe sin violaciones automáticas detectadas; cero overflow en 320/360/390/768/1024/1440. Pruebas cubren reduced-motion, sin JS, páginas nuevas y formularios mock.
- Capturas revisadas: detalles de NOM y escuelas a 1440/390 px en `artifacts/mvp17/after/`. Lighthouse 13.7 / Chrome 158 / `astro preview`: NOM escritorio 91/100/100/66 (LCP 330 ms, TBT 246 ms, CLS 0), móvil emulado 100/100/100/66 (LCP 1,298 ms, TBT 29 ms, CLS 0). Desktop mostró una tarea larga sin atribución; no se le adjudica causa al código. SEO 66 corresponde a noindex. Reportes JSON y evidencias permanecen locales.
- Lighthouse móvil de pláticas emitió un JSON diagnóstico 80/100/100/66 (LCP 1,289 ms, TBT 880 ms, CLS 0), pero terminó con error de protocolo al capturar; la repetición falló con `NO_FCP`. La medición escolar queda expresamente no concluyente, con style/layout alto y sin scripts cargados, y pendiente de repetición en entorno estable.
- Notion se actualizó con notas factuales en tareas y página de producto; estados PSYWEB-23/PSYWEB-3 no cambiaron y siguen Pendiente. ADR local sigue Propuesto. Git permanece en `main` sin commit, push o publicación; se conservaron cambios y archivos no seguidos preexistentes.

## Publicación de demo MVP 1.7 para revisión — 2026-12-09

- A solicitud expresa del cliente, se actualizó el Site existente (versión 4) en <https://mauva-psychology-demo.maroonpepper64.chatgpt.site/>. Se mantuvo el slug y el acceso público existente.
- Se publicó el build Astro recompilado sin modo mock/live. El formulario quedó `disabled`, el destinatario privado no aparece y no se incluyó API/Worker. Se conservaron `noindex, nofollow` y `Disallow: /`.
- Smoke remoto: Inicio, Servicios, Nosotros, detalles de NOM-035 y talleres, pláticas escolares y `robots.txt` respondieron 200; `/equipo/` respondió 404. Se revisaron los hechos escolares y los tramos NOM en las respuestas HTML.
- Source commit del repositorio interno de Sites: `39ed14024757298a4dccc777a093eef45d9e8d29`; versión 4 terminó con estado `succeeded`. El repo Git local sigue en `main`, HEAD `c655ecd`, con cambios sin confirmar. No hubo push al GitHub MAUVA.
- La URL se mandó a abrir en el panel Codex y quedó en cola. No se hizo Lighthouse ni inspección visual remota después de publicar; los resultados Lighthouse previos siguen como evidencia local y la medición escolar permanece no concluyente.
- Ajuste posterior del catálogo y copy — 2026-12-09: se quitó “Ver temas de las pláticas” de la tarjeta escolar para evitar duplicar el detalle y desacomodar la tarjeta contigua. Los temas permanecen en la página de detalle. Se cambió la descripción de la categoría escolar para presentar servicios aprobados y se retiraron formulaciones que indicaban que el contenido de talleres o el proceso NOM-035 seguían por confirmarse; se mantuvieron los avisos legítimos de privacidad y formulario inactivo. Build aprobado; Playwright focalizado 3/3 y verificación responsive aprobada. Se publicó Sites versión 6 en la URL existente. Smoke HTTP final 200; `noindex`, `Disallow: /`, formulario `disabled` y ausencia del correo privado comprobados. La primera solicitud recibió un 500 transitorio de Cloudflare y el reintento respondió correctamente. Commit `8bb60e7e9bd88b9ed8a9b92622dc0f68550ae9dc` es del repositorio interno de Sites, no del remoto GitHub MAUVA. El repositorio local conserva sus cambios previos sin commit; no se hizo inspección visual remota.
- CTA de clases de apoyo — 2026-12-09: se habilitó “Contactar por WhatsApp” en la tarjeta de “Clases de apoyo psicopedagógico”, con destino y mensaje contextual ya definidos centralmente; no se manda el mensaje automáticamente. Build y Astro/TypeScript aprobados; Playwright focalizado 2/2. Sites versión 7 se publicó en la URL existente y smoke HTTP confirmó botón y mensaje codificado; el correo privado no aparece, el formulario empresarial sigue desactivado y se conserva `noindex`. Commit `658fdf15f74562205d51954360df5000922e3bc2` corresponde al repositorio interno de Sites; no se hizo push al GitHub MAUVA ni commit local.

## Estabilización previa a auditoría VPS — MVP 1.9 — 2026-12-11

- Auditoría completa inicial del lockfile raíz: cuatro paquetes moderados (`astro@7.4.14`, `svgo@4.1.0`, `css-select@6.0.0`, `css-what@7.0.0`) asociados a tres advisories de `css-what` (CVE-2026-141399, CVE-2026-141400, CVE-2026-141401). API separado: cero vulnerabilidades.
- Se rechazó la sugerencia de npm de bajar Astro a 5.15.9 por ser retroceso mayor desde 7. Se aplicó override anidado bajo Astro→SVGO a `css-select@7.0.0` y `css-what@8.1.0`, con pruebas satisfactorias. npm audit completo, producción y API quedaron en cero. El runtime web final es Nginx estático; las dependencias vulnerables anteriores estaban en etapa de compilación.
- Se revisó Git desde `main`/`c655ecd` con `origin/main` dos commits detrás y cambios acumulados MVP 1.6–1.8. Se preservaron cambios y activos preexistentes; se ignoraron materiales de cliente, PDFs, exportación HTML, descargas no requeridas y artefactos. Se prepararon commits locales temáticos, sin push ni modificar historia remota.
- Docker Compose inspeccionado y construido; smoke local con datos sintéticos pasó home/health 200 y contacto 202 `local-mock`. API no publica puerto host, frontend solo loopback. Healthchecks, usuarios no privilegiados, filesystem read-only, límites, reinicio, rotación y secretos externos revisados. El perfil live requiere activación explícita; no se activó.
- Ejecutados: build/typecheck, API 8/8, unitarias 27/27, Playwright/axe 26/26, auditoría de producción/completa, builds de imágenes y Compose smoke. Lighthouse no aplicable al cambio sin interfaz.
- No se accedió al VPS ni se modificó NodeProx/Caddy. Resultado: MAUVA técnicamente preparada para que el administrador empiece la auditoría VPS de solo lectura; aún no para despliegue ni recepción real. PSYWEB-23 y PSYWEB-3 siguen Pendientes. Evidencia: `docs/testing/MVP-19.md`.
