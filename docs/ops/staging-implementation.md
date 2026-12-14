> Procedimiento vigente: [systemd-creds host](systemd-credentials.md). Bitwarden/bws y GitHub Secrets descartados para runtime. El contenido anterior se conserva como historial y no debe ejecutarse.

# MVP 2.6 — staging, integración administrativa y secretos

Preparación local autorizada el 2026-12-13. No autoriza instalar o desplegar. CONTACT_MODE=disabled literal, noindex y control de acceso previo. No usar compose.live.yaml. No introducir credenciales en staging inicial.

## Artefactos

- compose.staging.yaml: standalone; imágenes por variables, proxy externo dedicado, privada interna, egreso API; sin puertos host; límites 0.25/128 MiB y 0.50/384 MiB; core=0, rootfs read-only, usuarios 101/1000, logs y reinicio acotados. Hereda healthchecks de imágenes aprobadas. La red egress permite salida general: no es filtro HTTPS; una allowlist requiere política host adicional aprobada.
- compose.runtime-secrets.yaml: opcional, solo prueba de lectura; bind de generación en RAM readonly y cuatro variables _FILE. No activa live. Producción requiere overlay independiente y revisión de privacidad.
- infra/secrets/bootstrap.py: CLI manual root, token oculto de terminal, entorno mínimo, bws en ruta root-owned, timeout, tmpfs obligatorio, generaciones y cambio atómico de current; no token en argumentos ni disco. Python no garantiza borrado físico de strings en memoria; root/kernel pueden leer memoria. No usar tracing, grabación de terminal o dumps.
- infra/secrets/mauva-secrets.tmpfiles: crea carpetas efímeras al reboot. No arranca provisión automáticamente.
- scripts/deploy/promote-staging.sh: promoción administrativa exclusiva de staging por SHA/digests, lock, pull previo, healthcheck, modo disabled y restauración del digest actual ante fallo; en primer fallo sin release previa detiene solo MAUVA.

## Bitwarden — pasos del administrador, sin valores en documentación

1. Elegir región US (vault.bitwarden.com) o EU (vault.bitwarden.eu) ANTES de crear organización. Confirmar jurisdicción/DPA/transferencias/retención y dos administradores con MFA y recuperación. No se presume suscripción.
2. Crear organización desde el panel oficial y habilitar Secrets Manager. Revisar planes: Free admite hasta 2 usuarios, 3 proyectos y 3 machine accounts; Teams añade eventos/auditoría. Confirmar cuotas, costo, retención de logs y necesidad comercial antes de contratar. Fuentes: https://bitwarden.com/help/secrets-manager-plans/ y https://bitwarden.com/help/secrets-manager-cli/.
3. Crear proyectos MAUVA staging y production, separados de NodeProx. Crear una machine account por entorno con Can read solo sobre su proyecto. El operador humano administra; la máquina no escribe.
4. En cada proyecto crear RESEND_API_KEY, TURNSTILE_SECRET, CONTACT_TO y RESEND_FROM. Valores solo desde custodia administrativa. Guardar sus UUID en archivo root-owned /etc/mauva/staging-secret-ids.json, modo 0600, con forma {"server":"https://vault.bitwarden.eu","ids":{"RESEND_API_KEY":"UUID","TURNSTILE_SECRET":"UUID","CONTACT_TO":"UUID","RESEND_FROM":"UUID"}}. IDs/config también fuera del repositorio público. Producción usa otro archivo y otras identidades.
5. Crear access token de duración limitada para la máquina. Copiar una vez al gestor de custodia, nunca chat/GitHub/env file/historial. Revocar si se pierde. No usar --access-token en terminal.
6. En ventana autorizada instalar CLI bws oficial revisando versión/checksum y ayuda `bws secret get --help`; ubicación /usr/local/bin/bws, root:root, 0755, directorios superiores no escribibles por terceros. No instalar desde curl|sh. Instalar bootstrap.py en /usr/local/libexec/mauva-secret-bootstrap, root:root 0755, usando Python 3 del sistema; revisar hash y padres. Invocar `/usr/bin/python3 -I /usr/local/libexec/mauva-secret-bootstrap staging` desde sesión root autenticada sin grabación.
7. Instalar tmpfiles como /etc/tmpfiles.d/mauva-secrets.conf, root-owned 0644; ejecutar `systemd-tmpfiles --create /etc/tmpfiles.d/mauva-secrets.conf`. Confirmar findmnt /run es tmpfs, swap/dumps/backups aprobados. El bootstrap verifica también el tipo del montaje.
8. Al prompt pegar el token. Solo bws lo recibe en su entorno efímero; HOME/config/cache bws se aíslan en directorio temporal bajo /run y se limpian al salir. stdout/stderr del proveedor no se imprimen. Timeout o token inválido no publican una generación nueva. La generación previa no se borra automáticamente.
9. Verificar con stat (no cat): directorio generación 0750 root:1000, archivos 0400 1000:1000. Montar solo en API readonly. El contenedor UID 1000 necesita esos archivos; Nginx/Caddy no reciben secretos. No mostrar contenido.
10. Rotación: crear token/valores sustitutos, ejecutar bootstrap, recrear solo API con overlay opcional manteniendo disabled, probar lectura y health, luego revocar token anterior. Bind mounts conservan la generación anterior hasta recreación; cambiar symlink por sí solo NO rota un contenedor ya arrancado. Conservar generación anterior solo hasta aceptación; retirarla únicamente después de desmontarla, bajo /run y mediante procedimiento autorizado. No usar shred como promesa de borrado en RAM.
11. Reboot: tmpfs se vacía; staging base disabled arranca sin secretos. Overlay con archivos ausentes falla al montar (create_host_path=false). Operador vuelve a provisionar y recrear API. Caída Bitwarden: no nueva generación; no activar live/cache persistente. Emergencia: revocar máquina, detener API si es necesario y volver a staging base disabled. No se promete autoarranque live.

