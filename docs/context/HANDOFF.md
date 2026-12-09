# HANDOFF — MVP-01 web pública

> El estado operativo vigente está en «Cierre funcional MVP 1.5». Las notas anteriores son históricas y describen puntos previos.

- **Raíz:** `F:\Proyectos\Pagina psicologia CRM`.
- **Rama inicial:** `main`; repositorio local inicializado durante esta intervención. No se clonó ni conectó el remoto indicado; no se hizo push.
- **Estado inicial:** carpeta sin proyecto ni `.git`, salvo `Stylo-skills/` con tres paquetes visuales. Las referencias se preservaron y quedaron fuera de Git por falta de licencia visible.
- **Objetivo:** MVP de presentación pública. No comenzar panel, CRM ni agenda.
- **Decisión local:** Astro + TypeScript estático en `apps/web`; sin React/Preact, API ni almacenamiento.
- **Invariantes:** sin historias clínicas ni datos terapéuticos; sin captura de PII; CTAs de contacto informativos hasta confirmar canal.
- **Marca/contenido:** MAUVA aparece solo como nombre provisional derivado del nombre del repositorio; servicios de ejemplo y profesionales/sedes/metodología/canales requieren validación comercial.
- **Siguiente revisión:** validar branding, datos reales y contacto, revisar captura visual y resolver issues de validación antes de solicitar aprobación comercial/publicación.
- **Notion:** solo actualizar tareas que tengan evidencia técnica; no cambiar ADR globales de propuesta a aceptados.
- **Entrega técnica (2026-12-07):** implementación completa de rutas públicas; `npm ci`, `npm run build` y Playwright 11/11 correctos. axe sin infracciones automatizadas A/AA en las tres rutas principales; responsive sin overflow entre 360–1440 px. Lighthouse de laboratorio temporal: 100 en las cuatro categorías en escritorio/móvil, LCP 260/810 ms, CLS 0. Resultado y limitaciones: `docs/testing/MVP-01.md`.
- **Salida local actual:** no indexable por defecto (`noindex`, `Disallow: /`, sitemap vacío). Se publicó una demo aislada en Sites, versión 1: https://mauva-psychology-demo.maroonpepper64.chatgpt.site/. No se conectó dominio propio ni se publicó a producción.
- **Smoke remoto:** portada, servicios, equipo y `robots.txt` respondieron HTTP 200; robots mantiene `Disallow: /`, y el contenido/identidad siguen rotulados provisionales. Lighthouse y Playwright no se ejecutaron contra el hosting remoto.
- **Git:** `main`, sin commits, sin remotos configurados en el repo fuente; cambios locales aún sin commit. El checkout y artefacto del Site quedan en `artifacts/sites-demo-work/`, excluidos por `.gitignore`. `Stylo-skills/` permanece intacto y fuera del índice por licencia no verificada.
- **Pendiente humano:** revisar identidad y contenidos provisionales; confirmar profesionales, servicios, metodología, canal de contacto y requisitos legales antes de publicación. Revisar capturas `artifacts/mvp1-home-desktop-1440.png` y `artifacts/mvp1-home-mobile-390.png`.
- **Siguiente bloque recomendado:** aprobación/ajuste de identidad y contenido comercial; después, dominio y canal de contacto con tratamiento de privacidad definidos. No iniciar panel ni CRM automáticamente.

## Actualización de revisión de cliente — 2026-12-08

