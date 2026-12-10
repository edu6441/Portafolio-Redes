"""
Actualiza el portafolio a partir de la carpeta Contenido/.

    python herramientas/actualizar_portafolio.py

Requiere PyMuPDF:  pip install pymupdf

Cómo se leen las carpetas
-------------------------
* Temas:
    - Una subcarpeta por módulo (ej. Contenido/Temas/MODULO I/) con sus PDF.
      Se aceptan números romanos o arábigos en el nombre de la carpeta.
* Proyectos, Laboratorios y Semestral:
    - Cada subcarpeta es una asignación (ej. Contenido/Laboratorios/Lab4/).
    - Los archivos sueltos en la carpeta de la sección también cuentan
      (ej. Contenido/Semestral/*.pdf): se agrupan por nombre de archivo.
* Parciales:
    - Una subcarpeta por integrante (Ana, Eduardo, Edwin).
    - Cada PDF dentro es un parcial; el número se toma del nombre del archivo.

titulo.txt (opcional, dentro de la carpeta de la asignación o de la sección)
    línea 1 -> título de la asignación
    línea 2 -> fecha (ej. 09/10/2026)

El script genera:
    assets/portadas/*.jpg  -> primera página de cada PDF (imagen de la tarjeta)
    js/documentos.js       -> lista de asignaciones que usan las páginas
"""

import json
import re
import unicodedata
from pathlib import Path

try:
    import pymupdf as fitz
except ImportError:  # versiones antiguas de PyMuPDF
    import fitz

RAIZ = Path(__file__).resolve().parent.parent
CONTENIDO = RAIZ / "Contenido"
PORTADAS = RAIZ / "assets" / "portadas"
SALIDA = RAIZ / "js" / "documentos.js"

SECCIONES = {
    # clave: (carpeta, etiqueta en singular)
    "temas": ("Temas", "Módulo"),
    "proyectos": ("Proyectos", "Proyecto"),
    "laboratorios": ("Laboratorios", "Laboratorio"),
    "parciales": ("Parciales", "Parcial"),
    "semestral": ("Semestral", "Semestral"),
}

INTEGRANTES = {
    "ana": "Ana Guerra",
    "eduardo": "Eduardo Samudio",
    "edwin": "Edwin Santos",
}

ANCHO_PORTADA = 640
IGNORAR = {"titulo.txt", "leeme.txt", "portada.jpg", "desktop.ini", "thumbs.db", ".ds_store"}


# ---------------------------------------------------------------- utilidades
def slug(texto: str) -> str:
    t = unicodedata.normalize("NFKD", texto).encode("ascii", "ignore").decode()
    return re.sub(r"[^a-z0-9]+", "-", t.lower()).strip("-") or "doc"


ROMANOS = {"I": 1, "V": 5, "X": 10, "L": 50}


def romano(texto: str) -> str:
    """Número romano al final del nombre (ej. 'MODULO III' -> 'III')."""
    m = re.search(r"\b([IVXL]+)\s*$", texto.upper())
    return m.group(1) if m else ""


def valor_romano(r: str) -> int:
    total = 0
    for i, c in enumerate(r):
        v = ROMANOS[c]
        total += -v if i + 1 < len(r) and ROMANOS[r[i + 1]] > v else v
    return total


def numero(texto: str) -> str:
    m = re.search(r"\d+", texto)
    if m:
        return m.group(0)
    r = romano(texto)
    return str(valor_romano(r)) if r else ""


def nombre_visible(f: Path) -> str:
    """Nombre corto y legible de un archivo para las pestañas del visor."""
    t = titulo_desde_archivo(f)
    t = re.sub(r"^(m[oó]dulo|modulo)\s*[0-9IVX]*\s*[_\-:]?\s*", "", t, flags=re.I)
    t = t.strip(" _-") or f.stem
    if t.isupper():
        t = t.capitalize()
    # Respeta nombres propios y siglas comunes
    for palabra in ("Cisco", "Packet", "Tracer", "IP", "IPv4", "IPv6", "VLAN", "TCP", "UDP", "OSI", "LAN", "WAN", "NAT", "DHCP", "DNS"):
        t = re.sub(rf"\b{palabra}\b", palabra, t, flags=re.I)
    return t


def ruta(f: Path) -> str:
    return f.relative_to(RAIZ).as_posix()


def leer_titulo(carpeta: Path):
    info = carpeta / "titulo.txt"
    if not info.exists():
        return None, ""
    lineas = [l.strip() for l in info.read_text(encoding="utf-8-sig").splitlines()]
    titulo = lineas[0] if lineas and lineas[0] else None
    fecha = lineas[1] if len(lineas) > 1 else ""
    return titulo, fecha


def titulo_desde_archivo(f: Path) -> str:
    base = re.sub(r"\s*-\s*(Eduardo|Edwin|Ana)\b.*$", "", f.stem, flags=re.I)
    return base.replace("_", " ").strip()


