> Procedimiento vigente: [systemd-creds host](systemd-credentials.md). Bitwarden/bws y GitHub Secrets descartados para runtime. El contenido anterior se conserva como historial y no debe ejecutarse.

# Respuesta a exposición de secretos — MAUVA

**Estado:** runbook propuesto; no sustituye respuesta contractual/legal. Una sospecha se trata como exposición hasta demostrar lo contrario.

## 1. Contener

1. Registrar hora, sistema, tipo de secreto y superficie probable sin copiar el valor. Limitar el caso a MAUVA salvo evidencia de acceso compartido.
2. Si la key puede usarse, revocarla desde el proveedor autorizado; generar credencial nueva solo después de verificar actor y destino. Para exposición activa priorizar revocación inmediata sobre continuidad.
3. Mantener `CONTACT_MODE=disabled` y bloquear únicamente API MAUVA si no se puede asegurar. No detener/modificar NodeProx.
4. Restringir temporalmente identidad de máquina/proyecto o egress cuando proceda, preservando logs de auditoría. No limpiar historial, logs ni imágenes antes de conservar evidencia apropiada.

## 2. Investigar y evaluar alcance

- Identificar familia: Resend, Turnstile, bootstrap manager, DNS, GitHub, SSH/Docker, secret file o memoria/core dump.
- Revisar eventos de acceso/creación/rotación/revocación del manager, Resend, Turnstile, GitHub/VPS y logs sanitizados dentro de la ventana afectada.
- Inspeccionar commits/refs, artefactos, imágenes, workflow, build cache, registry, backup y conversación externa con los mínimos permisos. No reenviar secretos a scanners externos sin autorización.
- Si hubo exposición Git, asumir que clones, forks y refs pueden conservarla. Rotar primero. No usar `filter-branch`, `reset --hard`, force push ni reescribir historia automáticamente; requiere investigación, autorización y coordinación remota.
- Determinar si se pudo acceder a datos empresariales/personales, a otros proyectos o a host/NodeProx. Escalar obligaciones legales según jurisdicción y aviso, aún pendientes de definición.

## 3. Erradicar y recuperar

1. Crear identidad/keys nuevas y de alcance mínimo. Separar MAUVA del permiso culpable; deshabilitar credencial compartida.
2. Actualizar el gestor y provisionar a tmpfs con procedimiento aprobado; validar con pruebas sintéticas y confirmar que la versión anterior no autentica.
3. Recrear únicamente la API MAUVA. Mantener la web/endpoint disabled hasta validación y autorización legal de activación.
4. Limpiar el artefacto expuesto solo después de rotar y preservar evidencia; limpiar cache/registry/bundles/backups según propietario/proveedor. Verificar que no se republique.
5. Confirmar ausencia en logs, filesystem, imágenes/build cache y configuración con scanner seguro. Registrar cobertura y falsos positivos; un resultado vacío no certifica ausencia total.

## 4. Notificación/aprendizaje

- Informar al responsable del tratamiento, administradores del proveedor y titular del sistema según el procedimiento aprobado.
- Determinar obligaciones de notificación a titulares/autoridad después de confirmar jurisdicción y asesoría legal.
- Registrar timeline, causa raíz, blast radius, accesos, rotaciones, verificaciones y acciones pendientes; redactar secretos y PII.
- Actualizar el modelo de amenaza, políticas y pruebas. La exposición en un chat implica revocar de inmediato; nunca volver a pegar la credencial para confirmar.

## Contactos/recuperación todavía por definir

El propietario de cada cuenta (Bitwarden/Infisical, VPS, Resend, Cloudflare y GitHub), segundo administrador break-glass, canal de incidente, retención de logs, RTO para cierre de contacto, jurisdicción y asesor legal deben quedar asignados antes de producción. No registrar valores de recuperación en esta página.
