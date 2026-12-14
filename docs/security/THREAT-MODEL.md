# Modelo de amenazas — secretos MAUVA

**Estado:** revisión local para diseño; no certifica la seguridad del VPS.
**Frontera de confianza:** MAUVA comparte host Docker con NodeProx, pero no debe compartir aplicación, redes, secretos, usuarios de servicio, volúmenes ni ciclo de despliegue.

## Activos

- `RESEND_API_KEY` (envío transaccional), `TURNSTILE_SECRET`, `CONTACT_TO`, `RESEND_FROM`.
- Credencial de Secret Zero y tokens de máquina para Bitwarden/Infisical u otro gestor.
- Credenciales administrativas de VPS/Docker, manager, Resend, Turnstile, DNS y CI/CD.
- Mensajes de consulta comercial y datos mínimos del representante que puedan procesarse si el endpoint se activa. No incorporar información clínica, diagnósticos, salud ni datos de menores.
- Integridad del build Astro, artefactos Docker, fuentes y Compose.

## Actores y capacidades

| Actor | Capacidad considerada | Impacto |
|---|---|---|
| Visitante/robot | Envía HTTP, altera campos/headers, repite solicitudes | Abuso del formulario y agotamiento de cuota; limitado por validación, Turnstile, origen y rate limit. |
| Atacante que explota web/API | Ejecuta código dentro de un contenedor MAUVA | Puede leer secretos montados para API; nunca debe acceder a archivos del host, Docker socket ni secrets del web. |
| Atacante con acceso a NodeProx/co-tenant | Usuario del host, proceso vecino o contenedor malicioso | Depende del kernel, Docker, usuarios/grupos, redes/mounts y privilegios reales; no se garantiza aislamiento frente a root/daemon. |
| Administrador/root/Docker | Controla el host/daemon y puede inspeccionar procesos, memoria, mounts y red | Puede recuperar los secretos en uso y el Secret Zero. La separación MAUVA/NodeProx no protege ante host root comprometido. |
| Administrador del gestor | Cambia identidades, secretos, permisos y versiones | Acceso administrativo total; proteger con MFA, separación, auditoría y recuperación. |
| Developer/CI/agente | Control de repo, build logs o pipeline; no autorizado para prod | Filtración por `.env`, build args, logs, bundle, Git, reporte o workflow. Denegar acceso de lectura a prod. |
| Proveedor externo/compromiso de cuenta | Acceso al plano de control del gestor, Resend o Turnstile | Requiere controles contractuales, MFA, región, auditoría y revocación independiente. |

## Flujo y límites

```text
Administrador / identidad de workload
        │ OIDC o credencial bootstrap protegida
        ▼
Gestor externo de secretos ── TLS ──> aprovisionador systemd del host
                                         │ archivos solo en /run (tmpfs)
                                         ▼ Compose bind mount read-only
                                      Fastify API (único consumidor)
                                         │ llamadas TLS Resend / Turnstile
Astro/Nginx ────────────────────────────┘ sin mounts ni variables secretas
```

La figura es propuesta. La app hoy tiene `_FILE` listo, pero Compose apunta por defecto al directorio persistente `./.secrets`, y el host no se auditó. Compose file-backed hace bind mount del archivo fuente; no cifra su origen. En Linux una tmpfs del host evita persistencia en disco del archivo mientras está montado, sujeto a swap, memoria, crash dumps y snapshot de hipervisor. La API lee esos valores en memoria; Node/JavaScript y el kernel pueden hacer copias.

## Amenazas y controles

| Amenaza | Prevención/detección propuesta | Riesgo residual |
|---|---|---|
| Commit accidental de key/bootstrap | `.gitignore` y `.dockerignore`; secret scan local y GitHub con push protection tras autorización; inspeccionar historial; rotar si se filtra. | Ignore rules no borran secretos ya comprometidos ni los protegen en clones/forks. Escaneo heurístico no cubre todas las credenciales. |
| Build arg, capa o frontend incorpora key | No pasar secret a builder; BuildKit secrets solo si un secreto de build fuese imprescindible; bundle static y Dockerfiles separados; escaneo de capas/config. | Base image puede contener falsas coincidencias; scanner y reglas deben clasificar sin exponer líneas. |
| API lee secrets a través de env o logs | Preferir archivos `_FILE`; redactar Authorization/cookies, request logging off, error genérico, no logging de headers/body/variables. | Administradores del host y depuradores privilegiados ven procesos/memoria; un error de dependencia podría añadir datos a logs. |
| Nginx obtiene secretos | El servicio web no declara secrets ni mounts; solo API recibe mounts. | Root/Docker daemon puede reconfigurar mounts y leer source. |
| Docker Compose file secret tratado como bóveda | Source en tmpfs `/run`, archivo propietario/UID correcto, modo mínimo, mount read-only; no usar `.secrets` persistente en VPS. | Compose local no cifra fuente; acceso root/daemon, swap y snapshots pueden persistir exposición. |
| Secret Zero estático robado | IAM/OIDC de workload si el proveedor lo emite; si no, credential systemd cifrada y ligada a TPM o bootstrap temporal manual; token scoped y corto. | OIDC puede no existir; credencial host-key no protege contra root activo; token manual impide arranque autónomo. |
| Rotación falla o deja API con clave inválida | Proceso versionado, smoke sintético, solape cuando se permita, recrear solo API MAUVA y verificar antes de revocar. | Algunas claves pueden invalidarse inmediatamente; no hay reload en caliente probado. |
| Reboot/swap/core dump persiste credencial | `/run` tmpfs, `LimitCORE=0`, revisar `kernel.core_pattern`, swap, cgroups y snapshots; no afirmar “solo RAM” sin comprobación. | Host compartido requiere cambios operativos coordinados; hypervisor/root comprometido queda fuera de garantía. |
| Exfiltración vía backups o snapshots | Excluir tmpfs y validar política real de backup; no respaldar volúmenes/exports plaintext; guardar versión cifrada en manager. | El proveedor VPS puede tener snapshots de RAM/imagen no visibles desde guest. |
| Abuso/lectura excesiva del gestor | Identidades distintas, IAM por env/proyecto, API prod read-only, MFA humanos, logs/auditoría, límites de IP/expiración. | Funciones pueden requerir plan de pago; logs de manager son un tercero. |
| Compromiso de NodeProx alcanza MAUVA | Redes, archivos, credenciales y ciclos separados; sin volúmenes compartidos, socket Docker en contenedores, host path ni usuario Docker de app. | Mismo kernel/daemon y administradores comunes; compromiso del host puede leer secretos. |
| Contenido personal sale por correo/log | Campos mínimos, no datos clínicos/menores, destinatario fijo, Reply-To validado, logs sin payload, no tracking por defecto. | Destinatario/proveedor conserva correo según política; jurisdicción, aviso y retención siguen pendientes. |

## Supuestos no verificados

- VPS Linux, versión/capacidades de systemd, TPM/vTPM, proveedor de identidad, swap, coredumps, backup/snapshots, contenedores rootless y disponibilidad de egress al gestor.
- Caddy, Docker Compose/Engine y UID/GID efectivos ya están en el runbook de VPS; no se accedió a ese servidor.
- Región, subprocesadores, DPA y retención de cualquier gestor externo no fueron aprobados ni contratados.
- GitHub secret scanning/push protection remoto no fue consultado.

La administración del host, el control de Docker y los datos reales requieren una revisión de amenaza y privacidad previa a producción.