- Se trabajó en la misma raíz y rama `main`; repositorio sin commits ni remotos. El árbol ya estaba sin seguimiento al iniciar y continúa sin commits. No se hizo push, publicación ni actualización de Notion.
- Se sustituyó la portada anterior por el lema “Escucharte es el primer paso”, logo entregado, paleta violeta/lila/dorado basada en el PDF y fotos ilustrativas optimizadas a WebP.
- Se retiró Equipo y su ruta; navegación incluye Inicio y Nosotros. Sitemap local incluye Inicio/Servicios/Nosotros y la versión local conserva `noindex` y `Disallow: /`.
- Se implementaron tres grupos y seis páginas: acompañamiento individual, niñez/adolescencia, consultoría NOM-035, talleres de bienestar y desarrollo de equipos, pláticas gratuitas para escuelas y clases de apoyo psicopedagógico.
- La descripción gratuita de 35–45 minutos y los temas adolescentes aparecen únicamente en las pláticas escolares. El alcance de talleres empresariales está marcado pendiente.
- Se añadió un modal empresarial; en esa etapa sus campos estaban deshabilitados y sin envío ni persistencia. El valor autorizado del buzón se omite de la documentación y del HTML.
- WhatsApp enlaza al número proporcionado en el flyer `(868) 393 0824`, normalizado como `+52 868 393 0824`; confirmar con cliente que la línea sigue activa y acepta WhatsApp.
- No se publicó sello SEP ni se afirma acreditación/aval. Credenciales y cédulas siguen pendientes de evidencia; se requiere además validar permiso para reproducir el escudo nacional en medio digital.
- Validación final: `npm run build` correcto (0 errores/avisos, 10 páginas estáticas); Playwright 16/16 aprobadas y axe sin infracciones automatizadas en las nueve rutas. Capturas revisadas en 390 y 1440 px. Lighthouse local de portada: P/A/BP 100/100/100, SEO 66 por noindex intencional; móvil LCP 1.5 s, escritorio LCP 0.4 s, CLS 0.
- `apps/web/public/images/` contiene el logo del cliente y dos derivaciones WebP de las referencias Pexels inventariadas. Originales permanecen intactos.
- Próximo paso: pedir revisión humana de marca, contenidos, WhatsApp y correo; obtener credenciales/cédulas y aprobación legal antes de activar formulario o escudo SEP. No iniciar administración/CRM automáticamente.

## Intervención de movimiento visual MVP 1.1 — 2026-12-08

### Rediseño posterior de servicios

### Actualización de paleta, contenido y demo — 2026-12-08

- FAQ y enlaces usan paleta violeta; contacto se rediseñó con WhatsApp y correo empresarial pendiente. El buzón no aparece en la salida web. No se habilitó captura de datos. Propuesta técnica y condiciones en ADR-0004.
- Seis tarjetas individuales en servicios con imágenes distintas; texto de Nosotros tomado del PDF comercial. No se afirma respaldo SEP: el acceso a la constancia local sigue bloqueado y falta revisión independiente del documento.
- `npm run build` correcto; Playwright 17/17 y axe sin infracciones en cinco rutas. 360–1440 revisados; a 320 existe desbordamiento conocido de cabecera. Lighthouse móvil 99/100/100/66, LCP 2.043 s, CLS 0. Sin nueva dependencia.
- Demo Sites versión 3 desplegada: https://mauva-psychology-demo.maroonpepper64.chatgpt.site. Repositorio principal sigue en main sin commits ni remoto; Sites sincroniza su repositorio interno por separado. No se configuró backend ni servicio de correo.

- Directorio en tres grupos con información de acompañamiento y apoyo educativo en la misma página; solo dos rutas de detalle empresariales se generan y figuran en sitemap. Se mantienen controles de contacto y maqueta deshabilitada.
- Fotos distintas de Pexels documentadas en `docs/design-references/FOTOS-MVP12.md`; no representan personas o instalaciones de MAUVA. La consulta de la constancia local fue bloqueada por la política de acceso del navegador; SEP y afirmaciones de titulación quedan pendientes de revisión.
- Build aprobado con 0 errores/avisos y seis páginas. Playwright 17/17, axe sin infracciones detectadas en cinco rutas. Revisión visual independiente Chromium 390/1440; capturas `artifacts/mvp12-servicios-{390,1440}.png` y `artifacts/mvp12-detalle-{390,1440}.png`. Lighthouse móvil 99/100/100/66, LCP 2.04 s, CLS 0. Ver `docs/testing/MVP-01.md`.
- Nota técnica de avance añadida a la guía de diseño en Notion. No se publicó ni se hizo push. Pendiente revisión humana de constancia y escudo, y revisión de branding y fotografías antes de publicar.