## Caddy — comprobaciones administrativas mínimas y privadas

En sesión administrativa separada (nunca mauva-audit), definir CADDY_ID manualmente y consultar:

```sh
docker inspect --format 'network={{.HostConfig.NetworkMode}} project={{index .Config.Labels "com.docker.compose.project"}} files={{index .Config.Labels "com.docker.compose.project.config_files"}} workdir={{index .Config.Labels "com.docker.compose.project.working_dir"}}' "$CADDY_ID"
docker inspect --format '{{range .Mounts}}{{.Type}} {{.Destination}}{{println}}{{end}}' "$CADDY_ID"
docker exec "$CADDY_ID" caddy version
```

Conservar resultados en sesión privada. Comprobar modo antes de elegir upstream: si network_mode=host, loopback host puede ser alcanzable; si bridge, usar la red dedicada propuesta. Detectar contenedor NO demuestra por sí solo aislamiento de loopback. Las etiquetas Compose pueden faltar: localizar fuente administrativa sin imprimir configuración completa; no improvisar otra instalación.

Para bridge, preparar overlay privado sobre la fuente Compose verdadera que agregue una red externa MAUVA al servicio Caddy PRESERVANDO todas las redes actuales. No copiar networks de un ejemplo y reemplazar las existentes. Confirmar nombre dedicado y crear red solo con autorización. Caddyfile.candidate es bloque candidato, no configuración global. Validar sintaxis en copia con la versión instalada y `caddy validate --config RUTA_COPIA`. Verificar Access antes de habilitar ruta; noindex no protege.

Respaldo previo: copiar fuente Compose/Caddyfile a carpeta privada root-only, registrar hashes, propietario y permisos, comprobar que la copia se puede leer y validar, sin volcarla a Git/Notion. Registrar estado/códigos de los sitios NodeProx antes. Acordar ventana si cambia membresía de redes (recreación); no tocar volúmenes, imágenes ni redes internas NodeProx. Validar Compose fusionado, recrear únicamente Caddy desde su proyecto original en ventana aprobada y verificar todos sus sitios, certificados y ruta MAUVA. Recargar Caddy basta para reglas del sitio si redes ya estaban declaradas; nunca recargar como sustituto de recreación requerida.

