# Habitat Confort — web

Web estática (HTML + CSS + JavaScript, sin compilación ni dependencias) de Habitat Confort: placas solares, aerotermia y climatización en Gipuzkoa, País Vasco francés y las Landas.

- 3 idiomas: castellano (`/`), euskera (`/eu/`) y francés (`/fr/`).
- Formulario de presupuesto que llega por **email** mediante [Web3Forms](https://web3forms.com), con antispam (hCaptcha + honeypot + tiempo mínimo).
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
css/                estilos.css (web), privacidad.css y cookies.css (páginas legales)
js/main.js          Formulario de contacto  → aquí va la clave de Web3Forms
js/cookies.js       Banner de cookies + GA4 → aquí va el ID de Google Analytics
js/antispam.js      hCaptcha, honeypot y tiempo mínimo
js/tema.js          Tema claro / oscuro
js/legal.js         Idioma de las páginas legales
favicon.svg, robots.txt, sitemap.xml
```

---

## Lista de comprobación antes de publicar

| # | Qué | Dónde |
|---|-----|-------|
| 1 | Clave de Web3Forms | `js/main.js` → `WEB3FORMS_KEY` |
| 2 | Activar hCaptcha en Web3Forms | Panel de Web3Forms |
| 3 | ID de Google Analytics | `js/cookies.js` → `GA_ID` |
| 4 | Dominio real (sustituir `www.tu-dominio.com`) | `index.html`, `eu/index.html`, `fr/index.html`, `sitemap.xml`, `robots.txt` |
| 5 | Teléfono real (sustituir `+34 600 000 000`) | Las 3 portadas |
| 6 | Email real (sustituir `info@tu-dominio.com`) | Las 3 portadas |
| 7 | Dirección (sustituir `[Calle y número]`, código postal) | Las 3 portadas (bloque JSON-LD y pie) |
| 8 | Datos de la empresa entre `[corchetes]` | `privacidad.html` y `cookies.html` (3 idiomas cada una) |
| 9 | Revisión legal de los textos | `privacidad.html`, `cookies.html` |
| 10 | Probar formulario, banner de cookies y Analytics en la web publicada | — |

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

## 2. Correo: recibir los mensajes del formulario (Web3Forms)

El formulario no necesita servidor propio: envía los datos a Web3Forms y Web3Forms los reenvía por email.

1. Entra en <https://web3forms.com> y crea una clave (**Access Key**) con el email donde quieres recibir las solicitudes (por ejemplo `info@tu-dominio.com`). Te llegará la clave a ese correo.
2. Abre `js/main.js` y pega la clave:
   ```js
   const WEB3FORMS_KEY = "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx";
   ```
   Es una clave pública: está pensada para ir en el código de la web, no es un secreto.
3. En el panel <https://app.web3forms.com>, en la configuración del formulario:
   - **Activa hCaptcha** (obligatorio: la web siempre envía el token del captcha y Web3Forms lo verifica en su servidor).
   - Opcional: restringe el envío a tu dominio y configura respuesta automática o emails en copia.
4. Prueba un envío desde la web publicada y comprueba que llega (mira también la carpeta de spam la primera vez).

Cómo llega cada mensaje:
- **Asunto:** `[Tipo · Localidad · IDIOMA] Nombre` (p. ej. `[Aerotermia · Irun · ES] Ane Etxeberria`) para clasificarlos de un vistazo.
- **Campos:** tipo de instalación, nombre, teléfono, email, localidad, mensaje, idioma de la página y la fecha/hora en que se aceptó la política de privacidad (prueba del consentimiento).

Límites: el plan gratuito de Web3Forms permite un número limitado de envíos al mes (consulta su web); para un negocio local suele sobrar.

### Email con tu dominio (`info@tu-dominio.com`)

Web3Forms solo *envía* a un buzón; para tener un correo con el dominio propio necesitas un servicio de correo, por ejemplo:
- El que incluya tu proveedor de dominio/hosting.
- Google Workspace o Microsoft 365 (de pago).
- Zoho Mail (tiene plan gratuito para pocos usuarios).

Configura los registros DNS que te indique el proveedor (MX, SPF, DKIM y DMARC) para que el correo no acabe en spam. Usa ese mismo email en Web3Forms, en las portadas y en `privacidad.html`.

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
   - **Configuración de datos → Retención de datos:** pon *14 meses* (es el valor que aparece en `cookies.html`; si eliges otro, cambia el texto).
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

### Textos legales
En `privacidad.html` y `cookies.html` rellena todo lo marcado entre `[corchetes]` (aparece resaltado en amarillo), en los tres idiomas: razón social, NIF, dirección completa, email de privacidad y plazos de conservación. Que lo revise un profesional antes de publicar.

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
- [ ] El captcha aparece en el formulario, en el idioma de la página y en modo claro/oscuro.
- [ ] Un envío de prueba llega al email con el asunto correcto, y aparece el evento `generate_lead` en GA4.
- [ ] Los enlaces de teléfono y email abren la llamada / el correo.
- [ ] Las páginas de privacidad y cookies no tienen ningún `[corchete]` pendiente.
- [ ] Se ve bien en móvil.

---

## Problemas frecuentes

| Síntoma | Causa probable |
|---------|----------------|
| «Falta configurar la clave de Web3Forms» | `WEB3FORMS_KEY` sigue como `TU_ACCESS_KEY` en `js/main.js`. |
| El formulario da error al enviar | hCaptcha no activado en el panel de Web3Forms, clave incorrecta o límite mensual superado. |
| «Envío demasiado rápido» | Antispam: hay que esperar unos segundos tras cargar la página. |
| No aparece el captcha | Bloqueador de anuncios, o la página abierta con `file://` en vez de un servidor. |
| GA4 no registra visitas | `GA_ID` sin configurar, cookies analíticas no aceptadas o bloqueador de anuncios. |
| Los mensajes llegan a spam | Falta SPF/DKIM/DMARC en el dominio de correo, o añade el remitente de Web3Forms a contactos. |
