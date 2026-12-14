# Publicación de revisión MAUVA V1


## Publicación real de rama y CI — 2026-12-13 (America/Lima)

- Rama codex/mvp27 creada y subida con autorización; PR borrador #1: https://github.com/LeWallcroft/SistemaWeb-Psicologia-MAUVA/pull/1. Cinco commits previos conservados, sin force push ni reescritura. main remoto no se modificó.
- CI real aprobó sobre dddb7f8: https://github.com/LeWallcroft/SistemaWeb-Psicologia-MAUVA/actions/runs/49203505250. Build/tipos, unit27, API8, Playwright30/axe, npm audit0, Gitleaks y Docker aprobaron. Ambas imágenes finales: Trivy0 en todas las severidades y0 secretos. Simulaciones de despliegue y pruebas sintéticas systemd también aprobaron.
- Primera ejecución falló por limpieza de cache Trivy escrita como root, después de escaneo sin hallazgos. Se corrigió ejecutando escáner con UID/GID runner; controles permanecen bloqueantes. Un falso positivo en prosa de DESIGN usa solo huella exacta histórica en .gitleaksignore.
- Archivo local de claves detectado por nombre, no leído ni versionado; excluido de Git/Docker. Recursos gráficos no seguidos sin revisión de licencia se conservan fuera de commits; artefactos administrativos/inventarios privados no se publicaron. Repo sigue público; se recomienda privado antes de añadir más información operativa. No se cambió visibilidad.
- El workflow GHCR solo publica main/tags aprobados con gate. No hay merge autorizado ni imágenes/digests publicados de esta versión. No eludir política con rama de revisión. El próximo paso requiere revisión humana del PR y habilitación administrativa del gate/environment; luego publicación y promoción manual.
- VPS/Caddy/DNS/NodeProx no modificados. El administrador ejecuta los pasos de docs/ops/MVP-27-release.md. Paquete mínimo de tres archivos de despliegue y comandos preparados localmente en artifacts/release-review/ADMIN-STAGING.md. No se declara staging HTTPS ni correo real validados. CONTACT_MODE=disabled, noindex y PSYWEB-23/3 abiertos.

Los checks del PR son la referencia del HEAD publicado después de actualizaciones documentales. No equiparar builds de CI con imágenes publicadas en GHCR o despliegue real.
