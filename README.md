# Studio Lav — studio-lav.com

Sitio estático (HTML + CSS + JS, sin dependencias ni build). Se sube tal cual al repo.

## Cómo publicarlo en tu repo (valentinsszz/studiolav)

Desde la carpeta donde tenés clonado el repo:

```bash
git pull
# borra la web vieja (style.css, script.js, source/ e index.html anterior)
git rm -r --quiet index.html style.css script.js source
# copiá acá TODO el contenido de este zip (incluidos CNAME y .nojekyll) y después:
git add -A
git commit -m "Nueva web Studio Lav: landing, Meta Pixel y GA4"
git push
```

Se conservan `CNAME` (studio-lav.com) y la verificación de Google Search Console (`google37ef1353ca26df58.html`).
Los videos de testimonios ahora están comprimidos en `assets/video/` (de 13 MB a 5,8 MB en total). El video `plantillatienda.mp4` y las imágenes viejas de `source/` ya no se usan.

## Paso obligatorio: tus IDs de seguimiento

Abrí `assets/js/main.js` y completá el bloque `CONFIG` del principio:

```js
metaPixelId: '123456789012345',  // Meta Events Manager → Orígenes de datos → tu píxel
ga4Id: 'G-XXXXXXXXXX',           // Google Analytics → Administrar → Flujos de datos → ID de medición
googleAdsId: '',                 // opcional, solo si hacés Google Ads
googleAdsLeadLabel: ''           // opcional, etiqueta de la conversión "Lead"
```

Si un ID queda vacío, ese servicio no se carga. El sitio funciona igual.

## Formulario de contacto → info@studio-lav.com

El formulario envía cada consulta por email a **info@studio-lav.com** usando FormSubmit (gratis, sin servidor).

**Una sola vez, después de publicar:** completá el formulario vos mismo. FormSubmit te va a mandar un mail a info@studio-lav.com con el botón **"Activate Form"**. Tocalo y desde ahí llegan todas las consultas. Revisá también la carpeta de spam la primera vez.

Cada consulta llega con nombre, empresa, email, WhatsApp, tipo de proyecto, sitio actual, cómo te conoció, el mensaje y el origen (campaña UTM). Podés responder directo desde el mail porque el "responder a" es el email del cliente.

Para cambiar la casilla, editá `leadEmail` en `assets/js/main.js` y `action` del formulario en `index.html`.

## Eventos que se registran

| Acción en la web | Meta Pixel | Google Analytics 4 |
|---|---|---|
| Carga de página | `PageView` | automático |
| Clic en cualquier botón de WhatsApp | `Contact` | `whatsapp_click` (con `location`) |
| Clic en el email | `Contact` | `email_click` |
| Clic en "Pedir presupuesto" / "Hablemos" | `CTAClick` (personalizado) | `cta_click` |
| Empieza a completar el formulario | `FormStart` (personalizado) | `form_start` |
| **Envía el formulario (llega el mail)** | **`Lead`** | **`generate_lead`** (con `project_type`) |
| Clic en "Ver sitio web" de un proyecto | `ViewContent` | `project_click` |
| Baja hasta el 75% de la página | `DeepScroll` (personalizado) | `scroll_75` |
| Reproduce un testimonio en video | `TestimonialPlay` (personalizado) | `testimonial_play` (con `client`) |

### Para Meta Ads
- Optimizá las campañas de captación por el evento **Lead**. Si al principio tenés pocos leads, usá **Contact**, que junta más datos, y pasate a Lead cuando tengas más de 50 por semana.
- Con `DeepScroll` y `CTAClick` podés armar públicos personalizados de gente interesada para retargeting.
- Usá UTM en los anuncios, por ejemplo `?utm_source=facebook&utm_medium=paid&utm_campaign=landing-nov`. El origen aparece en el mail de cada consulta, así sabés de qué campaña vino.

### Para Google Analytics
- En Administrar → Eventos, marcá `generate_lead` y `whatsapp_click` como **eventos clave** (conversiones).

## Cosas para revisar antes de publicar
- **Foto del búho:** si es de iStock, comprá la licencia o reemplazá `assets/img/buho-hero.webp` por una foto libre (Unsplash, Pixabay) de 1200×630 o más.
- **Redes sociales:** no las incluí porque no tengo los links. Agregalas en el footer de `index.html`.
- **Privacidad:** si apuntás anuncios a España o Europa, la ley (RGPD) pide un aviso de cookies antes de cargar el Pixel y Analytics.

## Estructura

```
index.html            página principal
404.html              página de error
assets/css/styles.css estilos
assets/js/main.js     configuración, seguimiento, formulario, menú y animaciones
assets/img/           imágenes optimizadas en WebP
assets/video/         testimonios en video (mp4 comprimidos)
og-image.jpg          imagen de vista previa al compartir el link (WhatsApp, redes)
favicon.ico, favicon-32.png, apple-touch-icon.png
robots.txt, sitemap.xml, CNAME, .nojekyll
google37ef1353ca26df58.html   verificación de Google Search Console (no borrar)
```
