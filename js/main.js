/* =========================================================
   HABITAT CONFORT — script principal
   Cada idioma tiene su propia página (/, /eu/, /fr/), así que
   el idioma se lee del atributo lang de <html>.
   ========================================================= */

/* ===== CONFIGURACIÓN =====
   Pega aquí tu clave de Web3Forms (gratis en https://web3forms.com).
   Los mensajes del formulario llegarán al email con el que la crees. */
const WEB3FORMS_KEY = "TU_ACCESS_KEY";

const idioma = ["es", "eu", "fr"].includes(document.documentElement.lang) ? document.documentElement.lang : "es";

/* ===== Mensajes del formulario en los tres idiomas ===== */
const MENSAJES = {
  es: {
    sending: "Enviando…",
    send: "Pedir presupuesto gratis",
    ok: "¡Gracias! Hemos recibido tu solicitud y te llamaremos muy pronto.",
    error: "No se pudo enviar el mensaje. Inténtalo de nuevo o llámanos.",
    net: "Error de conexión. Revisa tu internet e inténtalo de nuevo.",
    key: "Falta configurar la clave de Web3Forms (WEB3FORMS_KEY en js/main.js).",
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
    key: "Web3Forms gakoa konfiguratu gabe dago (WEB3FORMS_KEY js/main.js-en).",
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
    key: "La clé Web3Forms n'est pas configurée (WEB3FORMS_KEY dans js/main.js).",
    tooFast: "Envoi trop rapide. Patientez quelques secondes et réessayez.",
    captcha: "Veuillez compléter la vérification anti-spam.",
    captchaLoad: "La vérification anti-spam n'a pas pu se charger. Désactivez votre bloqueur de publicités ou appelez-nous.",
    consentOk: "Acceptée",
    langName: "Français",
  },
};
const t = (clave) => MENSAJES[idioma][clave] ?? MENSAJES.es[clave];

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

/* ===== Envío con Web3Forms ===== */
const contactBtn = document.getElementById("contactBtn");
const contactStatus = document.getElementById("contactStatus");
document.getElementById("idiomaField").value = t("langName");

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
  if (!WEB3FORMS_KEY || WEB3FORMS_KEY === "TU_ACCESS_KEY") {
    estado(t("key"), "error");
    return;
  }

  // Antispam: tiempo mínimo y captcha resuelto
  if (!Antispam.tiempoValido()) { estado(t("tooFast"), "error"); return; }
  if (!Antispam.disponible()) { estado(t("captchaLoad"), "error"); return; }
  const tokenCaptcha = Antispam.token();
  if (!tokenCaptcha) { estado(t("captcha"), "error"); return; }

  const datos = Object.fromEntries(new FormData(contactForm));
  datos.access_key = WEB3FORMS_KEY;
  datos["h-captcha-response"] = tokenCaptcha;
  // Prueba del consentimiento: fecha y hora en que se aceptó la política
  datos.privacidad = `${t("consentOk")} — ${new Date().toISOString()}`;
  // Asunto con tipo, localidad e idioma para clasificar los correos de un vistazo
  datos.subject = `[${datos.tipo} · ${datos.localidad} · ${idioma.toUpperCase()}] ${datos.name}`;
  datos.from_name = "Web Habitat Confort";

  contactBtn.disabled = true;
  contactBtn.textContent = t("sending");
  estado("");

  try {
    const res = await fetch("https://api.web3forms.com/submit", {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(datos),
    });
    const json = await res.json();
    if (res.ok && json.success) {
      estado(t("ok"), "ok");
      Consentimiento.evento("generate_lead", { tipo_mensaje: datos.tipo, localidad: datos.localidad, idioma });
      contactForm.reset();
      document.getElementById("idiomaField").value = t("langName");
    } else {
      estado(t("error"), "error");
    }
  } catch {
    estado(t("net"), "error");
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
