# Bootstrap de despliegue VPS — MAUVA

**Runbook propuesto; ejecución no autorizada en esta intervención.** No acceder ni modificar NodeProx, Caddy o DNS.

**Gate MVP 2.4:** aún no hay auditoría efectiva del VPS. No crear el usuario/rutas/redes ni continuar con los pasos de despliegue hasta que el administrador complete `docs/testing/MVP-24-vps-audit.md`, se resuelva la topología host/container de Caddy y exista aprobación administrativa independiente para el cambio. `noindex` y `CONTACT_MODE=disabled` se conservan.

1. El FQDN staging confirmado por el cliente es `mauva.nodeprox.org`; no se verificó resolución/TLS/proxy desde aquí. Administrador completa [`vps-audit-readonly.md`](vps-audit-readonly.md): SO/CPU/arquitectura/espacio/redes/rutas/puerto libre/daemon Docker/topología Caddy, sin volcar variables o configuración sensible.
2. Confirma `MAUVA_PRIVATE_SUBNET`, `MAUVA_WEB_PRIVATE_IP`, `TRUSTED_PROXY_CIDRS`, puerto, hostname/URL y camino proxy. Defaults son laboratorio. Usa proyectos Compose separados (`mauva-staging`, `mauva-production`), archivos/config/redes/secretos independientes.
3. Aprovisiona `/opt/mauva` y `/usr/local/libexec/mauva` solo tras aprobación. Copia Compose/scripts versionados y revisados. Scripts root-owned no modificables por deploy. Requiere `docker compose`, `flock`, `curl`, espacio para activa/anterior y metadatos `.deploy` con permisos mínimos.
4. Crea env por ambiente con `CONTACT_MODE=disabled`, noindex, puerto/subnet/proxy CIDR, sin Resend/Turnstile. Protege archivo; no pasar valores por CLI/history.
5. Decide pull GHCR: paquete público expone artefacto pero no pide autenticación; paquete privado necesita token aparte con `read:packages` y alcance solo MAUVA, usado para login pull en VPS; no escribir token al repo/cmd/log. Ninguna alternativa está aprobada.
6. Crea usuario SSH MAUVA sin root/login interactivo, sin grupo `docker`, sin sudo general, sin túneles/pty/forwarding. La clave `authorized_keys` fuerza un gate root-owned y sudoers limita a ese entrypoint fijo. No permitir `sudo docker *` o comando arbitrario.
7. Valida egress de runners y allowlist segura antes de crear regla. Egress hosted es dinámico; si no hay IP fija/broker aprobado, no habilitar SSH. No permitir origen 0.0.0.0/0.
8. Administrador obtiene host fingerprint/known_hosts desde consola confiable y lo entrega al Environment por un canal administrativo aprobado. Workflow exige `StrictHostKeyChecking=yes`; no `ssh-keyscan` en job.
9. En ensayo segregado simular deploy saludable, pull inválido/no disponible, Compose inválido, healthcheck fallido/rollback, lock simultáneo, secretos ausentes, reinicio host y secret manager indisponible. Verifica solo recursos MAUVA, CONTACT disabled, noindex, acceso protegido y logs sanitizados.
10. Configurar GitHub siguiendo [`github-actions-setup.md`](github-actions-setup.md). Las variables gates permanecen ausentes hasta cerrar aprobación, policy y ensayos.

## Reversión

Rollback aplica digest previo bajo lock y vuelve a verificar health/smoke. Primera instalación sin previous: health gate fallido detiene solo MAUVA. No ejecutar `docker compose down`, `docker system prune` ni operaciones globales que puedan afectar NodeProx. Release ordinary no toca Caddy.

## Pendiente técnico

La validación Bash local no equivale a validar en Linux. Revisar forced-command, instalación de authorized_keys/sudoers, rootless Docker o servicio privilegiado, permisos, shell y aislamiento en host de ensayo. Grupo Docker suele dar control de host; el diseño no se acepta si el usuario lo integra o crea contenedores arbitrarios.
