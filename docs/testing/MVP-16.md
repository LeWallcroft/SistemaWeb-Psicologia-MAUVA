# Validación MVP 1.6 — identidad corporativa

Fecha: 2026-12-08. Alcance: página `/nosotros/`, contenido corporativo y documentación. No se tocó contacto, servicios, infraestructura ni despliegue remoto.

## Evidencia visual

- Antes, escritorio: `artifacts/mvp16/before/nosotros-1440.png`.
- Antes, móvil: `artifacts/mvp16/before/nosotros-390.png`.
- Después, escritorio: `artifacts/mvp16/after/nosotros-1440.png`.
- Después, móvil: `artifacts/mvp16/after/nosotros-390.png`.

La composición existente de presentación se conserva. Se añadieron el propósito (misión y visión) y valores en una retícula editorial; en móvil el propósito se apila y los valores pasan a una sola columna. Capturas comparativas locales, no publicadas.

## Pruebas

| Comprobación | Resultado |
|---|---|
| `npm run check` / TypeScript Astro | Aprobado, 0 errores, 0 advertencias, 0 sugerencias |
| `npm run build` | Aprobado, salida estática, seis páginas |
| `npm run test:unit` | Aprobado, 19/19 |
| Playwright + Chromium | Aprobado tras reiniciar el servidor local: 23/23 |
| axe WCAG 2.2 A/AA | Cero violaciones automatizadas en Nosotros y demás cinco rutas probadas |
| Contenido corporativo | Misión, visión y las cuatro frases/descripciones exactas presentes |
| Exclusión pública | Sin referencias públicas a SEP, títulos, cédulas, constancias o acreditaciones en las rutas probadas |
| Responsive | Sin overflow en 320, 360, 390, 768, 1024 y 1440 px para las rutas públicas probadas |
| Movimiento reducido / sin JavaScript | Contenido y valores visibles en ambos modos |
| Regresión de contacto | El diálogo, selección de servicios, manejo de error recuperable y WhatsApp pasan dentro de E2E; no se cambió la integración |

La primera corrida E2E reutilizó un servidor Wrangler previo que no tenía el modo de formulario mock que la suite requiere; fallaron dos aserciones de contacto ajenas a estos cambios. Tras detenerlo y dejar que Playwright iniciara un proceso nuevo, las 23 pruebas pasaron.

## Lighthouse de laboratorio

Lighthouse 13.7.0 con Chrome Headless 158, perfil limpio, sin extensiones, servidor local Worker/Static Assets en `127.0.0.1:4322`, modo mock sintético, sin llamadas externas. Se usó el preset desktop y la emulación mobile con throttling DevTools de Lighthouse. Las mediciones son de laboratorio, no de usuarios reales.

| Ruta/corrida | Performance | Accesibilidad | Best Practices | SEO | LCP | TBT | CLS | Transferencia |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Nosotros, escritorio | 100 | 100 | 100 | 66 | 0.5 s | 0 ms | 0 | 222 KiB |
| Nosotros, móvil inicial, antes de priorizar la imagen | 87 | 100 | 100 | 66 | 3.7 s | 10 ms | 0 | 222 KiB |
| Nosotros, móvil repetida antes del cambio | 89 | 100 | 100 | 66 | 3.5 s | 0 ms | 0 | 222 KiB |
| Nosotros, móvil final, imagen priorizada | 91 | 100 | 100 | 66 | 2.8 s | 20 ms | 0 | 222 KiB |

La imagen ilustrativa de Nosotros aparecía dentro del primer viewport móvil y Lighthouse la detectaba como LCP aunque tenía `loading="lazy"`. Se cambió solo esa imagen a carga eager y prioridad alta; la repetición mejoró 700 ms de LCP y dos puntos de Performance frente a la medición anterior más reciente, sin cambiar contenido visual ni peso. El resultado móvil todavía está por debajo del objetivo ≥95 y LCP supera 2.5 s por 0.3 s; queda como pendiente de optimización verificada en un entorno de staging antes del cierre comercial. No se maquillaron las métricas. SEO 66 conserva el `noindex` intencional. Los JSON están en `artifacts/mvp16/after/`.

La intervención no añade paquetes ni imágenes. La evaluación axe es automatizada y no constituye certificación WCAG. Firefox/WebKit y lector de pantalla no se probaron en esta ejecución.

## Decisión comercial registrada

El cliente descartó del contenido público logotipo/escudo SEP, titulación, cédulas, constancias, acreditaciones y afirmaciones de aval institucional. No hay espacios pendientes ni una sección sustituta. Los originales del cliente se conservaron; las obligaciones legales aplicables siguen fuera de esta decisión de contenido.

## Agentes, skills y herramientas

- Agentes: no se delegó; el alcance localizado se implementó e integró en el agente principal.
- Skills aplicadas: `context-retrieval`, `frontend-design` e `impeccable`.
- Herramientas: PowerShell/Git para inspección, `npm` para check/build/unit, Playwright con Chromium, axe, Lighthouse, Notion para registrar el hito y revisión directa de capturas. Serena se intentó según el procedimiento del entorno, pero su herramienta no estuvo disponible; la navegación del código se realizó con búsquedas y lecturas focalizadas.
