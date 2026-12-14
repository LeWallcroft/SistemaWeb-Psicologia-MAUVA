# MAUVA MVP 2.4 — Auditoría de infraestructura VPS

**Fecha de preparación:** 2026-12-12 (America/Lima)
**Estado actualizado MVP 2.5:** auditor restringido instalado y ejecutado desde Windows con salida correcta el 2026-12-13; el detalle interno del host se mantiene fuera de este repositorio y de Notion.
**Alcance:** lectura únicamente. Este informe no acredita capacidad, seguridad ni disponibilidad del VPS.

## Acceso y evidencia

El checkout inspeccionado fue `F:\Proyectos\Pagina psicologia CRM`, rama `main`, HEAD `ff32d72` antes de los cambios documentales de MVP 2.5. El administrador confirmó la identidad ED25519 exclusiva y el alias `mauva-audit`. Desde este entorno se comprobó `Get-Command ssh` → `C:\Windows\System32\OpenSSH\ssh.exe`, el agente reportó una identidad cargada sin exponer su fingerprint, y `ssh -o BatchMode=yes -o ConnectTimeout=8 mauva-audit` devolvió exactamente `mauva-audit`. Esto confirma autenticación y forced-command, no una auditoría del host. El comando sigue siendo `/usr/bin/id -un`; no se intentó cambiarlo ni solicitar otra orden. No se leyeron claves privadas.

Validación local del artefacto MVP 2.5: Bash de Git for Windows aceptó `bash -n`; invocarlo con argumento fue rechazado con código 64 antes de consultar el host; el hash SHA-256 final está en [`vps-audit-install.md`](../ops/vps-audit-install.md). ShellCheck no está instalado. El script no se ejecutó sin argumentos ni en la máquina local ni en el VPS.

## MVP 2.6 — correcciones del auditor restringido

El script fija `HOME`/PATH, limpia variables de configuración y proxy mediante `env -i`, reinicia Bash sin perfiles bajo timeout global, deshabilita core dumps, cambia el directorio de trabajo a `/`, limita herramientas a binarios root-owned, usa `python3 -I`, requiere un `DOCKER_CONFIG` vacío administrado por root y usa `flock` sobre un archivo root-owned en `/run`. La validación TLS usa comprobación de hostname y falla ante certificados no válidos. Los sondeos HTTPS de Resend/Turnstile son HEAD sin credenciales; demuestran solo TLS/HTTP, nunca autenticación.

Privacidad: el informe ya no revela rangos Docker ni rutas de red; devuelve conteos y estado de solapamiento. Nombres de contenedores/imágenes, direcciones IP, reglas completas, Caddyfile y valores de configuración no se imprimen. Los resultados siguen siendo internos y requieren saneamiento antes de compartirse.

Validación sintética local, en contenedor Ubuntu desechable con red deshabilitada y sin socket Docker montado: `bash -n` aprobado; argumento rechazado con 64; ejecución como UID no privilegiado rechazada con 77; auditor del contenedor reportó Docker/rutas/DNS/TLS/egress no disponibles como desconocidos, y el inventario CIDR no afirmó `no`; bloqueo ocupado rechazó segunda ejecución con 75; la prueba del timeout GNU usado por el wrapper devolvió 124. Estos casos validan rechazo, degradación y primitivas en un contenedor de prueba, no capacidades del VPS ni autenticación de proveedores. ShellCheck no está instalado. `git diff --check` se ejecuta al cerrar.

El nuevo digest y la secuencia final de instalación con `mktemp`, hash previo/posterior, directorios seguros, lock runtime y sudoers opcionalmente fijado a SHA-256 están en [`vps-audit-install.md`](../ops/vps-audit-install.md). No se instaló el script, no se alteró el forced-command vigente y no se guardó salida de infraestructura en Notion/GitHub.

**Estado al cierre de MVP 2.4 (2026-12-12; reemplazado por el addendum MVP 2.5):** no se obtuvieron datos de CPU/RAM/storage, Docker, NodeProx, Caddy, firewall, DNS desde el VPS, systemd, TPM, backups o capacidad. El script estaba pendiente de revisión/instalación por el administrador.

No simular ni inferir resultados. El administrador puede ejecutar el procedimiento de [`vps-audit-readonly.md`](../ops/vps-audit-readonly.md) en una sesión autenticada. Antes de compartirlo, sanear nombres de servicios/usuarios, rutas, IP públicas, nombres internos, reglas, logs y cualquier configuración. El archivo runbook delimita la información mínima a devolver.

## Addendum MVP 2.5 — instalación final y auditoría real (2026-12-13)

El administrador confirmó la instalación del artefacto root-managed, digest, lock, configuración Docker vacía, sudoers de cero argumentos con digest, `restrict` y actualización del forced-command. Se ejecutó desde Codex una sola vez el comando SSH autorizado `ssh -o BatchMode=yes -o StrictHostKeyChecking=yes mauva-audit`; la conexión autenticada terminó con código 0 y el auditor produjo su reporte. No se volvieron a ejecutar comandos SSH. No se incorporan al repositorio inventario de host, red, puertos, consumo, reglas, nombres, rutas ni otros valores internos. El resultado detallado queda bajo custodia administrativa.

