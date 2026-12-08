# ADR-0004 — Recepción de consultas empresariales

- **Estado** · Propuesto, pendiente de revisión.
- **Fecha** · 2026-12-08.

## Contexto

El sitio público se compila como HTML estático. El diálogo de contacto de los dos servicios empresariales es una maqueta deshabilitada. La propuesta cubre una fase posterior para recibir consultas comerciales. Los requisitos de privacidad y la decisión de arquitectura del MVP-01 siguen vigentes. [ADR-0001](0001-web-publica-astro-estatico.md), [ADR-0003](0003-directorio-servicios.md), [requisitos del MVP-01](../requirements/MVP-01.md).

## Alternativas

| Alternativa | Ventajas | Costes y límites |
| --- | --- | --- |
| Mantener la maqueta y los canales directos autorizados | Conserva el despliegue estático y evita incorporar un receptor de datos al sitio. | La persona inicia el contacto y el enlace directo revela el destinatario. |
| Añadir una ruta de Astro bajo demanda o una función del mismo origen | Conserva el HTML estático de las páginas públicas. El servidor valida el envío y mantiene en privado los destinos y credenciales. | Requiere un entorno de ejecución aprobado, protección frente a abuso y operación del transporte. La función independiente agrega configuración de rutas. |
| Usar un servicio gestionado de formularios | Reduce el código y la operación del receptor. | El proveedor trata los datos. Hay que verificar su retención, controles, coste, límites y capacidad de mantener privado el buzón de destino. |

## Recomendación propuesta

Tras aprobar la infraestructura y el aviso de privacidad, recibir las consultas por correo desde un `POST /api/consultas-empresariales` del mismo origen. Usar una ruta de Astro bajo demanda si el hosting aprobado dispone de un adaptador compatible. Si el hosting sirve archivos estáticos y admite funciones por ruta, usar una función del mismo origen con el mismo contrato. La selección del hosting y del proveedor de correo queda pendiente. [Renderizado bajo demanda en Astro](https://docs.astro.build/en/guides/on-demand-rendering/#enabling-on-demand-rendering).

- Aceptar el identificador de un servicio empresarial vigente, la empresa y un medio de respuesta. Confirmar la necesidad de cada campo adicional. Limitar la entrada a campos estructurados para consultas comerciales y excluir datos de salud, texto libre y archivos.
- Validar en servidor el tamaño y los campos admitidos. Aplicar controles de origen y frecuencia. Responder sin datos personales ni detalles del proveedor y con `Cache-Control: no-store`. Mostrar la confirmación tras la aceptación del proveedor o de una cola duradera y distinguir esa aceptación de la entrega al buzón.
- Enviar desde una identidad verificada a un destinatario fijo de configuración privada. Los secretos y el destino interno se usan solo en el servidor. Si el buzón interno coincide con una dirección publicada en la cabecera, pie, diálogo o páginas de servicio, sustituirla por un alias público distinto para mantener privado el destino interno.
- Si se aprueba un número público para WhatsApp, ofrecer un enlace separado para que la persona inicie el chat, con texto genérico o vacío. Si se exige una notificación interna automática, valorar la API empresarial en una segunda etapa. Confirmar cuenta, autorización del destinatario y plantilla aprobada para iniciar la conversación. Enviar solo un aviso genérico que remita al buzón. Si se exige entrega fiable a ambos canales, registrar temporalmente el estado de cada uno para reintentar por separado y evitar duplicados. [Enlaces de WhatsApp](https://faq.whatsapp.com/5913398998672934/), [política de WhatsApp Business](https://whatsappbusiness.com/policy/).

## Privacidad y activación

1. Confirmar finalidad, campos mínimos y destinatarios. Definir si WhatsApp será un canal público iniciado por el visitante o una notificación interna automática.
2. Aprobar dónde se procesan los datos, quién puede acceder y cómo se aplican retención y borrado en hosting, transporte y buzón. Aprobar el aviso visible antes del envío y el mecanismo de aceptación o autorización que corresponda.
3. Validar en local o en un entorno de prueba autorizado con datos sintéticos. Verificar envío aceptado, errores de validación y de proveedor, doble envío, regresión de teclado y ausencia de datos personales en URLs, registros y analítica. Comprobar que el HTML, JavaScript y respuestas del sitio mantienen privados los destinos internos y las credenciales.
4. Activar el formulario después de aprobar esos puntos. La alternativa reversible es deshabilitarlo y ofrecer los canales directos autorizados.
