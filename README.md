# Portafolio – Redes Informáticas

Portafolio académico de la materia **Redes Informáticas** (Año 4, Semestre 2).
Sitio web estático (HTML + CSS + JavaScript, sin dependencias) listo para publicarse con **GitHub Pages**.

🔗 **Sitio publicado:** https://edu6441.github.io/Portafolio-Redes/

## Secciones

| Página | Archivo | Contenido |
|---|---|---|
| Inicio / Presentación | `index.html` | Datos personales, sobre mí, objetivos y acceso a las secciones |
| Proyecto | `proyecto.html` | Descripción, topología, direccionamiento, configuración, pruebas y conclusiones |
| Laboratorios | `laboratorios.html` | Prácticas en acordeón con filtros por categoría |
| Parcial | `parcial.html` | Temas, parte teórica y práctica, resultados y reflexión |
| Semestral | `semestral.html` | Escenario, solución, verificación, resultados y reflexión final |

## Estructura

```
Portafolio-Redes/
├── index.html
├── proyecto.html
├── laboratorios.html
├── parcial.html
├── semestral.html
├── css/style.css        ← estilos (tema claro/oscuro)
├── js/main.js           ← menú móvil, tema, copiar código, filtros
├── assets/
│   ├── img/             ← fotos, capturas de topologías y evidencias
│   └── docs/            ← PDFs y archivos .pkt de Packet Tracer
└── .nojekyll            ← indica a GitHub Pages que sirva los archivos tal cual
```

## Cómo personalizar

1. Busca en todos los archivos el texto entre **corchetes** `[ ... ]` y reemplázalo con tu información.
2. Cambia tu foto: copia tu imagen a `assets/img/` (ej. `foto.jpg`) y en `index.html` cambia `assets/img/avatar.svg` por `assets/img/foto.jpg`.
3. Para insertar una captura, reemplaza el bloque
   `<div class="placeholder">...</div>` por
   `<img src="assets/img/mi-captura.png" alt="Descripción">`.
4. Sube tus PDFs y `.pkt` a `assets/docs/` con los nombres que usan los botones (o cambia los enlaces).
5. Para agregar un laboratorio, copia un bloque `<details class="lab">…</details>` en `laboratorios.html` y cambia el número, título y `data-category` (`fundamentos`, `switching`, `routing` o `servicios`).

## Ver localmente

Basta con abrir `index.html` con doble clic en el navegador.

## Publicar con GitHub Pages

1. En **GitHub Desktop**: escribe un mensaje de commit, pulsa **Commit to main** y luego **Publish branch** / **Push origin**.
2. En GitHub, entra al repositorio → **Settings** → **Pages**.
3. En **Build and deployment** elige **Source: Deploy from a branch**, rama **main** y carpeta **/ (root)**. Guarda.
4. Espera 1–2 minutos y abre `https://edu6441.github.io/Portafolio-Redes/`.

> Nota: GitHub Pages distingue mayúsculas y minúsculas en los nombres de archivo. Si una imagen se ve en tu PC pero no en la web, revisa que el nombre coincida exactamente.
