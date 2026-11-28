/* =========================================================
   HABITAT CONFORT — script principal
   Cada idioma tiene su propia página (/, /eu/, /fr/), así que
   el idioma se lee del atributo lang de <html>.
   ========================================================= */

/* ===== CONFIGURACIÓN DE EMAILJS (https://www.emailjs.com) =====
   - PUBLIC_KEY: Account → General → Public Key.
   - SERVICE_ID: Email Services → el servicio conectado a tu buzón.
   - TEMPLATE_ID: Email Templates → la plantilla «Solicitud web»
     (su pestaña Auto-Reply envía la confirmación al cliente).
   Son datos públicos: están pensados para ir en el código de la web. */
const EMAILJS = {
  PUBLIC_KEY: "TU_PUBLIC_KEY",
  SERVICE_ID: "TU_SERVICE_ID",
  TEMPLATE_ID: "TU_TEMPLATE_ID",
};

const idioma = ["es", "eu", "fr"].includes(document.documentElement.lang) ? document.documentElement.lang : "es";

/* ===== Mensajes del formulario en los tres idiomas ===== */
const MENSAJES = {
  es: {
    sending: "Enviando…",
    send: "Pedir presupuesto gratis",
    ok: "¡Gracias! Hemos recibido tu solicitud y te llamaremos muy pronto.",
    error: "No se pudo enviar el mensaje. Inténtalo de nuevo o llámanos.",
    net: "Error de conexión. Revisa tu internet e inténtalo de nuevo.",
    key: "Falta configurar EmailJS (EMAILJS en js/main.js).",
    tooFast: "Envío demasiado rápido. Espera unos segundos e inténtalo de nuevo.",
    captcha: "Completa la verificación antispam, por favor.",
    captchaLoad: "No se ha podido cargar la verificación antispam. Desactiva el bloqueador de anuncios o llámanos.",
    consentOk: "Aceptada",
    langName: "Español",
  },
  eu: {
    sending: "Bidaltzen…",
    send: "Eskatu doako aurrekontua",
    ok: "Eskerrik asko! Zure eskaera jaso dugu eta laster deituko dizugu.",
    error: "Ezin izan da mezua bidali. Saiatu berriro edo deitu iezaguzu.",
    net: "Konexio-errorea. Egiaztatu zure Interneteko konexioa eta saiatu berriro.",
    key: "EmailJS konfiguratu gabe dago (EMAILJS js/main.js-en).",
    tooFast: "Azkarregi bidali da. Itxaron segundo batzuk eta saiatu berriro.",
    captcha: "Mesedez, osatu spamaren aurkako egiaztapena.",
    captchaLoad: "Ezin izan da spamaren aurkako egiaztapena kargatu. Desaktibatu iragarki-blokeatzailea edo deitu iezaguzu.",
    consentOk: "Onartua",
    langName: "Euskara",
  },
  fr: {
    sending: "Envoi…",
    send: "Demander un devis gratuit",
    ok: "Merci ! Nous avons bien reçu votre demande et nous vous rappellerons très vite.",
    error: "Impossible d'envoyer le message. Réessayez ou appelez-nous.",
    net: "Erreur de connexion. Vérifiez votre connexion Internet et réessayez.",
    key: "EmailJS n'est pas configuré (EMAILJS dans js/main.js).",
    tooFast: "Envoi trop rapide. Patientez quelques secondes et réessayez.",
    captcha: "Veuillez compléter la vérification anti-spam.",
    captchaLoad: "La vérification anti-spam n'a pas pu se charger. Désactivez votre bloqueur de publicités ou appelez-nous.",
    consentOk: "Acceptée",
    langName: "Français",
  },
};
const t = (clave) => MENSAJES[idioma][clave] ?? MENSAJES.es[clave];

/* ===== Textos del correo de confirmación al cliente =====
   La plantilla de EmailJS es una sola: los textos le llegan ya
   traducidos al idioma de la página en la que se rellenó el formulario. */
