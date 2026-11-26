/* =========================================================
   Studio Lav — main.js
   1) Completá CONFIG con tus IDs de Meta y Google.
   2) Si un ID queda vacío, ese servicio no se carga.
   ========================================================= */
const CONFIG = {
  whatsapp: '5491158253429',
  leadEmail: 'info@studio-lav.com', // adonde llegan las consultas del formulario
  whatsappMessage: 'Hola Valentín, vi tu web de Studio Lav y quiero consultar por un sitio web',
  metaPixelId: '',      // Ej: '123456789012345'  (Meta Events Manager → Orígenes de datos)
  ga4Id: '',            // Ej: 'G-XXXXXXXXXX'     (Google Analytics → Administrar → Flujos de datos)
  googleAdsId: '',      // Opcional. Ej: 'AW-123456789'
  googleAdsLeadLabel: '' // Opcional. Etiqueta de conversión de Google Ads para "Lead"
};

/* ---------- UTM y origen de la visita ---------- */
const UTM_KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'fbclid', 'gclid'];
const attribution = (() => {
  let saved = {};
  try { saved = JSON.parse(sessionStorage.getItem('sl_attr') || '{}'); } catch (e) {}
  const params = new URLSearchParams(location.search);
  UTM_KEYS.forEach((k) => { if (params.get(k)) saved[k] = params.get(k); });
  if (!saved.landing) saved.landing = location.pathname + location.search;
  if (!saved.referrer && document.referrer && !document.referrer.includes(location.hostname)) saved.referrer = document.referrer;
  try { sessionStorage.setItem('sl_attr', JSON.stringify(saved)); } catch (e) {}
  return saved;
})();

/* ---------- Carga de Meta Pixel y Google Analytics ---------- */
function loadMetaPixel(id) {
  !function (f, b, e, v, n, t, s) {
    if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); };
    if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = '2.0'; n.queue = [];
    t = b.createElement(e); t.async = !0; t.src = v; s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s);
  }(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js');
  window.fbq('init', id);
  window.fbq('track', 'PageView');
}

function loadGoogle(ids) {
  const first = ids[0];
  const s = document.createElement('script');
  s.async = true;
  s.src = 'https://www.googletagmanager.com/gtag/js?id=' + first;
  document.head.appendChild(s);
  window.dataLayer = window.dataLayer || [];
  window.gtag = function () { window.dataLayer.push(arguments); };
  window.gtag('js', new Date());
  ids.forEach((id) => window.gtag('config', id));
}

if (CONFIG.metaPixelId) loadMetaPixel(CONFIG.metaPixelId);
const googleIds = [CONFIG.ga4Id, CONFIG.googleAdsId].filter(Boolean);
if (googleIds.length) loadGoogle(googleIds);

/* ---------- Envío de eventos ----------
   Meta:   Contact (clic a WhatsApp/mail), Lead (formulario), ViewContent (proyectos)
   GA4:    whatsapp_click, email_click, generate_lead, cta_click, project_click, scroll_75
*/
function track(gaEvent, params = {}, meta = null) {
  const data = Object.assign({}, params, attribution.utm_source ? { utm_source: attribution.utm_source, utm_campaign: attribution.utm_campaign || '' } : {});
  if (window.gtag) window.gtag('event', gaEvent, data);
  if (window.fbq && meta) {
    if (meta.custom) window.fbq('trackCustom', meta.name, data);
    else window.fbq('track', meta.name, data);
  }
}

/* ---------- Links de WhatsApp con mensaje precargado ---------- */
const waUrl = (text) => 'https://wa.me/' + CONFIG.whatsapp + '?text=' + encodeURIComponent(text);

document.querySelectorAll('[data-wa]').forEach((a) => {
  a.href = waUrl(CONFIG.whatsappMessage);
  a.addEventListener('click', () => {
    track('whatsapp_click', { location: a.dataset.wa }, { name: 'Contact' });
  });
});

document.querySelectorAll('[data-mail]').forEach((a) => {
  a.addEventListener('click', () => track('email_click', { location: a.dataset.mail }, { name: 'Contact' }));
});

