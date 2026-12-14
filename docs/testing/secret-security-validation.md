# Validación de seguridad de secretos

**Fecha:** 2026-12-11.
**Entorno:** checkout local Windows, Docker Desktop 29.8.2, Node 24.14.1. Datos/valores canary sintéticos; no se usaron credenciales reales ni acceso al VPS.

### Estado reportado por administrador (2026-12-11, posterior a la validación)

El cliente informa que `mauva.nodeprox.org` fue creado, las credenciales Site Key/Secret Key Turnstile existen, la Resend API Key con permiso `Sending access` fue creada y el dominio remitente fue verificado. Esta información no formaba parte de las pruebas detalladas a continuación. No se consultó, reveló, transfirió ni usó clave alguna. Scope de dominio Resend, allowlist Turnstile y DNS/TLS/proxy del hostname continúan sin verificar. `CONTACT_MODE` sigue disabled.

## Cobertura ejecutada

| Control | Resultado | Método/límite |
|---|---|---|
| Variables de secreto en proceso | Sin valores para `RESEND_API_KEY`, `TURNSTILE_SECRET`, `CONTACT_TO`, `RESEND_FROM` en el proceso de inspección. | Se comprobó solo presencia; no se imprimieron valores. |
| Archivos secretos locales | `.env`, `.env.production`, `apps/api/.env`, `.secrets`, `apps/api/.secrets`: ausentes. | Solo comprobación de existencia. Otros paths externos no se enumeraron. |
| Checkout y commits alcanzables | Cero candidatos para patrones conocidos de Resend, AWS access key, GitHub PAT, Slack token y marcador de private key. | Heurística local regex, no Gitleaks; no detecta todo formato ni claves cifradas/obfuscadas. No imprimió líneas/valores. |
| Build Astro con canary | Build/check aprobados; el mismo canary sintético puesto en variables privadas de proceso no apareció en `apps/web/dist`. | El entorno se limpió al terminar. Site keys públicas no son secreto y no se usaron como canary. |
| Imágenes MAUVA locales | `mauva-web:local`: 11 capas, 2,011 archivos; cero nombres sensibles/credenciales. `mauva-contact-api:local`: 9 capas, 5,701 archivos; cero archivos `.env`/`.secrets` o credenciales exactas de reglas. | Scanner inline de tar `docker image save`, sin guardar el archivo en disco ni mostrar coincidencias. Regex simple reportó 4 marcadores genéricos de “private key” en documentación npm y 2 `re_` en descriptor protobuf generado del Node base; no contienen configuración del proyecto ni tenían asignadas env sensibles. No equivale a Trivy/Gitleaks. |
| Metadata de imágenes | Ninguna variable sensible declarada en `Config.Env`; historial de build sin coincidencias de patrones. | Inspección local. El daemon/root conserva capacidad para examinar imágenes. |
| Docker tmpfs | Canario sintético escrito/leído como UID 1000 con modo 0600; una nueva instancia empezó sin el archivo anterior. | Prueba en tmpfs dentro de contenedor Linux de Docker Desktop. No prueba tmpfs del host ni Compose file-secret en Linux VPS. |
| Compose normal | `docker compose config --quiet`: aprobado. | No se compuso con `compose.live.yaml` porque faltan valores de infraestructura; no se mostraron ni generaron. |
| API mock | `npm run check:api` y `npm run test:api`: 8/8. | Se valida contrato sintético y disabled/live guard, no gestor externo ni Resend real. |
| Herramientas de escaneo | `gitleaks` y `trivy` no están instalados; no se instalaron. | No se hizo scan remoto ni se cambió GitHub. Docker Scout CLI está disponible, pero no se usó para enviar código/imágenes a un servicio externo. |

## POC A — secretos solo en memoria (simulado)

Las pruebas de Fastify existentes inyectan `synthetic-resend-key` en la configuración de prueba y un `fetcher` falso simula la respuesta de Turnstile/Resend. Se ejecutan dentro del proceso y no persisten secrets; no hay llamadas de red. Esto valida el patrón de memoria y sanitización del API, pero **no** la recuperación desde un gestor real ni Zero externo. No se añadió SDK ni dependencia, a la espera del ADR.

## POC B — archivo de runtime sobre tmpfs (parcial)

Un canary aleatorio se creó en `/run/secrets` de un contenedor efímero con tmpfs, fue leído como UID 1000 con modo 0600 y no apareció en una nueva instancia; contenedor temporal eliminado. No se pasó valor sintético como argumento ni env. Esto demuestra el comportamiento de tmpfs de contenedor Linux. No valida el bind source host `/run/mauva-secrets` de Docker Compose: el host de esta sesión es Windows/Docker Desktop y no ofrece systemd/TPM Linux del VPS. Esa prueba queda obligatoria en staging Linux antes de aprobar ADR.

## Cobertura no ejecutada

- No se escaneó Gitleaks/Trivy porque no están instalados. No se instaló herramienta porque la guía global prohíbe instalar sin autorización y no hay justificación para ampliar dependencias de producto.
- No se escanearon configuraciones remotas GitHub secret scanning/push protection, ni se modificaron settings.
- No se usaron gestores Bitwarden/Infisical/Doppler/Vault/AWS ni se crearon cuentas, identidades o tokens.
- No se probó el VPS, systemd, TPM/vTPM, swap, core dump, backups, snapshots, permisos reales Linux, acceso OIDC, rotación real o revocación real.
- No se activó `compose.live.yaml`, Resend, Turnstile real, envío ni endpoint público.
- No se afirmó que el host de producción carezca de persistencia, root access, swap o secretos de otro servicio.

## Comandos/controles a repetir tras aprobación

1. `npm run build`, unitarias y API tests con variables de canary privadas.
2. Secret scan de checkout **y refs alcanzables** con Gitleaks local/pinned; analizar falsos positivos sin imprimir matches. GitHub secret scanning/push protection se revisa por UI/API con autorización, sin cambios automáticos.
3. Build imágenes actuales; escanear capas/SBOM local con Trivy si se autoriza/instala, verificar `docker image inspect/history`, sin pasar secretos como build args y sin subir código privado.
4. Linux staging: Compose secrets `file:` desde `/run` tmpfs; test propietario/UID 1000, modo/read-only, API access-only, web denial, archivo ausente/invalid, limpieza/restart, swap/core/snapshot y restart solo MAUVA.
5. Rotación y revocación simuladas en entorno sin datos reales; manager unreachable, identidad sin permisos y JWT claims incorrectos deben fallar cerrado.

## Fuentes

- [Docker Compose secrets](https://docs.docker.com/compose/how-tos/use-secrets/): secretos file-backed son bind mounts.
- [Docker tmpfs](https://docs.docker.com/engine/storage/tmpfs/): temporal, memoria del host, limitado por memoria y susceptible a swap.
- [OWASP Secrets Management](https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html): least privilege, rotación, logs y limitaciones de memoria.
