# MVP 2.0 — Preproducción de Resend

**Fecha de verificación:** 2026-12-11
**Alcance:** auditoría de solo lectura, revisión del adaptador Fastify y validación local. No se habilitó el envío real.

## Resultado

La integración existente puede conservarse para el endpoint `POST /api/consultas-empresariales`: usa `fetch` contra la API REST oficial de Resend, mantiene el destinatario y remitente en configuración del servidor, valida el `Reply-To`, escapa el contenido HTML y añade una clave de idempotencia. No se requiere sustituirla por el SDK ni añadir una dependencia para continuar con la prueba controlada.

La conexión de herramientas MCP de Resend respondió a consultas de lectura. No se creó ni modificó ningún recurso, no se envió correo y no se tocó la configuración global de Codex.

## Estado de Resend observado

- Dominios registrados: 0.
- Plantillas remotas: 0. La plantilla transaccional está compuesta localmente.
- Claves API: el listado devolvió una clave, pero no proporciona permisos, dominio limitado ni evidencia para atribuirla a MAUVA. No se usó.
- Uso agregado de la cuenta al momento de la consulta: 2/100 envíos diarios y 2/3000 mensuales. Es un contador compartido de la cuenta y no permite atribuir esos envíos a MAUVA. Resend contabiliza también los correos de prueba.
- La herramienta disponible no expone una identidad de equipo/cuenta verificable ni el alcance de permisos de la clave. No se infieren.
- No se verificó si el dominio MAUVA ya fue comprado. La consulta de dominios de Resend no encontró un dominio agregado o verificado.
- No se inspeccionaron valores de claves, variables de entorno, ni archivos de secretos.

## Integración local revisada

- `apps/api/src/app.ts` mantiene `CONTACT_MODE=disabled` como valor normal; el endpoint live no está expuesto en esta intervención.
- `apps/api/src/config.ts` carga secretos desde variables o archivos `*_FILE`, exige HTTPS, origen, destinatario/remitente, Turnstile y rangos de proxy para `live`.
- `packages/contact-core/index.ts` envía por `POST https://api.resend.com/emails` con destinatario fijo de configuración, `reply_to` validado, contenido de texto/HTML, timeout de 8 segundos y clave `mauva-business-{submissionId}`. Turnstile se valida en servidor. Errores del proveedor se reducen a un estado genérico.
- El adaptador descarta el cuerpo de respuesta exitoso de Resend: no persiste ni registra el ID del correo. El endpoint informa aceptación del proveedor, no recepción efectiva en una bandeja. No se añadió telemetría en este MVP porque no hubo envío real que registrar.
- No hay reintento automático de envío. Ante fallo, el flujo devuelve error genérico y libera la deduplicación local; un reintento del mismo `submissionId` conserva la clave idempotente de Resend. El ledger local se pierde al reiniciar y no equivale a almacenamiento duradero.
- La plantilla se mantiene en código; no se cargan plantillas remotas ni SDK. El payload no configura explícitamente tracking de aperturas/enlaces; el estado de esos ajustes no puede comprobarse mientras no exista dominio.
- `.env`, `apps/api/.env`, `.secrets` y `apps/api/.secrets` no existían en las rutas revisadas. No se halló una clave privada de Resend disponible para la aplicación en esos archivos. La lectura fue solo de existencia, nunca de contenido.

## Pruebas y límites

- `npm run check:api`: aprobado (TypeScript de la API).
- `npm run test:api`: 8/8 aprobadas; incluye modo deshabilitado, mock local, rechazo de origen/destino manipulado, Turnstile, destinatario fijo, escape HTML, idempotencia, límites de configuración, healthcheck y rate limit.
- Estas pruebas usan respuestas sintéticas; no validan credenciales ni aceptación del proveedor real.
- No se ejecutó Playwright, axe, Lighthouse, build completo ni Docker en esta intervención: no hubo cambios en UI, dependencia o contenedores y las pruebas previas están registradas en `MVP-19.md`.
- No se realizó envío por MCP: el requisito pide ejercitar Fastify. Tampoco se intentó enviar al buzón de la responsable ni a terceros.
- No se realizó envío por Fastify: falta un secreto de aplicación atribuible a MAUVA en la configuración local inspeccionada. La clave del MCP no se puede recuperar ni usar como secreto de aplicación y su permiso no está comprobado.