TLS: en Cloudflare comprobar registro proxyado, cobertura y certificado edge activo. `openssl s_client -connect mauva.nodeprox.org:443 -servername mauva.nodeprox.org -verify_hostname mauva.nodeprox.org -verify_return_error </dev/null` verifica la ruta pública/edge si hay proxy, no certificado origen. Origen: administrador usa IP privada conocida y SNI con misma comprobación desde ruta autorizada; si Origin CA, configurar CA explícita de Cloudflare, no desactivar verificación. Confirmar Full (strict). No reproducir IP/certificados/salida en repo. TLS falla actualmente sin causa atribuida; resolver antes de staging público.

Rollback red/proxy: restaurar copias verificadas de Compose/Caddyfile, validar y recrear/recargar únicamente Caddy conforme al cambio realizado, verificar sitios NodeProx. Retirar solo conexión MAUVA si fue la causa; no borrar red compartida con miembros activos. No hacer prune global.

## GitHub y primera publicación

Estado remoto aportado: público, main, 3e63c16, protected=false. Local origin/main...main=0/5 sin fetch; no es lectura remota nueva. Antes de push revisar también archivos no seguidos y documentos privados. Gitleaks es control de patrones, no revisión de privacidad/licencia.

1. Administrador: Settings → Rules/Branches → proteger main y tags de release, requerir PR, aprobación, status checks CI; proteger .github/scripts/infra mediante CODEOWNERS real. Revisar que plan lo permita. Ningún cambio remoto hecho.
2. Settings → Environments → image-publication: configurar reviewers y ramas permitidas. Settings → Actions → permitir acciones revisadas; GITHUB_TOKEN read por defecto. Job publish pide packages:write únicamente.
3. Mantener MAUVA_PUBLISH_IMAGES_ENABLED sin definir/false hasta revisión y push autorizado. No crear SSH Secrets. Release elimina jobs SSH en esta fase, mantiene build→scan→push del mismo artefacto. CI continúa obligatorio; workflow_dispatch permite publicación controlada cuando se apruebe gate.
4. GHCR: decidir visibilidad ANTES de publicar; repo público no determina privacidad del paquete. Privado requiere lectura administrativa vía credencial read:packages de mínimo privilegio y Docker config efímero tmpfs; no docker login con persistencia bajo home. Público solo si autorizado. Confirmar facturación/retención.
5. Tras autorización de commits/push y protecciones, ejecutar release en main revisada. Confirmar todos los gates; guardar SHA y ambos digests verificados (no latest). No incorporar secretos runtime en build.
6. Administrador crea configuración no secreta staging.env root-owned y copia compose.staging.yaml a directorio MAUVA exclusivo. Revisar subnet libre usando evidencia previa vigente, alias/red externa; no auditar nuevamente sin motivo.
7. Con red/proxy y Access aprobados, promover por `bash scripts/deploy/promote-staging.sh staging COMMIT_SHA sha256:WEB sha256:API` desde artefacto revisado con MAUVA_COMPOSE_ROOT apuntando a su raíz. Script permite solo staging y digests completos. Primer staging sin overlay de secretos. Verificar Caddy→web→API además del smoke interno del script, noindex/Access y disabled.
8. Rollback manual: repetir promoción con SHA y digests del registro anterior validado por administrador. Fallo de nueva release intenta restaurar current automáticamente; scripts nunca alteran Caddy. Conservar imágenes previas, no ejecutar limpieza global.

## Publicación segura y commits propuestos (sin stage)

Separar: contenido web MVP1.6/1.7 y licencias; contacto Fastify MVP1.8/1.9; remediación imágenes MVP2.3; auditor genérico sin informes internos; CI/publicación y promoción manual; staging/secret bootstrap y pruebas. Revisar archivos de docs/info excluidos, docs privados, imágenes no verificadas y reportes internos antes de CADA commit. No incorporar inventarios del VPS. Cinco commits existentes requieren revisión de contenidos, no reescritura automática.

## Limitaciones

No hay autenticación bws real, permisos reales de proveedor, despliegue GHCR/VPS ni validación de TLS/Access. La simulación Caddy usa HTTP interno, no emite certificado público. Egress por bridge no filtra destinos. Bootstrap manual no auto-recupera live. Aceptación de privacidad y requisitos PSYWEB-3/23 siguen abiertos.
