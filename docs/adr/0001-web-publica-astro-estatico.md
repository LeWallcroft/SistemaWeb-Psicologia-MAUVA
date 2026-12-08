# ADR-0001 — Sitio público estático con Astro

- **Estado:** aceptada únicamente para MVP-01; no ratifica arquitectura global.
- **Fecha:** 2026-12-07.
- **Contexto:** el primer entregable es presentación pública indexable, sin backend ni datos transaccionales; la documentación de Notion mantiene la arquitectura global como propuesta.
- **Decisión local:** usar Astro + TypeScript y salida estática. Usar componentes Astro, HTML semántico y CSS; añadir frameworks de cliente solo si un requisito del MVP los exige. Ninguno lo exige actualmente.
- **Alternativas:** (1) Astro estático, recomendado por separar contenido y minimizar JS; (2) un framework SPA, descartado para esta página de contenido por añadir hidratación/runtime sin necesidad; (3) Next.js monolítico, no elegido porque el alcance no requiere servidor.
- **Consecuencias:** la web se puede servir como estáticos; funcionalidades con persistencia requieren una decisión futura de backend/API. No hay formularios operativos ni agenda.
- **Riesgo:** la integración posterior con CMS puede requerir adaptar el origen del contenido. Mitigación: datos de contenido centralizados y componentes desacoplados.
- **Fuera de decisión:** arquitectura total, admin, monolito de backend, Fastify, PostgreSQL, ORM, hosting y estrategia de despliegue.

