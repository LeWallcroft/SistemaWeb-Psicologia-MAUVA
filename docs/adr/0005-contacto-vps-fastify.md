# ADR 0005 — API de contacto Node.js preparada para VPS MAUVA

- **Estado:** propuesta para producción; implementación local preparada y validada parcialmente.
- **Fecha:** 2026-12-11.
- **Ámbito:** alojamiento y endpoint de consultas empresariales de MAUVA.
- **Relacionado:** ADR local 0004 (propuesta Worker); no es el ADR-004 global de Notion.

## Contexto

El cliente confirmó que la web pública MAUVA se alojará en el VPS actual donde funciona NodeProx, bajo dominio propio e independiente. No autorizó tocar ni inspeccionar remotamente NodeProx. La salida de Astro debe seguir estática y el formulario mantiene el contrato `POST /api/consultas-empresariales`. El envío real permanece deshabilitado hasta aprobación legal/privacidad y configuración externa.

### Aclaración posterior de staging (2026-12-11)

El cliente decidió que, temporalmente y mientras no adquiera el dominio definitivo, MAUVA puede residir bajo un subdominio de `nodeprox.org` en el mismo VPS. El candidato `mauva.nodeprox.org` está pendiente de confirmar. La decisión anterior de dominio independiente permanece como objetivo para el dominio final; la excepción temporal no convierte MAUVA en un módulo ni permite compartir activos operativos con NodeProx. No hay autorización para DNS, Caddy, acceso al VPS ni despliegue. Staging conserva `noindex` y `CONTACT_MODE=disabled`; el acceso público debe evaluarse por separado.

## Decisiones confirmadas por cliente

- VPS compartido como capacidad de infraestructura, dominio MAUVA independiente.
- Uso temporal de un subdominio de `nodeprox.org` para staging, a la espera de confirmar el FQDN exacto; el hostname final propio continúa siendo el objetivo de producción.
- NodeProx y MAUVA aislados en código, API, datos, credenciales, variables, volúmenes, usuarios y ciclos de despliegue.
- El VPS, Docker Engine y proxy inverso existentes pueden compartirse después de una auditoría de solo lectura.

## Propuesta técnica local

- Frontend Astro estático servido por Nginx sin privilegios.
- API mínima Fastify (prioridad solicitada) y plugin `@fastify/rate-limit`, en contenedor separado, solo accesible en red privada de MAUVA.
- `packages/contact-core/` comparte validación, allowlist, Turnstile, correo Resend, escapado, respuestas e idempotencia entre adaptador Fastify y Worker.
- El Worker existente se conserva como adaptador alternativo; no se ejecutarían dos backends/proveedores para la misma ruta.
- Compose local separa red interna Nginx/API, bridge frontal del Nginx publicada solo en loopback y egreso API a proveedores. Caddy, cuando su topología lo permita, termina HTTPS y proxifica al puerto loopback publicado por Nginx. `compose.live.yaml` monta los secretos desde archivos locales privados.
- `/healthz` sirve healthchecks; no se exponen puertos API en host. Los contenedores usan usuario no privilegiado, filesystem de solo lectura, `cap_drop`, `no-new-privileges`, límites, rotación de logs y política de reinicio.

## Pendiente de validar antes de decidir producción

- Auditoría de capacidad, puertos, redes/IPAM, Docker, Caddy, proxy y políticas de seguridad. No realizada en VPS.
- Que Fastify sea la selección definitiva; tamaños, CPU, memoria y digests de las imágenes.
- CIDR `172.30.42.0/24` de laboratorio frente a las redes existentes; no aplicar si colisiona.
- Si Caddy corre en host o contenedor y cómo llega a `127.0.0.1:18080`; no crear segunda instancia proxy.
- Cadena y confianza de `X-Forwarded-For`; el proxy debe escribir/normalizar headers confiables y el API confiar únicamente en el CIDR del Nginx MAUVA.
- Dominio/HTTPS/DNS, dominio remitente verificado Resend, Turnstile, configuración de seguimiento, destinatario privado y acuerdos de tratamiento.
- Aviso aprobado, jurisdicción, responsable, finalidad, campos, retención y derechos antes de recibir información real. PSYWEB-3 pendiente.

## Seguridad y límites conocidos

