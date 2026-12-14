# Preparación administrativa de GitHub Actions — MAUVA

**Estado:** instrucciones de preparación. No ejecutar ni crear secretos hasta aprobar la arquitectura. No contiene valores secretos.

## Antes de Settings

1. Confirmar que `LeWallcroft/SistemaWeb-Psicologia-MAUVA` seguirá público. Consulta de solo lectura encontró visibilidad `public` y default `main`; plan exacto y rulesets son desconocidos. Si se vuelve privado, confirmar disponibilidad de environments/approvals y costo antes.
2. Revisar workflows, scripts y CODEOWNERS en PR. Proteger `main` y tags `v*`; exigir CI, review y CODEOWNER para workflows, deploy scripts y Compose. Bloquear force-push/borrado y revisar bypass.
3. En `Settings → Actions → General`, limitar acciones a las necesarias, token predeterminado a `contents: read`, sin permisos globales de escritura; fork PR nunca recibe secretos.
4. Crear environments `staging` (solo `main`) y `production` (solo `v*`, required reviewer, prevent self-review/bypass según disponible) **antes** de activar una variable gate.
5. Mantener sin definir hasta cumplir prerrequisitos: `MAUVA_PUBLISH_IMAGES_ENABLED`, `MAUVA_STAGING_DEPLOY_ENABLED`, `MAUVA_PRODUCTION_DEPLOY_ENABLED`.

## Inventario de variables (solo nombres)

| Scope | Nombre | Tipo | Uso |
|---|---|---|---|
| Repository | `MAUVA_PUBLISH_IMAGES_ENABLED` | Variable | Publicación GHCR; inicialmente indefinida. |
| Repository | `MAUVA_STAGING_DEPLOY_ENABLED` | Variable | Despliegue automático; inicialmente indefinida. |
| Repository | `MAUVA_PRODUCTION_DEPLOY_ENABLED` | Variable | Deploy de release tag; inicialmente indefinida. |
| Environment staging/production | `MAUVA_DEPLOY_HOST` | Variable | Hostname aprobado y separado por entorno. |
| Environment staging/production | `MAUVA_DEPLOY_USER` | Variable | Usuario MAUVA restringido. |
| Environment staging/production | `MAUVA_DEPLOY_SSH_KEY` | Secret | Clave exclusiva MAUVA, scope forced command; distinta por entorno recomendada. |
| Environment staging/production | `MAUVA_DEPLOY_KNOWN_HOSTS` | Secret | Pin verificado por canal independiente; nunca `ssh-keyscan` dinámico. |

No crear `RESEND_API_KEY`, `TURNSTILE_SECRET`, `CONTACT_TO`, `RESEND_FROM`, token admin del secret manager ni Site Key en Actions. Runtime secrets son responsabilidad del gestor del host (ADR 0006). `CONTACT_MODE` continúa `disabled`.

## Staging

- FQDN de staging confirmado por cliente: `mauva.nodeprox.org`. DNS, TLS, proxy, control de acceso y reachability siguen sin inspección de este entorno; auditar red VPS.
- Construir Astro con noindex por defecto y comprobarlo en imagen. Poner puerta de acceso compatible con la topología y cerrar bypass al origen.
- Validar huella host fuera de banda. Habilitar solo con ruta runner→SSH acotada; no toda Internet.
- Elegir visibilidad GHCR. Paquete público permite pull anónimo y expone imágenes; privado requiere token VPS con solo `read:packages`, apartado del token publisher.
- Confirmar arquitectura host: workflow actual construye `linux/amd64`.
- El widget y credenciales Turnstile están bajo custodia administrativa, pero su allowlist no se ha validado. La key Resend con `Sending access` existe y el dominio remitente está verificado; el scope por dominio sigue por verificar en consola, sin copiar la key.

## Producción

- Habilitar después de staging, dominio definitivo, revisión comercial/legal/privacidad y recuperación validada.
- Requerir aprobación humana (no auto-aprobación), solo tags protegidos `v*` y no bypass cuando esté disponible.
- Credenciales SSH/host propias de producción, no reusar staging.
- Mantener contacto desactivado hasta aprobación separada de tratamiento y recepción. CI no recibe runtime secrets.

## Revisión tras habilitar

Primero revisar un run sin gates: CI puede ejecutar, `publish`/deploy deben quedar omitidos y no producir imágenes ni conexión. Después validar publicación/deploy únicamente en ambiente de ensayo aprobado. Logs deben mostrar SHA/digest/estado, nunca secretos. Confirmar deployment history, rollback image retention, noindex, puerta de staging, y que no haya runner persistente en VPS. No habilitar correo real.
