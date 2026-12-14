# Credenciales MAUVA — procedimiento administrativo único

Decisión definitiva: systemd 255, `systemd-creds --with-key=host` y `LoadCredentialEncrypted`. Bitwarden/bws y GitHub Secrets descartados para runtime. CONTACT_MODE=disabled permanece literal.

## Instalación

1. Revisar y transferir por conexión administrativa habitual únicamente `compose.staging.yaml` y `infra/secrets/` a `/root/mauva-credentials-bundle`. Comprobar SHA-256 origen/destino, propietario root y padres no modificables por terceros. No incluir credenciales ni .env en el bundle. Mantener una sesión administrativa independiente; nunca usar mauva-audit.
2. Confirmar cuatro archivos preexistentes bajo `/etc/mauva-secrets/staging`: `RESEND_API_KEY.cred`, `TURNSTILE_SECRET.cred`, `CONTACT_TO.cred`, `RESEND_FROM.cred`. Directorios root:root 0700 y archivos root:root 0600. Cada blob debe usar clave host y nombre interno exacto sin `.cred`. El instalador rechaza incompletos, enlaces, permisos inseguros, corrupción y nombres incorrectos; no reemplaza ni repara credenciales. No regenerar la clave host.
3. Ejecutar en la sesión administrativa:

```sh
sudo /usr/bin/python3 -I /root/mauva-credentials-bundle/infra/secrets/install.py staging
```

Repetir es idempotente. `production` instala su servicio de secretos aislado, sin desplegar producción. El instalador valida descifrado a `/dev/null`, instala scripts/unidades/Compose, valida con systemd-analyze, habilita y reinicia solo el servicio de secretos seleccionado, y verifica runtime sin mostrar valores. No instala paquetes, reinicia Docker ni altera NodeProx/Caddy/DNS. Si existe una API MAUVA con política Docker restart autónoma, aborta: migrarla requiere ventana explícita para MAUVA.

4. Comprobar sin mostrar valores:

```sh
sudo systemctl is-enabled mauva-secrets@staging.service
sudo systemctl is-active mauva-secrets@staging.service
sudo /usr/bin/python3 -I /usr/local/libexec/mauva-systemd-secrets.py check staging
sudo find /run/mauva-secrets/staging/current/ -maxdepth 1 -type f -printf '%f %u:%g %m\n'
sudo systemctl show mauva-api@staging.service -p Requires -p After -p BindsTo -p PartOf -p LimitCORE
```

Esperado: secrets enabled/active, check código 0 y cuatro archivos 1000:1000 modo 400. Generación root:1000 0750, padres root 0700. Docker resuelve el bind del directorio; dentro del contenedor UID1000 lee el montaje readonly. Ningún otro contenedor recibe ese montaje.

## Cifrado y ubicaciones

Persistencia solo cifrada bajo `/etc/mauva-secrets/{staging,production}`. La clave host la administra systemd; nunca imprimirla, copiarla al repositorio ni regenerarla para corregir un error de descifrado.

Para crear un archivo NUEVO administrativamente, `sudo python3 -I /usr/local/libexec/mauva-seal-credential.py staging RESEND_API_KEY` solicita entrada oculta, cifra mediante stdin con `--with-key=host --name=RESEND_API_KEY` y crea `.cred` con O_EXCL. Rechaza un archivo existente. No se ejecuta durante la instalación; ningún valor se solicita por chat.

LoadCredentialEncrypted autentica/descifra antes de ExecStart. systemd crea su propia copia efímera protegida bajo `/run/credentials`; esto es parte de su mecanismo. El publicador copia únicamente a `/run/mauva-secrets/<entorno>/generation-*` y activa `current` tras validar las cuatro. Ambas ubicaciones deben ser ramfs/tmpfs; la copia para Docker vive exclusivamente bajo `/run/mauva-secrets`. No se afirma que el almacén privado de systemd esté dentro de ese subdirectorio. No crear plaintext en disco, .env, imágenes, Git o logs.

## Orden de arranque

Secretos: oneshot, RemainAfterExit, RuntimeDirectory con limpieza al stop, core=0, filesystem protegido y sin red. API: Requires/After/BindsTo/PartOf al servicio de secretos, dependencia Docker y core=0. Docker restart=no; systemd supervisa Compose foreground y recrea solo API. Sin las cuatro credenciales runtime válidas, el backend no arranca.

El instalador no despliega ni habilita API sorpresivamente. En la futura ventana de staging, el administrador prepara `/etc/mauva/staging/release.json` root:root 0600 con las únicas claves siguientes:

