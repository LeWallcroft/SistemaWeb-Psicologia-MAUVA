# MAUVA MVP 2.5 — Consolidación de auditoría y arquitectura de staging

**Fecha:** 2026-12-13 (America/Lima)
**Estado:** auditoría de solo lectura ejecutada; arquitectura de red, secretos y despliegue sigue siendo propuesta pendiente de aprobación.
**Privacidad:** este informe omite el inventario y los valores internos del VPS. La salida detallada permanece bajo custodia administrativa.

## Resultado y límites de la auditoría

- Se ejecutó una sola vez la orden SSH autorizada desde OpenSSH de Windows. La autenticación restringida terminó con código 0 y el script emitió el informe esperado. No se pidieron claves privadas ni se ejecutó otra orden remota.
- El auditor detectó Caddy en contenedor. Por eso el loopback del host y el puerto publicado localmente no se consideran una conexión válida de Caddy al sitio MAUVA.
- No se documentan capacidad, recursos de NodeProx, subredes, puertos, nombres de contenedor, direcciones, reglas de firewall, rutas, versiones del host, directorios, configuraciones ni certificados. La coincidencia de subredes y el puerto libre observados durante la auditoría no autorizan una modificación.
- El acceso HTTPS a los proveedores comprobó transporte TLS/HTTP sin credenciales; no valida autenticación, límites de cuenta, configuración del widget ni recepción de mensajes.
- El nombre público del staging resuelve desde el entorno local, pero la negociación TLS falla también desde ese cliente. El código de error no demuestra si la causa está en la ruta del cliente, Cloudflare, el certificado edge, Caddy/origen, DNS proxyado o controles de acceso. No se ignoró ni desactivó la verificación TLS.

## Red propuesta — no aplicada

```mermaid
flowchart LR
  Visitor[Visitante] --> Edge[Cloudflare, si está proxyado]
  Edge --> Caddy[Caddy existente]
  Caddy -->|red proxy dedicada; HTTP interno| Web[MAUVA Web / Nginx]
  Web -->|red privada MAUVA| API[MAUVA API / Fastify]
  API -->|egreso HTTPS restringido| Providers[Resend y Turnstile]
```

