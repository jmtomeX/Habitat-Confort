# Habitat Confort — web

Web estática (HTML + CSS + JavaScript, sin compilación ni dependencias) de Habitat Confort: placas solares, aerotermia y climatización en Gipuzkoa, País Vasco francés y las Landas.

- 3 idiomas: castellano (`/`), euskera (`/eu/`) y francés (`/fr/`).
- Formulario de presupuesto enviado con [EmailJS](https://www.emailjs.com): **dos correos con diseño propio**, el aviso a la empresa y la confirmación al cliente en su idioma. Antispam con reCAPTCHA v2, honeypot y tiempo mínimo.
- **Google Analytics 4** que solo se carga si el visitante acepta las cookies analíticas (banner propio con modo de consentimiento v2).
- Tema claro/oscuro, páginas legales (privacidad y cookies) en los 3 idiomas, `sitemap.xml`, `robots.txt` y datos estructurados para Google.

---

## Estructura

```
index.html          Portada en castellano
eu/index.html       Portada en euskera
fr/index.html       Portada en francés
privacidad.html     Política de privacidad (ES / EU / FR en la misma página)
cookies.html        Política de cookies (ES / EU / FR en la misma página)
mentions-legales.html  Mentions légales / aviso legal (ES / EU / FR en la misma página)
css/                estilos.css (web), privacidad.css y cookies.css (páginas legales)
js/main.js          Formulario de contacto  → aquí van los datos de EmailJS
js/cookies.js       Banner de cookies + GA4 → aquí va el ID de Google Analytics
js/antispam.js      reCAPTCHA, honeypot y tiempo mínimo → aquí va la clave de sitio de reCAPTCHA
emails/             Plantillas HTML de los correos (se pegan en EmailJS)
  aviso-empresa.html         Correo que recibe Habitat Confort con cada solicitud
  confirmacion-cliente.html  Confirmación automática al cliente (ES / EU / FR)
js/tema.js          Tema claro / oscuro
js/legal.js         Idioma de las páginas legales
favicon.svg, robots.txt, sitemap.xml
```

---

## Lista de comprobación antes de publicar

| # | Qué | Dónde |
|---|-----|-------|
| 1 | Cuenta de EmailJS: servicio, plantilla y respuesta automática | Panel de EmailJS + carpeta `emails/` |
| 2 | Datos de EmailJS | `js/main.js` → `EMAILJS` |
| 3 | Claves de reCAPTCHA v2 | Clave de sitio en `js/antispam.js` → `RECAPTCHA_SITEKEY`; clave secreta en EmailJS |
| 4 | ID de Google Analytics | `js/cookies.js` → `GA_ID` |
| 5 | Dominio real (sustituir `www.tu-dominio.com`) | `index.html`, `eu/index.html`, `fr/index.html`, `sitemap.xml`, `robots.txt`, `emails/confirmacion-cliente.html` |
| 6 | Teléfono real (sustituir `+34 600 000 000`) | Las 3 portadas y `emails/confirmacion-cliente.html` |
| 7 | Email real (sustituir `info@tu-dominio.com`) | Las 3 portadas y `emails/confirmacion-cliente.html` |
| 8 | Dirección (sustituir `[Calle y número]`, código postal) | Las 3 portadas (bloque JSON-LD y pie) y `emails/confirmacion-cliente.html` |
| 9 | Datos de la empresa entre `[corchetes]` (SIREN, RCS, IVA, hosting, mediador…) | `mentions-legales.html`, `privacidad.html` y `cookies.html` (3 idiomas cada una) |
| 10 | Revisión legal de los textos (derecho francés) | `mentions-legales.html`, `privacidad.html`, `cookies.html` |
| 11 | Probar formulario, banner de cookies y Analytics en la web publicada | — |

Los pasos están explicados abajo.

---

## 1. Probar la web en local

No hace falta instalar nada del proyecto. Basta con servir la carpeta con cualquier servidor estático (abrir el `index.html` con doble clic funciona a medias: el captcha y algunas rutas fallan con `file://`).

```bash
# Opción A: Python
python -m http.server 8000

# Opción B: Node
npx serve .
```

Y abrir <http://localhost:8000>.

---

## 2. Correo: formulario con EmailJS (dos correos con diseño)

El formulario no necesita servidor propio. Al enviarlo, la web hace **una sola petición** a EmailJS, que manda dos correos:

| Correo | Lo recibe | Plantilla | Asunto |
|--------|-----------|-----------|--------|
| Aviso de nueva solicitud | Habitat Confort | [emails/aviso-empresa.html](emails/aviso-empresa.html) | `[Aerotermia · Irun · ES] Ane Etxeberria` |
| Confirmación «Hemos recibido tu solicitud» | El cliente, en el idioma de la página (ES/EU/FR) | [emails/confirmacion-cliente.html](emails/confirmacion-cliente.html) | `Hemos recibido tu solicitud · Habitat Confort` (traducido) |

Puedes ver el diseño abriendo los archivos de `emails/` en el navegador (las `{{variables}}` aparecen tal cual hasta que EmailJS las rellena).

**Plan gratuito de EmailJS:** 200 envíos al mes y 2 plantillas, y añade un pequeño pie de EmailJS en los correos. La confirmación al cliente cuenta como un envío más, así que salen **unas 100 solicitudes al mes**. Si se queda corto o quieres quitar el pie, el plan *Personal* cuesta unos 9 $/mes (consulta <https://www.emailjs.com/pricing/>).

### 2.1. Crear la cuenta y conectar el buzón
1. Regístrate en <https://www.emailjs.com>.
2. **Email Services → Add New Service**: conecta el buzón que enviará los correos (Gmail, Outlook o, mejor, el SMTP de tu correo con dominio, ver 2.6). Apunta el **Service ID**.
3. **Account → General**: apunta la **Public Key**.
4. **Account → Security**: añade tu dominio a la lista de dominios permitidos (si la opción está disponible en tu plan), para que nadie use tu clave desde otra web.

### 2.2. Plantilla del aviso a la empresa
**Email Templates → Create New Template**. Llámala «Solicitud web» y apunta su **Template ID**.

- **Content → Edit Content → Code editor:** borra lo que haya y pega el contenido completo de `emails/aviso-empresa.html`.
- Campos de la plantilla:

| Campo | Valor |
|-------|-------|
| Subject | `[{{tipo}} · {{localidad}} · {{idioma_codigo}}] {{name}}` |
| To Email | Tu email (p. ej. `info@tu-dominio.com`) |
| From Name | `Web Habitat Confort` |
| Reply To | `{{email}}` (al pulsar «Responder» contestas directamente al cliente) |

### 2.3. Respuesta automática al cliente
En la **misma plantilla**, pestaña **Auto-Reply → Enable Auto-Reply**:

- **Content → Code editor:** pega el contenido de `emails/confirmacion-cliente.html`. **Antes**, cambia en ese archivo el teléfono, el email, la dirección y el dominio de prueba.
- Campos:

| Campo | Valor |
|-------|-------|
| Subject | `{{c_asunto}}` |
| To Email | `{{email}}` |
| From Name | `Habitat Confort` |
| Reply To | Tu email (p. ej. `info@tu-dominio.com`) |

Los textos de este correo llegan ya traducidos desde `js/main.js` (objeto `CORREO_CLIENTE`): si quieres cambiar la redacción, se cambia allí, en los tres idiomas.

### 2.4. Antispam: reCAPTCHA v2
EmailJS solo admite **reCAPTCHA v2** («No soy un robot»).

1. Entra en <https://www.google.com/recaptcha/admin> → crea un sitio de tipo **reCAPTCHA v2 → Casilla «No soy un robot»**. Añade tu dominio y también `localhost` para probar en local.
2. Copia la **clave de sitio** (pública) en `js/antispam.js`:
   ```js
   const RECAPTCHA_SITEKEY = "6Lc...";
   ```
3. En EmailJS, plantilla «Solicitud web» → **Settings** → activa **Enable reCAPTCHA V2 verification** y pega la **clave secreta**.

Con esto EmailJS rechaza cualquier envío sin captcha válido, incluida la respuesta automática. Así nadie puede usar tu cuenta para mandar correos a terceros.

### 2.5. Datos de EmailJS en la web
Abre `js/main.js` y rellena:
```js
const EMAILJS = {
  PUBLIC_KEY: "tu public key",
  SERVICE_ID: "service_xxxxxxx",
  TEMPLATE_ID: "template_xxxxxxx",
};
```
Son datos públicos, pensados para ir en el código de la web. Lo que protege el envío es el captcha y la lista de dominios permitidos.

Variables que envía la web (por si quieres modificar las plantillas):

| Variable | Contenido |
|----------|-----------|
| `name`, `telefono`, `email`, `localidad`, `message` | Datos del formulario (`message` = «—» si está vacío) |
| `tipo` | Tipo de instalación, siempre en castellano (para la empresa) |
| `tipo_cliente` | Tipo de instalación en el idioma del cliente |
| `idioma`, `idioma_codigo`, `lang` | «Español» / «ES» / «es» |
| `fecha` | Fecha y hora de la solicitud (hora de Madrid) |
| `privacidad` | Prueba del consentimiento: «Aceptada — fecha ISO» |
| `c_*` | Textos traducidos del correo al cliente |

### 2.6. Email con tu dominio (`info@tu-dominio.com`)
Para tener un correo con el dominio propio necesitas un servicio de correo, por ejemplo:
- El que incluya tu proveedor de dominio/hosting.
- Google Workspace o Microsoft 365 (de pago).
- Zoho Mail (tiene plan gratuito para pocos usuarios).

Configura los registros DNS que te indique el proveedor (MX, SPF, DKIM y DMARC) para que los correos no acaben en spam. Conecta ese buzón como servicio en EmailJS (2.1): así la confirmación le llega al cliente desde `info@tu-dominio.com` y no desde un Gmail. Usa ese mismo email en las portadas, en `emails/confirmacion-cliente.html` y en `privacidad.html`.

---

## 3. Google Analytics 4

GA4 **solo se carga si el visitante acepta las cookies analíticas** en el banner. Si las rechaza (o no elige), no se carga nada de Google y se borran las cookies `_ga` que hubiera.

1. Entra en <https://analytics.google.com> → **Administrar** → **Crear propiedad** (zona horaria España, moneda euro).
2. Crea un **flujo de datos Web** con la URL de tu dominio.
3. Copia el **ID de medición** (tiene la forma `G-XXXXXXXXXX`) y pégalo en `js/cookies.js`:
   ```js
   const GA_ID = "G-ABC123DEF4";
   ```
4. Recomendado en **Administrar**:
   - **Configuración de datos → Retención de datos:** pon *14 meses* (es el valor que aparece en `cookies.html` y está dentro del máximo de 25 meses que admite la CNIL; si eliges otro, cambia el texto).
   - **Configuración de datos → Recogida de datos:** deja desactivadas las *Señales de Google* (la web ya las desactiva en el código).
   - **Filtros de datos:** puedes excluir tu propio tráfico interno.
5. Marca como **evento clave** (conversión) `generate_lead` en *Administrar → Eventos*.

Eventos que envía la web (solo con consentimiento):

| Evento | Cuándo | Parámetros |
|--------|--------|------------|
| `generate_lead` | Formulario enviado correctamente | `tipo_mensaje`, `localidad`, `idioma` |
| `clic_telefono` | Clic en un enlace de teléfono | `idioma` |
| `clic_cta` | Clic en un botón que prerrellena el tipo de solicitud | `tipo_mensaje` |

Para ver `tipo_mensaje`, `localidad` e `idioma` en los informes, créalos como **dimensiones personalizadas** (ámbito *evento*) en *Administrar → Definiciones personalizadas*.

Comprobar que funciona: publica la web, acepta las cookies analíticas y mira **Informes → Tiempo real** (o usa *DebugView*). Si en la consola del navegador aparece `[cookies] Analíticas aceptadas, pero falta el ID de Google Analytics`, es que `GA_ID` sigue sin configurar.

Si en el futuro cambias las categorías de cookies, sube `VERSION` en `js/cookies.js`: a todos los visitantes se les volverá a preguntar.

---

## 4. Personalizar los datos de la empresa

### Dominio
Busca y sustituye `https://www.tu-dominio.com` por el dominio real en:
`index.html`, `eu/index.html`, `fr/index.html`, `sitemap.xml` y `robots.txt` (URL canónica, `hreflang`, Open Graph y datos estructurados).

### Teléfono, email y dirección
En las **tres** portadas (`index.html`, `eu/index.html`, `fr/index.html`):
- `+34 600 000 000` / `tel:+34600000000` / `"+34-600-000-000"` → teléfono real.
- `info@tu-dominio.com` → email real.
- `[Calle y número]` y `"postalCode"` → dirección real (bloque `application/ld+json` del `<head>` y pie de página).
- Revisa también el horario (`openingHoursSpecification`) y las zonas (`areaServed`).

Truco para no dejarte nada:
```bash
grep -rn -E "tu-dominio|600 ?000 ?000|600000000|\[Calle" --include=*.html --include=*.xml --include=*.txt .
```

### Textos legales (derecho francés)
La empresa está establecida en **Francia**, así que los textos legales se basan en el RGPD, la ley francesa n.º 78-17 *Informatique et Libertés*, la LCEN y el *Code de la consommation*. La autoridad de control es la **CNIL** (<https://www.cnil.fr>).

| Página | Qué contiene | Qué rellenar (entre `[corchetes]`, resaltado en amarillo, en los 3 idiomas) |
|--------|--------------|------------------------------------------------------------------------------|
| `mentions-legales.html` | *Mentions légales* (obligatorias en Francia, LCEN) | Razón social, forma jurídica, capital social, domicilio social, **SIREN** (9 cifras), inscripción en el RCS o en el *Répertoire des métiers*, n.º de IVA intracomunitario (`FR…`), teléfono, email, director de la publicación, **hosting** (nombre, dirección y teléfono), seguro decenal (*assurance décennale*) y **mediador de consumo** |
| `privacidad.html` | Política de privacidad (RGPD + *Informatique et Libertés*) | Razón social, SIREN, dirección, email de privacidad y plazo de conservación |
| `cookies.html` | Política de cookies (art. 82 *Informatique et Libertés* + directrices de la CNIL) | Plazo de conservación de Google Analytics |

Puntos que ya cumple la web según las reglas de la CNIL:
- Rechazar las cookies es tan fácil como aceptarlas (mismo nivel en el banner), y Google Analytics no se carga sin consentimiento.
- La elección del visitante se guarda **6 meses** (`DURACION_DIAS` en `js/cookies.js`) y después se vuelve a preguntar.
- Las cookies de Google Analytics caducan a los **13 meses** como máximo (`cookie_expires` en `js/cookies.js`).
- Los derechos incluyen las directrices *post mortem* (art. 85 *Informatique et Libertés*) y la reclamación ante la CNIL.

A tener en cuenta:
- **Mediador de consumo:** las empresas que venden a particulares deben adherirse a uno y mostrarlo (art. L.612-1 del *Code de la consommation*). Si aún no tenéis, hay que contratarlo.
- **Plazo de conservación de solicitudes:** la CNIL suele admitir hasta 3 años desde el último contacto con un posible cliente; el texto propone `[12 meses]`. Elegid el vuestro.
- **reCAPTCHA:** figura como cookie necesaria. La CNIL no lo ha declarado exento de consentimiento de forma expresa; que lo valore el profesional que revise los textos.
- Que un profesional (abogado o asesor RGPD en Francia) revise los textos antes de publicar.

### Imágenes
Las fotos se cargan desde Unsplash (también la imagen para redes sociales `og:image`). Lo ideal es sustituirlas por fotos propias de instalaciones reales: guárdalas en una carpeta `img/` (formato WebP o JPG optimizado) y cambia las rutas.

---

## 5. Publicar (hosting)

Al ser estática, sirve cualquier hosting. Opciones gratuitas y con HTTPS automático:

- **Netlify / Cloudflare Pages:** conecta este repositorio de GitHub; sin comando de compilación y carpeta de publicación `/` (raíz). Cada `git push` a `main` publica la web.
- **GitHub Pages:** *Settings → Pages → Deploy from a branch → main / (root)*.
- **Hosting tradicional:** sube todos los archivos por FTP a la carpeta pública (`public_html`), respetando la estructura.

Después:
1. Apunta el dominio al hosting (registros DNS que te indique; normalmente `A`/`CNAME`) y activa **HTTPS**.
2. Elige una versión (con o sin `www`) y redirige la otra a ella; debe coincidir con la usada en las URLs canónicas y el sitemap.

---

## 6. Google: buscador y ficha de empresa

1. **Google Search Console** (<https://search.google.com/search-console>): añade el dominio, verifícalo (registro DNS) y envía `https://www.tu-dominio.com/sitemap.xml`.
2. **Google Business Profile** (<https://business.google.com>): crea o reclama la ficha de Habitat Confort con la misma dirección, teléfono y web que en la página. Es clave para aparecer en Google Maps y búsquedas locales.
3. Opcional: **Bing Webmaster Tools** (puede importar la configuración de Search Console).
4. Comprueba los datos estructurados con la [Prueba de resultados enriquecidos](https://search.google.com/test/rich-results).

Cuando cambies contenido, actualiza `<lastmod>` en `sitemap.xml`.

---

## 7. Pruebas finales en la web publicada

- [ ] Las tres portadas (`/`, `/eu/`, `/fr/`) cargan y el selector de idioma funciona.
- [ ] Aparece el banner de cookies la primera vez; *Aceptar todas*, *Rechazar todas* y *Configurar cookies* (pie) funcionan.
- [ ] Con cookies aceptadas, la visita aparece en GA4 → Tiempo real. Con cookies rechazadas, no se carga `googletagmanager.com` (pestaña *Red* del navegador).
- [ ] El captcha («No soy un robot») aparece en el formulario, en el idioma de la página y en modo claro/oscuro.
- [ ] Un envío de prueba desde cada idioma: te llega el aviso con el asunto correcto, al cliente le llega la confirmación en su idioma, y aparece el evento `generate_lead` en GA4.
- [ ] Los enlaces de teléfono y email abren la llamada / el correo.
- [ ] Las páginas de aviso legal, privacidad y cookies no tienen ningún `[corchete]` pendiente, y el enlace «Aviso legal» del pie funciona en los 3 idiomas.
- [ ] Se ve bien en móvil.

---

## Problemas frecuentes

| Síntoma | Causa probable |
|---------|----------------|
| «Falta configurar EmailJS» | Algún valor de `EMAILJS` en `js/main.js` sigue como `TU_...`, o el SDK de EmailJS no ha cargado (bloqueador). |
| El formulario da error al enviar | Mira la consola (`[formulario] EmailJS: …`). Causas típicas: reCAPTCHA no activado o con clave secreta errónea en la plantilla, IDs incorrectos, dominio no permitido o límite mensual agotado. |
| «Envío demasiado rápido» | Antispam: hay que esperar unos segundos tras cargar la página. |
| No aparece el captcha | `RECAPTCHA_SITEKEY` sin configurar, dominio no añadido en la consola de reCAPTCHA, bloqueador de anuncios o página abierta con `file://`. |
| Al cliente no le llega la confirmación | Auto-Reply no activado o «To Email» distinto de `{{email}}`; revisa también su carpeta de spam. |
| GA4 no registra visitas | `GA_ID` sin configurar, cookies analíticas no aceptadas o bloqueador de anuncios. |
| Los correos llegan a spam | Falta SPF/DKIM/DMARC en el dominio de correo, o el servicio de EmailJS usa un Gmail personal en vez del buzón del dominio. |
