# MVP 1.7 — servicios ampliados y contacto

**Fecha:** 2026-12-09
**Estado:** implementación local validada; después se publicó la demo existente para revisión el 2026-12-09. No hubo envío real ni publicación de producción.

## Alcance verificado

- `apps/web/src/pages/servicios/empresariales/consultoria-nom-035/` conserva la ruta de detalle existente y muestra finalidad, alcance, factores, beneficios potenciales, obligaciones por tamaño, proceso marcado como propuesta, FAQ y referencias oficiales.
- Nueva ruta `/servicios/especializados/platicas-gratuitas-escuelas/`; la ficha del catálogo enlaza a ella.
- Los diez temas, duración de 35–45 minutos, modalidad presencial, gratuidad y público de instituciones educativas/comunidades adolescentes se centralizan en `apps/web/src/content/site.ts`.
- WhatsApp abre un mensaje contextual precargado; la persona decide si lo envía. La confirmación comercial de ese canal sigue pendiente.
- Las páginas de talleres empresariales y el Worker no se sustituyeron.

## Contenido normativo

La NOM-035-STPS-2018 distingue obligaciones de centros de hasta 15 personas trabajadoras, de 16 a 50 y de más de 50. Para 16–50 se identifican y analizan los factores con participación de todas las personas; para más de 50 también se evalúa el entorno organizacional y la norma admite una muestra representativa conforme a sus condiciones. La página es un resumen informativo, no asesoría jurídica, certificación ni garantía de cumplimiento. El proceso comercial se rotula como propuesta y sujeto a confirmación de MAUVA.

