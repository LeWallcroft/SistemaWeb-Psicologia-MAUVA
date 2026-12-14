# Validación local de contacto VPS — MVP 1.8

**Alcance:** extracción de lógica del Worker, API Fastify local, build contenedorizado y procedimiento de auditoría. No se conecta al VPS ni habilita correo real.

## Estado inicial

- Rama `main`, HEAD inicial `c655ecd`, ahead 2. El árbol ya tenía cambios no confirmados de MVP anteriores; se preservaron y no se creó commit.
- Worker existente tenía contrato `/api/consultas-empresariales`, validación, Turnstile, Resend, honeypot, idempotencia, rate limit y mock. `CONTACT_MODE=disabled` seguía por defecto.
- No se encontraron secretos intencionalmente. Se conservaron documentos/activos no seguidos previos sin agregarlos a esta integración.
- Node local v24.14.1/npm 11.11.0; Docker Compose CLI v5.5.1 y contexto `desktop-linux`. Esto no es la infraestructura remota.

## Cambios comprobados

- Núcleo sin bindings Worker en `packages/contact-core/index.ts`; Worker usa el mismo núcleo y sigue disponible como alternativa.
- `apps/api` usa Fastify 5 + `@fastify/rate-limit`; ruta de contrato intacta, healthcheck `/healthz`, 8 KiB, comprobación de origen, limitación 5/minuto, protección contra errores y mock local.
- Resend/Turnstile se prueban con fetch mocks/datos sintéticos; ningún correo real sale.
- `compose.yaml` separa API y frontend, red privada de backend, red frontal de Nginx, red de egreso de API, publicación loopback, límites, usuarios no root, read-only, rotación y healthchecks. `compose.live.yaml` está aislado y monta secretos desde archivos externos.
- Docker Nginx proxifica API; el puerto interno API no se publica. CIDR `172.30.42.0/24` y puerto `18080` son propuestas locales; deben comprobarse frente al VPS.

## Comandos ejecutados

| Validación | Resultado |
|---|---|
| `npm run build` en `apps/api` | Aprobado, TypeScript sin errores |
| `npm test` en `apps/api` | Aprobado, 8/8 pruebas de API |
| `npm run test:unit` raíz | Aprobado, 27/27 (Worker, API y enlaces WhatsApp) |
| `npm run build` raíz | Aprobado; Astro 0 errores/avisos y 7 rutas estáticas |
| `docker compose config --quiet` | Aprobado con la configuración final |
| API Docker build | Aprobado: imagen multietapa creada localmente, Node digest fijado; no se inició contenedor |
| Web Docker build | Aprobado: imagen multietapa con 7 rutas estáticas; `npm ci` detectó 4 vulnerabilidades moderadas (Astro directo; css-select, css-what, svgo transitivos). No se aplicó actualización automática |
| `docker compose up` / runtime integrado | Aprobado con modo mock sintético: `/` 200, `/healthz` `ok`, `POST /api/consultas-empresariales` 202 `local-mock`; API solo expone 3000 en redes Docker. Stack MAUVA se detuvo y se retiraron sus tres redes. No se tocaron los contenedores NodeProx detenidos |
| Playwright/axe | Aprobado: 26/26 E2E del sitio. axe A/AA sin infracciones en rutas comprobadas; se validaron formulario, teclado, movimiento reducido, JS deshabilitado y responsive |
| Lighthouse | No ejecutado: la interfaz no cambió |
| VPS/NodeProx/Caddy remoto | No consultados ni modificados |

La instalación del frontend del Docker build informó cuatro hallazgos moderados en el lockfile raíz (Astro directo y css-select/css-what/svgo transitivos) con actualización disponible. No se aplicó `npm audit fix` ni se cambió ese lockfile porque la corrección de dependencias del sitio no es parte de este alcance; registrar revisión separada antes de publicación.

El smoke real de Compose detectó y corrigió dos problemas antes de pasar: el contexto de TypeScript no copiaba el `package.json` raíz para compilar el núcleo compartido como ESM; luego el frontend publicado solo en red `internal` no era accesible desde el host. Se incluyó el manifiesto en el build API y se añadió una bridge frontal MAUVA, manteniendo API privada. Nginx quedó en `172.30.42.10` para evitar que Docker asigne primero esa dirección a la API.

## Ejecución local

```powershell
npm ci
npm run check:api
npm run test:api
npm run build
npm run test:unit
docker compose config --quiet
docker compose build
```

Para probar el stack contenedorizado con valores sintéticos y puerto loopback, confirmar primero que Docker sea local y el puerto `18080` esté libre:

```powershell
$env:CONTACT_MODE = "mock"
$env:ENVIRONMENT = "local"
$env:PUBLIC_ORIGIN = "http://localhost:18080"
$env:TRUSTED_PROXY_CIDRS = "172.30.42.10/32"
docker compose up -d --build
Invoke-WebRequest http://127.0.0.1:18080/healthz
docker compose down
```

No usar `.env.example` como lugar de credenciales. El modo live depende de `compose.live.yaml`, archivos privados excluidos de Git y aprobación explícita posterior; no ejecutar durante este MVP.

## Limitaciones

- No se ejecutó una auditoría remota; CPU/memoria, almacenamiento, redes, puertos y si Caddy corre en host/contenedor siguen sin verificar.
- Rate limit y deduplicación residen en memoria de una réplica. No hay CRM ni persistencia. La idempotencia Resend cubre reintentos dentro de la política del proveedor.
- Las pruebas API simulan Resend y Siteverify; no prueban credenciales, DNS, entrega efectiva o acuerdos de tratamiento.
- El endpoint conserva su campo opcional de información empresarial de contrato histórico; no solicitar contenido clínico. La aprobación de campos/aviso es pendiente PSYWEB-3.