1. Definir una red Docker externa dedicada al proxy MAUVA, compartida solo por el Caddy existente y el Nginx MAUVA. Caddy resuelve el alias estable del servicio web por DNS de Docker. Mantener Caddy en sus redes actuales para preservar NodeProx.
2. Conectar Nginx y Fastify a una red privada interna MAUVA. No unir Caddy a esta red. Fastify conserva además una red de egreso dedicada, sin otros proyectos como miembros; no publicar el puerto de la API en el host.
3. Eliminar el port mapping del web a `127.0.0.1` solo en el cambio de Compose que se apruebe junto con el proxy. La propuesta elimina la necesidad del puerto `18080`; el Compose actual local todavía publica `127.0.0.1:${MAUVA_WEB_PORT:-18080}` y no se ha modificado.
4. Una conexión manual `docker network connect` a Caddy no es duradera ante su recreación. La red dedicada debe declararse en la fuente Compose administrada del servicio Caddy y en el Compose de MAUVA. Eso implica una recreación controlada de Caddy y requiere ventana, aprobación del administrador, validación completa de sus rutas existentes y rollback independiente. No hacer esto durante un despliegue rutinario de código.
5. Mantener explícitos el proxy de confianza y la cadena de encabezados: Caddy ignora por defecto encabezados `X-Forwarded-*` entrantes no confiables; si Cloudflare está delante, configurar en Caddy solo sus CIDR oficiales y procesar la cadena de cliente correctamente. Fastify debe confiar únicamente en el origen Nginx MAUVA dentro de la red privada. No confiar rangos privados completos ni `X-Forwarded-For` arbitrario. [Caddy: reverse_proxy](https://caddyserver.com/docs/caddyfile/directives/reverse_proxy), [Caddy: global options y trusted proxies](https://caddyserver.com/docs/caddyfile/options).
6. La red de egreso no garantiza por sí sola una allowlist de destinos. Revisar controles de salida del host y confirmar que solo el API pueda salir para los proveedores necesarios, sin ampliar la ruta de entrada desde NodeProx. Si se requiere allowlist por hostname, definirla en una capa de salida capaz de mantener destinos dinámicos; reglas IP estáticas improvisadas pueden interrumpir APIs con IP compartidas.

### Confirmación administrativa de Caddy, lectura únicamente

Ejecutar solo en sesión de administración. No compartir la salida bruta ni añadir estos comandos a los permisos de `mauva-audit`.

1. Identificar localmente el ID del contenedor Caddy a partir de la fuente Compose real; no asumir nombre ni imagen.
2. Consultar únicamente `HostConfig.NetworkMode`, cantidad/nombres de sus redes, aliases y puertos publicados mediante `docker inspect --format`. No ejecutar `docker inspect` sin filtro/formato y no leer variables de entorno.
3. Para cada red relevante, consultar únicamente driver, `Internal`, `Attachable` y cantidad de miembros con `docker network inspect --format`. Revisar los nombres de red solo en la sesión administrativa.
4. Verificar la ubicación de la fuente Compose que recrea Caddy y si admite agregar una red externa sin alterar sus upstreams existentes. Confirmar si existe una regla de acceso al staging y si el origen puede ser alcanzado directamente saltando Cloudflare.
5. Comunicar al equipo solo respuestas de sí/no: Caddy puede resolver y alcanzar el alias Nginx; la red está declarada en Compose; ruta actual NodeProx preservada; TLS/Access configurados; validación Caddy aprobada. No transmitir redes, IPs, nombres, archivos ni reglas.

## Presupuesto de recursos — validado localmente, aún provisional

Se probó el presupuesto candidato usando las imágenes locales existentes, sin rebuild ni secretos, en una red Docker local marcada `internal` y eliminada al terminar:

| Servicio | Límite de prueba | Evidencia local |
|---|---:|---|
| Nginx web | 0.25 CPU, 128 MiB | health 200; 200 solicitudes concurrentes sintéticas a `/healthz`, p50 3.76 ms, p95 66.70 ms, máximo 79.07 ms; muestra de memoria 2.56 MiB |
| Fastify API | 0.50 CPU, 384 MiB | health 200; 200 solicitudes concurrentes sintéticas a `/healthz`, p50 7.25 ms, p95 91.97 ms, máximo 276.18 ms; muestra de memoria 24.52 MiB |

El endpoint empresarial respondió 503 a un POST sintético porque `CONTACT_MODE=disabled`; fue el resultado esperado y no contactó proveedores. Los healthchecks aprobaron y ambos contenedores seguían activos al recoger las muestras. No se registró peak-memory ni un historial de OOM/restarts. Las lecturas de memoria son muestras posteriores a las solicitudes, no máximos de RSS ni del cgroup. El entorno local y esta carga pequeña no equivalen al host productivo ni demuestran concurrencia real, comportamiento durante falta de memoria o coexistencia con NodeProx.

**Recomendación:** aprobar solo como límites iniciales de staging después de ejecutar un plan de carga local con memoria máxima/OOM/restart observados. Los límites propuestos suman 0.75 CPU y 512 MiB. No se cambiaron `compose.yaml` ni `compose.release.yaml`; sus límites actuales se mantienen. Docker Compose documenta `deploy.resources.limits` para límites de CPU y memoria; verificar que la versión/implementación que ejecute el administrador aplica los límites realmente. [Docker Compose Deploy Specification](https://docs.docker.com/reference/compose-file/deploy/).

**Criterios antes de fijar límites:** (a) cero OOM kills y reinicios durante 30 minutos con al menos el doble de la concurrencia estimada de staging; (b) memoria máxima menor a 80% del límite de cada contenedor; (c) p95 del healthcheck y navegación estática ≤ 200 ms en el entorno local comparativo, sin errores 5xx distintos del endpoint disabled; (d) tras aprobar staging, observar métricas en reposo y en smoke breve y verificar coexistencia sin pruebas de carga del VPS; (e) confirmar almacenamiento para imagen actual y rollback dentro del umbral de planificación ya documentado, sin ejecutar `prune`.

## TLS, DNS y protección del staging

Diagnóstico actual: hay fallo de handshake TLS desde auditor y equipo de desarrollo; los resultados disponibles no permiten asignar causa. No desactivar verificación, no usar `curl -k`, no publicar IP/certificado/configuración.

Secuencia de diagnóstico administrativo, de solo lectura:

1. **DNS:** revisar en Cloudflare el registro exacto del hostname y su modo proxy, y comparar A/AAAA públicos sin divulgar direcciones. Confirmar que IPv4 e IPv6 siguen la ruta esperada.
2. **Edge:** comprobar estado/hostname cubierto del certificado edge y el resultado de una petición HEAD externa sin credenciales. Distinguir un error TLS de un HTTP 403/login de Cloudflare Access, que indica que TLS ya se estableció.
3. **Modo de origen:** confirmar `Full (strict)` si Cloudflare termina TLS frente al cliente y conecta por HTTPS al origen; validar que Caddy presenta un certificado confiable, vigente y con SAN para el hostname. No usar `Flexible` como solución al handshake.
4. **Código Cloudflare:** 525 orienta a handshake edge→origin; 526 indica certificado de origen no válido para Full (strict). Revisar el log de Caddy en un intervalo mínimo y solo códigos/estado, no encabezados, tokens ni configuración. [Cloudflare: modos SSL/TLS](https://developers.cloudflare.com/ssl/origin-configuration/ssl-modes/), [errores 525/526](https://developers.cloudflare.com/fundamentals/reference/error-responses/).
5. **Acceso al origen:** verificar que el firewall/proxy impida eludir Cloudflare/Access por el origen directo. `noindex` limita indexación y no autentica visitantes. Mantener control de acceso adicional durante staging.
6. Repetir una prueba TLS desde al menos una red externa con validación normal después de corregir la capa identificada. Registrar solo si handshake, hostname/cadena y Access pasan; eliminar cualquier prueba que imprima IP/certificados.

## Secret Zero — propuesta no aprobada

- La auditoría no confirmó TPM2/vTPM. No hacer depender la recuperación automática de TPM hasta que el administrador pruebe el dispositivo y el enlace TPM de `systemd-creds` con recuperación real.
- Para el staging inicial con `CONTACT_MODE=disabled`, la opción más simple y de menor persistencia es no provisionar credenciales runtime. No se requiere Resend/Turnstile para servir la web o probar rutas disabled.
- Si más adelante se autoriza contacto live, usar Bitwarden Secrets Manager con identidades de máquina aisladas por entorno y acceso mínimo a un proyecto/colección aprobados, usando archivos `_FILE` dentro de tmpfs para Fastify. Confirmar plan, costo, región, retención/logs, límites de machine accounts, DPA, operadores/break-glass, caducidad y revocación antes de crear identidad.
- Bootstrap manual ofrece menor persistencia y recuperación no autónoma; ante reboot se requiere operador. Es la recomendación provisional antes de aprobar almacenamiento de un token.
- `systemd-creds` cifrado con clave del host permitiría recuperación automática si la credencial y el secreto del host están disponibles, pero si ambos entran en el mismo backup/snapshot o copia del disco, un atacante que obtenga esa copia puede disponer de ambos. No equivale a vínculo hardware TPM ni elimina Secret Zero. Requiere aprobación explícita, política de snapshots/backups, rotación y ejercicio de restauración. Credenciales runtime descifradas deben vivir solo en `/run`/tmpfs y el servicio seguir en `disabled` ante error.
- No persistir token plano, no pasar secretos por Actions/build/SSH, no usar un secreto expirado/cache si Bitwarden no responde. No asumir que la sesión revocada cancela instantáneamente los secretos ya obtenidos.
- Revisar `fs.suid_dumpable`/core dumps, política del kernel, journald y backups antes de activar secretos. No modificar swap o core policy como parte de este MVP.

Fuentes: [systemd credentials](https://systemd.io/CREDENTIALS/), [Bitwarden machine accounts](https://bitwarden.com/help/machine-accounts/), [Bitwarden access tokens](https://bitwarden.com/help/access-tokens/).

## CI/CD, GHCR y acceso de despliegue — propuesta no activada

- Usar runners administrados de GitHub para CI, build y análisis. No instalar runner en el VPS compartido. Separar build/scan/publish/deploy y promover el mismo artefacto que pasó controles, identificado por digest inmutable.
- Runners hospedados estándar usan rangos que requieren seguimiento y no ofrecen una IP estática reservable para una allowlist pequeña. GitHub Larger Runners admite IP estática en planes Team o Enterprise Cloud y tiene cargos por minuto; evaluar el costo del plan/runner antes de escogerlo. No abrir SSH a rangos amplios ni desactivar verificación de host. [GitHub: larger runners](https://docs.github.com/en/actions/concepts/runners/larger-runners), [rangos de IP de GitHub](https://docs.github.com/en/enterprise-cloud%40latest/authentication/keeping-your-account-and-data-secure/about-githubs-ip-addresses).
- Si se aprueba conexión entrante desde Larger Runner, usar IP estática dedicada, usuario exclusivamente MAUVA, clave/host key separadas de auditoría y comando de despliegue fijo sin shell, forwarding, root ni Docker general. El wrapper root-owned debe aceptar solo digests válidos, operar en directorio Compose MAUVA, serializar release, esperar health/smoke y hacer rollback al digest anterior. No conceder al usuario acceso al socket Docker; el wrapper exacto y su sudoers limitados requieren revisión adicional.
- Alternativa si el plan no soporta static IP: posponer deploy automático y mantener promoción manual aprobada, o diseñar un mecanismo pull de MAUVA con credenciales acotadas, reinicio/rotación/recuperación documentados y auditoría independiente. No instalar un agente en el VPS hasta aprobar su amenaza y privilegios.
- GHCR package visibility/pull access, GitHub Environments, branch/tag protections, CODEOWNERS, gate y costos requieren confirmación administrativa. No se ejecutó workflow, no se publicó imagen, no se configuró GitHub remoto.

## Plan del primer despliegue de staging — requiere autorizaciones separadas

1. Resolver por separado la causa de TLS y confirmar proxy Cloudflare, certificado, DNS y Access. Mantener noindex y `CONTACT_MODE=disabled`.
2. Aprobar ADR 0005/0006/0007 en los puntos pertinentes; confirmar acceso staging, red y limites. Acordar rollback y ventana para Caddy con NodeProx intacto.
3. Revisar el Compose de MAUVA para redes descritas arriba, no publicar el puerto API y quitar el port mapping de web únicamente cuando Caddy resuelva su alias. Ejecutar `docker compose config` y revisar diff local.
4. Para la tarea de red autorizada, tomar copia verificable de la fuente Compose Caddy y estado de ruta actual; agregar la red externa dedicada sin quitar membresías/upstreams actuales; validar configuración con la versión instalada; recrear solo Caddy en ventana, probar todos sus sitios existentes y rollback inmediato ante cualquier regresión. Esta operación no forma parte de un deploy MAUVA ordinario.
5. Verificar el registry privado/público elegido y permisos de lectura mínimos; publicar una sola vez las imágenes aprobadas por los digests de CI, no `latest` como referencia única.
6. Preparar deployment identity separada de `mauva-audit`, strict host key, regla de red limitada, wrapper con lock, healthchecks y rollback MAUVA-only. Simular ambos antes de activar el workflow remoto.
7. Iniciar staging con la imagen verificada y sin credenciales runtime. Probar `/healthz`, páginas, navegación, `noindex`, protección Access y que la API empresarial responda `unavailable` sin enviar nada.
8. Registrar resultados generales y abrir una ventana de observación. No pasar a `live` hasta aprobar aviso/privacidad, responsable, destinatario, proveedor, Turnstile, retención, Secret Zero, rate limits y procedimientos de incidentes.

## Decisiones administrativas pendientes

- Aprobar la red proxy dedicada y el cambio de Compose de Caddy, con propietario/ventana/rollback.
- Resolver TLS, estado proxy Cloudflare y método de protección de acceso al staging.
- Aprobar o ajustar el presupuesto de recursos después de medición de máximos local y coexistencia observada en reposo; no hacer carga en el VPS compartido.
- Elegir modo de recuperación de Bitwarden/Secret Zero: manual, clave host cifrada con aceptación del riesgo, o TPM solo tras verificación; aprobar plan/DPA/región/retención.
- Confirmar modalidad de runner (Larger Runner static IP vs. deploy manual/pull), visibilidad/ACL GHCR, protecciones y permisos mínimos.
- Revisar `CONTACT_MODE=disabled`, `noindex`, privacidad, acceso y PSYWEB-23/PSYWEB-3 antes de considerar cierre.

## Estado de esta intervención

No se modificó código de aplicación, Compose, Caddy, NodeProx, DNS, firewall, Bitwarden, Cloudflare, Resend, GitHub ni GHCR. No hubo stage/commit/push, despliegue ni activación de contacto. El forced-command permanece bajo control del administrador. La arquitectura y sus ADR continúan sin aprobación.
