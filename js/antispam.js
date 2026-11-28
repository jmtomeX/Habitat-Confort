/* =========================================================
   ANTISPAM del formulario de contacto
   Tres capas:
   1) Google reCAPTCHA v2 («No soy un robot»): EmailJS verifica el
      token en su servidor y no envía el correo si no es válido.
      Hay que activarlo en la plantilla de EmailJS (pestaña Settings)
      con la clave SECRETA de reCAPTCHA.
   2) Honeypot "botcheck": campo oculto que solo rellenan los bots.
      Si viene marcado, el envío se descarta sin avisar al bot.
   3) Tiempo mínimo: un envío hecho a los pocos segundos de cargar
      la página suele ser un bot.
   ========================================================= */
(function () {
  // Clave de SITIO (pública) de reCAPTCHA v2 «Casilla No soy un robot».
  // Se crea en https://www.google.com/recaptcha/admin añadiendo tu dominio.
  const RECAPTCHA_SITEKEY = "TU_RECAPTCHA_SITE_KEY";
  const TIEMPO_MINIMO_MS = 4000;

  const inicio = Date.now();
  let contenedor = null;
  let widgetId = null;
  let config = { idioma: "es", tema: "light" };

  const configurado = () => RECAPTCHA_SITEKEY && RECAPTCHA_SITEKEY !== "TU_RECAPTCHA_SITE_KEY";

  // Pinta (o vuelve a pintar) el widget con el tema actual.
  // reCAPTCHA no permite cambiar el tema de un widget ya pintado:
  // se crea uno nuevo en un hueco nuevo.
  function pintar() {
    if (!window.grecaptcha || !contenedor) return;
    contenedor.innerHTML = "";
    const hueco = document.createElement("div");
    contenedor.appendChild(hueco);
    widgetId = grecaptcha.render(hueco, {
      sitekey: RECAPTCHA_SITEKEY,
      theme: config.tema === "dark" ? "dark" : "light",
    });
  }

  // Callback global que llama reCAPTCHA cuando su script termina de cargar
  window.alCargarRecaptcha = pintar;

  function cargarScript() {
    if (!configurado()) {
      console.info("[antispam] Falta la clave de sitio de reCAPTCHA (RECAPTCHA_SITEKEY en js/antispam.js).");
      // Aviso visible mientras se configura la web (desaparece al poner la clave)
      if (contenedor) {
        contenedor.classList.add("captcha--pendiente");
        contenedor.textContent = "reCAPTCHA sin configurar: falta RECAPTCHA_SITEKEY en js/antispam.js.";
      }
      return;
    }
    // El idioma se fija al cargar el script (cada idioma tiene su propia página)
    const s = document.createElement("script");
    s.src = `https://www.google.com/recaptcha/api.js?render=explicit&onload=alCargarRecaptcha&hl=${encodeURIComponent(config.idioma)}`;
    s.async = true;
    s.defer = true;
    s.onerror = () => { contenedor?.classList.add("captcha--error"); };
    document.head.appendChild(s);
  }

  window.Antispam = {
    // contenedorId: elemento donde se mostrará el captcha
    iniciar(contenedorId, opciones = {}) {
      contenedor = document.getElementById(contenedorId);
      config = { ...config, ...opciones };
      cargarScript();
    },

    // Cambiar el tema (vuelve a pintar el widget)
    actualizar(opciones = {}) {
      const nuevo = { ...config, ...opciones };
      if (nuevo.tema === config.tema) return;
      config = nuevo;
      pintar();
    },

    // Respuesta del captcha ("" si aún no se ha resuelto o no ha cargado)
    token() {
      if (!window.grecaptcha || widgetId === null) return "";
      try { return grecaptcha.getResponse(widgetId) || ""; } catch { return ""; }
    },

    // Tras cada envío el token caduca: hay que reiniciar el widget
    reiniciar() {
      if (window.grecaptcha && widgetId !== null) {
        try { grecaptcha.reset(widgetId); } catch { /* sin widget */ }
      }
    },

    // ¿Ha pasado el tiempo mínimo desde que se cargó la página?
    tiempoValido() {
      return Date.now() - inicio >= TIEMPO_MINIMO_MS;
    },

    // ¿Ha marcado el bot la casilla trampa?
    esBot(formulario) {
      return Boolean(formulario.querySelector('input[name="botcheck"]')?.checked);
    },

    // ¿Ha cargado el captcha? (p. ej. bloqueado por un bloqueador de anuncios)
    disponible() {
      return Boolean(window.grecaptcha) && widgetId !== null;
    },
  };
})();