const CORREO_CLIENTE = {
  es: {
    c_asunto: "Hemos recibido tu solicitud · Habitat Confort",
    c_etiqueta: "Solicitud recibida",
    c_saludo: "Gracias,",
    c_subtitulo: "Te llamaremos muy pronto",
    c_texto: "Hemos recibido tu solicitud de presupuesto. Un técnico la revisará y te llamará lo antes posible para concretar una visita sin compromiso.",
    c_resumen: "Resumen de tu solicitud",
    c_l_tipo: "Instalación",
    c_l_localidad: "Localidad",
    c_l_telefono: "Teléfono",
    c_l_mensaje: "Mensaje",
    c_boton: "Llamar ahora",
    c_firma: "Un saludo,",
    c_equipo: "Equipo de Habitat Confort",
    c_aviso: "Recibes este correo porque se ha enviado una solicitud de presupuesto con esta dirección en nuestra web. Si no has sido tú, ignora este mensaje.",
  },
  eu: {
    c_asunto: "Zure eskaera jaso dugu · Habitat Confort",
    c_etiqueta: "Eskaera jasota",
    c_saludo: "Eskerrik asko,",
    c_subtitulo: "Laster deituko dizugu",
    c_texto: "Zure aurrekontu-eskaera jaso dugu. Teknikari batek aztertuko du eta ahalik eta lasterren deituko dizu, konpromisorik gabeko bisita bat adosteko.",
    c_resumen: "Zure eskaeraren laburpena",
    c_l_tipo: "Instalazioa",
    c_l_localidad: "Herria",
    c_l_telefono: "Telefonoa",
    c_l_mensaje: "Mezua",
    c_boton: "Deitu orain",
    c_firma: "Agur bero bat,",
    c_equipo: "Habitat Confort taldea",
    c_aviso: "Mezu hau jaso duzu helbide honekin aurrekontu-eskaera bat bidali delako gure webgunean. Zu ez bazara izan, ez egin kasurik mezu honi.",
  },
  fr: {
    c_asunto: "Nous avons bien reçu votre demande · Habitat Confort",
    c_etiqueta: "Demande reçue",
    c_saludo: "Merci,",
    c_subtitulo: "Nous vous rappelons très vite",
    c_texto: "Nous avons bien reçu votre demande de devis. Un technicien va l'étudier et vous rappellera dans les plus brefs délais pour convenir d'une visite sans engagement.",
    c_resumen: "Récapitulatif de votre demande",
    c_l_tipo: "Installation",
    c_l_localidad: "Commune",
    c_l_telefono: "Téléphone",
    c_l_mensaje: "Message",
    c_boton: "Appeler maintenant",
    c_firma: "Cordialement,",
    c_equipo: "L'équipe Habitat Confort",
    c_aviso: "Vous recevez cet e-mail car une demande de devis a été envoyée avec cette adresse sur notre site. Si ce n'est pas vous, ignorez ce message.",
  },
};

// Recordar el idioma para las páginas legales
try { localStorage.setItem("habitat-idioma", idioma); } catch { /* sin almacenamiento */ }

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ===== Parallax de la cabecera y las dos bandas ===== */
const capas = [...document.querySelectorAll(".parallax__bg")];
const navEl = document.getElementById("nav");
let ticking = false;

function onScroll() {
  const vh = window.innerHeight;
  if (!reduceMotion) {
    capas.forEach((capa) => {
      const caja = capa.parentElement.getBoundingClientRect();
      // Solo se mueve si la sección está (casi) en pantalla
      if (caja.bottom < -100 || caja.top > vh + 100) return;
      const speed = parseFloat(capa.dataset.speed) || 0.3;
      const offset = (caja.top + caja.height / 2 - vh / 2) * -speed;
      capa.style.transform = `translate3d(0, ${offset}px, 0)`;
    });
  }
  // La navegación pasa a sólida al dejar atrás la cabecera
  navEl.classList.toggle("solid", window.scrollY > vh * 0.6);
  ticking = false;
}
const pedirFrame = () => { if (!ticking) { requestAnimationFrame(onScroll); ticking = true; } };
window.addEventListener("scroll", pedirFrame, { passive: true });
window.addEventListener("resize", pedirFrame);
onScroll();

/* ===== Aparición de elementos al hacer scroll ===== */
const observer = new IntersectionObserver((entries) => {
  entries.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add("in"); observer.unobserve(e.target); }
  });
}, { threshold: 0.12 });
document.querySelectorAll(".reveal").forEach((el) => observer.observe(el));

/* ===== Formulario: los botones con data-tipo lo rellenan ===== */
const contactForm = document.getElementById("contactForm");
const radiosTipo = contactForm.querySelectorAll('input[name="tipo"]');

