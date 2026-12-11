# Auditoría de VPS MAUVA — procedimiento de solo lectura

**No ejecutar desde esta sesión.** No se abrió conexión remota. El procedimiento debe ejecutarlo una persona autorizada en una ventana de auditoría aprobada y compartir solo salidas saneadas. No modificar NodeProx.

## Reglas

- No copiar secretos ni publicar salida completa de `docker inspect`, `env`, archivos Compose o configuración Caddy.
- No ejecutar comandos mutantes como `docker compose up/down`, `pull`, `prune`, `systemctl restart`, `caddy reload`, apertura de puertos o cambios DNS.
- Redactar dominios privados, rutas personales, IPs públicas, variables y credenciales al compartir resultados. Mantener solo datos necesarios para capacidad, límites, topología y puertos.

## Inventario de solo lectura

En Linux, ejecutar individualmente y guardar salida local protegida:

```sh
date -Is
uname -a
lscpu
nproc
free -h
df -hT
df -i
docker version
docker info --format 'CPUs={{.NCPU}} Memory={{.MemTotal}} Storage={{.Driver}} Root={{.DockerRootDir}}'
docker ps --format 'table {{.Names}}\t{{.Image}}\t{{.Status}}\t{{.Ports}}'
docker stats --no-stream --format 'table {{.Name}}\t{{.CPUPerc}}\t{{.MemUsage}}'
docker system df
docker network ls
ss -lnt
systemctl status docker caddy --no-pager
```

Para cada red existente, identificar únicamente nombre, driver, subnet y gateway:

```sh
docker network inspect NOMBRE --format '{{.Name}} {{.Driver}} {{range .IPAM.Config}}{{.Subnet}} gateway={{.Gateway}} {{end}}'
```

Inventariar puertos publicados con `docker ps` y `ss -lnt`. Revisar Caddy desde su despliegue y confirmar si corre como servicio del host o contenedor. Inspeccionar solo el bloque de dominio/upstream y mecanismo de headers; no volcar adaptaciones completas o variables secretas. Confirmar el puerto loopback previsto (18080) libre antes de cualquier cambio futuro.

### Comprobación de Caddy

Ejecutar solo el bloque que corresponda. Son consultas de estado/validación; no recargan ni reinician Caddy:

Si es servicio del host:

```sh
systemctl show caddy -p LoadState -p ActiveState -p MainPID
caddy version
caddy validate --config /etc/caddy/Caddyfile
```

Si es contenedor, identificarlo con `docker ps` y usar su nombre local:

```sh
docker exec NOMBRE_CONTENEDOR caddy version
docker exec NOMBRE_CONTENEDOR caddy validate --config /etc/caddy/Caddyfile
```

Si la validación falla porque la configuración vive en otra ruta, localizar la ruta sin imprimir el contenido completo y repetir `caddy validate --config RUTA`. En el archivo, el administrador debe revisar manualmente solo el sitio MAUVA (si ya existe), el destino de `reverse_proxy` y las reglas `header_up`/TLS. No usar `cat`, `docker inspect` sin formato ni `caddy adapt --pretty` para recolectar el archivo completo: puede contener dominios privados, rutas o valores sensibles. Al compartir resultados, informar solo si Caddy está activo, su versión, validación aprobada/fallida, si el upstream puede alcanzar el loopback 18080 y si el proxy reemplaza/sanea `X-Forwarded-*`; redactar hostnames, IPs, paths y directivas con valores secretos.

## Evaluación de coexistencia

1. Comparar `nproc`, memoria disponible, espacio e inodos, consumo actual (`docker stats`) y reservas/límites de otros servicios.
2. Comprobar los puertos 80/443 y el puerto loopback propuesto, sin detener ni reconfigurar procesos.
3. Comparar el CIDR de prueba MAUVA `172.30.42.0/24` con todas las redes Docker y rutas del host. Elegir un rango no solapado antes de adaptar Compose.
4. Confirmar que MAUVA tendrá redes propias, sin conectarse a redes NodeProx ni montar volúmenes/archivos de otros servicios.
5. Verificar cómo llega Caddy al frontend: el diseño actual publica Nginx solo en `127.0.0.1:18080`. Si Caddy es contenedor y no alcanza el loopback del host, no agregar red compartida hasta revisar el límite de aislamiento y el proxy con autorización.
6. Confirmar que Caddy termina HTTPS para el dominio independiente y sanea `X-Forwarded-*`; Nginx solo conserva el `X-Forwarded-For` emitido por este proxy confiable. Fastify confía exclusivamente en la IP/CIDR real de Nginx MAUVA.
7. No habilitar salida de correo hasta que privacidad, destinatario, remitente, dominio, Turnstile, retención y secretos estén aprobados.

## Propuesta de Caddy, no aplicada

Solo si Caddy es un proceso host y se confirma libre el loopback:

```caddyfile
mauva-dominio-aprobado.example {
    reverse_proxy 127.0.0.1:18080
}
```

Reemplazar el marcador por el dominio aprobado. No agregar este bloque a NodeProx ni recargar Caddy en este MVP. Caddy normalmente controla `X-Forwarded-*` en el proxy de salida y evita aceptar sin validación headers de cliente; si hay CDN/proxy delante, configurar sus CIDR oficiales y validar la cadena según la versión instalada. Consultar documentación vigente de Caddy antes de aplicar.

## Despliegue y rollback futuro

El despliegue queda fuera de esta intervención. Antes de una autorización de producción: revisión humana de cambios, respaldo de configuración proxy, identificación de imágenes por digest, comprobación de espacio y redes, revisión legal, validación de Compose, plan de ventana y contacto de rollback. Desplegar solo el proyecto Compose MAUVA y comprobar `/healthz`, rutas estáticas y endpoint disabled; activar correo en un cambio separado con datos sintéticos. Para revertir, detener únicamente el proyecto MAUVA y restaurar sus imágenes/configuración previamente versionadas. No apagar, reiniciar ni modificar recursos NodeProx.

## Datos por registrar tras la auditoría

Capacidad CPU/RAM/almacenamiento disponible; puertos; tipo/versión de Caddy; redes y CIDRs; método seguro para acceso al upstream; solapamientos; límites aprobables; riesgos; quién ejecutó y cuándo. No registrar credenciales ni datos de correo.
