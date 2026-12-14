# MVP2.7 — evidencia de cierre web y preparación de release

Fecha2026-12-13. No despliegue real ni aprobación de publicación implícita.

Implementado: content/legal.ts tipado con datos autorizados, LegalDocumentContent y LegalDialogs, dos páginas estáticas, hipervínculos desde formulario y footer, índice, foco y retorno a formulario, Escape/backdrop, movimiento reducido y lectura sinJS. Contactos/copy sin notas de aprobación cliente. Footer/modal conservan paleta y noindex; envío normal disabled y no expone buzón privado. Dos servicios empresariales reutilizan el mismo contrato, sin duplicar formularios.

Resultados: npm run build con check/TypeScript0 errores/advertencias,9 páginas. Unit27/27, API8/8. Playwright30/30, incluidos modales, foco, servicio automático y envío mock, fallo recuperable, navegación, viewport320/360/390/768/1024/1440, noJS, reduced-motion y axe. Axe automático no certifica WCAG completa. Verificación adicional de versión normal: inputs disabled, legal accesible y cero POST. Revisión visual real de captura mobile y desktop; recursos comparativos en artifacts/mvp27/{contact-before,contact-after,privacy-desktop,privacy-mobile}.png. Sin Lighthouse nuevo ni métricas de rendimiento inventadas. Navegador ejecutado Chromium; no se afirma Firefox/WebKit.

Fallos corregidos: test unitario de contextos WhatsApp actualizado para incluir ARCO autorizado; test antiguo que exigía copy de recepción pausada actualizado al texto comercial nuevo. Suite final completa pasa. Una comprobación ad-hoc usó isDisabled sobre fieldset y dio falso: se corrigió a comprobar el input y el atributo del modo; no era habilitación real del formulario.

GitHub lecturas: público, main3e63c16cf80f838aff959ab615cd3d1c6fb6cbdc, protected=false; rulesets y workflows vacíos. Local cinco commits existentes delante; sin stage/commit/push. Nuevas exclusiones .cred/.cred.next en Git/Docker context. Imágenes duplicadas sin seguimiento no se borraron ni incorporaron.

TLS HEAD sin credenciales: curl35, HTTP000; fallo antes deHTTP, causa no atribuida. No usar este resultado para afirmar que falta solo un certificado específico. Sin acceso/modificación VPS; secretos confirmados administrativamente sin repetición, ver ADR0006. Workflow resumen de digests/actionlint aprobado; no Actions remotos, GHCR, build en VPS o deploy ejecutados. [Acciones administrativas](../ops/MVP-27-release.md).

Límites: revisión jurídica/operación de privacidad y proveedores aún requerida antes de recepción; usuario confirma mantener disabled. Push y modificación Caddy requieren autorización explícita; repo actual carece del workflow/código nuevo, por lo que no se puede publicar esta versión hasta autorizar y realizar push. PSYWEB-3/23 abiertos.

Caddy candidato con import obligatorio basic_auth validó localmente usando un hash sintético de ejemplo y red deshabilitada. La prueba comprueba sintaxis y carga, no emisión de certificado ni política real del proxy. Se corrigió además el nuevo enlace empresarial al fragmento real #empresariales y se añadió prueba de navegación; total final30/30.


Corrección posterior solicitada: campos editables en modo disabled; botón Revisar solicitud valida localmente y no envía. Se conserva información al abrir/cerrar documentos legales y se retiraron referencias a activación pendiente en los modales. tests/contact-preview.mjs aprobó sobre build normal en390px: datos sintéticos, validación, modal/retorno, axe0 y cero POST. Esta evidencia sustituye la expectativa anterior de inputs deshabilitados; el envío real continúa bloqueado.
