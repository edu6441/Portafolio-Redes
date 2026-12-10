# Portafolio – Redes Informáticas

Portafolio del **Grupo 2IL141** · Docente: Dra. Yarisol Castillo

**Integrantes:** Eduardo Samudio · Edwin Santos · Ana Guerra

🔗 **Sitio:** https://edu6441.github.io/Portafolio-Redes/

## Secciones

| Página | Carpeta de documentos |
|---|---|
| `index.html` (Inicio) | — |
| `temas.html` | `Contenido/Temas/` |
| `proyectos.html` | `Contenido/Proyectos/` |
| `laboratorios.html` | `Contenido/Laboratorios/` |
| `parciales.html` | `Contenido/Parciales/` |
| `semestral.html` | `Contenido/Semestral/` |

Cada página muestra las asignaciones como tarjetas (estilo noticias). Al hacer clic se abre `asignacion.html`, la página de esa asignación, donde:

- Los **PDF** se ven dentro de la página.
- Los **PowerPoint y Word** se ven con el visor en línea de Microsoft (solo en el sitio publicado y si el archivo pesa menos de 10 MB).
- Todos los archivos (incluidos los `.pkt`) se pueden descargar.

## Agregar un documento

1. Pon los archivos en la sección que corresponda:
   - **Temas:** una subcarpeta por módulo, ej. `Contenido/Temas/MODULO IV/`, con sus PDF.
   - **Proyectos / Laboratorios:** una subcarpeta por asignación, ej. `Contenido/Laboratorios/Lab7/`.
   - **Parciales:** en la carpeta de cada integrante (`Contenido/Parciales/Ana/`, `Eduardo/`, `Edwin/`). Cada PDF es un parcial; el número se toma del nombre del archivo.
   - **Semestral:** directamente en `Contenido/Semestral/`.
2. Opcional: crea `titulo.txt` en esa carpeta. En la línea 1 va el título de la tarjeta y en la línea 2 la fecha.
3. Ejecuta en la carpeta del repositorio:
   ```
   python herramientas/actualizar_portafolio.py
   ```
   Esto genera las portadas en `assets/portadas/` (primera página de cada PDF) y actualiza `js/documentos.js`. Requiere `pip install pymupdf`.
4. Haz commit y push con GitHub Desktop.

## Publicar con GitHub Pages

En GitHub: **Settings → Pages → Deploy from a branch**, rama `main`, carpeta `/ (root)`.