- Se mantuvo la raíz y rama `main`. Sin commits, push ni publicación; la demo remota quedó sin cambios en esta intervención.
- Se inspeccionaron las referencias CEMEPI, Diferente y Egnyte en Chromium real a 1440 × 900 y 390 × 844. Capturas observacionales en `artifacts/references/`; hallazgos y límites en `docs/design/MOTION.md`.
- Se reorganizó la composición de los servicios con distintas escalas/posiciones, se añadieron motivos orgánicos, transiciones CSS, microinteracciones y reveals progresivos por IntersectionObserver. Sigue en vigor la paleta violeta/lila/dorada. Sin dependencia nueva ni framework cliente.
- Respeto de `prefers-reduced-motion`, reveal sin ocultar/atenuar texto, y contenido esencial disponible sin JavaScript comprobados.
- `npm run build` aprobado; `npm run test:e2e` 19/19, axe sin infracciones automatizadas en nueve rutas y responsive sin overflow en cinco anchos. Lighthouse local: 100/100/100/66 desktop/mobile, LCP 366 ms escritorio / 1506 ms móvil y CLS 0. Detalles comparativos en `docs/testing/MVP-01.md`.
- Evidencia: capturas antes/después `artifacts/mvp1-home-1440.png`, `artifacts/mvp1-home-after-1440.png`, `artifacts/mvp1-home-390.png`, `artifacts/mvp1-home-after-390.png`; recorrido `artifacts/motion-evidence/home-services.webm`.
- Próximo paso: revisión visual humana del MVP 1.1. No publicar la demo ni iniciar CRM/panel automáticamente.
- Publicación autorizada por la cliente en esta sesión: Site público existente actualizado a versión 2. Despliegue Sites `appgdep_6b17ccf0f264819197864c65eb0e8898`, URL https://mauva-psychology-demo.maroonpepper64.chatgpt.site. Smoke HTTP posterior: `/`, `/servicios/`, `/nosotros/`, detalle de pláticas, consultoría NOM-035 y `/robots.txt` respondieron 200; `/equipo/` responde 404; robots conserva `Disallow: /`. Se preservó el slug/audiencia pública existentes.
- El título visible del Site en Sites se actualizó a “MAUVA — Demostración pública MVP-01”.
- La publicación en Sites actualiza el repositorio fuente interno de Sites; no se hizo push al repositorio GitHub del proyecto. La demo sigue sin indexación y no equivale a producción.

## Estabilización MVP 1.4 — 2026-12-08

- Se optimizaron imágenes responsivas y se amplió la validación de preview; comparación y capturas: [`docs/testing/MVP-14.md`](../testing/MVP-14.md).
- Build aprobado: Astro/TypeScript sin errores, avisos ni sugerencias; seis rutas estáticas. Playwright Chromium 19/19; axe WCAG 2.2 A/AA sin infracciones automáticas en cinco rutas. No hubo overflow a 320/360/390/768/1024/1440 en inicio, servicios ni detalle NOM-035. La incidencia anterior en 320 no se reprodujo.
- Lighthouse local: escritorio 100/100/100/66, LCP 429 ms; móvil 98/100/100/66, LCP 1,902 ms. TBT/CLS 0. La transferencia total de imágenes de portada bajó 66.9% escritorio y 54.6% móvil. SEO 66 conserva el `noindex` intencional.
- Firefox/WebKit no estaban disponibles; no se instalaron. No se publicó versión nueva; Sites conserva los recursos anteriores, así que la medición remota no evalúa la optimización local.
- Git: `main`, commit previo `3e63c16`. `origin` ya estaba configurado y en el mismo HEAD al inicio; no se consultó ni alteró. La solicitud autorizó commit local. Mantener fuera `docs/info/`, `Stylo-skills/`, artefactos, PDFs comerciales, HTML exportado y JPEGs no relacionados.

## Cierre funcional MVP 1.5 — 2026-12-08

