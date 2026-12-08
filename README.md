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

Abre la dirección local que indica Astro. Para compilar y servir la versión de producción:

```powershell
npm run build
npm run preview
```

La compilación por defecto añade `noindex`, bloquea el rastreo en `robots.txt` y genera un sitemap vacío. Solo configura `PUBLIC_SITE_URL` y `PUBLIC_INDEXABLE=true` al disponer de dominio autorizado y contenido aprobado.

## Validaciones

```powershell
npm run check
npm run test:e2e
npm run build
```

Resultados y límites: [`docs/testing/MVP-01.md`](docs/testing/MVP-01.md). Decisiones: [`docs/architecture.md`](docs/architecture.md) y [`docs/adr/0001-web-publica-astro-estatico.md`](docs/adr/0001-web-publica-astro-estatico.md). Sistema visual de esta entrega: [`DESIGN.md`](DESIGN.md).

## Alcance y privacidad

Incluye inicio, Nosotros, tres categorías de servicios y seis detalles, preguntas frecuentes, enlaces a correo y WhatsApp, navegación adaptable y página 404. El diálogo empresarial es una maqueta sin envío ni almacenamiento y con sus campos deshabilitados. No hay analítica de terceros, agenda, login, pagos, datos clínicos ni persistencia. Las credenciales profesionales requieren verificación y el escudo SEP está excluido.

Antes de publicar, revisar el diseño con la cliente, confirmar el número de WhatsApp, validar las descripciones comerciales y las cédulas profesionales, aprobar aviso de privacidad y términos, definir el tratamiento del formulario y validar cualquier permiso requerido para reproducir el escudo SEP. El desarrollo del panel y el CRM pertenece a etapas posteriores.
