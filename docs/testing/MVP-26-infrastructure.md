# MVP 2.6 — implementación local de infraestructura

Fecha: 2026-12-13. Estado: implementado y probado localmente, sin despliegue autorizado. Root y branch verificados; main sigue cinco commits delante de origin/main (referencia local, sin fetch).

## Resultados

- Compose staging standalone validó, creó web/API con imágenes locales ya remediadas; no se reconstruyeron ni escanearon de nuevo.
- Caddy 2.10-alpine local en red proxy dedicada: GET portada y /healthz aprobados. POST sintético atravesó Caddy→Nginx→Fastify y devolvió 503 expected disabled. Sin proveedores/contacto real.
- Docker inspect acotado: API sin PortBindings, dos redes; límite 500000000 NanoCpus y 402653184 bytes. Caddy no resolvió api desde red proxy. Es una comprobación de alcance DNS y membresía, no test exhaustivo de firewall/IP.
- Recreación de web/API conservó salud y acceso por proxy. Stack y redes exclusivamente de pruebas retirados; NodeProx no tocado. Sin emisión de certificados ni prueba TLS real.
- Cuatro pruebas bootstrap Python en contenedor Linux sin red: token ausente, fallo de proveedor, JSON de CLI simulado/region/identidad, generaciones/rotación/UID1000/0400. Proveedor bws real no ejecutado. Ubuntu de pruebas no tenía Python; se usó contenedor Python 3.13-slim temporal con digest registrado en CI.
- Promoción/rollback: una prueba con Docker simulado verificó release válida, rechazo de latest, health-up fallido, restauración de digest previo y conservación de current. No es rollback de registry/VPS real.
- Gitleaks por digest, historial --all: 6 commits revisados, sin leaks. Checkout: 65.89 MB revisados sin leaks. No certifica ausencia absoluta de secretos ni licencia/privacidad de recursos.
- actionlint 1.7.7 con ShellCheck desactivado: aprobó ci.yml y release.yml; YAML parse también aprobó. ShellCheck no ejecutado.
- git diff --check aprobado. No stage/commit/push. Árbol conserva cambios acumulados anteriores. Sin auditoría VPS ni prueba de capacidad nueva.

## Alcance implementado y pendientes

Configuraciones, CLI y runbook en [staging-implementation.md](../ops/staging-implementation.md). Desarrollo compose.yaml preservado. El primer staging no monta secretos y CONTACT_MODE está fijado disabled. Resend/Turnstile/Bitwarden reales sin usar. El bws instalado, credenciales, región/plan/DPA, permisos host reales, core policy, Access/TLS, red Caddy efectiva y publicación GHCR deben validarse por administrador antes de activar. Noindex no sustituye Access. La red egress no impone filtrado exclusivo HTTPS.

Corrección de razonamiento anterior: un contenedor puede usar host networking. La detección de Caddy en Docker no prueba inaccesibilidad del loopback; se exige inspección del modo efectivo. La red bridge dedicada es implementación local preparada, no cambio aplicado al proxy compartido.

Los cinco commits existentes pendientes: 28a3fb4, c655ecd, dae4a95, 5ed30fc, ff32d72. Sin reescritura. Propuesta de nuevos grupos: remediación imágenes; auditor genérico; CI/publicación; staging/promoción; bootstrap de secretos y documentación saneada. Revisar manualmente no-seguidos/licencias y documentos comerciales antes de autorizar stage. Los inventarios VPS no deben incorporarse.

PSYWEB-23 y PSYWEB-3 abiertos; aprobación administrativa remota y privacidad pendientes.
