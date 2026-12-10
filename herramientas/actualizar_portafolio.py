"""
Actualiza el portafolio a partir de la carpeta Contenido/.

Para cada subcarpeta de Contenido/<Sección>/<Documento>/ :
  1. Genera una portada (portada.jpg) con la primera página del PDF.
  2. Registra el documento en js/documentos.js, que las páginas usan
     para dibujar las tarjetas.

Uso (desde la carpeta del repositorio):
    python herramientas/actualizar_portafolio.py

Requiere PyMuPDF:  pip install pymupdf

Opcional: un archivo titulo.txt dentro de la carpeta del documento
  línea 1 -> título que se mostrará en la tarjeta
  línea 2 -> fecha (ej. 09/10/2026)
"""

import json
import re
from pathlib import Path

try:
    import pymupdf as fitz
except ImportError:  # versiones antiguas
    import fitz

RAIZ = Path(__file__).resolve().parent.parent
CONTENIDO = RAIZ / "Contenido"
SALIDA = RAIZ / "js" / "documentos.js"

SECCIONES = {
    "proyectos": ("Proyectos", "Proyecto"),
    "laboratorios": ("Laboratorios", "Laboratorio"),
    "parciales": ("Parciales", "Parcial"),
    "semestral": ("Semestral", "Semestral"),
}

ANCHO_PORTADA = 640  # px
IGNORAR = {"portada.jpg", "titulo.txt", "leeme.txt", "desktop.ini", "thumbs.db"}


def numero(nombre: str) -> str:
    m = re.search(r"\d+", nombre)
    return m.group(0) if m else ""


def orden(carpeta: Path):
    n = numero(carpeta.name)
    return (int(n) if n else 0, carpeta.name.lower())


def titulo_por_defecto(pdf: Path | None, carpeta: Path) -> str:
    base = pdf.stem if pdf else carpeta.name
    base = re.sub(r"\s*-\s*Eduardo.*$", "", base)  # quita la lista de integrantes
    return base.strip()


def generar_portada(pdf: Path, destino: Path) -> None:
    doc = fitz.open(pdf)
    pagina = doc[0]
    escala = ANCHO_PORTADA / pagina.rect.width
    pix = pagina.get_pixmap(matrix=fitz.Matrix(escala, escala), alpha=False)
    pix.save(destino, jpg_quality=80)
    doc.close()


def main() -> None:
    datos = {}
    for clave, (carpeta_nombre, etiqueta) in SECCIONES.items():
        seccion = CONTENIDO / carpeta_nombre
        seccion.mkdir(parents=True, exist_ok=True)
        items = []
        for carpeta in sorted((c for c in seccion.iterdir() if c.is_dir()), key=orden):
            archivos = sorted(
                f for f in carpeta.iterdir()
                if f.is_file() and f.name.lower() not in IGNORAR
            )
            if not archivos:
                continue
            pdf = next((f for f in archivos if f.suffix.lower() == ".pdf"), None)

            portada = None
            if pdf:
                destino = carpeta / "portada.jpg"
                if not destino.exists() or destino.stat().st_mtime < pdf.stat().st_mtime:
                    generar_portada(pdf, destino)
                portada = destino.relative_to(RAIZ).as_posix()

            titulo, fecha = titulo_por_defecto(pdf, carpeta), ""
            info = carpeta / "titulo.txt"
            if info.exists():
                lineas = [l.strip() for l in info.read_text(encoding="utf-8").splitlines()]
                if lineas and lineas[0]:
                    titulo = lineas[0]
                if len(lineas) > 1:
                    fecha = lineas[1]

            n = numero(carpeta.name)
            items.append({
                "etiqueta": f"{etiqueta} {n}".strip() if clave != "semestral" else etiqueta,
                "titulo": titulo,
                "fecha": fecha,
                "portada": portada,
                "principal": pdf.relative_to(RAIZ).as_posix() if pdf else archivos[0].relative_to(RAIZ).as_posix(),
                "archivos": [
                    {"nombre": f.name, "tipo": f.suffix.lstrip(".").upper(), "ruta": f.relative_to(RAIZ).as_posix()}
                    for f in archivos
                ],
            })
        datos[clave] = items
        print(f"{carpeta_nombre}: {len(items)} documento(s)")

    SALIDA.write_text(
        "/* Archivo generado por herramientas/actualizar_portafolio.py — no editar a mano */\n"
        "window.DOCUMENTOS = " + json.dumps(datos, ensure_ascii=False, indent=2) + ";\n",
        encoding="utf-8",
    )
    print(f"Listo: {SALIDA.relative_to(RAIZ)}")


if __name__ == "__main__":
    main()