- **Raíz y rama:** se trabajó exclusivamente en `F:\Proyectos\Pagina psicologia CRM`, `main`. Inicio de la sesión: `28a3fb4` (`perf: estabiliza web y optimiza imágenes`), árbol versionado limpio con artefactos y material comercial ya sin seguimiento; no se cambió de repo, no se hizo push ni se publicó.
- **Arquitectura actual:** Astro 7.4.14 genera HTML estático; Worker TypeScript sirve Static Assets y enruta `/api/*` a `/api/consultas-empresariales`. Wrangler 4.172.1 de desarrollo; el audit registra 0 vulnerabilidades. El modo base es `disabled`; no hay secretos, cuenta Cloudflare, dominio o deployment configurados.
- **Contacto:** formulario empresarial local con servicio preseleccionado, campos validados, estados de procesamiento/éxito simulado/error y preservación de entradas ante fallo. `npm run dev:contact` habilita solo mock localhost `example.test`, sin egress ni persistencia. Resend y Turnstile están implementados en la ruta live, pero inaccesibles en la configuración por defecto. `PSYWEB-23` se mantiene parcial y `PSYWEB-3` pendiente.
- **WhatsApp:** enlaces y mensajes se centralizaron en `apps/web/src/lib/contact-links.ts`; se actualizaron textos para contacto general y acompañamiento. Consultoría/talleres siguen con formulario empresarial; pláticas y clases conservan contacto directo pendiente de confirmación comercial. No se envía mensaje automáticamente.
- **Iconografía:** se sustituyeron flechas/cierre tipográficos por SVG de trazo propio; FAQ conserva signo CSS. Sin librería de iconos runtime ni logos de terceros.
- **SEP:** inspección local de la constancia de situación profesional de dos páginas encontró una declaración de verificación por QR/portal oficial. No se validó externamente el QR ni el registro; no se publican persona, folio o cédula. El archivo de marca SEP incluye Escudo Nacional; al no haberse aportado autorización específica, se mantiene fuera del sitio y no se afirma aval.
- **Validaciones finales:** `npm run check` 0 diagnósticos; `npm run build` generó seis rutas; unit 19/19; Playwright 22/22 en Chromium; axe sin infracciones automatizadas A/AA en cinco rutas y diálogo; responsive sin overflow en 320/360/390/768/1024/1440 px; navegación por teclado, tacto, movimiento reducido y contenido sin JS aprobados. `npm audit`: 0; `wrangler deploy --dry-run`: compiló 77 assets/Worker y terminó antes de subir.
- **Lighthouse local:** Desktop 100/100/100/66, LCP 561 ms, TBT/CLS 0. Móvil, dos corridas: Performance 94 y 96, Accessibility/Best Practices 100, SEO 66, LCP 2,449 y 2,240 ms, CLS 0. Assets de imágenes iguales a MVP1.4; total +440 B. Ver `docs/testing/MVP-15.md`.
- **Evidencia visual:** `artifacts/mvp15/after/` contiene home escritorio, servicios móvil y capturas del diálogo escritorio/móvil; el diálogo también se midió a 320 px. `artifacts/motion-evidence/home-services.webm` contiene recorrido. Los artefactos se mantienen locales y no entran a Git.
- **Seguridad de integración:** Turnstile usa render implícito; el token se renueva tras errores y no altera la clave idempotente del payload. El modo mock remoto y MIME-prefix inválido se rechazan; rate limit corre antes de parsear. Una inspección independiente encontró esos fallos y el agente principal los corrigió; pruebas unitarias cubren los casos.
- **Notion:** se consultó PSYWEB-23, PSYWEB-3, guía UX, privacidad y ADR-004 global. Se añadió una nota factual sin cambiar estados ni el ADR-004 global. PSYWEB-23 sigue pendiente/parcial y PSYWEB-3 pendiente.
- **Commit local:** cierre MVP 1.5 registrado en `main` tras revisar los 30 archivos preparados y excluir datos privados, documentos comerciales, medios sueltos y artefactos. Permanecen archivos no seguidos fuera de este commit; no se borraron. No hubo push ni publicación.
- **Precondiciones humanas:** jurisdicción, responsable/finalidad, campos/consentimiento/aviso, retención/borrado del Worker/Resend/buzón, dominio remitente y tracking, permisos/secretos, confirmación del número y canales WhatsApp especializados, y aprobación para cualquier mención profesional.
- **No iniciar:** CRM, CMS, panel ni base de datos. No activar modo live, contactar el buzón, publicar ni hacer push remoto.
