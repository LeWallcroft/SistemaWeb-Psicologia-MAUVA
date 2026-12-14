# Instalación administrativa del auditor VPS MAUVA

**Estado:** artefacto corregido para revisión; no instalado. El administrador conserva la sesión SSH administrativa independiente durante todo el cambio. No se modifica el forced-command actual desde Codex.

## Artefacto

Script local: [`infra/audit/vps-audit-readonly.sh`](../../infra/audit/vps-audit-readonly.sh)

SHA-256 actual:

```text
0AEC2F4C23225745C1A142B5B7644AB295C744B01EFED88392192F41C2371F03
```

Recalcularlo después de cualquier cambio. El hash se compara dos veces: en el archivo recibido y en la copia definitiva instalada bajo `/usr/local/sbin`. Revisar el script completo antes de transferirlo.

El script requiere Bash, GNU `timeout`, `flock`, `/usr/bin/env`, `/usr/bin/stat`, Docker CLI/socket y Python 3 para algunos inventarios. Las comprobaciones de herramientas se limitan a binarios root-owned en `/usr/sbin`, `/usr/bin`, `/sbin` o `/bin`, dentro de directorios no modificables por usuarios no autorizados. Los resultados con herramientas ausentes/fallidas se marcan como desconocidos o parciales.

## Transferencia privada y validación de origen

1. En la estación administradora, comprobar el hash local:

```powershell
Get-FileHash -Algorithm SHA256 .\infra\audit\vps-audit-readonly.sh
```

2. Manteniendo abierta una sesión administrativa, crear un directorio de transferencia aleatorio en el home de la cuenta administrativa. Ejecutarlo desde otra sesión SSH administrativa y copiar la ruta que devuelve:

```sh
umask 077
transfer_dir="$(mktemp -d "$HOME/mauva-audit.XXXXXXXX")" || exit 1
chmod 0700 "$transfer_dir" || exit 1
printf '%s\n' "$transfer_dir"
```

Verificar en el VPS con `namei -l "$transfer_dir"` que no haya componentes escribibles por terceros o enlaces inesperados. No usar `/tmp` ni `/var/tmp` como destino predecible.

3. Desde PowerShell, sustituir `RUTA_ALEATORIA_CONFIRMADA` por la ruta exacta observada y transferir mediante el alias administrativo habitual, nunca mediante `mauva-audit`:

```powershell
scp -o StrictHostKeyChecking=yes .\infra\audit\vps-audit-readonly.sh ADMIN_SSH_ALIAS:RUTA_ALEATORIA_CONFIRMADA/vps-audit-readonly.sh
```

4. En la sesión administrativa, comprobar que el directorio es real y privado, que el archivo es regular y no es enlace, fijar modo `0600` y validar propietario y digest:

```sh
test -d "$transfer_dir" && test ! -L "$transfer_dir" || exit 1
test -f "$transfer_dir/vps-audit-readonly.sh" && test ! -L "$transfer_dir/vps-audit-readonly.sh" || exit 1
chmod 0600 "$transfer_dir/vps-audit-readonly.sh"
stat -c '%u:%g %a %F' "$transfer_dir" "$transfer_dir/vps-audit-readonly.sh"
test "$(stat -c '%u' "$transfer_dir")" = "$(id -u)" || exit 1
test "$(stat -c '%a' "$transfer_dir")" = 700 || exit 1
test "$(stat -c '%u' "$transfer_dir/vps-audit-readonly.sh")" = "$(id -u)" || exit 1
test "$(stat -c '%a' "$transfer_dir/vps-audit-readonly.sh")" = 600 || exit 1
sha256sum "$transfer_dir/vps-audit-readonly.sh"
```

El digest debe coincidir exactamente con el SHA-256 local indicado arriba. Ante cualquier discrepancia, enlace, propietario o permiso inesperado: detenerse; no instalar ni cambiar sudoers/SSH.

## Instalación bajo root y comprobación posterior

La ruta final no debe existir ya. Si existe una instalación anterior, detenerse y preparar una sustitución/rollback administrativo separado; no sobrescribirla automáticamente.

```sh
test ! -e /usr/local/sbin/mauva-vps-audit && test ! -L /usr/local/sbin/mauva-vps-audit || exit 1
sudo install -o root -g root -m 0755 -- "$transfer_dir/vps-audit-readonly.sh" /usr/local/sbin/mauva-vps-audit
sudo namei -l /usr/local/sbin/mauva-vps-audit
sudo stat -Lc '%u:%g %a %F' / /usr /usr/local /usr/local/sbin /usr/local/sbin/mauva-vps-audit
sudo sha256sum /usr/local/sbin/mauva-vps-audit
sudo -u mauva-audit test ! -w /usr/local/sbin/mauva-vps-audit
```

