# Fertviher Variedades — sitio web

Código fuente de [variedades.fertviher.es](https://variedades.fertviher.es), la web de **Fertviher España SL**, empresa dedicada a la obtención de nuevas variedades vegetales (granada, almendra y cítricos) y a la distribución de sus licencias, con sede en Elche (Alicante, España).

Es un sitio estático, sin frameworks ni paso de compilación: HTML, CSS y JavaScript nativos. Está publicado en **Cloudflare Pages**.

## Características

- Bilingüe: español en `/` e inglés en `/en/`, con selector de idioma que conserva la sección.
- Navegación por secciones con rutas `#/...` (inicio, variedades, fotografías, prensa, asesoramiento técnico, contacto, aviso legal).
- Páginas propias e indexables, en español e inglés, para Granada Supreme, Black Candy R36 y el comparador de 73 variedades de granada.
- Galería de fotografías con visor ampliado (lightbox).
- Página 404 bilingüe, `robots.txt` y `sitemap.xml` con alternativas `hreflang`.
- Datos estructurados (JSON-LD), etiquetas Open Graph y metadatos para compartir.
- Cabeceras de seguridad en `_headers`: Content-Security-Policy estricta, HSTS, protección contra iframes, etc.
- Diseño adaptable a móvil y escritorio, con imágenes optimizadas en WebP.

## Estructura

```
.
├── site/                   # El sitio publicado (directorio de salida de Cloudflare Pages)
│   ├── index.html          # Página principal (español)
│   ├── en/index.html       # Página principal (inglés)
│   ├── granada-supreme/    # Ficha indexable de Supreme (ES)
│   ├── granada-black-candy-r36/
│   ├── comparador-granada/ # Comparador de 73 variedades (ES)
│   ├── en/pomegranate-supreme/
│   ├── en/pomegranate-black-candy-r36/
│   ├── en/pomegranate-comparator/
│   ├── 404.html            # Página de error bilingüe
│   ├── _headers            # Cabeceras HTTP para Cloudflare Pages (seguridad y caché)
│   ├── robots.txt
│   ├── sitemap.xml
│   ├── favicon.ico
│   └── assets/
│       ├── css/style.css   # Estilos
│       ├── js/main.js      # Navegación, idioma, galería y textos traducibles
│       ├── js/comparator.js
│       ├── js/page.js      # Menú de las páginas interiores
│       ├── img/            # Fotografías, logotipos y gráficos
│       ├── og-share.jpg    # Imagen para redes sociales
│       └── favicon-*.png, apple-touch-icon.png
├── scripts/
│   └── update_csp.py       # Recalcula los hashes CSP de site/_headers
├── LICENSE
└── README.md
```

Solo se publica el contenido de `site/`. El resto (`scripts/`, `README.md`, `LICENSE`, `.gitignore`) es documentación y herramientas del repositorio.

## Desarrollo local

No hace falta instalar nada. Basta con servir la carpeta con cualquier servidor estático:

```bash
python3 -m http.server 8080 --directory site
# abrir http://localhost:8080/
```

Para probar las cabeceras de `_headers` y la página 404 como en producción:

```bash
npx wrangler pages dev site
```

## Despliegue en Cloudflare Pages

**Opción A — subida directa (Direct Upload):**

```bash
npx wrangler login
npx wrangler pages deploy site --project-name fertviher-variedades
```

**Opción B — conexión del repositorio de GitHub:** en el panel de Cloudflare, *Workers & Pages → Create → Pages → Connect to Git*, elegir este repositorio y configurar:

| Ajuste | Valor |
|---|---|
| Framework preset | None |
| Build command | *(vacío)* |
| Build output directory | `site` |

Cloudflare Pages sirve `sitemap.xml` y `robots.txt` como archivos estáticos. Hace falta `404.html` para que una ruta inexistente no vuelva a la portada (el comportamiento SPA que ahora mismo hace que `/sitemap.xml` devuelva HTML en producción). El directorio de salida del despliegue tiene que ser `site`.

Si se cambian los datos estructurados JSON-LD de alguna página, hay que actualizar los hashes de la Content-Security-Policy:

```bash
python3 scripts/update_csp.py          # comprueba
python3 scripts/update_csp.py --write  # actualiza site/_headers
```

Nota: Cloudflare Pages añade automáticamente el script de Cloudflare Web Analytics al HTML servido cuando la analítica está activada en el proyecto; por eso `_headers` permite `static.cloudflareinsights.com` y `cloudflareinsights.com`.

## Licencia

- **Código** (HTML, CSS, JavaScript y scripts): licencia [MIT](LICENSE).
- **Fotografías, logotipos, marcas y contenidos sobre las variedades**: © Fertviher España SL, todos los derechos reservados. No se concede permiso para reutilizarlos.

---

## English

Source code of [variedades.fertviher.es](https://variedades.fertviher.es), the website of **Fertviher España SL**, a Spanish company that breeds new plant varieties (pomegranate, almond and citrus) and licenses them. It is a static, dependency-free site (plain HTML, CSS and JavaScript) hosted on **Cloudflare Pages**, available in Spanish (`/`) and English (`/en/`).

- **Run locally:** `python3 -m http.server 8080 --directory site`, or `npx wrangler pages dev site` to also apply `_headers` and `404.html`.
- **Indexable pages:** `/granada-supreme/`, `/granada-black-candy-r36/`, `/comparador-granada/` and the English counterparts under `/en/`.
- **Deploy:** `npx wrangler pages deploy site --project-name fertviher-variedades`, or connect this repository to Cloudflare Pages with no build command and `site` as the output directory. Production today is a Direct Upload of an older single-file build, so `/sitemap.xml` still returns the homepage until this `site/` output is published.
- **CSP hashes:** after editing the JSON-LD structured data, run `python3 scripts/update_csp.py --write`.
- **License:** MIT for the code; photographs, logos, trademarks and variety-related content are © Fertviher España SL, all rights reserved.
