> Cierre staging MVP2.7: implementación e instalación real confirmadas por el administrador. No repetir instalación, cifrado o pruebas. Riesgo host-key/root/disco aceptado y vigente. Producción y activación del contacto no se dan por validadas.

> Estado vigente: ACEPTADO por decisión expresa del cliente para systemd-creds con clave del host. Proveedores anteriores descartados para runtime.

# ADR 0006 — Credenciales cifradas con systemd-creds y entrega efímera

- **Estado:** Aceptado por decisión expresa del cliente para systemd-creds host. Instalación/despliegue remotos siguen sujetos a ejecución administrativa.
- **Historial:** la evaluación original era propuesta; se conserva abajo como antecedente, superado por la decisión definitiva.
- **Fecha:** 2026-12-11.
- **Ámbito:** secretos de la API pública Fastify y eventual ejecución en el VPS compartido.
- **Relacionado:** ADR 0005 (Fastify/VPS), guía [`docs/security/SECRETS-MANAGEMENT.md`](../security/SECRETS-MANAGEMENT.md), threat model y runbook de bootstrap.

## Contexto

MAUVA ejecuta Astro estático y una API Fastify. Contacto real permanece deshabilitado. `apps/api/src/config.ts` soporta lectura de variables `_FILE`; `compose.live.yaml` asigna secrets solo a API, pero sus fuentes por defecto son archivos bajo `.secrets`, que en Compose local son bind mounts sin cifrado en origen. Esto no cumple la meta de producción de evitar plaintext persistente en disco. VPS Linux, proveedor, TPM, OIDC, swap, snapshots, backups y permisos aún no se auditaron.

### Actualización de contexto de infraestructura (2026-12-11)

El cliente confirma un alojamiento temporal de MAUVA en el subdominio creado `mauva.nodeprox.org` dentro del VPS existente hasta disponer del dominio definitivo. Se conserva la identidad separada de NodeProx; este dato no autoriza acceso o cambios al VPS, DNS o Caddy. DNS/TLS/proxy no se verificaron localmente. `CONTACT_MODE=disabled` y `noindex` se mantienen obligatorios.

### Actualización confirmada de credenciales bajo custodia (2026-12-11)

El cliente confirma que el FQDN `mauva.nodeprox.org` fue creado; Site Key y Secret Key Turnstile están disponibles; una API Key Resend se creó con permiso Sending access; y el dominio remitente se creó y verificó. No se recibió ningún valor, no se verificó el scope por dominio de Resend ni la allowlist del widget, y el nombre del dominio remitente no se proporcionó. No inferirlo ni incluirlo en documentación. Estas confirmaciones no cambian el estado del ADR ni autorizan runtime, envío o publicación. Turnstile y Resend necesitan comprobar las restricciones precisas antes del uso.

### CI/CD GitHub — propuesta MVP 2.2

Consulta GitHub de solo lectura encontró repo público y `main` default; settings/rulesets/plan no se inspeccionaron. Se propone GitHub Actions para validar y GHCR por SHA/digest, con ambientes `staging`/`production` y SSH restringido. GitHub conservaría solamente credenciales de deploy por environment; no Resend/Turnstile. Secretos runtime quedan en gestor/provisioner del host. OIDC solo si broker/manager valida claims; no es autenticación SSH genérica. Todo gate sigue desactivado hasta cerrar aprobaciones, red, entorno, hostname y manager. Ver [ADR 0007](0007-ci-cd-github-actions-vps.md).

El widget Turnstile Managed y sus Site/Secret Keys están disponibles bajo custodia administrativa; no se recibió ni inspeccionó ningún valor. Sigue sin verificarse la lista de hostnames. Para staging debe permitirse solo `mauva.nodeprox.org`, no `nodeprox.org`, pues el FQDN configurado autoriza sus descendientes. Usar widget/credenciales separados para staging y producción según recomendación previa.

El cliente confirma que se creó y verificó un dominio remitente de Resend y que existe una API Key con `Sending access`. Su nombre exacto no fue entregado. Revisar su domain restriction y no tocar registros de correo de NodeProx; no asumir que coincide con el candidato histórico `mail.mauva.nodeprox.org`.

