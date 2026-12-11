# MVP-01 — Web pública de presentación

**Estado:** MVP-01 ya implementado. Este cambio actualiza contenido y marca conforme a la entrega de la cliente; revisión visual/comercial pendiente.

## Objetivo

Entregar una web pública rápida, navegable y adaptable a móvil que explique el negocio, sus servicios, profesionales y enfoque cuando esos datos estén confirmados, y ayude al visitante a llegar a un canal de contacto real.

## Incluido

- Inicio, Nosotros, tres categorías de servicios, seis páginas de detalle, preguntas frecuentes, contacto directo por correo/WhatsApp, navegación, pie y página 404.
- Maqueta del diálogo empresarial con servicio preseleccionado, controles deshabilitados y sin captura, transmisión o persistencia.
- Contenido separado del marcado, con campos provisionales explícitos para la información pendiente.
- MVP 1.5 añade únicamente una función serverless preparada para solicitudes empresariales; la configuración normal no recolecta ni transmite datos. El modo de prueba local acepta únicamente datos sintéticos y no es una vía de envío real.
- Metadatos, Open Graph, robots, sitemap condicionado a una URL y permiso explícitos de indexación.
- Diseño mobile-first, semántica HTML, teclado, foco visible, movimiento reducido y comprobaciones automatizadas.

## Excluido

- CMS, administración, CRM, autenticación, agenda/reservas reales, envío o almacenamiento de datos personales, analítica, cookies de marketing, historias clínicas, teleconsulta y pagos.
- Testimonios, precios, estadísticas o resultados terapéuticos sin evidencia autorizada. Por decisión comercial, la web excluye logotipos/escudos SEP, titulaciones, cédulas, constancias, acreditaciones y afirmaciones de respaldo institucional; esto no elimina requisitos legales o verificaciones profesionales que resulten aplicables al negocio.
- Aprobación final de identidad visual para producción. El nombre y logotipo MAUVA fueron entregados por la cliente y ya reemplazaron la identidad provisional inicial.

## Requisitos de aceptación

1. La aplicación funciona localmente y produce una compilación estática.
2. Los recorridos inicio → servicios y detalle → contacto son navegables por ratón y teclado.
3. La web funciona sin JavaScript de cliente para contenido principal y controles esenciales.
4. No se solicitan ni transmiten datos personales; la maqueta de formulario no se puede completar ni enviar.
5. Los detalles empresariales incompletos se identifican como pendientes. La página Nosotros contiene misión, visión y valores oficiales centralizados; no presenta apartados de credenciales o acreditaciones institucionales.
6. Las páginas tienen títulos, descripciones, jerarquía de encabezados, enlaces descriptivos y estados focus/hover/active.
7. Los anchos 360, 390, 768, 1024 y 1440 px no presentan desplazamiento horizontal.
8. El entorno local no indexa la web; robots/sitemap solo se abren cuando se configura explícitamente una URL pública y se activa `PUBLIC_INDEXABLE=true`.
9. No hay errores críticos de TypeScript, compilación, navegación ni consola en las rutas principales.
10. Automatización de accesibilidad complementada por revisión manual; una puntuación automática no se declara como conformidad WCAG.

## Contenido por validar

Exactitud del número de WhatsApp del flyer, términos y aviso de privacidad, alcance/modalidad de talleres empresariales, disponibilidad de servicios y aprobación comercial de la interfaz. Los requisitos legales y verificaciones profesionales aplicables al negocio deben determinarse aparte; no constituyen contenido público de acreditación.
