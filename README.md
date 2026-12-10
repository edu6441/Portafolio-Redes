# Portafolio – Redes Informáticas

Portafolio del **Grupo 2IL141** · Docente: Dra. Yarisol Castillo

**Integrantes:** Eduardo Samudio · Edwin Santos · Ana Guerra

🔗 **Sitio:** https://edu6441.github.io/Portafolio-Redes/

## Secciones

| Página | Carpeta de documentos |
|---|---|
| `index.html` (Inicio) | — |
| `proyectos.html` | `Contenido/Proyectos/` |
| `laboratorios.html` | `Contenido/Laboratorios/` |
| `parciales.html` | `Contenido/Parciales/` |
| `semestral.html` | `Contenido/Semestral/` |

Cada página muestra los documentos como tarjetas (estilo noticias) con la portada del PDF, el nombre y los archivos para ver o descargar.

## Agregar un documento

1. Crea una subcarpeta en la sección que corresponda, por ejemplo `Contenido/Parciales/Parcial1/`, y pon ahí el PDF y los archivos extra (`.docx`, `.pkt`, `.pptx`…).
2. Opcional: crea `titulo.txt` en esa carpeta. En la línea 1 va el título de la tarjeta y en la línea 2 la fecha.
3. Ejecuta en la carpeta del repositorio:
   ```
   python herramientas/actualizar_portafolio.py
   ```
   Esto genera `portada.jpg` (primera página del PDF) y actualiza `js/documentos.js`. Requiere `pip install pymupdf`.
4. Haz commit y push con GitHub Desktop.

## Publicar con GitHub Pages

En GitHub: **Settings → Pages → Deploy from a branch**, rama `main`, carpeta `/ (root)`.
