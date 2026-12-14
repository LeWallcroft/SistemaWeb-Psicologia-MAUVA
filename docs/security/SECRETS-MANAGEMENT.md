> Decisión vigente: systemd-creds --with-key=host y LoadCredentialEncrypted. Bitwarden/bws y Actions Secrets no son dependencias runtime. Ver [procedimiento actual](../ops/systemd-credentials.md); propuestas previas históricas.

# Gestión segura de secretos — MAUVA

**Estado:** arquitectura propuesta; no aprobada ni conectada a un proveedor.
**Alcance:** web Astro, API Fastify y VPS compartido; no cubre secretos de NodeProx.

## Principios y límites

- Astro/Nginx no recibe secretos. La clave privada de Resend, el secreto Turnstile y cualquier credencial de bootstrap son solo para la API o para su agente de aprovisionamiento.
- Separar proyectos y credenciales de MAUVA y NodeProx en el gestor, en Docker, en filesystem, en usuarios y en despliegue.
- Una concesión de lectura por identidad de máquina, limitada al proyecto/entorno de producción. Las personas administradoras tienen identidades diferentes; los agentes de desarrollo no leen secretos productivos.
- Mantener los secretos fuera de argumentos, variables del contenedor, imágenes, build args, logs, Git, Notion y chats. Los valores `*_FILE` de la API son el punto de entrega ya implementado.
- `CONTACT_MODE=disabled` sigue siendo el comportamiento predeterminado. Ningún diseño de almacenamiento autoriza el tratamiento de datos ni activa el correo.
- No persistir secretos de aplicación en claro. La API necesariamente mantiene copias en memoria durante el proceso; SDKs de Node pueden copiar cadenas y objetos y no ofrecen borrado fiable de todas las copias. Root/kernel/hipervisor comprometidos, swap sin cifrar y volcados pueden exponerlas.
- tmpfs reduce persistencia en almacenamiento de bloques, pero no hace que el secreto sea indetectable: Docker documenta que tmpfs puede paginarse a swap. Deben auditarse swap, core dumps, snapshots, permisos y backups del host.

## Inventario actual

| Clasificación | Variables / recurso | Tratamiento |
|---|---|---|
| Pública | `PUBLIC_SITE_URL`, `PUBLIC_INDEXABLE`, `PUBLIC_CONTACT_MODE`, `PUBLIC_CONTACT_PRIVACY_URL`, `PUBLIC_CONTACT_TERMS_URL`, `PUBLIC_TURNSTILE_SITE_KEY` | Puede aparecer en HTML/JS. La Site Key de Turnstile no es el secreto de validación. |
| Configuración privada | `CONTACT_MODE`, `ENVIRONMENT`, `HOST`, `PORT`, `PUBLIC_ORIGIN`, `TRUSTED_PROXY_CIDRS`, `RESEND_FROM`, `CONTACT_TO`, `TURNSTILE_HOSTNAME` | No siempre son credenciales. `CONTACT_TO` identifica un buzón privado y no se publica. |
| Secretos de aplicación | `RESEND_API_KEY`, `TURNSTILE_SECRET` | Se usan exclusivamente en Fastify. Producción requiere lectura con permisos mínimos. |
| Secretos del gestor | OIDC JWT de máquina, Universal Auth Client Secret, token de cuenta de máquina, credencial cifrada systemd | Solo para aprovisionador/API según patrón seleccionado; no reutilizar credenciales humanas. |
| Credenciales administrativas/infraestructura | Acceso administrador del gestor, VPS/root, Docker socket/grupo, DNS, Resend dashboard, llaves de registro de imágenes | Fuera de la aplicación; acceso humano con MFA, separación de roles, auditoría y recuperación. No compartir con NodeProx. |

El mapa de variables procede de `apps/api/.env.example`, `apps/api/src/config.ts`, el frontend y los Compose locales. La inspección de este MVP encontró ausentes los archivos `.env`, `apps/api/.env` y directorios `.secrets` esperados y no halló estas variables en el proceso de inspección. No se leyeron valores privados.

## Implementación actual y diferencia con producción

Fastify acepta valores directos o rutas `*_FILE`; Compose entrega `RESEND_API_KEY_FILE`, `TURNSTILE_SECRET_FILE`, `CONTACT_TO_FILE` y `RESEND_FROM_FILE`. El Compose normal deja el endpoint deshabilitado y el overlay `compose.live.yaml` asigna `CONTACT_MODE=live` de forma explícita.