El reporte confirmó que el proxy Caddy corre en un contenedor, por lo que la topología local basada en `127.0.0.1:18080` no se acepta como upstream de producción. La conexión externa del equipo de desarrollo resuelve DNS, pero su handshake TLS también falla; no se ha atribuido la causa al edge, al origen, a Caddy, al control de acceso ni a la ruta local. No se deshabilitó la verificación TLS. Procedimiento de diagnóstico acotado y separación de capas: [`MVP-25-infrastructure-consolidation.md`](MVP-25-infrastructure-consolidation.md).

Los resultados de conectividad HTTPS a proveedores solo acreditan conexión TLS/HTTP sin autenticación; no prueban llaves, permisos ni entrega de correo. No se crearon secretos ni se activó contacto. No hubo cambios en Caddy, NodeProx, DNS, firewall, GitHub, GHCR o despliegue.

## Hechos confirmados, no resultados de auditoría

- `mauva.nodeprox.org` fue creado según confirmación del cliente. Su resolución DNS, TLS, ruta de tráfico y protección de acceso aún no están verificadas.
- La arquitectura local incluye web Astro/Nginx, API Fastify independiente y Docker Compose. No implica que el host tenga capacidad disponible.
- Las imágenes MVP 2.3 están remediadas/escaneadas localmente; no se publicó ni probó un digest en GHCR/VPS.
- Caddy podría correr en host o contenedor; su topología efectiva aún no se conoce.
- Puerto `127.0.0.1:18080`, CIDR `172.30.42.0/24`, SSH restringido, runner externo, egress, capacidad de rollback y aislamiento quedan sin validar.
- `CONTACT_MODE=disabled`, noindex y autenticación adicional de staging continúan siendo condiciones. Ninguna clave real se usó o recibió.

## Capacidad y coexistencia

**No medido:** CPU, arquitectura, memoria libre/consumo, espacio e inodos, consumo por contenedor, cuotas/limits, storage Docker, puertos, firewall, egress, rutas/CIDR, proxy, usuarios/grupos y espacio para rollback. No puede concluirse viabilidad de coexistencia con NodeProx.

Como cálculo de planificación local, las imágenes MVP 2.3 suman aproximadamente 378 MB sin comprimir (API 266,310,772 bytes; web 111,285,414 bytes). Mantener además la versión anterior requiere capacidad adicional; reservar **2 GB libres como umbral inicial de planificación para imágenes/rollback**, sujeto a medición de tamaño comprimido y overhead del host. Este valor no es una medición ni aprobación de capacidad.

### Caddy y el upstream

- Si Caddy es servicio del host y el puerto está libre, el patrón previsto `127.0.0.1:18080` podría ser viable después de validar ruta, firewall local y sanitización de `X-Forwarded-*`.
- Si Caddy corre en contenedor, `127.0.0.1` apunta a ese contenedor. No configurar una red compartida ni exponer un puerto en otra interfaz como atajo. Requerirá diseño aprobado que preserve el aislamiento de NodeProx y MAUVA.
- Ninguna de estas condiciones se verificó. Caddy no se modificó.

## Secret Zero — recomendación condicionada, ADR no aprobado

No se puede seleccionar la variante según las capacidades del VPS porque no hay resultados sobre systemd, TPM/vTPM, `/run`, swap, dumps, snapshots, egress o recuperación.

1. **Preferencia si TPM2/vTPM usable y systemd-creds se verifican:** Bitwarden Secrets Manager con credencial de acceso de máquina separada por entorno, alcance read-only mínimo, token cifrado con `systemd-creds` ligado al TPM y provisioner systemd que escriba solo archivos runtime en `/run/mauva-secrets`. Permite recuperación automática tras reboot si TPM/systemd/red/Bitwarden funcionan. Persiste ciphertext del Secret Zero en el host; no es persistencia cero ni protege ante root/kernel/hypervisor comprometido.
2. **Si no hay TPM pero systemd-creds funciona:** no convertir host-key cifrada en elección predeterminada. La host key ofrece una protección de disco más débil y necesita evaluar backup/recuperación. Elegirla solo con aceptación explícita; en otro caso, usar operación manual.
3. **GitHub Actions como bootstrap temporal:** minimiza persistencia en VPS si transmite material solo durante sesión controlada y borra memoria/tmpfs al terminar, pero depende de GitHub, runner, SSH y egress; no es recuperación autónoma después de reboot. Acceso desde runners hosted y restricciones de origen también deben validarse.
4. **Bootstrap manual:** menor persistencia automática y control operativo más directo, pero requiere operador tras reinicios/rotaciones y no permite recuperación autónoma.

**Recomendación de decisión:** preferir Bitwarden + systemd-creds/TPM2 para reinicios automáticos, condicionado a auditoría positiva y aprobación del ADR 0006. Si no se acepta un ciphertext duradero como Secret Zero, la alternativa más prudente es bootstrap manual; GitHub Actions queda para recuperación autorizada, no runtime autónomo. No se creó proveedor, cuenta, token ni secreto.