Como staging podría ser resoluble públicamente, `noindex` no constituye control de acceso. Evaluar una capa de acceso adicional (p. ej., autenticación en proxy, o Cloudflare Access solo si DNS/ruta realmente pasan por Cloudflare) y evitar dejar bypass directo al origen. No configurar ni activar controles sin autorización y auditoría de la topología.

## Requisitos

- Gestor externo administrado; no instalar bóveda en host NodeProx.
- Separación de entornos, proyectos y NodeProx; acceso mínimo; auditoría/rotación/recovery.
- El web estático no recibe secretos; el CI/dev no lee producción.
- Valor de aplicación en memoria solo durante uso; sin plaintext persistente en VPS; el secreto Zero requiere análisis aparte.
- Fastify falla cerrado si falta acceso/secret. Contacto no se activa con solo provisionar credenciales.
- No cuentas, costos, cambios DNS, VPS, remote GitHub ni secretos reales en esta propuesta.

## Alternativas consideradas

1. **Infisical Cloud**: candidato principal condicional. Identidad OIDC puede evitar credencial estática si el proveedor de VPS emite JWT verificable; Universal Auth crea access token corto, pero aún requiere Client Secret bootstrap. El plan Pro incluye controles/rotación/auditoría según catálogo actual; costo por identidad y residencia deben aprobarse.
2. **Bitwarden Secrets Manager Cloud**: alternativa simple; machine account `Can read` limitado a proyecto y token dedicado. Un token estático crea Secret Zero; logs/audit del plan Teams son de pago. No elegir plan Free como sustituto de auditoría requerida.
3. **Doppler**: service token solo lectura por config, pero token estático y menor historial de eventos en free. Precio Team por usuario hace falta aprobación.
4. **HCP Vault / Vault self-hosted**: fuerte y configurable, pero HCP cluster/client usage o carga de operar Vault propia no son proporcionales. No desplegar en host compartido.
5. **AWS Secrets Manager**: IAM instance role sería opción excelente si VPS es AWS; hoy no se conoce proveedor. Credencial IAM larga en VPS externo no se acepta.
6. **Inyectar `.env`/Compose file persistente**: no satisface requisitos y se rechaza como patrón de producción.

## Decisión propuesta

**Preferir Infisical Cloud con OIDC de máquina** solo si la auditoría confirma identidad federada de VPS, claims bien restringibles y plan aprobado con Access Controls y logs. Una identidad `mauva-prod-api` leerá únicamente paths de producción MAUVA.

Si no existe OIDC en el proveedor, comparar plan con Bitwarden Secrets Manager Teams e Infisical Universal Auth. Solo aceptar bootstrap estático si se cifra con `systemd-creds` vinculado a TPM2; de lo contrario el arranque requerirá un operador temporalmente. No almacenar token admin en `.env` ni en Docker config.

Para entregar secretos de aplicación, la propuesta inicial es provisionador host -> `/run/mauva-secrets` en tmpfs -> Compose file secret read-only solo a Fastify -> config `*_FILE` existente. No añadir SDK hasta que el ADR se acepte. El source de Compose deberá estar realmente en tmpfs, con UID/GID/permisos efectivos verificados en Linux. No afirmar protección contra root/daemon: comparten host y el proceso usa secretos en memoria.

## Opciones descartadas por ahora

- Secret manager autoalojado en VPS compartido: amplía superficie y no hay aislamiento/capacidad auditados.
- SDK de manager en Fastify: no es necesario mientras file interface funciona; añade dependencia y lifecycle de refresh antes de validar identity/Secret Zero.
- CI pasando valores secretos: no hay workflow actual y OWASP recomienda evitar que runtime secrets pasen por CI cuando el workload puede recuperar sus propios secretos.
- Swap/core dump/snapshot: no se puede suponer seguro; host auditoría pendiente. No cambiar políticas del VPS sin autorización.

## Consecuencias y riesgos

- No hay garantía de autoarranque seguro hasta decidir OIDC/TPM; manual bootstrap puede ser necesario.
- El aprovisionador host/Docker daemon puede acceder a secrets; grupo Docker es elevación de host. Usuario/servicio y acceso deben minimizarse.
- `/run` tmpfs se puede paginar a swap y el proceso Node mantiene secretos en memoria. Core dumps, RAM snapshots, root/kernel/hypervisor comprometidos quedan fuera de protección.
- Rotación de secret file exige recrear solo API para volver a montar el archivo; no hay reload en caliente. No toca NodeProx.
- Costos, jurisdicción, DPA, identidad de VPS, región, audit retention, condiciones del free plan, ownership de backup y recuperación requieren decisión humana.