Fuentes: [NOM-035-STPS-2018 en SIDOF](https://sidof.segob.gob.mx/notas/docFuente/5541828), [STPS: obligaciones de los patrones](https://www.gob.mx/stps/nom035/articulos/obligaciones-de-los-patrones).

La página comercial de referencia `consultorianom035.com/consultoria-nom035/` no pudo abrirse mediante la herramienta de consulta en esta intervención. Se tomó únicamente como referencia solicitada y no se afirma una inspección visual; no se reutilizaron sus textos, identidad, imágenes ni metodología.

## Imagen añadida

`docs/design-references/descargas/platicas-escolares-pexels-original.jpg` es la copia de referencia Pexels foto 37829294, por Jessica Olivella, 4272×2848, Pexels License. La fotografía muestra una conversación de aula; es ilustrativa y no sugiere afiliación de esa escuela con MAUVA. Derivados 480/768/1100 px: **16,442 / 31,392 / 55,406 bytes** WebP. Se entrega `srcset`/`sizes`; el original queda fuera de la ruta pública.

## Comparativa de recepción de consultas

Consulta de fuentes oficiales vigentes: 2026-12-09. Los planes y políticas cambian; revalidar antes de activar.

| Alternativa | Sitio estático / costos y límites | Correo y exposición | Antispam, datos y adecuación |
|---|---|---|---|
| **Web3Forms** | Diseñado para sitios estáticos; free 250 envíos/mes; no requiere dominio propio ni backend. | Envía a correo previamente asociado/verificado; la `access_key` es pública y funciona como alias del destino, no como secreto; no poner el correo destino en el bundle. | hCaptcha/honeypot y otras opciones; restricción de dominios solo Pro. La política vigente declara retención hasta 3 años, reducible desde 7 días, y procesamiento con infraestructura/subprocesadores en varias regiones; su FAQ tiene afirmaciones distintas sobre almacenamiento y región. Exige revisar DPA, retención efectiva, borrado y transferencias. **Mejor candidato para evaluación de staging sin dominio**, todavía no aprobado ni integrado en modo real. |
| **Netlify Forms** | Formularios estáticos detectados al desplegar; para cuentas con billing por créditos, envíos gratuitos e ilimitados; en cuentas legacy el consumo puede tener cuotas/cargos. | Notificaciones pueden llegar a un correo externo verificado; correo no se coloca en HTML. | Akismet, honeypot o reCAPTCHA; submissions quedan en dashboard y se pueden eliminar desde UI/API. Compatible con Astro estático desplegado en Netlify, pero requiere alojar/migrar este sitio allí; no funciona como integración de Sites. |
| **Formspree** | Endpoint AJAX funciona desde sitios estáticos y cross-origin; Free: 50 envíos/mes; Personal publicado a USD 15/mes o USD 120/año, 200/mes. | El identificador de formulario es público; el destino se configura en cuenta y puede permanecer fuera del HTML. Notifica por email. | Restricción de dominio y protección anti-spam disponibles. Los envíos se almacenan hasta borrado; el plan Free muestra 30 días de historial. Su política declara uso en EE. UU. y otros países y permite solicitar borrado. Más simple que un backend, con menor cuota gratuita y el mismo análisis de proveedor externo. |
| **Cloudflare Worker + Resend (actual)** | Worker Free: 100,000 solicitudes/día, 10 ms CPU por invocación; Static Assets no se factura como requests de Worker. Plan Workers Paid desde USD 5/mes. | Destino, sender y API key quedan del lado servidor; Resend Free 3,000 emails/mes, máximo 100/día. Para envío real requiere dominio remitente verificado; Gmail de la responsable no debe usarse como sender suplantado. | Control propio de validación, allowlist, Turnstile y limitación, pero requiere cuenta/configuración y hosting compatible. Resend almacena datos en EE. UU.; retiene emails/logs 30 días en planes comunes; borrar un email concreto antes requiere soporte. **Mejor control para producción**, con más trabajo y necesidad de dominio de envío. |

### Recomendación y decisión

Para una primera evaluación futura sin comprar dominio ni crear un backend, Web3Forms es el candidato de menor fricción, **sujeto a** aprobar proveedor, aviso, campos, responsable, finalidad, retención corta (idealmente 7 días), DPA, transferencias internacionales, entrega al buzón y controles anti-spam. La clave pública no revela directamente el correo, pero permite que terceros intenten usar el alias; domain restriction no está incluido en Free. Sites no se ha probado como host de formularios ni se conoce si su CSP/red de salida permite la llamada, así que esa compatibilidad es una hipótesis hasta un preview controlado.

Para operar con solicitudes reales, el Worker + Resend conserva mejor el control del destino y del servidor, una vez exista dominio remitente, configuración aprobada y requisitos legales. No se seleccionó ni aprobó proveedor en esta intervención.

La prueba de concepto ejecutada es local y usa el modo mock existente del Worker con datos `@example.test`; no hace fetch a Web3Forms, no contacta Gmail y no guarda consultas. El formulario sigue deshabilitado en el build normal.

## Pruebas y evidencias

- Comprobación Astro/TypeScript: `npm run check` — **0 errores, 0 warnings, 0 hints** tras corregir el frontmatter Astro de la ruta escolar.
- `npm run build`: aprobado; Astro genera la página dedicada de pláticas escolares y los detalles existentes.
- `npm run test:unit`: 19/19 aprobadas. `npm run test:e2e`: 26/26 aprobadas en Chromium, incluyendo pláticas, obligaciones NOM, selección de servicio, WhatsApp, navegación, formularios mock, reduced motion, JS deshabilitado, responsive y axe.
- Axe WCAG 2.2 A/AA: cero violaciones automatizadas en inicio, Nosotros, catálogo, los dos detalles empresariales, pláticas escolares y diálogo de contacto. No equivale a certificación WCAG.
- Responsive Playwright: sin overflow horizontal a 320, 360, 390, 768, 1024 y 1440 px para las rutas públicas incluidas.
- Capturas revisadas: `artifacts/mvp17/after/nom035-desktop.png`, `nom035-390.png`, `platicas-escolares-desktop.png`, `platicas-escolares-390.png`. La página escolar apila imagen y texto en móvil, conserva los diez temas y presenta las condiciones comerciales sin esconderlas.
- Lighthouse 13.7.0 / Chrome 158, `astro preview` en `127.0.0.1:4323`, perfil limpio temporal, throttling simulado por Lighthouse y sin extensiones. NOM desktop: Performance 91, Accessibility 100, Best Practices 100, SEO 66, LCP 330 ms, TBT 246 ms, CLS 0. NOM mobile (perfil emulado Moto G Power 2022): 100/100/100/66, LCP 1,298 ms, TBT 29 ms, CLS 0. SEO 66 conserva el noindex intencional. El resultado desktop quedó bajo el objetivo anterior de 95; el trace reportó 304 ms como tarea sin atribución y no permite responsabilizar al código. No se cambiaron métricas artificialmente. JSON local en `artifacts/mvp17/after/lighthouse-nom035-{desktop,mobile}.json`.
- La ruta escolar generó un resultado de diagnóstico móvil 80/100/100/66 (LCP 1,289 ms, TBT 880 ms, CLS 0), pero Lighthouse terminó con error de protocolo al recopilar la captura. La repetición falló antes de FCP (`NO_FCP`), así que esos valores no se consideran una medición confirmada ni un quality gate aprobado. No hubo scripts descargados; el diagnóstico concentra tiempo en style/layout. Revisar en una corrida controlada adicional antes de atribuir una regresión o cambiar CSS. Se conservan ambos JSON locales con la limitación explícita.
- No se ejecutaron solicitudes a endpoints de proveedores.

## Límites y activación

No se recibieron credenciales, configuración de Sites ni aprobación legal/comercial. Antes de live: confirmar jurisdicción y responsable; aprobar aviso, finalidad y campos; aceptar proveedor y DPA/transferencias; fijar retención y borrado; verificar destino, controles anti-spam y política de abuso; y probar con entorno autorizado sin datos sensibles. No usar el formulario para solicitar motivos psicológicos, diagnósticos, información de salud o información identificable de menores.

## Publicación en Sites para revisión

- Site existente, versión 4: <https://mauva-psychology-demo.maroonpepper64.chatgpt.site/>. Se conservó el slug y la audiencia pública.
- El build publicado tiene `data-contact-mode="disabled"`; no expone el buzón y no incluye Worker/API de recepción. `robots.txt` mantiene `Disallow: /` y todas las páginas verificadas conservan `noindex, nofollow`.
- Smoke remoto: Inicio, Servicios, Nosotros, Consultoría NOM-035, Talleres, Pláticas escolares y `robots.txt` devolvieron 200; `/equipo/` devolvió 404. Se verificaron hechos escolares y tramos de obligaciones NOM en el HTML servido.
- Source commit interno del Site: `39ed14024757298a4dccc777a093eef45d9e8d29`. No se modificó el remoto GitHub MAUVA; HEAD del repo local sigue en `c655ecd` con cambios pendientes.
- La publicación se confirmó por respuesta de Sites y smoke HTTP. No se realizó inspección visual remota en navegador después del despliegue.

## Corrección posterior del catálogo — 2026-12-09

- Se retiró la lista desplegable de temas de la tarjeta de pláticas; el detalle dedicado conserva los diez temas. Se actualizaron las descripciones de servicios y el proceso NOM-035 para reflejar la aprobación del cliente, conservando solo avisos operativos ciertos sobre el formulario desactivado.
- `npm run build`: aprobado, Astro y TypeScript sin errores, warnings ni hints.
- Playwright focalizado en catálogo, detalles empresariales y formulario: 3/3 aprobado. La comprobación responsive incluida pasó sin overflow para 320, 360, 390, 768, 1024 y 1440 px.
- Sites versión 6 desplegada en la URL existente. Smoke HTTP final 200 en Servicios, NOM-035, Talleres y `robots.txt`; el HTML confirma desaparición del acordeón y textos pendientes, conserva `noindex`, modo de formulario `disabled` y no expone el buzón. `robots.txt` conserva `Disallow: /`.
- No se repitieron axe, Lighthouse ni inspección visual remota para este cambio acotado.

## Contacto para clases de apoyo — 2026-12-09

- La tarjeta usa el mensaje contextual ya definido para clases de apoyo y enlaza al número WhatsApp centralizado. El visitante decide si envía el mensaje.
- Playwright focalizado: 2/2. Build Astro/TypeScript aprobado; salida de publicación verificada con el modo de contacto empresarial `disabled`.
- Demo Sites versión 7: Servicios y detalle NOM-035 respondieron 200; se confirmó botón, destino `wa.me`, mensaje codificado, ausencia del buzón privado, formulario desactivado y `noindex`.