Para todas las variantes: si el gestor o su red no están disponibles, API/contacto debe permanecer deshabilitada y fallar cerrado. No usar `.env` persistente ni copiar runtime secrets al web, CI de build, imágenes, logs o rollback.

## Configuración GitHub pendiente

Preparar, pero mantener desactivado hasta auditoría/aprobaciones:

- Environments `staging` y `production`; staging solo desde `main`, producción solo con tag protegido `v*` y revisor obligatorio si el plan lo permite.
- Variables de gate documentadas en [`github-actions-setup.md`](../ops/github-actions-setup.md) inicialmente ausentes: `MAUVA_PUBLISH_IMAGES_ENABLED`, `MAUVA_STAGING_DEPLOY_ENABLED`, `MAUVA_PRODUCTION_DEPLOY_ENABLED`.
- Hostname/usuario por ambiente, identidad SSH MAUVA dedicada, pin `known_hosts` verificado por canal independiente y origen de red acotado. No utilizar credencial root ni usuario del grupo Docker.
- No agregar Resend, Turnstile Secret, destinatario ni tokens del Secret Manager a Actions. No usar secreto de producción en staging.
- No autorizar self-hosted runner en el VPS compartido. Mantener `CONTACT_MODE=disabled` y noindex.
- El staging debe tener control de acceso además de noindex y no permitir bypass directo al origen.

No activar gates, crear variables/secretos, cambiar reglas remotas ni lanzar workflow en esta intervención.

## Plan del primer despliegue (posterior y sujeto a autorización)

1. Completar esta auditoría desde el VPS, determinar host/container Caddy, rutas y CIDR no solapados, capacidad, backups y vía de acceso protegida.
2. Resolver el esquema de conectividad Caddy→web y la protección de staging; aprobar proveedor/Secret Zero y legal/privacidad. Mantener contacto disabled.
3. Revisar/ordenar los commits locales y promover cambios por PR; confirmar protection rules, GHCR visibility y digests inmutables. Ejecutar CI remoto sin gates de publish/deploy para comprobarlo.
4. Preparar únicamente stack/usuario MAUVA con aislamiento, límites, read-only, healthchecks y rollback; validar `noindex` y puerta de acceso.
5. Primer deploy staging requiere una autorización separada. Pull de digest exacto ya escaneado, health/smoke por hostname y comprobación de que el endpoint sigue disabled. No tocar/reiniciar NodeProx ni modificar Caddy fuera de una ventana/cambio aprobado.
6. Mantener producción, correo real, Turnstile y recepción de PII bloqueados hasta aprobación específica; PSYWEB-23 y PSYWEB-3 permanecen abiertos.

## Git observado

`git rev-list --left-right --count origin/main...main` devolvió `0 5`: `main` está cinco commits por delante de `origin/main` y ninguno por detrás. Los cinco commits locales son anteriores y ya forman parte de la historia local:

- `28a3fb4` estabilización/rendimiento de la web.
- `c655ecd` integración de contacto MVP 1.5.
- `dae4a95` identidad/servicios MVP 1.6–1.7.
- `5ed30fc` contacto y contenedores VPS.
- `ff32d72` documentación de auditoría Caddy.

El árbol de trabajo tiene modificaciones y no seguidos. Grupos observados: (a) cambios acumulados web/servicios, recursos gráficos, Compose y documentación MVP anteriores; (b) remediación MVP 2.3 en Dockerfiles, Nginx, informes Trivy/SBOM y scripts de escaneo; (c) workflows, scripts de deploy, Compose release y documentación de CI/CD, Secret Zero y seguridad; (d) cambios de runbook/continuidad. Parte de esos archivos comparte historial y no debe clasificarse o stagearse por nombre solamente. En esta intervención se añadieron/actualizaron solo los documentos de auditoría y continuidad MVP 2.4; nada se stageó, confirmó, revirtió ni eliminó.

**Propuesta de commits al consolidar, tras revisar cada diff/licencia:** separar web/activos y contenido ya autorizado; contacto Fastify/Compose; workflows y despliegue; hardening de imágenes/evidencia MVP 2.3; propuesta/runbooks Secret Zero y auditoría MVP 2.4. Usar staging selectivo y conservar todos los recursos del usuario. No hacer push como parte de esta recomendación.

## Decisiones administrativas abiertas

- Ejecutar y compartir el resumen de auditoría saneado, quién fue el ejecutor y cuándo.
- Confirmar Caddy host/contenedor y aceptar un modelo de conectividad aislada.
- Aprobar o rechazar la persistencia cifrada de Secret Zero y seleccionar TPM/host-key/manual según evidencia.
- Aprobar usuario, llave, forced-command, firewall/origen SSH y GHCR access después del análisis de red.
- Definir puerta de acceso staging y comprobar FQDN/TLS/ruta. Mantener noindex y contacto disabled.
- Resolver aviso/retención/responsable antes de cualquier dato real; PSYWEB-23 y PSYWEB-3 continúan abiertos.
