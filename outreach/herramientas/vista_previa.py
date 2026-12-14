"""Rellena las plantillas con datos de ejemplo y las deja en outreach/vista_previa/.

Uso:  python3 outreach/herramientas/vista_previa.py
Ver:  servidor «outreach-preview» de .claude/launch.json -> http://localhost:4173
"""
import pathlib
import re

ROOT = pathlib.Path(__file__).resolve().parents[1]
SRC = ROOT / "plantillas"
OUT = ROOT / "vista_previa"

SAMPLES = {
    "01_veterinarias.html": {
        "negocio": "Clínica Veterinaria Ejemplo",
        "intro_personal": "Vi en su página que hacen jornadas de esterilización todos los meses en Laureles, y por eso pensé en ustedes.",
        "campana": "vets-medellin",
    },
    "02_tiendas.html": {
        "negocio": "Pet Shop Ejemplo",
        "intro_personal": "Vi que en su tienda de Envigado tienen una sección de ropa y accesorios para gatos, y por eso pensé en ustedes.",
        "campana": "tiendas-medellin",
    },
    "03_seguimiento.html": {
        "negocio": "Clínica Veterinaria Ejemplo",
        "tipo": "clínica",
        "enlace": "https://fajicat.com/veterinarias",
        "campana": "vets-medellin-seguimiento",
    },
    "ligera_01_veterinarias.html": {
        "negocio": "Clínica Veterinaria Ejemplo",
        "intro_personal": "Vi en su página que hacen jornadas de esterilización todos los meses en Laureles, y por eso pensé en ustedes.",
    },
    "ligera_02_tiendas.html": {
        "negocio": "Pet Shop Ejemplo",
        "intro_personal": "Vi que en su tienda de Envigado tienen una sección de ropa y accesorios para gatos, y por eso pensé en ustedes.",
    },
    "ligera_03_seguimiento.html": {
        "negocio": "Clínica Veterinaria Ejemplo",
        "tipo": "clínica",
        "enlace": "fajicat.com/veterinarias",
    },
}

PAGE = (
    '<!doctype html><html lang="es"><head><meta charset="utf-8">'
    '<meta name="viewport" content="width=device-width,initial-scale=1">'
    "<title>Vista previa · {name}</title></head>"
    '<body style="margin:0;padding:{pad};">{body}</body></html>'
)


def render(template: str, values: dict[str, str]) -> str:
    """Quita el comentario de cabecera y sustituye las {{variables}}."""
    html = re.sub(r"<!--.*?-->", "", template, count=1, flags=re.S).strip()
    for key, value in values.items():
        html = html.replace("{{%s}}" % key, value)
    missing = re.findall(r"\{\{(\w+)\}\}", html)
    if missing:
        raise ValueError(f"variables sin rellenar: {sorted(set(missing))}")
    return html


def main() -> None:
    OUT.mkdir(exist_ok=True)
    for name, values in SAMPLES.items():
        body = render((SRC / name).read_text(encoding="utf-8"), values)
        pad = "20px" if name.startswith("ligera_") else "0"
        (OUT / name).write_text(PAGE.format(name=name, body=body, pad=pad), encoding="utf-8")
        print("ok", name)


if __name__ == "__main__":
    main()
