# ADR local 0004 — Recepción de consultas empresariales

- **Estado:** Propuesto; implementación local de prueba. No aceptado para operación ni producción.
- **Fecha:** 2026-12-08.
- **Ámbito:** canal de contacto empresarial de la web pública MAUVA.
- **No confundir con:** ADR-004 global de Notion, propuesta de segregación entre CRM comercial y datos clínicos.

## Contexto y decisión propuesta

Astro conserva el output estático. Para preparar el formulario sin introducir un backend completo se implementó un Worker del mismo origen que sirve `apps/web/dist` como Static Assets y procesa `POST /api/consultas-empresariales`. El modo base `CONTACT_MODE=disabled` responde con `503` antes de leer el cuerpo. `npm run dev:contact` compila una interfaz de prueba y levanta Wrangler local con `CONTACT_MODE=mock`; solo acepta `@example.test`, retorna una aceptación simulada y no hace llamadas externas ni guarda solicitudes.

La propuesta de activación real es Cloudflare Workers + Static Assets, Cloudflare Turnstile para verificación anti-bot y Resend Email API. Esta selección no cambia la arquitectura global aún pendiente de aprobación ni habilita Sites como alojamiento funcional. La demo Sites sigue siendo estática y no se actualiza en esta intervención.

## Contrato funcional preparado

- Aceptar solo `consultoria-nom-035` o `talleres-desarrollo-equipos`; el identificador se fija desde el botón de la ficha.
- Campos: nombre, organización, correo, teléfono opcional, nota institucional opcional, aceptación del aviso/condiciones y honeypot. Se limita el cuerpo a 8 KiB y la nota a 500 caracteres.
- Rechazar campos desconocidos, solicitud cross-origin, servicio no permitido, tipos/campos inválidos, cuerpo sobredimensionado, duplicados y exceso de frecuencia. Respuestas JSON `no-store`, sin reflejar PII ni errores de proveedores.
- El destinatario y el remitente se configuran solo en el Worker; `Reply-To` usa el correo validado; el asunto deriva de la lista de servicios, y el HTML escapa entradas.
- La clave de reintento permanece estable mientras el formulario conserve el mismo payload, incluso al renovar el token de Turnstile. Resend admite `Idempotency-Key` por 24 horas; la memoria local del Worker solo es una mitigación best-effort y no garantiza idempotencia distribuida. El limitador Worker es una mitigación por ubicación, no una garantía de exclusión global.
- Se requiere verificar hostname y acción `enterprise_contact` en Siteverify. La IP no se remite al servicio de verificación ni se escribe en logs.
- Las opciones de seguimiento de Resend deben estar deshabilitadas en el dominio de envío y verificarse en la cuenta antes de habilitar; el contrato actual no solicita píxeles ni enlaces rastreados.

## Servicios y costes consultados

Consulta de documentación oficial a 2026-12-08; verificar de nuevo al activar:

| Servicio | Uso propuesto | Coste y límites relevantes | Estado |
|---|---|---|---|
| Cloudflare Workers Static Assets | Servir el build estático + endpoint same-origin | Free: hasta 100,000 solicitudes Worker/día; plan Paid parte de USD 5/mes. Assets estáticos no generan cargo por solicitud. Workers Free: 10 ms CPU por invocación. | No hay cuenta ni deploy configurado |
| Rate limiting binding | Mitigar spam; 5 intentos/minuto por IP como valor inicial a revisar | Límite local por ubicación PoP y con consistencia eventual; no garantiza límite global exacto. | Namespace de configuración es placeholder; revisar antes de deploy |
| Cloudflare Turnstile | Desafío anti-bot en modo live | Free: hasta 20 widgets por cuenta/organización y desafíos ilimitados. Todo token debe validarse en servidor; tokens expiran a los 300 s. | Claves no creadas |
| Resend Email API | Mensaje transaccional a buzón fijo | Free: 3,000 correos/mes, 100/día, hasta 3 dominios. Retención de contenido anunciada: 30 días en planes Free/Pro/Scale; confirmar el tratamiento y borrado posibles antes de uso. | API key y dominio no configurados |