El overlay live usa como fuente por defecto `./.secrets`. Docker Compose local implementa secretos file-backed como bind mounts de solo lectura; la declaración Compose controla qué servicio ve cada archivo, pero no cifra el archivo fuente. Por eso `.secrets` es una facilidad para desarrollo controlado, no la fuente de producción que requiere este proyecto. En producción, el `file:` deberá referir a archivos efímeros bajo `/run/mauva-secrets` —un tmpfs del host— y solo el servicio `api` tendrá mounts. Verificar UID/GID/permisos efectivos con la versión de Compose desplegada; no suponer que `uid`, `gid` o `mode` se aplican igual a todos los tipos de fuente.

`apps/api/Dockerfile` no recibe `ARG` de secretos ni define secretos en `ENV`; usa una etapa runtime separada, usuario `node` y modo deshabilitado. `apps/web/Dockerfile` solo copia fuentes/build estático. `.dockerignore` y `.gitignore` excluyen `.env*`, `.secrets`, medios privados y artefactos. **Estado al preparar este informe de gestión (histórico):** todavía no había pipeline `.github`; posteriormente se añadieron workflows locales propuestos de CI/CD documentados en [`CI-CD-SECURITY.md`](CI-CD-SECURITY.md). La protección remota de GitHub no se inspeccionó ni se modificó.

## Segmentación de staging, Turnstile y correo

**Actualización de cliente (2026-12-11):** el subdominio temporal `mauva.nodeprox.org` fue creado; Site Key y Secret Key del widget Turnstile Managed están disponibles; Resend API Key fue creada con permiso Sending access; el dominio remitente fue creado y verificado. Los valores privados permanecen bajo custodia del administrador y no se recibieron, consultaron, copiaron ni registraron. La verificación del alcance de la API key al dominio autorizado y de la allowlist de Turnstile sigue pendiente. El nombre exacto del dominio remitente no fue proporcionado y no debe inferirse.

El hostname de staging `mauva.nodeprox.org` está confirmado por el cliente, pero DNS, TLS, proxy, acceso y disponibilidad no se verificaron desde este entorno. Staging y producción deben mantener configuración/identidad/secret paths separados y, según la recomendación previa, widgets/secretos Turnstile propios por ambiente. Cloudflare permite el FQDN configurado y sus subdominios descendientes: comprobar que la lista incluya solo `mauva.nodeprox.org`, no `nodeprox.org` ni hosts hermanos. El backend debe validar token con Siteverify, `hostname` exacto y `action` esperado. Mantener `PUBLIC_INDEXABLE=false`, `noindex,nofollow` y `robots.txt` disuasorio; no sustituyen la puerta de acceso.

El cliente confirma que un dominio remitente de Resend fue creado y verificado; el nombre exacto y sus DNS no se consultaron. Un administrador debe comprobar en el dashboard que la API Key sea `Sending access` y esté restringida al dominio remitente autorizado exacto (Resend permite restringir una key de envío a un dominio específico). Revisar que `RESEND_FROM` use el dominio permitido, sin revelar la key ni alterar MX/SPF/DKIM/DMARC de NodeProx. La verificación de dominio no aprueba por sí sola el tratamiento de datos ni habilita el contacto.

Staging accesible en Internet requiere evaluar un control adicional al `noindex`: autenticación de proxy/reverse proxy o Cloudflare Access si el DNS y el tráfico efectivamente pasan por Cloudflare. Ninguna alternativa está elegida; no asumir Cloudflare proxy/Tunnel. Debe comprobarse que no haya una ruta directa al origen que evite la autenticación. DNS, Caddy, access policy y firewall permanecen sin cambios.

## Comparativa de gestores externos