- `CONTACT_MODE=disabled` es el valor predeterminado. Mock solo funciona localmente con `@example.test`, sin llamadas externas ni persistencia.
- Rate limit 5 solicitudes/minuto por IP y el registro de duplicados son locales a una réplica y se pierden al reinicio. Resend ofrece idempotencia por 24 h; sin CRM ni base de datos no hay registro duradero de la consulta.
- El API fija destinatario en configuración privada y usa correo validado como Reply-To; no acepta remitente o destino del navegador. Los errores del proveedor no se reflejan.
- La API live no constituye una aprobación para tratar datos personales. No habilitarla antes de cumplir las condiciones anteriores.

## Consecuencias

Hay prototipo local para evaluar el contrato y despliegue contenedorizado independiente, pero aún no hay evidencia de capacidad/coexistencia en el VPS. El Worker queda como alternativa de ejecución y fuente histórica, no simultánea. No hay publicación ni operación remota.

## Referencias oficiales consultadas

- [Fastify trustProxy y servidor](https://fastify.dev/docs/latest/Reference/Server/)
- [Fastify rate-limit](https://github.com/fastify/fastify-rate-limit)
- [Cloudflare Turnstile Siteverify](https://developers.cloudflare.com/turnstile/get-started/server-side-validation/)
- [Resend Idempotency Keys](https://resend.com/docs/dashboard/emails/idempotency-keys)
- [Caddy reverse_proxy](https://caddyserver.com/docs/caddyfile/directives/reverse_proxy)
- [Node.js release schedule](https://nodejs.org/en/about/previous-releases)

## Addendum MVP 2.5 — topología proxy revisada (2026-12-13)

Una ejecución exitosa del auditor restringido confirmó Caddy dentro de un contenedor. Esto invalida el supuesto operativo de que Caddy alcanza el loopback host publicado para MAUVA. Se reemplaza como **propuesta, no decisión aplicada** por una red externa dedicada compartida únicamente entre Caddy y Nginx MAUVA; Nginx y Fastify se comunican por red privada, Fastify se une además a una red de egress dedicada y no publica puerto en host. Solo tras aprobar y probar la red proxy se quitaría el port mapping web de `127.0.0.1:18080` del Compose de staging. No modificar el Compose durante este addendum.

La conexión durable requiere declarar la red externa también en la fuente Compose de Caddy; conectarla manualmente no sobrevive su recreación. Como esto puede recrear el proxy existente, requiere autorización, revisión de todos los upstreams de NodeProx, ventana de mantenimiento, validación y rollback independiente. Caddy no se une a redes privadas/API MAUVA ni Fastify.

La auditoría y los detalles del host no se reproducen en el ADR. El diagnóstico TLS del staging sigue inconcluso; TLS no debe omitirse. No hubo configuración del VPS, publicación, deploy, credenciales reales ni activación de contacto. La propuesta de staging y sus gates están en [`MVP-25-infrastructure-consolidation.md`](../testing/MVP-25-infrastructure-consolidation.md); el estado del ADR sigue pendiente de aprobación administrativa.


## MVP 2.6 — base local autorizada (2026-12-13)

Cliente autoriza implementar localmente proxy dedicado, privada web/API, egreso API, límites 128/384 MiB y 0.25/0.50 CPU, CI/GHCR controlado y promoción manual por digest; Bitwarden Cloud con bootstrap manual por entorno. Implementados compose.staging.yaml standalone, overlay opcional _FILE, CLI bootstrap sin token persistente, Caddy candidato y helper de promoción con rollback. Se conserva desarrollo. CONTACT_MODE=disabled literal; sin secrets para primer staging. La adopción local no aprueba operaciones remotas ni persistencia Secret Zero; ADR 0006 continúa pendiente para activación administrativa.

Corrección al MVP2.5: Caddy en contenedor podría usar network_mode=host; comprobar modo antes de descartar loopback. Red bridge dedicada requiere persistencia en fuente Compose existente, ventana/rollback. Guía: [staging-implementation.md](../ops/staging-implementation.md). Evidencia: [MVP-26-infrastructure.md](../testing/MVP-26-infrastructure.md). Sin stage/commit/push/VPS; PSYWEB-23/3 abiertos.
