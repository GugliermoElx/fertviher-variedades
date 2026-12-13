# Fertviher Variedades — sitio web

Código fuente de [variedades.fertviher.es](https://variedades.fertviher.es), la web de **Fertviher España SL**, empresa dedicada a la obtención de nuevas variedades vegetales (granada, almendra y cítricos) y a la distribución de sus licencias, con sede en Elche (Alicante, España).

Es un sitio de HTML, CSS y JavaScript nativos, sin framework de interfaz. En producción sigue en **Cloudflare Pages** hasta que se despliegue el Worker de este repositorio. El código ya está preparado para servirlo con **Workers Static Assets**, guardar las consultas de licencia en **D1** y enviar los correos con **Email Sending**.

## Características

- Bilingüe: español en `/` e inglés en `/en/`, con selector de idioma que conserva la sección.
- Navegación por secciones con rutas `#/...` (inicio, variedades, fotografías, prensa, asesoramiento técnico, contacto, aviso legal).
- Galería de fotografías con visor ampliado (lightbox).
- Página 404 bilingüe, `robots.txt` y `sitemap.xml` con alternativas `hreflang`.
- Datos estructurados (JSON-LD), etiquetas Open Graph y metadatos para compartir.
- Cabeceras de seguridad en `_headers`: Content-Security-Policy estricta, HSTS, protección contra iframes, etc.
- Diseño adaptable a móvil y escritorio, con imágenes optimizadas en WebP.

## Estructura

```
.
├── site/                   # HTML, CSS, imágenes y el panel /admin
│   ├── index.html          # Página principal (español)
│   ├── en/index.html       # Página principal (inglés)
│   ├── admin/              # Listado de consultas (la clave no va en el HTML)
│   ├── 404.html
│   ├── _headers            # Cabeceras de seguridad y caché (Workers Static Assets)
│   └── assets/
├── worker/src/             # API de consultas, correos y cron
├── migrations/             # Esquema D1
├── wrangler.jsonc          # Worker, D1, correo, cron y variables
├── scripts/
│   ├── update_csp.py       # Recalcula los hashes CSP de site/_headers
│   └── test-leads.mjs      # Prueba local del formulario, D1 y el cron
├── LICENSE
└── README.md
```

## Por qué un Worker y no Pages Functions

El sitio sigue siendo el mismo HTML estático, pero ahora lo sirve un **Cloudflare Worker con Static Assets**, con **D1** para las consultas, el binding **Email Sending** para los correos y un **Cron Trigger** para los seguimientos.

Pages Functions podrían guardar el formulario en D1, pero no ejecutan cron: el recordatorio a los 3 y a los 10 días tiene que vivir en un Worker. El envío de correo transaccional de Cloudflare también es un binding de Workers. Un solo Worker hace las tres cosas y sigue sirviendo `site/` (diseño, `_headers` y la página 404 incluidos).

`wrangler pages deploy` publicaría solo el HTML, sin la API. Cuando se pase a producción hay que desplegar con `wrangler deploy` y enganchar el dominio al Worker. Este cambio no se ha desplegado.

## Desarrollo local

Hace falta Node.js. La primera vez:

```bash
npm install
cp .dev.vars.example .dev.vars
npm run dev
```

`npm run dev` aplica la migración de D1 en local y arranca `wrangler dev` (no toca la cuenta de Cloudflare). Abre http://127.0.0.1:8787/ . El formulario de `/` y de `/en/` guarda en esa base local. Los correos no salen a internet: Wrangler los simula y el Worker deja constancia en la tabla `email_log`.

Para mirar solo el diseño, sin la API:

```bash
python3 -m http.server 8080 --directory site
```

Ese servidor estático no guarda consultas.

Prueba automática (levanta Wrangler, envía el formulario, comprueba D1, el CSV, el panel y el cron):

```bash
npm run test:local
```

Para disparar el cron a mano, con `wrangler dev` en marcha:

```bash
curl "http://127.0.0.1:8787/cdn-cgi/local/scheduled?cron=0+7+*+*+*"
```

Eso usa la hora actual, así que solo actúa sobre consultas que ya tengan 3 días y sigan en `nuevo`. La prueba automática adelanta el reloj con el parámetro `time`.

## Captura de consultas de licencia

El formulario principal envía `POST /api/leads` y guarda: nombre, empresa, correo, teléfono (opcional), país, hectáreas, tipo de interesado (`productor`, `vivero`, `comercializadora`, `otro`), variedad, mensaje, idioma (`es` o `en`) y el consentimiento. El estado inicial es `nuevo`. Los otros estados, que se cambian en el panel, son `contactado`, `negociando`, `licenciado` y `descartado`.

Hay un campo señuelo (`company_website`), oculto a las personas. Si viene relleno, la respuesta parece correcta y no se guarda nada. Un mismo correo no puede enviar otra consulta hasta pasados 2 minutos.

Al guardar se envían dos correos transaccionales con el binding Email Sending de Cloudflare (no hace falta una API key de otro proveedor):

1. Confirmación al interesado, en el idioma de la página, con el resumen de la variedad y los siguientes pasos. La respuesta va a `LEAD_NOTIFY_EMAIL`.
2. Aviso a la empresa, en español, con todos los datos. La respuesta va al correo del interesado.

Si el correo falla, la consulta igualmente queda guardada. Instagram y el `mailto:` de siempre siguen en el formulario como camino alternativo y no pasan por la base de datos.

Cada día, a las 07:00 UTC (08:00 en Elche en invierno y 09:00 en verano), el cron revisa las consultas que siguen en `nuevo`:

- a los 3 días, un primer seguimiento;
- a los 10 días, un segundo seguimiento (si el de 3 días no se había enviado, solo se manda este y se cierra el hueco de los 3 días);
- a partir de los 30 días ya no se escribe solo.

En cuanto el estado deja de ser `nuevo`, no se envían más seguimientos.

El panel está en `/admin`. Pide una clave (`ADMIN_TOKEN`) que se manda como `Authorization: Bearer …` y no se guarda más que en la sesión del navegador. Desde ahí se cambia el estado y se descarga `GET /api/leads.csv`. Se puede poner además Cloudflare Access delante de `/admin` y de `/api/leads*`; la clave sigue haciendo falta.

### Lo que hay que configurar antes de producción

No crees estos recursos desde este repositorio hasta que quieras publicar. El `database_id` de `wrangler.jsonc` es un marcador de posición, no una base real.

1. **Cuenta y proyecto.** `npx wrangler login`. El Worker se llama `fertviher-variedades`.

2. **Base D1, en la UE.**

   ```bash
   npx wrangler d1 create fertviher-leads --location weur
   ```

   Copia el `database_id` que imprime el comando dentro de `d1_databases` en `wrangler.jsonc` (sustituye `00000000-0000-4000-8000-000000000001`). Luego:

   ```bash
   npx wrangler d1 migrations apply fertviher-leads --remote
   ```

3. **Correo: Cloudflare Email Sending.** En el panel, o con Wrangler, da de alta el dominio del remitente (previsto: `fertviher.es`) en Email Sending y espera a que SPF/DKIM queden activos. El remitente por defecto es la variable `EMAIL_FROM`:

   `variedades@fertviher.es`

   con el nombre `EMAIL_FROM_NAME` = `Fertviher Variedades`. Si el buzón de envío es otro, cambia esas dos variables. El binding del Worker es `send_email` con el nombre `EMAIL`. No pongas `remote: true` en local: eso enviaría correos de verdad.

   Email Sending es para correo transaccional. Estos mensajes son la confirmación y el seguimiento de una consulta que la persona acaba de enviar, no un boletín.

4. **Destinatario del aviso interno.** Ya está en `wrangler.jsonc`, en `vars`, y no va escrito en el código:

   ```jsonc
   "LEAD_NOTIFY_EMAIL": "fertvihersp@gmail.com"
   ```

   Para usar otra dirección, cambia esa variable y vuelve a desplegar, o sustitúyela sin tocar el código con un secreto del mismo nombre (el secreto gana a la variable):

   ```bash
   npx wrangler secret put LEAD_NOTIFY_EMAIL
   ```

5. **Clave del panel.** No la pongas en el repositorio. En local vive en `.dev.vars` (está en `.gitignore`):

   ```bash
   openssl rand -base64 32
   # pega el resultado en .dev.vars como ADMIN_TOKEN=...
   ```

   En el Worker desplegado:

   ```bash
   npx wrangler secret put ADMIN_TOKEN
   ```

   Sin este secreto, `/api/leads` responde 503 y el panel no enseña datos.

6. **Cron.** Ya está en `wrangler.jsonc`: `0 7 * * *`. Se activa al desplegar. En el panel se ve en el Worker → Triggers.

7. **Dominio.** Despliega solo cuando los pasos anteriores estén hechos:

   ```bash
   npx wrangler deploy
   ```

   En el panel del Worker, añade el dominio personalizado `variedades.fertviher.es`. `workers_dev` está en `false` para no abrir un segundo nombre `*.workers.dev`. Hasta ese cambio, el proyecto Pages actual sigue sirviendo el sitio viejo: este repositorio no lo ha tocado en producción.

8. **Comprobar en local otra vez** con `npm run dev` y `npm run test:local` antes de desplegar. En local la base es la de `--local`, no la remota.

Variables que ya vienen en `wrangler.jsonc`:

| Variable | Valor previsto | Para qué |
|---|---|---|
| `LEAD_NOTIFY_EMAIL` | `fertvihersp@gmail.com` | Aviso de cada consulta nueva |
| `EMAIL_FROM` | `variedades@fertviher.es` | Remitente (dominio en Email Sending) |
| `EMAIL_FROM_NAME` | `Fertviher Variedades` | Nombre del remitente |
| `SITE_URL` | `https://variedades.fertviher.es` | Enlace al panel dentro del aviso |

Secreto, fuera del repositorio: `ADMIN_TOKEN`.

Si se cambian los datos estructurados JSON-LD de alguna página, hay que actualizar los hashes de la Content-Security-Policy:

```bash
python3 scripts/update_csp.py          # comprueba
python3 scripts/update_csp.py --write  # actualiza site/_headers
```

Nota: si la analítica de Cloudflare sigue inyectando su script, `_headers` ya permite `static.cloudflareinsights.com` y `cloudflareinsights.com`.

## Licencia

- **Código** (HTML, CSS, JavaScript y scripts): licencia [MIT](LICENSE).
- **Fotografías, logotipos, marcas y contenidos sobre las variedades**: © Fertviher España SL, todos los derechos reservados. No se concede permiso para reutilizarlos.

---

## English

Source code of [variedades.fertviher.es](https://variedades.fertviher.es), the website of **Fertviher España SL**, a Spanish company that breeds new plant varieties (pomegranate, almond and citrus) and licenses them. The pages are plain HTML, CSS and JavaScript, in Spanish (`/`) and English (`/en/`). Production is still **Cloudflare Pages** until the Worker in this repository is deployed.

The same static pages are now served by a **Cloudflare Worker with Static Assets**, plus **D1**, **Email Sending** and a **daily cron**. Pages Functions can store a form, but they cannot run the 3-day and 10-day follow-up. `wrangler pages deploy` would publish the HTML without the API; production should use `wrangler deploy` and attach `variedades.fertviher.es` to the Worker. Nothing in this change has been deployed.

- **Run locally:** `npm install`, `cp .dev.vars.example .dev.vars`, then `npm run dev` (applies the local D1 migration, then starts Wrangler). Open http://127.0.0.1:8787/ . Mail is simulated; rows are stored in local D1 and in `email_log`.
- **Test:** `npm run test:local`.
- **Before production:** create D1 with `npx wrangler d1 create fertviher-leads --location weur`, paste the id into `wrangler.jsonc`, apply migrations with `--remote`, enable Email Sending on `fertviher.es` (from address `variedades@fertviher.es`), and set the secret `ADMIN_TOKEN`. The company notice already goes to `LEAD_NOTIFY_EMAIL=fertvihersp@gmail.com` in `wrangler.jsonc`; change that var or override it with `wrangler secret put LEAD_NOTIFY_EMAIL`. Cron is `0 7 * * *` UTC. Full steps are in the Spanish section above.
- **CSP hashes:** after editing the JSON-LD structured data, run `python3 scripts/update_csp.py --write`.
- **License:** MIT for the code; photographs, logos, trademarks and variety-related content are © Fertviher España SL, all rights reserved.
