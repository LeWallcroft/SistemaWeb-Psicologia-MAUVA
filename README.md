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

Incluye inicio, Nosotros, tres categorías de servicios y seis detalles, preguntas frecuentes, enlaces contextuales a WhatsApp, navegación adaptable y página 404. El endpoint de contacto empresarial está preparado como Worker y el formulario solo se activa en una prueba local aislada. El build normal mantiene el formulario deshabilitado y la ruta API responde `503` sin leer ni transmitir el cuerpo. No hay base de datos, analítica, agenda, login, pagos, datos clínicos ni persistencia. Las consultas reales requieren aprobar privacidad, retención, proveedor y dominio; revisa [`docs/adr/0004-contacto-propuesto.md`](docs/adr/0004-contacto-propuesto.md). La constancia profesional entregada requiere autenticación independiente y no se publica; el sello SEP está excluido mientras no se confirme permiso.

Antes de publicar, revisar el diseño con la cliente, confirmar el número de WhatsApp, validar las descripciones comerciales y las cédulas profesionales, aprobar aviso de privacidad y términos, definir el tratamiento del formulario y validar cualquier permiso requerido para reproducir el escudo SEP. El desarrollo del panel y el CRM pertenece a etapas posteriores.