| Servicio | Identidad y acceso | Costos/límites observados | Encaje/riesgo para MAUVA |
|---|---|---|---|
| **Infisical Cloud** | Identidades de máquina; Universal Auth entrega un access token de vida limitada. OIDC evita un Client Secret estático cuando el proveedor puede emitir un JWT confiable. Asignación por proyecto y políticas. | Free: hasta 5 identidades y proyectos ilimitados. Pro se factura por identidad e incluye Access Controls, rotación y 30 días de auditoría; confirmar precio vigente, moneda, usuarios que cuentan como identidad y región antes de contratar. | **Recomendación condicional:** mejor ajuste si el VPS ofrece identidad OIDC o se aprueba un Secret Zero protegido por systemd. Pro es necesario para controles/auditoría listados en su página actual; el plan gratuito no se debe asumir equivalente. No se verificó la identidad del VPS ni la residencia/contrato de datos. |
| **Bitwarden Secrets Manager Cloud** | Machine account con permiso `Can read` por proyecto; su token da acceso a esos secretos. El token puede tener caducidad, pero la guía indica que el valor predeterminado puede ser “Never”. | Free: hasta 2 usuarios, 3 proyectos y 3 machine accounts. Auditoría de eventos/API aparece en Teams y Enterprise, que son de pago por usuario. Confirmar precio y caducidad seleccionable al decidir. | Alternativa sencilla y adecuada con proyecto/identidad `mauva-prod-api`; el token es un Secret Zero estático que debe ir cifrado con systemd/TPM o exigir intervención después de reinicios. Sin auditoría en el plan Free, no satisface por sí solo el objetivo de auditoría. |
| **Doppler** | Service Token de solo lectura restringible a un config/proyecto; dirigido a aplicaciones live. El token persistente permite reiniciar una VM sin reconfigurar, pero es Secret Zero estático. | Developer: hasta 3 usuarios, service tokens y 3 días de actividad. Team: la página actual anuncia USD 21/usuario/mes, service accounts, rotación automática y 90 días de logs. Confirmar facturación/región al aprobar. | Producto maduro, pero no mejora el bootstrap genérico del VPS; token requiere protección al reposo. Costo/team es mayor que un pequeño inventario de credenciales. |
| **HashiCorp Vault / HCP Vault** | Vault self-hosted controla secretos, políticas y auditoría; HCP entrega clúster gestionado y facturación de uso. | HCP Vault Dedicated se factura por hora según edición/tamaño y clientes activos; obtener estimación con región y nivel. Vault autogestionado implica operación, alta disponibilidad, sellado/desellado, backups y actualizaciones. | No instalar Vault en el VPS compartido con NodeProx. HCP evita hostear el gestor, pero el costo/operación resulta desproporcionado para dos secretos estáticos y una aplicación. |
| **AWS Secrets Manager** | Muy buen Secret Zero si el servidor corre en AWS y usa una IAM instance role; fuera de AWS hacen falta credenciales iniciales o federación adicional. | La página oficial publica USD 0.40/secret/mes y USD 0.05 por 10,000 llamadas API (más impuestos/condiciones/región). | No se conoce el proveedor del VPS ni existe evidencia de identidad AWS; no recomendar hasta verificar que la instancia sea AWS. No crear credenciales de IAM estáticas en un `.env`. |

Precios/planes son páginas vigentes consultadas el 2026-12-11 y pueden cambiar; los planes free no equivalen a controles/auditoría empresariales. No se creó cuenta ni se inició prueba gratuita.

## Arquitectura propuesta (pendiente ADR)

1. Crear entornos/proyectos independientes `mauva-dev`, `mauva-staging` y `mauva-prod`; producción separada también de NodeProx. Desarrollo usa valores sintéticos. No facilitar lectura productiva a developers ni CI.
2. Identidad humana administradora, con MFA y acceso temporal, administra valores, rotación y recuperación. Identidad `mauva-prod-api` solo puede leer el conjunto de secretos de runtime; no puede crear/editar usuarios, recursos o secretos.
3. Preferir OIDC/JWT de workload del proveedor del VPS, restringiendo `iss`, `sub`, `aud`, proyecto y entorno. La existencia de este token no se asume; se comprueba durante auditoría de VPS.
4. Si no hay identidad federada, la alternativa para arranque desatendido es guardar **solo la credencial de bootstrap cifrada** con `systemd-creds` ligada a TPM2 y, cuando sea viable, a PCRs aprobados. Un servicio systemd limitado la descifra en su credential directory, obtiene secretos de aplicación y los escribe con permisos mínimos en `/run/mauva-secrets` sobre tmpfs. Si no existe TPM, el cifrado por clave host protege frente a robo del disco apagado, pero no frente a root/compromiso del SO. Si no se acepta esa protección, usar bootstrap manual temporal tras cada reinicio; no inventar una identidad automática.
5. Compose monta archivos de `/run/mauva-secrets` como secretos de solo lectura únicamente en Fastify. El directorio web/Nginx no declara ni comparte ese mount. No pasar secretos como valores de `environment`, línea de comandos, build args o variables del proceso Docker.
6. Fastify lee los archivos mediante el mecanismo `*_FILE` actual. Los valores pasan a memoria de Node durante la vida del proceso. El endpoint sigue `CONTACT_MODE=disabled` hasta que privacidad y la activación reciban aprobación separada.
7. Fallo de autenticación, lectura, política, red al gestor o ausencia de archivo debe detener el arranque de Fastify/live; nunca caer a `.env`, valores anteriores no identificados o modo mock. Salud no expone nombres ni existencia de secretos.

