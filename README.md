# Plataforma web de psicología — MVP-01

Web pública estática de presentación, construida con Astro y TypeScript. Esta actualización incorpora la marca, colores y servicios entregados por la cliente para revisión. No es una aprobación de publicación.

## Demostración publicada

[Abrir demo pública MVP-01, versión 2](https://mauva-psychology-demo.maroonpepper64.chatgpt.site/). Es una demostración en Sites, no la publicación en un dominio propio ni la aprobación comercial final.

## Ejecutar localmente

Requiere Node.js 24 y npm. Desde la raíz autorizada del repositorio:

```powershell
npm ci
npm run dev
```

`npm run dev` sirve Astro sin función API; el formulario empresarial seguirá deshabilitado. Para probar la web completa con el Worker local, que solo acepta datos sintéticos `@example.test` y nunca envía ni persiste solicitudes:

```powershell
npm run dev:contact
```

Este comando compila el contenido con la maqueta local habilitada y sirve los recursos estáticos y `/api/consultas-empresariales` desde Wrangler en `http://127.0.0.1:4322`. No ingreses datos reales en la prueba.

La API Node/Fastify independiente se valida por separado y mantiene la recepción deshabilitada por defecto:

```powershell
npm run check:api
npm run test:api
$env:CONTACT_MODE = "mock"
$env:ENVIRONMENT = "local"
$env:PUBLIC_ORIGIN = "http://localhost:3000"
npm run dev:api
```

El mock exige correo sintético `@example.test`, no llama proveedores y no almacena solicitudes. El servidor directo queda enlazado a `127.0.0.1`; para detenerlo, usa `Ctrl+C`. El procedimiento de Compose local y sus límites están en `docs/testing/MVP-18.md`; no habilites modo live sin aprobación de privacidad y secretos de servidor.

Para compilar la versión de publicación (recepción de consultas deshabilitada) y servirla:

```powershell
npm run build
npm run preview
```

La compilación por defecto añade `noindex`, bloquea el rastreo en `robots.txt` y genera un sitemap vacío. Solo configura `PUBLIC_SITE_URL` y `PUBLIC_INDEXABLE=true` al disponer de dominio autorizado y contenido aprobado.

## Validaciones

```powershell
npm run check
npm run test:unit
npm run test:e2e
npm run build
```

Resultados y límites previos: [`docs/testing/MVP-01.md`](docs/testing/MVP-01.md), [`docs/testing/MVP-14.md`](docs/testing/MVP-14.md). El cierre funcional MVP 1.5, límites de activación y Lighthouse actual están en [`docs/testing/MVP-15.md`](docs/testing/MVP-15.md). Decisiones: [`docs/architecture.md`](docs/architecture.md) y [`docs/adr/0001-web-publica-astro-estatico.md`](docs/adr/0001-web-publica-astro-estatico.md). Sistema visual de esta entrega: [`DESIGN.md`](DESIGN.md).

## Alcance y privacidad

Incluye inicio, Nosotros, tres categorías de servicios y seis detalles, preguntas frecuentes, enlaces contextuales a WhatsApp, navegación adaptable y página 404. El contrato de contacto está disponible mediante dos adaptadores alternativos: Worker y API Node local; no se ejecutan simultáneamente. La configuración normal mantiene el contacto deshabilitado, sin enviar ni persistir consultas. No hay base de datos, agenda, login, pagos, datos clínicos ni integración CRM. Las consultas reales requieren aprobar privacidad, retención, proveedor, dominio y despliegue; revisa [`docs/adr/0004-contacto-propuesto.md`](docs/adr/0004-contacto-propuesto.md) y [`docs/adr/0005-contacto-vps-fastify.md`](docs/adr/0005-contacto-vps-fastify.md). La web pública excluye por decisión comercial logotipos, escudos y afirmaciones de acreditación institucional.

Antes de publicar, revisar el diseño con la cliente, confirmar el número de WhatsApp, validar las descripciones comerciales, aprobar aviso de privacidad y términos, definir el tratamiento del formulario y determinar los requisitos legales aplicables. La exclusión comercial de distintivos o afirmaciones institucionales no elimina posibles obligaciones profesionales. El desarrollo del panel y el CRM pertenece a etapas posteriores.

La decisión confirmada de alojamiento en el VPS NodeProx con dominio independiente y el diseño técnico candidato de contacto están documentados en [arquitectura](docs/architecture.md), [ADR 0005](docs/adr/0005-contacto-vps-fastify.md) y [runbook de auditoría](docs/ops/vps-audit-readonly.md). No se ha accedido al VPS ni se ha desplegado.

La estabilización previa a la auditoría VPS (MVP 1.9), el análisis de dependencias y la validación local de Compose están en [`docs/testing/MVP-19.md`](docs/testing/MVP-19.md). Las auditorías npm actuales reportan 0 vulnerabilidades; recepción real sigue deshabilitada.

## CI/CD y futura operación en VPS

Los workflows locales todavía no están activados en GitHub. No publican sin variables explícitas ni conectan al VPS en el estado actual. Arquitectura, settings requeridos y runbooks: [`docs/security/CI-CD-SECURITY.md`](docs/security/CI-CD-SECURITY.md), [`docs/ops/github-actions-setup.md`](docs/ops/github-actions-setup.md), [`docs/ops/vps-deploy-bootstrap.md`](docs/ops/vps-deploy-bootstrap.md) y [ADR 0007](docs/adr/0007-ci-cd-github-actions-vps.md).


## Credenciales runtime — decisión definitiva

Usar systemd-creds --with-key=host y LoadCredentialEncrypted; Bitwarden/bws y GitHub Secrets no son dependencias de ejecución. Instalador administrativo único y comprobaciones: [docs/ops/systemd-credentials.md](docs/ops/systemd-credentials.md). CONTACT_MODE=disabled. Instalación real y reboot pendientes de comprobación administrativa; no se ejecutaron desde Codex.