El dominio de pruebas `onboarding@resend.dev` está limitado a pruebas de la cuenta de Resend y no sirve como remitente público arbitrario. Debe verificarse un dominio remitente controlado por MAUVA; no suplantar la dirección Gmail de contacto como remitente. El buzón de destino no forma parte del bundle ni de archivos versionados.

Referencias oficiales:

- [Cloudflare Workers pricing](https://developers.cloudflare.com/workers/platform/pricing/)
- [Static Assets y billing](https://developers.cloudflare.com/workers/static-assets/billing-and-limitations/)
- [Routing SSG y custom 404](https://developers.cloudflare.com/workers/static-assets/routing/static-site-generation/)
- [Rate limiting binding](https://developers.cloudflare.com/workers/runtime-apis/bindings/rate-limit/)
- [Planes Turnstile](https://developers.cloudflare.com/turnstile/plans/) y [validación server-side](https://developers.cloudflare.com/turnstile/get-started/server-side-validation/)
- [Resend pricing](https://resend.com/pricing), [dominio remitente](https://resend.com/docs/dashboard/domains/introduction), [dominio de pruebas](https://resend.com/docs/knowledge-base/403-error-resend-dev-domain), [idempotencia](https://resend.com/docs/dashboard/emails/idempotency-keys), [privacidad y retención](https://resend.com/security/gdpr)

## Privacidad, seguridad y condiciones previas

PSYWEB-3 continúa pendiente. Antes de aceptar datos reales, la responsable debe aprobar jurisdicción, finalidad y base legal; aviso de privacidad y texto de consentimiento; campos y conservación; atención de derechos; destinatario y personas con acceso; retención/borrado en Worker, Resend y buzón; proveedor/DPA y transferencias aplicables; dominio y tratamiento de Turnstile; y riesgo de información personal o de salud en nota libre. Requiere revisión legal competente para México; el código no constituye validación legal.

En México, la [LFPDPPP](https://www.diputados.gob.mx/LeyesBiblio/pdf/LFPDPPP.pdf) fue consultada como referencia oficial de obligaciones para particulares. Confirmar el texto vigente, responsable del tratamiento y disposiciones aplicables antes de producción. Resend declara retención de contenido de correo por 30 días en sus niveles indicados; el correo también permanece en el buzón según su configuración. Turnstile incorpora tratamiento de datos técnicos antiabuso que debe incluirse en la revisión de privacidad.

La configuración de este repositorio no tiene secretos. Antes de eventual activación, guardar en Cloudflare secrets: `CONTACT_TO` (destinatario fijo privado), `RESEND_API_KEY` y `TURNSTILE_SECRET`; configurar `RESEND_FROM`, `TURNSTILE_HOSTNAME`, `CONTACT_MODE=live`, el binding de rate limit y las URLs públicas aprobadas de términos y privacidad. `PUBLIC_TURNSTILE_SITE_KEY` puede ser pública; no confundirla con el secret. Usar remitente de dominio verificado. Confirmar en Resend que open/click tracking está apagado.

No se habilitó ningún envío real, no hay datos personales de prueba fuera de fixtures `example.test`, no hay base de datos, no se contactó al buzón real y no se publicó el Worker. `PSYWEB-23` permanece parcial: el correo no satisface los criterios de alta idempotente de lead CRM.

## WhatsApp y canales

Número configurado previamente desde material del cliente: `+52 868 393 0824`; confirmación comercial sigue pendiente. Las URLs se construyen en `apps/web/src/lib/contact-links.ts` con textos codificados por servicio. Solo se usan los CTAs autorizados actuales; los canales de pláticas escolares y clases se mantienen inactivos hasta confirmación. Los empresariales conservan el formulario como canal primario y no agregan WhatsApp. Los enlaces abren el chat, no envían mensajes automáticamente.

## SEP e identificación profesional

Se revisó localmente la constancia proporcionada: es una **Constancia de Situación Profesional** de dos páginas, no el documento original de título ni la cédula electrónica. Presenta campos de registro profesional y un mecanismo oficial de verificación por QR/portal; no se transmitieron identificadores a un servicio externo y no se realizó comprobación independiente del QR ni del registro. No se publica nombre, número, folio ni copia.

El archivo de logo SEP incluye el Escudo Nacional. La ley consultada indica que particulares e instituciones necesitan autorización previa de Gobernación para reproducir el Escudo. No se aportó esa autorización específica, por lo que no se integra el logo ni se afirma aval, certificación, patrocinio o afiliación institucional. La constancia se puede validar en el portal oficial por la persona titular antes de acordar una mención textual limitada.

- [SEP: Constancia de Situación Profesional](https://www.gob.mx/sep/prensa/boletin-336-implementa-sep-constancia-de-situacion-profesional-mecanismo-digital-para-consultar-credenciales-de-profesionistas-del-pais)
- [Registro/consulta de cédulas profesionales](https://www.gob.mx/cedulaprofesional)
- [Ley sobre el Escudo, la Bandera y el Himno Nacionales — art. 6](https://portalhcd.diputados.gob.mx/LeyesBiblio/pdf_mov/Ley_sobre_el_Escudo_la_Bandera_y_el_Himno.pdf)

## Consecuencias y pendientes

- Se añade Wrangler 4.172.1 como dependencia de desarrollo para reproducir el hosting/Worker en local; el audit actual reporta cero vulnerabilidades. No se añadió SDK de Resend ni Turnstile.
- El mismo origen evita CORS y conserva la salida estática. La función se ejecuta primero en `/api/*`; rutas restantes delegan al asset binding y la configuración usa `404.html` propia.
- Reintentos y fallos no crean éxito falso. Un `202 provider-accepted` significa aceptación del proveedor, no llegada al inbox.
- La idempotencia local en memoria no persiste tras reinicio/aislamiento. Resend protege reintentos de correo durante su ventana de 24 horas; valorar un mecanismo duradero solo si se aprueba necesidad/alcance, sin añadir base de datos en esta fase.
- Requiere confirmación del cliente: número WhatsApp, canal para escuelas/clases, textos legales, campos/propósito de nota libre, dominio de envío, buzón responsable, retención y permiso de uso del sello.
- Mantener noindex y la demo sin cambios. No desplegar ni activar `CONTACT_MODE=live`.

## Nota de arquitectura MVP 1.8 — 2026-12-11

La propuesta de Workers ya no es la ruta objetivo indicada por el cliente para producción: MAUVA se alojará en el VPS NodeProx con dominio independiente. Esta decisión de alojamiento está confirmada, pero no se accedió al VPS ni se cambió el estado de este ADR. El Worker se conserva como adaptador alternativo histórico. El diseño candidato Node/Fastify y contenedores se registra por separado en [ADR local 0005](0005-contacto-vps-fastify.md); Fastify, topología, CIDR y Caddy siguen pendientes de validación técnica. No confundir este documento con el ADR-004 global de segregación CRM/datos clínicos en Notion.

## Validación de cierre MVP 1.5 — 2026-12-08

- Se añadieron pruebas unitarias con mocks para MIME exacto, rechazo remoto del modo mock, limitación temprana, destinatario fijo, escape HTML, errores de proveedor y ausencia de llamadas externas en mock. Unit 17/17; Playwright 22/22 en Chromium.
- Turnstile usa render implícito en el formulario estático. El token se excluye de la huella de reintento; la UI pide comprobación antes del envío live y renueva el widget ante errores recuperables.
- Las páginas estáticas mantienen cero JavaScript externo propio para enviar correo y el build predeterminado deja deshabilitada la recepción. La simulación solo existe en `npm run dev:contact`.
- Ver [informe de validación MVP 1.5](../testing/MVP-15.md) para Lighthouse, capturas, compatibilidad, artefactos locales y condiciones de ejecución.

## Evaluación de alternativas — MVP 1.7 — 2026-12-09

- **Estado de esta evaluación:** opciones estudiadas; ninguna aprobación ni cambio al estado Propuesto del ADR. No cambiar la distinción con el ADR-004 global de Notion.
- **Criterio:** valorar una primera prueba de formularios en sitio estático sin dominio propio ni backend nuevo, pero sin habilitar captura real hasta que se aprueben privacidad, finalidad, responsable, retención, proveedor y destinatario.
- **Web3Forms:** candidato de baja fricción para una evaluación posterior en staging estático: 250 submissions/mes en Free, endpoint externo y destino asociado a una `access_key` pública (alias, no secreto). La restricción de dominio se ofrece en Pro. La política de privacidad vigente (julio 2026) dice retención máxima de 3 años y menor ajustable, procesamiento con proveedores/subprocesadores y transferencias en varias regiones; su FAQ conserva afirmaciones de almacenamiento/región que no coinciden completamente. Debe solicitarse claridad contractual, configurar retención mínima y probar que Sites permite CORS/POST antes de decidir. No se creó cuenta ni clave.
- **Netlify Forms:** gratuito e ilimitado en planes nuevos por créditos, con filtros Akismet, honeypot y reCAPTCHA; envíos se almacenan en panel y pueden borrarse. Requiere que Netlify inspeccione el HTML durante un deploy. Usarlo implica mover/duplicar hosting de esta demo; no encaja directamente con Sites.
- **Formspree:** AJAX/cross-origin documentado, plan Free de 50 envíos por mes; destino no expuesto al usuario. Guarda envíos hasta eliminación, aunque en Free solo muestra 30 días de historial; su política permite solicitudes de borrado y declara procesamiento en EE. UU. y otros países. Alternativa viable de baja infraestructura, con menor cuota y análisis de transferencia pendiente.
- **Cloudflare Worker + Resend:** se conserva como propuesta con control server-side del destino y credenciales, validación, Turnstile y rate limit. Workers Free ofrece 100,000 requests/día (Workers Paid desde USD 5/mes); Resend Free 3,000 correos/mes (100/día), retiene logs y contenido 30 días en planes comunes y requiere verificar un dominio remitente. Datos de Resend permanecen en EE. UU. Añade operación de cuenta e infraestructura.
- **Recomendación técnica, no aprobada:** Web3Forms para una evaluación futura de baja fricción y solo después de revisar DPA/transferencias, privacidad, retención corta y antispam; Worker + Resend mantiene mejor control para producción. No implementar una segunda ruta directa en el navegador: el formulario sigue usando el contrato `/api/consultas-empresariales`, con modos disabled/mock/live y Worker como adaptador de proveedor. No ejecutar proveedores simultáneos.
- **PoC local:** validar la interfaz existente mediante modo mock Worker y datos sintéticos `@example.test`. No se emite llamada a servicios externos, no se guarda envío y el build normal permanece deshabilitado.
- **Estado de activación:** no hay proveedor elegido; no aceptar datos reales. Requiere jurisdicción/responsable/aviso/finalidad/campos/retención, DPA y transferencias revisadas, destino verificado, política antispam, cuenta y variables autorizadas. No usar Gmail como remitente de Resend ni publicar su dirección.

Fuentes consultadas el 2026-12-09: [Web3Forms pricing](https://web3forms.com/pricing), [Web3Forms privacy](https://web3forms.com/privacy), [Web3Forms key/spam FAQ](https://docs.web3forms.com/getting-started/faq), [Netlify Forms usage/billing](https://docs.netlify.com/manage/forms/usage-and-billing/), [Netlify spam controls](https://docs.netlify.com/manage/forms/spam-filters/), [Netlify submissions/deletion](https://docs.netlify.com/manage/forms/submissions/), [Formspree plans](https://formspree.io/plans/), [Formspree privacy](https://formspree.io/legal/privacy-policy/), [Cloudflare Workers pricing](https://developers.cloudflare.com/workers/platform/pricing/), [Resend pricing](https://resend.com/pricing), [Resend retention/location](https://resend.com/security/gdpr/).

Las respuestas comerciales y la compatibilidad específica con ChatGPT Sites no se comprobaron: la demo no se modificó y no se creó una cuenta de proveedor.