### SDK en memoria frente a aprovisionador + tmpfs

| Patrón | Ventajas | Costes y riesgos | Decisión sugerida |
|---|---|---|---|
| SDK cliente de gestor integrado al bootstrap Fastify | No escribe los secretos de aplicación a un archivo; puede obtener valores por identidad federada y entregarlos directamente a `buildApp`. | Requiere dependencia/cambios de API, reintentos del gestor, política de refresh y Secret Zero dentro del workload; cadenas JS no se pueden borrar de forma garantizada. La app debe fallar cerrado y renovar/reiniciar con orden. | Preferirlo solo si una identidad de workload sin secreto está disponible y el SDK es oficialmente soportado; implementar después de aprobar ADR. |
| Provisioner host + tmpfs + `*_FILE` actual | Conserva contrato, sin dependencia nueva de Fastify; secretos de aplicación en archivos con ciclo de vida del arranque, solo montados en API. Hace explícita la limpieza y separa gestor de API. | Requiere proceso/identidad host, permisos UID/GID, bind mount Compose local, prueba de tmpfs/swap/core dump y recrear el contenedor MAUVA API al rotar. El Docker daemon/root del host puede leer los mounts. | **Propuesta inicial por simplicidad**, condicionada a prueba Linux en VPS, auditoría y autorización. No es protección ante administrador/root comprometido. |

## Secretos, rotación y recuperación

- Resend: clave exclusiva `Sending access`, dominio limitado cuando exista un dominio verificado; nunca usar MCP/OAuth admin como credencial de backend.
- Turnstile: widget/site key pública por entorno y secret key privada por entorno. Registrar hostnames/actions esperados, limitar y rotar desde la consola sin copiar el secret a frontend.
- Destinatario `CONTACT_TO` y remitente `RESEND_FROM` son configuración privada; se guardan en el gestor para no incluir buzón interno en repositorio o artefactos.
- Ante rotación: generar nueva versión/credencial, actualizar gestor, provisionar a un nuevo directorio efímero, validar Fastify con prueba sintética, recrear exclusivamente el contenedor API MAUVA y revocar anterior solo tras aceptación. Nunca reiniciar NodeProx como parte de esa operación.
- Si la plataforma no soporta solapamiento de claves, coordinar ventana breve y procedimiento de rollback. No guardar copia clara “por si acaso”.
- Recuperar desde versión cifrada del gestor + identidad administrativa break-glass con MFA. Probar recuperación sin exportar valores y documentar responsables. Rotar inmediatamente cualquier secreto que no pueda reconciliarse.

## Controles complementarios

- Cero secretos en build context, imagen, `ENV`, `ARG`, labels, `docker inspect`, logs de app/proxy, reportes o crash dumps. Docker Build Secrets se usan solo para secretos de **build** si un día son necesarios; no sirven como almacén de runtime.
- `LimitCORE=0` para servicios de bootstrap/API y contenedores no deben volcar memoria. Revisar `fs.suid_dumpable`, `kernel.core_pattern`, swap y `memswap_limit` sin tocar el host compartido; cualquier cambio de host requiere aprobación/ventana por impacto en NodeProx.
- Excluir `/run` de backup/snapshot de disco y evaluar snapshots de memoria/hibernación del proveedor. tmpfs puede ser paginado a swap; si no se puede controlar swap, registrar ese riesgo.
- No montar Docker socket, HOME/credential stores o volúmenes de NodeProx en MAUVA. Acceso al grupo Docker equivale a control elevado del host: minimizar operadores.
- Entorno de gestor/auditoría y logs de acceso separado por proyecto. Secret access read-only, límites de IP donde estén disponibles y alertas por cambios/lecturas inusuales.

## Estado de herramientas y decisiones