## Aprobaciones pendientes

- Proveedor/plan/costo y región.
- Confirmación si VPS da workload identity OIDC; si no, aprobación de TPM-bound systemd credential o bootstrap manual.
- Ownership de gestor, identidad de producción y operator break-glass.
- Confirmar restricciones legales/privacidad y retención de información antes de permitir email real.
- Prueba de Linux staging completa de Compose source tmpfs, UID/GID, swap, core dumps, reinicio y restore.
- Aprobación comercial/separada de Resend/Turnstile y habilitación futura del contacto.
- Verificar con administrador DNS resolución/TLS/proxy del hostname ya creado `mauva.nodeprox.org`; no alterar registros Caddy/DNS.
- Verificar la allowlist del widget Turnstile (solo el FQDN staging preciso) y que Siteverify valida hostname/action; no compartir keys. Aprobar widget independiente para producción antes de crear/usar sus claves.
- Verificar en Resend que la API key `Sending access` esté restringida al dominio remitente ya verificado. No compartir la key ni tocar DNS/mail de NodeProx. Nombre del dominio remitente no registrado; decidir transición al dominio final.
- Decidir mecanismo de control de acceso para staging, su integración con prueba/operación y confirmar que el origen no admita acceso que evite el proxy.
- Confirmar que staging conserva `noindex` desde build/runtime y `robots.txt` disuasorio; esto no sustituye autenticación.

## Referencias