document.querySelectorAll('[data-cta]').forEach((a) => {
  a.addEventListener('click', () => track('cta_click', { location: a.dataset.cta }, { name: 'CTAClick', custom: true }));
});

document.querySelectorAll('[data-project]').forEach((a) => {
  a.addEventListener('click', () => track('project_click', { project: a.dataset.project }, { name: 'ViewContent' }));
});

/* ---------- Testimonios en video: solo botón de play/pausa ---------- */
const videoWraps = document.querySelectorAll('.vwrap');
videoWraps.forEach((wrap) => {
  const v = wrap.querySelector('video');
  const btn = wrap.querySelector('.vbtn');
  const name = v.dataset.video;
  let sent = false, hideTimer;
  const flash = () => { wrap.classList.add('show'); clearTimeout(hideTimer); hideTimer = setTimeout(() => wrap.classList.remove('show'), 1200); };
  const toggle = (e) => { e.stopPropagation(); if (v.paused) v.play(); else v.pause(); };
  btn.addEventListener('click', toggle);
  v.addEventListener('click', toggle);
  v.addEventListener('play', () => {
    videoWraps.forEach((o) => { const ov = o.querySelector('video'); if (ov !== v) ov.pause(); });
    wrap.classList.add('playing'); flash();
    btn.setAttribute('aria-label', 'Pausar testimonio de ' + name);
    if (!sent) { sent = true; track('testimonial_play', { client: name }, { name: 'TestimonialPlay', custom: true }); }
  });
  const stopped = () => { wrap.classList.remove('playing', 'show'); btn.setAttribute('aria-label', 'Reproducir testimonio de ' + name); };
  v.addEventListener('pause', stopped);
  v.addEventListener('ended', stopped);
});

/* ---------- Formulario → email (FormSubmit) ----------
   Las consultas llegan a CONFIG.leadEmail. La primera vez FormSubmit manda un
   mail de activación a esa casilla: hay que tocar "Activate Form" una sola vez.
*/
const form = document.getElementById('lead-form');
if (form) {
  const hint = form.querySelector('.form-hint');
  const button = form.querySelector('button[type="submit"]');
  const defaultHint = hint.textContent;
  const defaultLabel = button.textContent;
  let started = false;

  form.addEventListener('input', () => {
    if (!started) { started = true; track('form_start', {}, { name: 'FormStart', custom: true }); }
  });

  const setHint = (text, cls) => { hint.textContent = text; hint.className = 'form-hint' + (cls ? ' ' + cls : ''); };

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (form.elements._honey.value) return; // anti-spam

    const required = ['nombre', 'email', 'whatsapp', 'tipo', 'mensaje'];
    let firstInvalid = null;
    required.forEach((name) => {
      const el = form.elements[name];
      const bad = !el.value.trim() || (name === 'email' && !/^\S+@\S+\.\S+$/.test(el.value.trim()));
      el.setAttribute('aria-invalid', bad ? 'true' : 'false');
      if (bad && !firstInvalid) firstInvalid = el;
    });
    if (firstInvalid) {
      setHint('Completá los campos obligatorios (*) para enviar tu consulta.', 'error');
      firstInvalid.focus();
      return;
    }

    const v = (n) => form.elements[n].value.trim();
    const payload = {
      'Nombre': v('nombre'),
      'Empresa': v('empresa') || '-',
      'Email': v('email'),
      'WhatsApp': v('whatsapp'),
      'Tipo de proyecto': v('tipo'),
      'Sitio actual': v('sitio') || '-',
      'Cómo nos conoció': v('fuente') || '-',
      'Proyecto': v('mensaje'),
      'Origen (UTM)': [attribution.utm_source, attribution.utm_medium, attribution.utm_campaign].filter(Boolean).join(' / ') || 'directo',
      'Página de entrada': attribution.landing || '/',
      _subject: 'Nueva consulta web: ' + v('tipo') + ' — ' + v('nombre'),
      _replyto: v('email'),
      _template: 'table',
      _captcha: 'false'
    };

    button.disabled = true;
    button.textContent = 'Enviando…';
    setHint('Enviando tu consulta…');

    try {
      const res = await fetch('https://formsubmit.co/ajax/' + CONFIG.leadEmail, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || String(data.success) !== 'true') throw new Error(data.message || 'Error');

      track('generate_lead', { project_type: v('tipo'), source_answer: v('fuente') || 'sin respuesta' }, { name: 'Lead' });
      if (window.gtag && CONFIG.googleAdsId && CONFIG.googleAdsLeadLabel) {
        window.gtag('event', 'conversion', { send_to: CONFIG.googleAdsId + '/' + CONFIG.googleAdsLeadLabel });
      }
      form.reset();
      form.querySelectorAll('[aria-invalid]').forEach((el) => el.removeAttribute('aria-invalid'));
      setHint('✓ ¡Consulta enviada! Te respondemos en menos de 24 horas hábiles.', 'ok');
    } catch (err) {
      setHint('No pudimos enviar la consulta. Probá de nuevo o escribinos a ' + CONFIG.leadEmail + '.', 'error');
    } finally {
      button.disabled = false;
      button.textContent = defaultLabel;
    }
  });
}