- El estado anterior de inspección heurística y ausencia de CI es histórico (MVP 2.1). Hoy existen `.github/workflows`, scripts con Gitleaks/Trivy pinneados y preparación CI local; no se han habilitado ni ejecutado en Actions.
- Trivy 0.77.0 escaneó localmente las imágenes pre/post remediación. Los reports finales tienen 0 CVE en severidad CRITICAL/HIGH/MEDIUM/LOW y 0 secret matches; se guardan sanitizados y con sus SBOM CycloneDX en `docs/testing/MVP-23-trivy/`. Esto no equivale a revisar GitHub Secret Scanning ni certifica ausencia de riesgos.
- Gitleaks había pasado sobre checkout/commits en la validación MVP 2.2; para este MVP 2.3 aún se registrará una ejecución diferencial. Imágenes nuevas no contienen los CVE npm del runtime; no exponer hallazgos de secretos ni datos de informe de secretos.
- GitHub Secret Scanning/Push Protection no se inspeccionó ni cambió. Depende de visibilidad y plan de GitHub; verificarlo en la siguiente revisión autorizada. No habilitarlo/remotely sin autorización.
- Estado de herramientas de gestores y cuentas: no se consultó configuración de proveedores de secretos y no hay recursos creados.

## Referencias oficiales

- [OWASP Secrets Management](https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html)
- [OWASP CI/CD Security](https://cheatsheetseries.owasp.org/cheatsheets/CI_CD_Security_Cheat_Sheet.html)
- [OWASP Docker Security](https://cheatsheetseries.owasp.org/cheatsheets/Docker_Security_Cheat_Sheet.html)
- [Docker Compose secrets](https://docs.docker.com/compose/how-tos/use-secrets/), [tmpfs](https://docs.docker.com/engine/storage/tmpfs/) y [Docker Build Secrets](https://docs.docker.com/build/building/secrets/)
- [Bitwarden plan](https://bitwarden.com/help/secrets-manager-plans/), [machine accounts](https://bitwarden.com/help/machine-accounts/)
- [Infisical pricing](https://infisical.com/pricing), [machine identity](https://infisical.com/docs/documentation/platform/identities/overview), [OIDC](https://infisical.com/docs/documentation/platform/identities/oidc-auth/general), [Universal Auth](https://infisical.com/docs/documentation/platform/identities/universal-auth)
- [Doppler pricing](https://www.doppler.com/pricing), [service tokens](https://docs.doppler.com/docs/service-tokens)
- [HCP Vault billing/pricing](https://developer.hashicorp.com/hcp/docs/hcp/admin/billing/pricing-definitions), [Vault docs](https://developer.hashicorp.com/vault/docs)
- [AWS Secrets Manager pricing](https://aws.amazon.com/secrets-manager/pricing/)
- [systemd-creds](https://www.freedesktop.org/software/systemd/man/latest/systemd-creds.html)
- [GitHub secret scanning](https://docs.github.com/en/code-security/secret-scanning/concepts/secret-security/secret-scanning)
- [Resend API key security](https://resend.com/docs/knowledge-base/how-to-handle-api-keys), [Turnstile](https://developers.cloudflare.com/turnstile/)

## Addendum MVP 2.3 — Secret Zero (2026-12-12)

ADR 0006 continúa **propuesto y no aprobado**. El candidato priorizado para evaluación es Bitwarden Secrets Manager Cloud: un proyecto por ambiente y machine account con Can read, administrado por un provisioner systemd. GitHub Actions retiene solo la identidad de despliegue SSH/host key dentro del Environment y no recupera valores runtime. La integración Bitwarden GitHub Actions requiere un access token y publica los valores como variables enmascaradas dentro del job, por eso no se elige para arranque/recuperación de la API.

Para un reinicio autónomo del host, la propuesta es token BWS de máquina con expiración explícita cifrado con `systemd-creds`/`LoadCredentialEncrypted=`, TPM2/vTPM preferido. Systemd entrega credential protegida al provisioner; este descarga a `/run/mauva-secrets` y monta los `_FILE` únicamente en Fastify. Sin TPM, host-key no cubre un host comprometido; bootstrap manual elimina token duradero pero requiere operador tras reinicio. El administrador debe elegir entre estas exposiciones/disponibilidad.

Evaluar: plan/costo/región/DPA/retención, TPM/systemd/swap/core dumps/snapshots/red, expiración y revocación (incluye sesión BWS ya autenticada), respuesta a outage, recovery/break-glass, y Compose seguro. `compose.live.yaml` fuerza `CONTACT_MODE=live`: no aplicar; hace falta revisar un arranque fail-closed con secretos presentes y contacto disabled. No se creó credencial ni se ingresó valor.

Referencias: [machine accounts](https://bitwarden.com/help/machine-accounts/), [access tokens](https://bitwarden.com/help/access-tokens/), [GitHub Actions integration](https://bitwarden.com/help/github-actions-integration/) y [systemd credentials](https://systemd.io/CREDENTIALS/).
