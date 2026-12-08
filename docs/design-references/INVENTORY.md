# Inventario de referencias visuales

**Propósito:** insumos de análisis para diseñar una identidad provisional original para la web pública. Los originales se conservan en `Stylo-skills/` y se excluyen del control de versiones porque no se encontró información de licencia.

| Procedencia / ruta original | Naturaleza | Hallazgos útiles | Aplicabilidad | Restricciones / estado |
|---|---|---|---|---|
| Ease Health — `Stylo-skills/Ease Health/` (sitio fuente indicado en tokens: `https://easehealth.com`) | `DESIGN.md`, `theme.css`, `variables.css`, `tokens.json` | Calidez; contraste editorial entre títulos y texto; superficies suaves; espaciado generoso | Jerarquía, ritmo y tono de la web pública | Referencia no aprobada. No copiar marca, combinación exacta, textos, imágenes, tipografías ni CSS. Sin licencia visible. |
| August Health EHR — `Stylo-skills/August Health EHR/` (tokens indican `https://www.augusthealth.com`) | `DESIGN (1).md`, `theme.css`, `variables.css`, `tokens.json` | Paleta crema/azul tinta, ritmo 8/16/24/32 px y lectura cómoda | Escala de espaciado y legibilidad pública | Referencia de producto EHR; no trasladar su interfaz clínica ni activos. Sin licencia visible. |
| Relate — `Stylo-skills/Relate/` (tokens indican `https://www.relate.so`) | `DESIGN.md`, `theme.css`, `variables.css`, `tokens.json` | Jerarquía densa, listas, tablas, escalas compactas útiles para interfaces de operación | Solo referencia futura para panel administrativo | El tono SaaS azul y los patrones CRM no definen la web pública. No copiar activos, iconos, marca o estilos. Sin licencia visible. |

## Análisis del conjunto

- Hay 12 archivos de texto: tres guías Markdown, tres `theme.css`, tres `variables.css` y tres `tokens.json`. No se encontraron `SKILL.md`, imágenes, fuentes binarias, componentes ni archivos de licencia.
- Los JSON identifican los sitios de origen y describen tokens normalizados/interpretados; no prueban permiso de reutilización. Las guías indican que las mediciones de estilos se interpretan y normalizan.
- En CSS aparecen rangos como `64-96px` y `8-12px` que no son valores CSS utilizables tal cual. Los `theme.css` usan `@theme`, no una librería de componentes autónoma.
- Ease y August orientan principios de calidez, legibilidad y espacios. Relate orienta únicamente densidad de un futuro panel. No se incorpora ningún archivo original al producto.

## Traducción a una propuesta propia

La versión inicial usaba tinta verde profunda, superficies claras verdosas y acento miel. En la actualización del 2026-12-08 esa paleta se reemplazó por violeta/lila/dorado a partir del PDF entregado por la cliente; `DESIGN.md` documenta los tokens actuales.

## Activos usados en la actualización de MAUVA — 2026-12-08

- `interior-luminoso-plantas.jpg` se usó para portada/categorías; la salida optimizada `apps/web/public/images/espacio-referencial.webp` ocupa ~66 KB. Se indica en pantalla que es ilustrativa y no es la sede.
- `materiales-estudio.jpg` se usó para la sección educativa; salida `apps/web/public/images/apoyo-educativo.webp`, ~29 KB.
- Mantener los créditos y procedencia del archivo `descargas/README.md`; revisar términos vigentes antes de publicar.
- No se integraron las animaciones Lottie ni el unDraw.
- Se copió sin editar el logo cliente de `docs/info/LOGO MAUVA PNG.png` a `apps/web/public/images/mauva-logo.png`.
- Se excluyó `docs/info/SEP_Logo_2019.svg.webp`: contiene el Escudo Nacional y no se presentó autorización de reproducción ni prueba verificable de las credenciales.