```json
{
  "web_image": "ghcr.io/lewallcroft/mauva-web@sha256:64_HEXADECIMALES",
  "api_image": "ghcr.io/lewallcroft/mauva-api@sha256:64_HEXADECIMALES",
  "proxy_network": "mauva-staging-proxy",
  "private_subnet": "SUBRED_PRIVADA_APROBADA",
  "web_private_ip": "IP_NGINX_APROBADA"
}
```

Son marcadores no ejecutables; no son secretos ni deben contenerlos. Imágenes y red deben existir previamente: no hay pull durante boot. Tras aprobar infraestructura/promoción por digest, activar `systemctl enable --now mauva-api@staging`. El web se despliega por separado en esa ventana. No usar el helper anterior para arrancar API fuera de systemd ni compose.live.yaml. La API conserva modo disabled.

Con ambas unidades habilitadas, reboot del VPS reconstruye runtime desde ciphertext y después inicia API. Sin release.json, se omite API. Production tiene secretos aislados; el wrapper rechaza desplegar stack de producción hasta autorización/configuración del dominio definitivo. Reiniciar Docker aisladamente detiene API por BindsTo; recuperarlo iniciando API con systemctl. No reiniciar Docker como prueba compartida.

Comprobar recuperación administrativa sin reboot: antes de desplegar API, stop/start solo mauva-secrets@staging y repetir check. Reboot real exige ventana administrativa por NodeProx y verificación posterior de sitios, API/health/disabled; no se ejecutó desde Codex.

## Rotación y revocación

1. Preparar las cuatro candidatas `.cred.next` con el helper `mauva-seal-credential.py staging NOMBRE --next`. Entrada oculta, nombre interno exacto; rechaza candidatos existentes. Para valores no modificados puede copiarse ciphertext a un `.next` inexistente mediante `cp --no-clobber`, manteniendo root:root 0600.
2. Ejecutar `sudo python3 -I /usr/local/libexec/mauva-systemd-secrets.py rotate staging`. Usa flock, detiene API/secretos, valida todas las candidatas sin imprimir, mueve ciphertexts antiguos a backup privado `encrypted-backup-*` y coloca los nuevos por rename. Ningún ciphertext anterior se destruye. Inicia/verifica secretos; inicia API solo si estaba activa antes. Ante fallo permanece detenida.
3. Interrupción entre renames puede dejar conjunto incompleto: falla cerrado. Recuperar administrativamente el conjunto completo desde backup, preservando candidatos fallidos. No restaurar parcialmente ni imprimir valores. No borrar backups automáticamente. El bind antiguo necesita recreación; el helper detiene/recrea API.
4. `sudo python3 -I /usr/local/libexec/mauva-systemd-secrets.py revoke staging` crea REVOKED, detiene API/secretos y systemd retira RuntimeDirectory. Conserva ciphertexts; REVOKED impide nuevos arranques incluso tras reboot. Recuperación exige retirar expresamente el marcador después de corregir la causa, iniciar/check secretos y arrancar API. Revocar una clave en Resend/Turnstile requiere acción administrativa separada en su panel; no se realizaron llamadas externas.

## Riesgo aceptado y respaldos

Root o una copia completa de disco con la clave host pueden descifrar los blobs. No se requiere TPM. Tratar snapshots completos como copias de todos los secretos. Proteger backups con cifrado independiente, custodia de clave separada del servidor, permisos mínimos, retención limitada y pruebas de restauración aisladas. Excluir `/run`, memoria y core dumps. Perder la clave host sin respaldo exige reaprovisionar y cifrar nuevamente. Revisar swap antes de activarlo, privilegios Docker/root y acceso al almacenamiento de snapshots. Nunca enviar host key a Git/Notion/Actions/imágenes.

## Evidencia y límites

Pruebas sintéticas Linux/systemd255 sin red ni socket Docker: cifrado real/nombres/corrupción, UID1000/0400, rechazo UID1001/escritura, instalación idempotente en staging/production con controlador systemctl simulado, rotación, revocación y reconstrucción runtime. systemd-analyze verify valida unidades instaladas. No valida PID1/reboot real, Docker del VPS ni secretos reales; las comprobaciones administrativas completan esa validación.

Fuentes: [systemd-creds 255](https://www.freedesktop.org/software/systemd/man/255/systemd-creds.html), [LoadCredentialEncrypted](https://www.freedesktop.org/software/systemd/man/255/systemd.exec.html).
