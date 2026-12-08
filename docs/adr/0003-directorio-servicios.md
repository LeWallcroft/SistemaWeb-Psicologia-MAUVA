# ADR-0003 — Directorio y detalles empresariales

- Estado: implementado localmente para revisión; no supone aprobación de publicación.
- Contexto: la cliente solicita presentar acompañamiento y apoyo educativo dentro del directorio y conservar páginas de detalle solo para los dos servicios empresariales.
- Decisión: generar dos rutas estáticas empresariales, mantener información escolar en el directorio, limitar el sitemap a rutas generadas y usar fotografías ilustrativas con procedencia inventariada. CSS e IntersectionObserver existentes proporcionan movimiento sin dependencia nueva.
- Consecuencias: las cuatro rutas anteriores de acompañamiento y apoyo escolar responden 404; deben revisarse redirecciones antes de cualquier publicación en un dominio que ya las haya indexado. El contacto y el formulario visual deshabilitado no recogen datos.