- [OWASP Secrets Management](https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html)
- [OWASP CI/CD Security](https://cheatsheetseries.owasp.org/cheatsheets/CI_CD_Security_Cheat_Sheet.html)
- [Compose secrets](https://docs.docker.com/compose/how-tos/use-secrets/), [tmpfs](https://docs.docker.com/engine/storage/tmpfs/) y [systemd-creds](https://www.freedesktop.org/software/systemd/man/latest/systemd-creds.html)
- [Turnstile Hostname Management](https://developers.cloudflare.com/turnstile/additional-configuration/hostname-management/), [widget management](https://developers.cloudflare.com/turnstile/get-started/widget-management/dashboard/) y [validación server-side](https://developers.cloudflare.com/turnstile/get-started/server-side-validation/)
- [Resend domains](https://resend.com/docs/dashboard/domains/introduction) y [custom return path](https://resend.com/changelog/custom-return-path); los registros concretos deben tomarse del panel del dominio cuando exista una aprobación, no de ejemplos estáticos.
- Planes oficiales: [Infisical](https://infisical.com/pricing), [Bitwarden](https://bitwarden.com/help/secrets-manager-plans/), [Doppler](https://www.doppler.com/pricing), [HCP Vault](https://developer.hashicorp.com/hcp/docs/hcp/admin/billing/pricing-definitions), [AWS](https://aws.amazon.com/secrets-manager/pricing/)

## Addendum MVP 2.3 — Secret Zero para VPS (2026-12-12)

**Estado sigue: Propuesta; ninguna opción o proveedor queda aceptado.** Este addendum conserva la evaluación anterior de Infisical como alternativa y registra la evaluación solicitada para Bitwarden + GitHub Actions. La recomendación de 2.1 de Infisical/OIDC se marca como antecedente: no se ha comprobado que el VPS ofrezca identidad de workload y no se puede asumir.

### Arquitectura de trabajo preferida

1. GitHub Actions Secrets/Environments: únicamente llave SSH de deploy y `known_hosts` aprobado por ambiente. Ningún secreto Resend/Turnstile/runtime. El deploy key es una credencial distinta y restringida, revocable.
2. Bitwarden Secrets Manager Cloud, si se aprueban proveedor/plan/región/DPA: proyecto y machine account `Can read` dedicados por entorno; no compartir staging/prod/NodeProx; Secret Manager guarda solo valores runtime autorizados para API MAUVA. Las claves de cliente Bitwarden no entran en la web ni el build.
3. Host systemd provisioner obtiene los valores solo durante el arranque y escribe archivos `_FILE` en `/run/mauva-secrets`, montados solo a Fastify y únicamente por Compose revisado que conserve `CONTACT_MODE=disabled`.
4. Para reinicios automáticos, proteger el access token de Bitwarden como systemd credential cifrada en almacenamiento host, preferentemente TPM2/vTPM más clave local (`LoadCredentialEncrypted=` / `systemd-creds`). El texto claro se limita al proceso/credential runtime y memoria; el ciphertext persistente sigue siendo un bootstrap privilegiado, no una eliminación de Secret Zero.

Bitwarden permite scope por proyectos y permisos read/read-write de machine accounts; access tokens no son recuperables después de crearlos, expiran por defecto en `Never` salvo selección y una sesión ya autenticada podría seguir obteniendo/decrypting hasta una hora tras revocación. Requiere token con fecha de expiración, proceso de rotación probado, invalidación de sesión y reinicio controlado del provisioner. Fuentes: [machine accounts](https://bitwarden.com/help/machine-accounts/) y [access tokens](https://bitwarden.com/help/access-tokens/).

### Plan, límites y costo

La página oficial consultada ofrece Free (hasta 2 usuarios, 3 proyectos y 3 machine accounts; sin event/audit logs), Teams (máximo 20 machine accounts incluidas, audit/event logs y APIs; precio por usuario) y Enterprise (hasta 50 machine accounts y controles avanzados; precio por usuario). La página no publica un precio numérico en el documento de planes; validar tarifa/impuestos/periodicidad en la cotización actual antes de escoger. Free puede cubrir staging+producción técnicamente, pero no cubre el requisito de auditoría de eventos. Teams parece el mínimo para auditoría, sujeto a costo y retención confirmados. [Planes oficiales](https://bitwarden.com/help/secrets-manager-plans/).

### Opciones de recuperación comparadas

| Mecanismo | Recuperación tras reboot del VPS | Secret Zero / exposición | Estado |
|---|---|---|---|
| systemd credential cifrada con TPM2 + gestor | Automática si systemd/TPM, red y Bitwarden están disponibles | Token cifrado en disco, descifrado ligado al host; runtime en RAM protegida por systemd; root/kernel/hypervisor y pérdida del TPM siguen siendo riesgos | Recomendación técnica condicional; requiere auditoría/prueba y aprobación del administrador |
| systemd credential usando clave local/host | Automática si el archivo de credencial y clave host están disponibles | Aporta protección ante robo de disco apagado en ciertos escenarios, no frente a root del host | Fallback solo tras aceptación explícita, auditando backup/recuperación de clave |
| GitHub Actions Secrets + BWS Action / bootstrap de runner por SSH | Requiere una ejecución CI/deploy después del reboot, GitHub/runners y conectividad | El token BWS en GitHub permite a runner recuperar secretos; la integración de Bitwarden inyecta secretos como variables enmascaradas de Actions. El runner/proceso los ve; pasan por SSH si se reenvían. No es autoarranque independiente | No recomendado como acceso runtime recurrente. Puede ser recuperación manual autorizada con BWS token de alcance mínimo y vencimiento |
| OIDC GitHub directo a Secret Manager | No aplica al reboot autónomo del VPS, salvo broker/host pull con JWT verificable | Evita clave estática solo si Bitwarden/proveedor/broker valida realmente los claims | No se encontró integración directa genérica; GitHub OIDC no sustituye SSH para VPS. No emitir `id-token: write` sin trust configurado |
| Bootstrap manual | Operador repite el paso después de reboot | Sin bootstrap duradero, pero disponibilidad depende de operador | Fallback más restrictivo si no se acepta token cifrado persistente; no ofrece autoarranque |

La documentación de systemd describe `LoadCredentialEncrypted=` y el posible cifrado ligado a TPM2/clave de host; valida que el ciphertext no ofrece seguridad frente a host comprometido. Ver [systemd credentials](https://systemd.io/CREDENTIALS/). La acción oficial de Bitwarden inyecta secretos recuperados como variables enmascaradas del job, por lo que no se utilizará para recibir secretos de aplicación durante deploy: [GitHub Actions integration](https://bitwarden.com/help/github-actions-integration/).

### Comportamiento requerido por fallos

- **Reinicios de contenedor API:** Compose remonta archivos efímeros durante la vida del servicio. Si el filesystem `/run` o archivos no existen, no arrancar `live`; usar configuración segura `disabled`. Actualmente el overlay [`compose.live.yaml`](../../compose.live.yaml) fuerza `CONTACT_MODE=live`, por lo que debe revisarse/crear mecanismo que falle cerrado antes de habilitar secretos; no ejecutar ese overlay en esta fase.
- **Reboot VPS:** systemd reprovisiona desde gestor antes de cualquier modo permitido; manager/Internet/TPM fallido => API queda disabled y servicio de contacto no disponible, nunca usar secreto expirado/cache persistente. Si no existe recuperación automática autorizada, esperar operador.
- **Rotación/revocación:** provisionar nueva versión bajo `/run` con permisos, probar API sintética sin activación real; recrear solo API MAUVA; revocar antigua luego de confirmar; invalidar sesiones BWS existentes y verificar token expirado/revocado.
- **Gestor o GitHub indisponible:** BWS outage bloquea bootstrap; GitHub outage impide CI/deploy pero no debe impedir reiniciar un host ya aprovisionado, si systemd credential de bootstrap puede refrescar BWS. No persistir runtime secrets como fallback.
- **Deploy/rollback:** imagen previa exacta (digest) no almacena secretos; rollback solo stack MAUVA y usa secretos runtime vigentes bajo el mismo contract. No rollback a Compose/imagen que active contacto por default. Revisión del script de rollback/Compose debe verificarlo.

### Pendientes del administrador

- Elegir Bitwarden Cloud u otra alternativa y plan/costo/región/retención/DPA; confirmar eventos de auditoría y ownership/administradores/break-glass. Plan gratuito no se considera automáticamente suficiente.
- Autorizar o rechazar el token de máquina persistente cifrado en el host; indicar preferencia TPM2, host-key o bootstrap manual.
- Confirmar VPS, systemd, versión, TPM/vTPM, Secure Boot/PCR, swap, core dumps, snapshots, red/egress al gestor y respaldo; procedimiento solo después de auditoría del host.
- Definir protección para staging, hostname/manejo de noindex, legal/privacy; contacto real sigue deshabilitado.
- Verificar desde consolas del administrador: dominio exacto al que está restringida la API key Resend y allowlist Turnstile solo `mauva.nodeprox.org`; no registrar valores ni inferir nombre del remitente.

No se creó cuenta, proyecto, máquina, token, secret ni credential. Ningún valor real se recibió o leyó, y no se cambió GitHub, VPS, Docker remoto, Caddy, DNS, Resend o Cloudflare.

## Addendum — MVP 2.4: auditoría del host no ejecutada

En 2026-12-12 la sesión no contaba con identidad SSH de VPS verificada; no se abrió conexión. Por ello no hay evidencia de systemd, TPM/vTPM, swap, snapshots, dumps, red ni soporte de recuperación del host. Este addendum no acepta el ADR ni convierte una opción en decisión.

Según el contexto más reciente del administrador, Bitwarden Secrets Manager es el proveedor candidato. La mención anterior de Infisical como candidato técnico condicional queda como alternativa histórica, no como selección. El runbook deberá comparar Bitwarden con las capacidades verificadas del VPS antes de recomendar su implementación.

Preferencia condicional: Bitwarden + systemd-creds ligada a TPM2 puede permitir bootstrap automático tras reinicio y deja ciphertext persistente; el plaintext queda en el proceso/memoria/tmpfs. La opción manual minimiza persistencia pero necesita operador; GitHub Actions temporal minimiza persistencia local, pero depende de runner/SSH/GitHub y no resuelve reinicio autónomo. Fallo del gestor o del bootstrap mantiene contacto disabled.

Antes de aceptar ADR 0006 se requiere evidencia de MVP 2.4 y decisión administrativa sobre ciphertext Secret Zero, TPM y recuperación, proveedor/plan/región/DPA/logs, rotación, acceso de emergencia, egress y tratamiento de datos. Registro de evidencia: [`docs/testing/MVP-24-vps-audit.md`](../testing/MVP-24-vps-audit.md). No alterar NodeProx, no crear identidades/secrets y no activar contacto como parte de esa evaluación.

## Addendum MVP 2.5 — auditoría del host disponible (2026-12-13)

La instalación root-managed del auditor y su forced-command restringido fueron confirmados por el administrador. Se ejecutó una auditoría remota de solo lectura con éxito. El inventario del host se retiene fuera del repositorio y Notion; este registro no publica métricas ni topología detalladas.

La auditoría no confirmó TPM2/vTPM. Por tanto, TPM no se considera una capacidad disponible para justificar arranque autónomo. Para el staging inicial, se recomienda no provisionar ningún secreto runtime y conservar `CONTACT_MODE=disabled`. Si posteriormente se habilita contacto, el fallback de menor persistencia es bootstrap manual; requiere intervención tras reinicio. `systemd-creds` cifrada con clave del host podría permitir reboot sin operador, pero deja un ciphertext persistente y puede perder su protección si ciphertext y clave se copian juntos en backups/snapshots. No aprobar esa persistencia sin decisión explícita del administrador, política de backup y ejercicio de recuperación. El plaintext runtime sigue limitado a `/run`/tmpfs y Fastify.

Bitwarden Secrets Manager continúa como candidato, no seleccionado. Antes de crear identidad/secret confirmar plan, región, DPA/retención/event logs, scope de machine account, caducidad, rotación/revocación, recuperación y límites de acceso. Fallo de manager/bootstrap debe mantener el contacto deshabilitado. Revisar core dumps y los canales de logging/backups antes de introducir valores.

La integración por fases y gates está en [`MVP-25-infrastructure-consolidation.md`](../testing/MVP-25-infrastructure-consolidation.md). ADR 0006 conserva estado **propuesto/pendiente de aprobación**; no se creó secreto ni se modificaron Bitwarden, systemd, VPS o Compose.


## MVP 2.6 — base local autorizada (2026-12-13)

Cliente autoriza implementar localmente proxy dedicado, privada web/API, egreso API, límites 128/384 MiB y 0.25/0.50 CPU, CI/GHCR controlado y promoción manual por digest; Bitwarden Cloud con bootstrap manual por entorno. Implementados compose.staging.yaml standalone, overlay opcional _FILE, CLI bootstrap sin token persistente, Caddy candidato y helper de promoción con rollback. Se conserva desarrollo. CONTACT_MODE=disabled literal; sin secrets para primer staging. La adopción local no aprueba operaciones remotas ni persistencia Secret Zero; ADR 0006 continúa pendiente para activación administrativa.

Corrección al MVP2.5: Caddy en contenedor podría usar network_mode=host; comprobar modo antes de descartar loopback. Red bridge dedicada requiere persistencia en fuente Compose existente, ventana/rollback. Guía: [staging-implementation.md](../ops/staging-implementation.md). Evidencia: [MVP-26-infrastructure.md](../testing/MVP-26-infrastructure.md). Sin stage/commit/push/VPS; PSYWEB-23/3 abiertos.


## Decisión definitiva — systemd-creds host (2026-12-13)

Cliente aprueba cifrado con clave del host sin TPM ni gestor externo y acepta riesgo root/copia completa de disco. .cred por entorno en /etc/mauva-secrets; LoadCredentialEncrypted valida nombre/integridad y publica archivos UID1000 0400 en RAM para Docker. systemd mantiene además copia efímera privada en /run/credentials. Backend ordenado por Requires/After/BindsTo, Docker restart=no, systemd supervisa API. Recuperación tras reboot al habilitar API en la ventana de despliegue; CONTACT_MODE=disabled.

Instalador administrativo único/idempotente no reemplaza .cred ni host key; valida descifrado/runtime. Rotación conserva ciphertext anterior y revocación bloquea entorno. Dumps=0, backups cifrados con custodia separada y recuperación probada. Sin instalación remota ni secretos reales. [Procedimiento](../ops/systemd-credentials.md).


## Cierre de secretos staging — evidencia administrativa MVP2.7

El administrador confirma paquete/hash verificados; cuatro credenciales cifradas con clave host; servicio staging enabled/active, Result=success, ExecMainStatus=0 y LimitCORE=0; runtime UID/GID1000 modo0400 y directorio root0700; acceso no autorizado denegado; tmpfs endurecido; reinicio de servicio y recuperación comprobados. Se acepta esta evidencia sin repetir pruebas ni acceder a valores. /opt/mauva existe separado de NodeProx. Esto cierra secretos de staging, no prueba reboot completo ni habilita API/correo. El riesgo de root o copia de disco junto con la clave host se mantiene, con respaldo cifrado/custodia separada. Bitwarden/bws y Actions Secrets descartados para runtime.