## Prueba controlada pendiente

Resend documenta que, antes de verificar un dominio, se puede probar con `onboarding@resend.dev` y los destinos de simulación `delivered@resend.dev`, `bounced@resend.dev`, `complained@resend.dev` y `suppressed@resend.dev`. Los mensajes de prueba consumen cuota. Los resultados simulan eventos del proveedor; no prueban entrega a una bandeja real.

Para realizar la prueba solo mediante Fastify se requiere:

1. Aprobación explícita para crear una clave persistente separada de MAUVA con permiso `Sending access`. No usar la clave existente de alcance desconocido.
2. Que una persona administradora coloque el secreto por un canal privado en el archivo externo ya soportado (`RESEND_API_KEY_FILE`); nunca enviarlo por chat, Git o Notion.
3. Ejecutar una instancia Fastify local aislada, sin puerto público, con datos sintéticos, `CONTACT_TO` fijado a un único destino oficial de prueba, remitente `onboarding@resend.dev`, Turnstile de prueba y límites/rate limit activos.
4. Enviar primero a `delivered@resend.dev`; si se autoriza validar fallos, probar de forma separada los demás destinos. Registrar únicamente ID devuelto, estado/evento y fecha, sin payload ni PII.
5. Confirmar recepción real únicamente si se autoriza enviar al correo de la persona administradora; las direcciones de simulación no representan bandejas reales.

No se debe crear dominio, plantilla, buzón, automatización ni recurso de marketing. La clave de producción deberá restringirse al subdominio de envío de MAUVA una vez que exista el dominio propio y esté verificado.

## Pendientes y decisiones

- Dominio propio de MAUVA: su compra/identificador aún no está verificado. Cuando se confirme, proponer un subdominio exclusivo de correo transaccional y validar titularidad antes de preparar registros SPF, DKIM y DMARC.
- La creación de la clave dedicada y cualquier alta de dominio son recursos persistentes y requieren autorización expresa. No se alterará DNS sin aprobación.
- Confirmar remitente/nombre visible, jurisdicción, responsable del tratamiento, aviso aprobado, finalidad, campos permitidos y política de retención antes de habilitar `CONTACT_MODE=live`.
- Confirmar la configuración de tracking antes de la activación.
- PSYWEB-23 y PSYWEB-3 permanecen pendientes; no se cambia su estado.
- Auditoría del VPS de NodeProx pendiente y fuera del alcance ejecutado.

## Estado Git

La verificación comenzó en `main`, `HEAD ff32d72`, rama local 5 commits por delante de `origin/main`. No había cambios rastreados; ya existían 12 archivos gráficos sin seguimiento. Se preservaron. La documentación de este informe y sus referencias de continuidad son los únicos cambios de esta intervención; no se hizo commit ni push.

## Fuentes

- [Configuración oficial de Resend](https://resend.com/setup.md)
- [Correo de prueba de Resend](https://resend.com/docs/dashboard/emails/send-test-emails)
- [Dominios verificados](https://resend.com/docs/dashboard/domains/introduction)
- [API para enviar correo](https://resend.com/docs/api-reference/emails/send-email)
- [MCP oficial de Resend](https://resend.com/docs/mcp-server)
- Skills locales consultadas: `resend` y `email-best-practices`. `resend-cli` y `agent-email-inbox` están instaladas, pero no se ejecutaron; el CLI no era necesario con MCP disponible y no se configuró recepción/inbox.
