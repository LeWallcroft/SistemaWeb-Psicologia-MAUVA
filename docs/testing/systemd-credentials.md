# Implementación definitiva systemd-creds — evidencia local

Fecha: 2026-12-13. Solo datos sintéticos. Guía: [procedimiento administrativo](../ops/systemd-credentials.md).

- Imagen desechable de pruebas Ubuntu24.04 + systemd255 + Python; no imagen de producción ni remediación repetida. No se monta Docker socket ni red en las pruebas.
- 7 pruebas crypto/runtime: cifrado/descifrado real host key; nombre incorrecto y corrupción rechazados; conjunto incompleto/vacío/newline rechazado; symlink inseguro rechazado; rotación de generaciones; stop por labels fijos sin depender de release.json; UID1000 lee y no escribe, UID1001 no lee; propietarios 1000:1000 y permisos 0400.
- 4 pruebas instalador/lifecycle: instala dos veces por entorno sin cambiar ciphertexts; systemd-analyze verify sobre unidades instaladas en sandbox con stub docker.service; controlador systemctl simulado publica desde descifrado REAL; falta/revocación fallan; rotación mueve ciphertexts a backup; revocación limpia runtime y recuperación reconstruye; dependencias de orden y restart=no verificadas.
- Compose staging + overlay systemd validado. Actionlint de CI/release aprobado con ShellCheck desactivado. Git diff --check aprobado al cierre.
- Las pruebas NO arrancan un PID1 systemd, NO reinician el VPS y NO prueban su Docker ni el proveedor con secretos reales. Orden/reboot: diseño de unidades + controlador local simulado; validación administrativa real pendiente según guía. No declarar la instalación ni recuperación real del VPS como ejecutada.

Archivos: infra/secrets/{install.py,systemd_secrets.py,seal.py,mauva-secrets@.service,mauva-api@.service,compose.systemd.yaml,Dockerfile.test}; tests/test_secret_bootstrap.py y tests/test_systemd_install.py; Compose API restart=no; CI actualizada. bootstrap Bitwarden antiguo queda desactivado con salida78, sin bws ni llamadas externas; tmpfiles histórico ya no se instala (RuntimeDirectory es propietario de la vida runtime).

Sin stage/commit/push/despliegue, sin NodeProx/Caddy/DNS/GitHub remoto. CONTACT_MODE=disabled y PSYWEB-23/3 abiertos.
