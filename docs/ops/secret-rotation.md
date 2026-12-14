> Procedimiento vigente: [systemd-creds host](systemd-credentials.md). Bitwarden/bws y GitHub Secrets descartados para runtime. El contenido anterior se conserva como historial y no debe ejecutarse.

# Rotación y revocación — secretos MAUVA

**Estado:** procedimiento propuesto. Ejecutar solo con aprobación y en una ventana de MAUVA; no reiniciar NodeProx.

## Inventario/propietarios

Mantener en el gestor metadatos no secretos: servicio, entorno, propietario, fecha de creación, último uso, fecha de rotación, scope y runbook. Secretos: `RESEND_API_KEY`, `TURNSTILE_SECRET`, `CONTACT_TO`, `RESEND_FROM`, y credencial de bootstrap separada. La Site Key pública Turnstile no se trata como secreto.

| Credencial | Responsable | Frecuencia/práctica |
|---|---|---|
| Resend API key `Sending access` | Administrador MAUVA/Resend | Rotar al cambiar responsable, scope/dominio o por sospecha; crear nueva key con scope mínimo, probar y luego revocar la anterior. No fijar calendario arbitrario si proveedor/historial justifica otro. |
| Turnstile secret | Administrador MAUVA/Cloudflare | Una clave/widget por entorno; rotar después de exposición o cambio de dominio. Mantener Site Key pública y server secret separadas. |
| Credencial bootstrap del gestor | Administrador del gestor + VPS | Preferir OIDC; si es estática, TTL, uso/IP limitados, TPM-bound systemd credential o bootstrap manual. Rotar al cambiar identidad/host y comprobar renewal. |
| Credenciales administrativas | Propietario humano | MFA, identidades individuales, uso temporal, recuperación offline controlada. Nunca incluir en runtime. |

## Rotación normal con solapamiento

1. Confirmar que el proveedor permite una segunda credencial; crear versión nueva con permiso mínimo y scope correcto, sin eliminar anterior.
2. Guardarla en manager y comprobar metadata/versión, no copiar el valor a ticket/log/chat.
3. Provisionar nueva versión a un directorio diferente en `/run/mauva-secrets/<version>` con ownership/permisos verificados. No sobreescribir parcialmente archivos que puede leer el proceso.
4. Ejecutar smoke sintético offline/mock o test sink autorizado. No enviar PII ni correo a buzón real; esta prueba no activa el endpoint público.
5. Recrear solo el servicio API MAUVA para volver a montar el archivo nuevo (`docker compose up -d --no-deps --force-recreate api` solo tras aprobación/runbook validado). Verificar healthcheck, configuración y error logs sanitizados. Fastify no tiene hot reload de secretos probado.
6. Confirmar que la clave nueva autenticó mediante prueba del proveedor apropiada. No confundir `202 provider-accepted` con entrega real.
7. Revocar clave anterior y anotar versión/hora/operador/resultado sin valor del secreto. Borrar solo versiones efímeras; no manipular recursos NodeProx.

## Proveedor sin solapamiento

Planear una ventana MAU. Tener acceso administrativo de recuperación, mantener `CONTACT_MODE=disabled` durante preparación, actualizar el valor del manager, recrear API, ejecutar comprobación de salud y prueba controlada. Si falla, no activar contacto: restaurar la versión anterior solo si continúa válida; si no, mantener el endpoint cerrado y emitir credencial nueva. No dejar credenciales anteriores en archivos persistentes.

## Revocación y confirmación

- Revocar token del gestor para identidad de host y token(s) API afectados.
- Detener solo el runtime MAUVA, limpiar `/run/mauva-secrets`, impedir reintento/autorestart con secreto revocado y comprobar cierre; no borrar logs de auditoría.
- Rotar credenciales relacionadas que compartieran permisos; no rotar NodeProx por defecto.
- Auditar eventos de manager, Resend, Turnstile, VPS y GitHub para uso sospechoso. Mantener IDs y ventanas temporales, nunca valores.
- Reaprovisionar con credenciales nuevas y comprobar permisos/uso antes de habilitar la aplicación.

## Evidencia mínima

Fecha, identidad operadora, nombres de secretos, versión anterior/nueva no secreta, aprobación, servicio MAUVA reiniciado, healthcheck, resultado del smoke, revocación y confirmación de cleanup. No registrar destinatarios/mensajes ni PII de test.
