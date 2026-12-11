# ADR 0005 — API de contacto Node.js preparada para VPS MAUVA

- **Estado:** propuesta para producción; implementación local preparada y validada parcialmente.
- **Fecha:** 2026-12-11.
- **Ámbito:** alojamiento y endpoint de consultas empresariales de MAUVA.
- **Relacionado:** ADR local 0004 (propuesta Worker); no es el ADR-004 global de Notion.

## Contexto

El cliente confirmó que la web pública MAUVA se alojará en el VPS actual donde funciona NodeProx, bajo dominio propio e independiente. No autorizó tocar ni inspeccionar remotamente NodeProx. La salida de Astro debe seguir estática y el formulario mantiene el contrato `POST /api/consultas-empresariales`. El envío real permanece deshabilitado hasta aprobación legal/privacidad y configuración externa.

## Decisiones confirmadas por cliente

- VPS compartido como capacidad de infraestructura, dominio MAUVA independiente.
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