Confirmar que el hash instalado coincide con el de origen, que archivo y todos sus directorios superiores son root-owned y que ninguno es modificable por `mauva-audit` ni por grupos/usuarios no autorizados. Revisar ACL si están habilitadas (`getfacl -cp`); no aceptar ACL que permita escritura. El script repite estas comprobaciones para sí mismo y valida los directorios de herramientas.

Preparar las rutas requeridas sin cambiar rutas existentes. Si ya existen, inspeccionar; no cambiar dueño/modo de recursos ajenos:

```sh
if ! sudo test -e /etc/mauva-vps-audit; then sudo install -d -o root -g root -m 0700 /etc/mauva-vps-audit; fi
sudo test -d /etc/mauva-vps-audit && sudo test ! -L /etc/mauva-vps-audit || exit 1
sudo test "$(sudo stat -Lc '%u:%g %a' /etc/mauva-vps-audit)" = '0:0 700' || exit 1
if ! sudo test -e /etc/mauva-vps-audit/docker-config; then sudo install -d -o root -g root -m 0700 /etc/mauva-vps-audit/docker-config; fi
sudo test -d /etc/mauva-vps-audit/docker-config && sudo test ! -L /etc/mauva-vps-audit/docker-config || exit 1
sudo test "$(sudo stat -Lc '%u:%g %a' /etc/mauva-vps-audit/docker-config)" = '0:0 700' || exit 1
sudo test -z "$(sudo find /etc/mauva-vps-audit/docker-config -mindepth 1 -maxdepth 1 -print -quit)" || exit 1
if ! sudo test -e /run/mauva-vps-audit; then sudo install -d -o root -g root -m 0755 /run/mauva-vps-audit; fi
sudo test -d /run/mauva-vps-audit && sudo test ! -L /run/mauva-vps-audit || exit 1
sudo test "$(sudo stat -Lc '%u:%g %a' /run/mauva-vps-audit)" = '0:0 755' || exit 1
if ! sudo test -e /run/mauva-vps-audit/audit.lock; then sudo install -o root -g root -m 0600 /dev/null /run/mauva-vps-audit/audit.lock; fi
sudo test -f /run/mauva-vps-audit/audit.lock && sudo test ! -L /run/mauva-vps-audit/audit.lock || exit 1
sudo test "$(sudo stat -Lc '%u:%g %a' /run/mauva-vps-audit/audit.lock)" = '0:0 600' || exit 1
sudo namei -l /etc/mauva-vps-audit/docker-config /run/mauva-vps-audit/audit.lock
```

`docker-config` debe permanecer vacío, root-owned y modo `0700`; el script usa ese directorio vacío en vez de leer configuración Docker de home. Las instrucciones no cambian permisos de una ruta existente: cualquier discrepancia requiere inspección y decisión administrativa, no un `chmod` automático. El archivo de bloqueo se encuentra en `/run` y desaparece al reiniciar; antes de cada auditoría, el administrador lo recreará con las comprobaciones indicadas si falta. El `flock` modifica únicamente el estado de bloqueo de ese archivo runtime.

## Sudoers restringido por comando y digest

Verificar que sudo instalado admite digest SHA-256 de comandos y la sintaxis de argumento vacío. Un digest fija los bytes del ejecutable autorizado, pero no fija ni valida el intérprete Bash, las herramientas de sistema, el kernel, la configuración SSH ni las dependencias externas. Su seguridad depende también de directorios/archivos root-owned y no escribibles, comprobados arriba y en el script. Todo cambio al script exige nueva revisión, hash, digest sudoers y repetición de pruebas.

Con la sesión administrativa independiente abierta, crear la regla con `visudo`:

```sh
sudo visudo -f /etc/sudoers.d/mauva-vps-audit
```

Contenido exacto, reemplazando el marcador por el SHA-256 final:

```sudoers
Defaults:mauva-audit env_reset
Defaults:mauva-audit secure_path="/usr/sbin:/usr/bin:/sbin:/bin"
Defaults:mauva-audit !setenv
mauva-audit ALL=(root) NOPASSWD: sha256:0AEC2F4C23225745C1A142B5B7644AB295C744B01EFED88392192F41C2371F03 /usr/local/sbin/mauva-vps-audit ""
```