/* ---------- Menú móvil ---------- */
const toggle = document.querySelector('.nav-toggle');
if (toggle) {
  const close = () => { document.body.classList.remove('nav-open'); toggle.setAttribute('aria-expanded', 'false'); toggle.setAttribute('aria-label', 'Abrir menú'); };
  toggle.addEventListener('click', () => {
    const open = document.body.classList.toggle('nav-open');
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
  });
  document.querySelectorAll('.nav-links a').forEach((a) => a.addEventListener('click', close));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
}

/* ---------- Menú fijo al hacer scroll ---------- */
const header = document.querySelector('.site-header');
const onScrollHeader = () => header && header.classList.toggle('scrolled', scrollY > 60);
window.addEventListener('scroll', onScrollHeader, { passive: true });
onScrollHeader();

/* ---------- Carruseles en celular: puntitos ---------- */
document.querySelectorAll('[data-carousel]').forEach((list) => {
  const items = [...list.children];
  if (items.length < 2) return;
  const dots = document.createElement('div');
  dots.className = 'dots';
  dots.setAttribute('aria-hidden', 'true');
  items.forEach((item, i) => {
    const d = document.createElement('button');
    d.type = 'button';
    d.tabIndex = -1;
    d.addEventListener('click', () => list.scrollTo({ left: item.offsetLeft - list.offsetLeft - (list.clientWidth - item.clientWidth) / 2, behavior: 'smooth' }));
    dots.appendChild(d);
  });
  list.after(dots);
  const update = () => {
    const center = list.scrollLeft + list.clientWidth / 2;
    let best = 0, dist = Infinity;
    items.forEach((it, i) => { const c = it.offsetLeft - list.offsetLeft + it.clientWidth / 2; const dd = Math.abs(c - center); if (dd < dist) { dist = dd; best = i; } });
    [...dots.children].forEach((d, i) => d.setAttribute('aria-current', i === best ? 'true' : 'false'));
  };
  list.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);
  update();
});

/* ---------- Animaciones: respaldo para navegadores sin scroll-timeline ---------- */
const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
if (!reduce && !(window.CSS && CSS.supports('animation-timeline: view()')) && 'IntersectionObserver' in window) {
  document.documentElement.classList.add('io');
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
  document.querySelectorAll('.reveal').forEach((el) => io.observe(el));
}

/* ---------- Scroll 75% (interés alto) ---------- */
let scrolled75 = false;
window.addEventListener('scroll', () => {
  if (scrolled75) return;
  const max = document.documentElement.scrollHeight - innerHeight;
  if (max > 0 && scrollY / max > 0.75) { scrolled75 = true; track('scroll_75', {}, { name: 'DeepScroll', custom: true }); }
}, { passive: true });

/* ---------- Año del footer ---------- */
const year = document.getElementById('year');
if (year) year.textContent = new Date().getFullYear();
