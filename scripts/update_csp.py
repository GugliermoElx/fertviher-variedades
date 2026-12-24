#!/usr/bin/env python3
"""Actualiza los hashes CSP de _headers a partir de los bloques JSON-LD del sitio.

La cabecera Content-Security-Policy de Cloudflare Pages (_headers) permite los
bloques <script type="application/ld+json"> mediante su hash SHA-256. Si cambias
esos datos estructurados en index.html, en/index.html o 404.html, ejecuta:

    python3 scripts/update_csp.py          # comprueba y muestra las diferencias
    python3 scripts/update_csp.py --write  # reescribe la línea CSP de _headers

Solo usa la biblioteca estándar de Python 3.
"""
import base64
import hashlib
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent / "site"


def html_pages():
    return sorted(p.relative_to(ROOT).as_posix() for p in ROOT.rglob("*.html"))


def ld_hashes():
    hashes = set()
    for page in html_pages():
        html = (ROOT / page).read_text(encoding="utf-8")
        for block in re.findall(r'<script type="application/ld\+json">(.*?)</script>', html, re.S):
            digest = base64.b64encode(hashlib.sha256(block.encode("utf-8")).digest()).decode()
            hashes.add(f"'sha256-{digest}'")
        inline = re.findall(r"<script(?![^>]*src=)(?![^>]*ld\+json)", html)
        if inline:
            print(f"Aviso: {page} tiene scripts en línea que no son JSON-LD; la CSP los bloqueará.", file=sys.stderr)
    return sorted(hashes)


def main():
    headers_path = ROOT / "_headers"
    headers = headers_path.read_text(encoding="utf-8")
    m = re.search(r"^(\s*Content-Security-Policy:\s*)(.*)$", headers, re.M)
    if not m:
        sys.exit("No se encontró la línea Content-Security-Policy en _headers")
    csp = m.group(2)
    current = sorted(set(re.findall(r"'sha256-[^']+'", csp)))
    wanted = ld_hashes()
    if current == wanted:
        print("CSP al día: los hashes coinciden con los bloques JSON-LD.")
        return 0
    print("Hashes en _headers:", current)
    print("Hashes calculados: ", wanted)
    if "--write" not in sys.argv:
        print("Ejecuta con --write para actualizar _headers.")
        return 1
    without = [p for p in csp.split(" ") if not p.startswith("'sha256-")]
    # Los hashes van justo después de 'self' en script-src
    i = without.index("'self'") + 1
    new_csp = " ".join(without[:i] + wanted + without[i:])
    headers_path.write_text(headers[: m.start(2)] + new_csp + headers[m.end(2):], encoding="utf-8")
    print("_headers actualizado.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