La regla autoriza solo el binario con ese digest y cero argumentos (`""`). No permitir `SETENV`, shell, comandos comodín, Docker general, sudo general ni pertenencia del usuario a `docker`. Verificar que `env_reset` no tenga excepciones `env_keep` para `BASH_ENV`, `ENV`, `HOME`, `PYTHONPATH`, `PYTHONHOME`, `DOCKER_CONFIG`, `DOCKER_CONTEXT` o variables proxy. El script vuelve a ejecutarse con `env -i`, fija `HOME`, limpia variables de configuración, cambia a `/` y usa `python3 -I`.

```sh
sudo chown root:root /etc/sudoers.d/mauva-vps-audit
sudo chmod 0440 /etc/sudoers.d/mauva-vps-audit
sudo visudo -cf /etc/sudoers.d/mauva-vps-audit
sudo visudo -c
sudo -l -U mauva-audit
id -G mauva-audit
```

Detenerse si sudo no admite el digest/sintaxis, si hay permisos adicionales, o si `mauva-audit` pertenece al grupo Docker. No rebajar la regla a permisos generales si el digest no es compatible; detener la instalación y traer la incompatibilidad a revisión.

## Cambio del forced-command (solo administrador)

Codex no realiza este cambio. El administrador debe mantener la sesión administrativa independiente, respaldar root-only la línea actual de la clave, confirmar que es la identidad exclusiva y modificar únicamente su opción `command=`, conservando `restrict`, blob ED25519 y comentario:

```text
restrict,command="/usr/bin/sudo -n -- /usr/local/sbin/mauva-vps-audit" ssh-ed25519 <CONSERVAR_BLOB_PUBLICO_EXISTENTE> <conservar-comentario>
```

No copiar claves públicas/privadas ni el respaldo a Codex/Notion. No quitar `restrict`, no añadir reenvío y no cambiar otras líneas. Validar `sshd -t` si está disponible; no recargar/reiniciar SSH como parte de este procedimiento.

Desde Windows ejecutar solo el forced-command, sin texto de comando remoto:

```powershell
ssh -o BatchMode=yes -o StrictHostKeyChecking=yes mauva-audit
```

La salida debe ser el informe. Si falla, mantener la sesión administrativa independiente y restaurar la línea anterior; no abrir shell ni relajar opciones SSH.

## Privacidad y límites de resultados

El informe imprime recursos agregados, puertos de escucha y el conteo de subredes Docker/rutas y solapamientos frente al CIDR candidato; ya no imprime los rangos CIDR exactos ni las rutas. El administrador puede consultar esos valores exactos en la sesión local solo cuando sean necesarios para decidir la coexistencia. No publicar salida sin revisar. No compartir nombres de servicios/usuarios, IPs, hostpaths, reglas completas, logs ni configuración. Las pruebas HTTPS a Resend, Turnstile, GitHub, GHCR y Bitwarden son `HEAD` sin credenciales ni formularios: solo verifican una respuesta TLS/HTTP, nunca autenticación ni permiso de envío.

El script informa como manuales: Caddyfile y upstream/headers, reglas completas y proveedor de firewall, `authorized_keys`/`sshd` efectivo, snapshots/backups, cifrado de swap, límites de core dump de servicios, acceso de Caddy al loopback, capacidad y coexistencia, políticas de runner/firewall, allowlists de proveedores y cualquier configuración de Secret Zero. “Desconocido”, “fallido” o “parcial” no significa que un recurso esté ausente. No insertar resultados internos en GitHub ni secretos/resultados sensibles en Notion.

## Revocación

Desde la sesión administrativa habitual:

1. Restaurar solo la línea de esta identidad al forced-command previo `/usr/bin/id -un`, manteniendo `restrict`, blob y comentario; preservar otras líneas.
2. Validar sintaxis SSH con `sudo sshd -t` si existe; no recargar SSH por este paso.
3. Retirar la regla exacta `/etc/sudoers.d/mauva-vps-audit`; validar `sudo visudo -c`.
4. Confirmar que la conexión devuelve únicamente `mauva-audit`.
5. Tras confirmar revocación, retirar el ejecutable exacto y las rutas auxiliares que el administrador creó, comprobando cada ruta antes. No borrar directorios compartidos ni modificar NodeProx, Caddy, usuarios/grupos o firewall.

## Comando de auditoría posterior

Después de aprobación, instalación, sudoers digest, lock/config root-owned y cambio administrativo del forced-command:

```powershell
ssh -o BatchMode=yes -o StrictHostKeyChecking=yes mauva-audit
```

El forced-command no debe usarse para enviar texto remoto. La auditoría VPS aún no se ha ejecutado; registrar su salida saneada en [`MVP-24-vps-audit.md`](../testing/MVP-24-vps-audit.md) solo después de revisión administrativa.
