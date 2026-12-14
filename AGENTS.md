# AGENTS.md — Reglas particulares de este proyecto

- La fuente de requisitos y planificación es Notion; el repositorio contiene la verdad operativa de la implementación.
- No tratar arquitectura global ni branding propuestos como decisiones aprobadas. Registrar en ADR local las decisiones con alcance y límites claros.
- Antes de añadir una afirmación comercial, perfil profesional, precio, sede, testimonio, canal de contacto o resultado, verificarla con contenido autorizado. Marcar las muestras como provisionales.
- No recolectar datos clínicos, diagnósticos, notas terapéuticas ni datos personales en MVP-01. No agregar analítica/trackers externos sin aprobación.
- Mantener la web pública ligera y renderizada en HTML; no introducir framework cliente/dependencias UI salvo requisito verificado.
- Preservar `Stylo-skills/`; no incorporarlo al repositorio sin licencia verificable. No copiar logos, textos, imágenes, fuentes o componentes de esas referencias.
- Mantener WCAG 2.2 AA como objetivo; probar con teclado y herramientas automáticas, documentando límites.
- No publicar, conectar o empujar al remoto sin autorización. No implementar panel, CRM o agenda como continuación automática.
- Para futuros cambios de infraestructura, mantener CI sin secretos por defecto; desplegar solo con environments protegidos, permisos por job mínimos, acciones de terceros pinneadas por SHA y plan explícito de rollback. Separar credenciales de publicación/despliegue de secretos runtime; no incluir credenciales en build. Este estándar local no autoriza operaciones remotas.