document.querySelectorAll("[data-tipo]").forEach((enlace) => {
  enlace.addEventListener("click", () => {
    const radio = [...radiosTipo].find((r) => r.value === enlace.dataset.tipo);
    if (radio) radio.checked = true;
    Consentimiento.evento("clic_cta", { tipo_mensaje: enlace.dataset.tipo });
  });
});

// Estadística: clics en el teléfono (llamadas desde el móvil)
document.querySelectorAll('a[href^="tel:"]').forEach((a) => {
  a.addEventListener("click", () => Consentimiento.evento("clic_telefono", { idioma }));
});

/* ===== Envío con EmailJS =====
   Una sola petición: EmailJS manda el aviso a la empresa con la plantilla
   y, con la pestaña Auto-Reply de esa misma plantilla, la confirmación al
   cliente. Así el captcha protege los dos correos. */
const contactBtn = document.getElementById("contactBtn");
const contactStatus = document.getElementById("contactStatus");
document.getElementById("idiomaField").value = t("langName");

const emailjsConfigurado = () =>
  window.emailjs && Object.values(EMAILJS).every((v) => v && !v.startsWith("TU_"));
if (emailjsConfigurado()) emailjs.init({ publicKey: EMAILJS.PUBLIC_KEY });

function estado(msg, tipo = "") {
  contactStatus.textContent = msg;
  contactStatus.className = "form__status " + tipo;
}

contactForm.addEventListener("submit", async (e) => {
  e.preventDefault();

  // Validación nativa del navegador (incluye la casilla de privacidad)
  if (!contactForm.checkValidity()) {
    contactForm.reportValidity();
    return;
  }
  if (!emailjsConfigurado()) {
    estado(t("key"), "error");
    return;
  }

  // Antispam: casilla trampa, tiempo mínimo y captcha resuelto
  if (Antispam.esBot(contactForm)) { estado(t("ok"), "ok"); contactForm.reset(); return; } // al bot se le finge éxito
  if (!Antispam.tiempoValido()) { estado(t("tooFast"), "error"); return; }
  if (!Antispam.disponible()) { estado(t("captchaLoad"), "error"); return; }
  const tokenCaptcha = Antispam.token();
  if (!tokenCaptcha) { estado(t("captcha"), "error"); return; }

  const datos = Object.fromEntries(new FormData(contactForm));
  delete datos.botcheck;
  const ahora = new Date();
  const radioTipo = contactForm.querySelector('input[name="tipo"]:checked');

  // Variables que usan las plantillas de EmailJS (ver carpeta emails/)
  const parametros = {
    ...datos,
    message: (datos.message || "").trim() || "—",
    // Tipo traducido para el cliente (el valor «tipo» va siempre en castellano para la empresa)
    tipo_cliente: radioTipo?.labels?.[0]?.textContent.trim() || datos.tipo,
    lang: idioma,
    idioma_codigo: idioma.toUpperCase(),
    fecha: ahora.toLocaleString("es-ES", { dateStyle: "long", timeStyle: "short", timeZone: "Europe/Madrid" }),
    // Prueba del consentimiento: fecha y hora en que se aceptó la política
    privacidad: `${t("consentOk")} — ${ahora.toISOString()}`,
    ...CORREO_CLIENTE[idioma],
    "g-recaptcha-response": tokenCaptcha,
  };

  contactBtn.disabled = true;
  contactBtn.textContent = t("sending");
  estado("");

  try {
    await emailjs.send(EMAILJS.SERVICE_ID, EMAILJS.TEMPLATE_ID, parametros);
    estado(t("ok"), "ok");
    Consentimiento.evento("generate_lead", { tipo_mensaje: datos.tipo, localidad: datos.localidad, idioma });
    contactForm.reset();
    document.getElementById("idiomaField").value = t("langName");
  } catch (err) {
    // EmailJS devuelve { status, text }; sin status es un fallo de red
    console.warn("[formulario] EmailJS:", err?.status, err?.text || err);
    estado(err?.status ? t("error") : t("net"), "error");
  } finally {
    Antispam.reiniciar(); // cada token de captcha solo sirve una vez
    contactBtn.disabled = false;
    contactBtn.textContent = t("send");
  }
});

/* ===== Captcha en el idioma y el tema de la página ===== */
Antispam.iniciar("captcha", { idioma, tema: Tema.actual() });
document.addEventListener("temacambiado", (e) => Antispam.actualizar({ tema: e.detail }));

/* ===== Año automático en el pie ===== */
document.getElementById("year").textContent = new Date().getFullYear();