def archivos_de(carpeta: Path):
    return sorted(
        (f for f in carpeta.iterdir() if f.is_file() and f.name.lower() not in IGNORAR),
        key=lambda f: f.name.lower(),
    )


def portada(pdf: Path | None, nombre: str):
    if not pdf:
        return None
    PORTADAS.mkdir(parents=True, exist_ok=True)
    destino = PORTADAS / f"{nombre}.jpg"
    if not destino.exists() or destino.stat().st_mtime < pdf.stat().st_mtime:
        doc = fitz.open(pdf)
        pagina = doc[0]
        escala = ANCHO_PORTADA / pagina.rect.width
        pagina.get_pixmap(matrix=fitz.Matrix(escala, escala), alpha=False).save(destino, jpg_quality=80)
        doc.close()
    return ruta(destino)


def crear_item(clave, id_, etiqueta, titulo, fecha, archivos, autor=""):
    pdf = next((f for f in archivos if f.suffix.lower() == ".pdf"), None)
    return {
        "id": id_,
        "etiqueta": etiqueta,
        "titulo": titulo,
        "fecha": fecha,
        "autor": autor,
        "portada": portada(pdf, f"{clave}-{id_}"),
        "archivos": [
            {
                "nombre": f.name,
                "titulo": nombre_visible(f),
                "tipo": f.suffix.lstrip(".").upper(),
                "ruta": ruta(f),
                "tamano": f.stat().st_size,
            }
            for f in archivos
        ],
    }


def orden_num(texto: str):
    n = numero(texto)
    return (int(n) if n else 0, texto.lower())


# ---------------------------------------------------------------- secciones
def seccion_normal(clave, carpeta, etiqueta):
    items = []

    # 1) Subcarpetas: una asignación por carpeta
    for sub in sorted((c for c in carpeta.iterdir() if c.is_dir()), key=lambda c: orden_num(c.name)):
        archivos = archivos_de(sub)
        if not archivos:
            continue
        titulo, fecha = leer_titulo(sub)
        pdf = next((f for f in archivos if f.suffix.lower() == ".pdf"), archivos[0])
        n = romano(sub.name) if clave == "temas" and romano(sub.name) else numero(sub.name)
        items.append(crear_item(
            clave, slug(sub.name),
            f"{etiqueta} {n}".strip() if clave != "semestral" else etiqueta,
            titulo or titulo_desde_archivo(pdf), fecha, archivos,
        ))

    # 2) Archivos sueltos en la carpeta de la sección: se agrupan por nombre
    grupos = {}
    for f in archivos_de(carpeta):
        grupos.setdefault(f.stem.lower(), []).append(f)
    titulo_seccion, fecha_seccion = leer_titulo(carpeta)
    for stem, archivos in sorted(grupos.items()):
        pdf = next((f for f in archivos if f.suffix.lower() == ".pdf"), archivos[0])
        unico = len(grupos) == 1
        n = numero(stem)
        items.append(crear_item(
            clave, slug(stem) if not unico else clave,
            etiqueta if clave == "semestral" else f"{etiqueta} {n}".strip(),
            (titulo_seccion if unico and titulo_seccion else titulo_desde_archivo(pdf)),
            fecha_seccion if unico else "", archivos,
        ))
    return items


def seccion_parciales(clave, carpeta, etiqueta):
    items = []
    for persona in sorted(c for c in carpeta.iterdir() if c.is_dir()):
        autor = INTEGRANTES.get(persona.name.lower(), persona.name)
        grupos = {}
        for f in archivos_de(persona):
            grupos.setdefault(f.stem.lower(), []).append(f)
        for stem, archivos in sorted(grupos.items(), key=lambda g: orden_num(g[0])):
            n = numero(stem)
            nombre = f"{etiqueta} {n}".strip()
            items.append(crear_item(
                clave, slug(f"{persona.name}-{nombre}"),
                nombre, f"{nombre} — {autor}", "", archivos, autor,
            ))
    return items


def main():
    datos = {}
    for clave, (nombre, etiqueta) in SECCIONES.items():
        carpeta = CONTENIDO / nombre
        carpeta.mkdir(parents=True, exist_ok=True)
        if clave == "parciales":
            datos[clave] = seccion_parciales(clave, carpeta, etiqueta)
        else:
            datos[clave] = seccion_normal(clave, carpeta, etiqueta)
        print(f"{nombre}: {len(datos[clave])} asignación(es)")

    # Borra portadas que ya no se usan
    usadas = {Path(i["portada"]).name for items in datos.values() for i in items if i["portada"]}
    for img in PORTADAS.glob("*.jpg"):
        if img.name not in usadas:
            img.unlink()

    SALIDA.write_text(
        "/* Archivo generado por herramientas/actualizar_portafolio.py — no editar a mano */\n"
        "window.DOCUMENTOS = " + json.dumps(datos, ensure_ascii=False, indent=2) + ";\n",
        encoding="utf-8",
    )
    print(f"Listo: {ruta(SALIDA)}")


if __name__ == "__main__":
    main()
