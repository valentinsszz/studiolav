{
  const $ = (s, r = document) => [...r.querySelectorAll(s)];
  document.documentElement.classList.add('js');
  const P = window.PRECIOS || {};
  let mon = 'ARS';
  try { if (localStorage.getItem('moneda') === 'USD') mon = 'USD'; } catch (e) {}

  const pintar = () => {
    $('[data-p]').forEach((e) => {
      const v = P[e.dataset.p];
      if (!v) return;
      e.textContent = mon === 'ARS' ? '$' + v[0].toLocaleString('es-AR') : 'USD ' + v[1].toLocaleString('es-AR');
    });
    $('.mo button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.m === mon));
  };
  $('.mo button').forEach((b) => b.addEventListener('click', () => {
    if (mon === b.dataset.m) return;
    mon = b.dataset.m;
    try { localStorage.setItem('moneda', mon); } catch (e) {}
    pintar(); rodar();
  }));
  const quieto = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const rodar = () => { if (!quieto) $('.pr b').forEach((b) => {
    const s = b.querySelector('[data-p]'); if (!s) return;
    const t = s.textContent; b.classList.remove('cambia');
    s.innerHTML = [...t].map((c, i) => `<span style="--i:${i}">${c === ' ' ? '&nbsp;' : c}</span>`).join('');
    void b.offsetWidth; b.classList.add('cambia');
  }); };
  pintar();

  const nav = $('.nav')[0], bt = $('.bt')[0], dd = $('.dd')[0];
  const cerrar = () => { nav.classList.remove('on'); bt.setAttribute('aria-expanded', false); dd.open = false; };
  bt.addEventListener('click', () => bt.setAttribute('aria-expanded', nav.classList.toggle('on')));
  document.addEventListener('click', (e) => { if (!e.target.closest('.dd')) dd.open = false; if (e.target.closest('.nav a')) cerrar(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') cerrar(); });

  /* títulos: cada palabra sube desde su línea */
  if (!quieto) $('main h1, main .hd h2, main .end h2').forEach((h) => {
    const t = h.textContent.trim(); h.setAttribute('aria-label', t);
    h.innerHTML = t.split(/\s+/).map((p, i) => `<span class="pal" aria-hidden="true"><span style="--i:${i}">${p}</span></span>`).join(' ');
  });
  /* entradas al aparecer en pantalla */
  if (window.IntersectionObserver && !quieto) {
    const io = new IntersectionObserver((es) => es.filter((e) => e.isIntersecting).forEach((e, i) => {
      e.target.style.setProperty('--o', Math.min(i, 3)); e.target.classList.add('in'); io.unobserve(e.target);
    }), { threshold: .04 });
    $('main .hd, main .end h2, main .g3 > *, main .g2 > *, main .sq > *, main .wk > *, main .vs > *, main .rs > *, main .ls li, main .fq details, main .fd > *').forEach((e) => io.observe(e));
  }

  /* todo lo que avanza con el scroll */
  const lim = (n) => Math.max(0, Math.min(1, n));
  const top = $('.top')[0], suave = new Map(); let ult = scrollY, pide = 0;
  const ir = (e, v) => { const a = suave.has(e) ? suave.get(e) : v, n = Math.abs(v - a) < .002 ? v : a + (v - a) * .16; suave.set(e, n); if (n !== v) otra(); return n; };
  const otra = () => { if (!pide) pide = requestAnimationFrame(cuadro); };
  function cuadro() {
    pide = 0; const H = innerHeight, y = scrollY;
    if (Math.abs(y - ult) > 6) { top.classList.toggle('fuera', y > ult && y > 200 && !nav.classList.contains('on') && !dd.open); ult = y; }
    if (quieto) return;
    $('.es').forEach((e) => { if (e.offsetHeight) e.style.setProperty('--p', ir(e, lim(y / (H * .55)))); });
    $('.pr4').forEach((s) => {
      const b = s.getBoundingClientRect(); if (!b.height || b.top > H * 1.2) return;
      const p = ir(s, lim((H * .8 - b.top) / (b.height > H * .8 ? b.height * .95 : H * .5))), n = s.querySelector('ol').children;
      s.style.setProperty('--p', p); s.style.setProperty('--y', (50 - 21.33 * Math.cos(4 * Math.PI * (p - .125))) + '%');
      [...n].forEach((l, i) => l.classList.toggle('act', p > (i + .5) / n.length - .02));
    });
    $('main .or').forEach((s) => { const b = s.getBoundingClientRect(); if (b.height && b.top < H * 1.2) s.style.setProperty('--p', ir(s, lim((H - b.top) / (H * .55)))); });
  }
  addEventListener('scroll', otra, { passive: true }); addEventListener('resize', otra); addEventListener('load', otra);
  addEventListener('vista', () => { suave.clear(); ult = 0; top.classList.remove('fuera'); luz(); otra(); });
  top.addEventListener('focusin', () => top.classList.remove('fuera'));
  /* recorrido del anuncio al aviso: se cuenta una vez, al aparecer */
  if (window.IntersectionObserver && !quieto) $('.fj').forEach((f) => {
    const e = f.querySelector('[data-escribe]'), t = e.textContent, pasos = $('.paso', f), ls = [...f.children]; f.classList.add('antes');
    const esp = (ms) => new Promise((r) => setTimeout(r, ms));
    const ob = new IntersectionObserver(async (x) => {
      if (!x.some((y) => y.isIntersecting)) return; ob.disconnect();
      for (let i = 1; i <= t.length; i++) { e.textContent = t.slice(0, i); await esp(38); }
      await esp(150); pasos[0].classList.add('ya'); await esp(650);
      ls[0].classList.add('lis'); await esp(450); pasos[1].classList.add('ya'); await esp(800);
      ls[1].classList.add('lis'); await esp(450); for (const p of pasos.slice(2)) { p.classList.add('ya'); await esp(420); }
    }, { threshold: .15 });
    ob.observe(f);
  });

  /* puntero: profundidad en la portada, brillo en tarjetas, etiqueta en trabajos */
  if (matchMedia('(hover:hover)').matches && !quieto) {
    const c = document.createElement('div'); c.className = 'cur'; c.textContent = 'Abrir sitio'; c.setAttribute('aria-hidden', 'true'); document.body.append(c);
    addEventListener('pointermove', (e) => {
      const es = $('.es')[0]; if (es) { es.style.setProperty('--mx', (e.clientX / innerWidth - .5).toFixed(3)); es.style.setProperty('--my', (e.clientY / innerHeight - .5).toFixed(3)); }
      const p = e.target.closest && e.target.closest('.pc'); if (p) { const b = p.getBoundingClientRect(); p.style.setProperty('--x', e.clientX - b.left + 'px'); p.style.setProperty('--y', e.clientY - b.top + 'px'); }
      c.style.transform = `translate(${e.clientX}px,${e.clientY}px)`; c.classList.toggle('on', !!(e.target.closest && e.target.closest('a.jb .pic')));
      raton = [e.clientX / innerWidth, 1 - e.clientY / innerHeight];
    }, { passive: true });
  }

  /* luz naranja en movimiento detrás de los encabezados */
  let raton = [.6, .5], gl, lz, U, corre = 0, dentro = true; const suv = [.6, .5];
  function luz() {
    const sec = $('.hero, .ph1').find((e) => e.offsetHeight); if (!sec) return;
    if (!lz) {
      lz = document.createElement('canvas'); lz.className = 'luz'; lz.setAttribute('aria-hidden', 'true');
      gl = lz.getContext('webgl', { antialias: false, alpha: false }); if (!gl) return;
      const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o; }, pr = gl.createProgram();
      gl.attachShader(pr, sh(gl.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'));
      gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, `precision highp float;uniform vec2 r,m;uniform float t,k;
        float h(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23)))*43758.54);}
        void main(){vec2 u=gl_FragCoord.xy/r;vec2 p=(gl_FragCoord.xy-.5*r)/r.y;p.x*=.8;if(k>.5){p*=1.75;p.x+=.1;}p+=(m-.5)*.12;
        for(float i=1.;i<4.;i++){p.x+=.42/i*sin(i*1.7*p.y+t*.23+i*1.3);p.y+=.34/i*cos(i*1.5*p.x+t*.19+i*.7);}
        float f=.5+.5*sin(p.x*2.6+p.y*3.4+t*.12);float s=pow(f,3.2);float e=pow(f,16.);
        float g=k>.5?max(1.-smoothstep(.3,.72,u.y),smoothstep(.62,1.,u.x)*.9):smoothstep(.34,1.,u.x)*(1.-smoothstep(.4,1.25,u.y));
        vec3 c=vec3(.078,.086,.106);c=mix(c,vec3(.52,.17,.03),s*g*.95);c=mix(c,vec3(1.,.48,.2),e*g*.8);
        c+=(h(gl_FragCoord.xy+t)-.5)*.022;gl_FragColor=vec4(c,1.);}`));
      gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { gl = null; return; }
      gl.useProgram(pr); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      const a = gl.getAttribLocation(pr, 'a'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
      U = {}; for (const n of ['r', 'm', 't', 'k']) U[n] = gl.getUniformLocation(pr, n);
      if (window.IntersectionObserver) new IntersectionObserver((e) => { dentro = e[e.length - 1].isIntersecting; if (dentro) arranca(); }).observe(lz);
    }
    if (!gl) return;
    sec.prepend(lz); gl.uniform1f(U.k, sec.classList.contains('hero') ? 1 : 0); requestAnimationFrame(() => lz.classList.add('on')); dibuja(9000); arranca();
  }
  function dibuja(t) {
    const w = Math.max(1, Math.round(lz.clientWidth * .5)), h = Math.max(1, Math.round(lz.clientHeight * .5));
    if (lz.width !== w || lz.height !== h) { lz.width = w; lz.height = h; gl.viewport(0, 0, w, h); }
    suv[0] += (raton[0] - suv[0]) * .04; suv[1] += (raton[1] - suv[1]) * .04;
    gl.uniform2f(U.r, w, h); gl.uniform2f(U.m, suv[0], suv[1]); gl.uniform1f(U.t, t / 1000 + 9); gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  const arranca = () => { if (!corre && !quieto) corre = requestAnimationFrame(function g(t) { if (!dentro || document.hidden) { corre = 0; return; } dibuja(t); corre = requestAnimationFrame(g); }); };
  document.addEventListener('visibilitychange', () => { if (!document.hidden && gl) arranca(); });
  luz(); otra();

  /* trabajos: ver todos */
  const td = document.getElementById('todos'), mas = $('[data-pliega]')[0];
  if (td && mas) {
    mas.hidden = true;
    td.addEventListener('click', () => {
      const ab = mas.hidden; mas.hidden = !ab; td.setAttribute('aria-expanded', ab); td.firstChild.textContent = ab ? 'Ver menos' : 'Ver todos los trabajos';
      if (!ab) mas.previousElementSibling.scrollIntoView({ block: 'center' });
      otra();
    });
  }

  /* videos de clientes: uno por vez */
  $('.vd').forEach((f) => {
    const v = f.querySelector('video'), b = f.querySelector('button'), m = f.querySelector('.mar');
    const est = () => { m.classList.toggle('va', !v.paused); b.setAttribute('aria-label', (v.paused ? 'Reproducir' : 'Pausar') + ' el testimonio de ' + b.dataset.n); };
    b.addEventListener('click', () => { if (v.paused) { $('.vd video').forEach((o) => o !== v && o.pause()); v.play().catch(est); } else v.pause(); });
    ['play', 'pause', 'ended'].forEach((n) => v.addEventListener(n, est));
    v.addEventListener('ended', () => v.load());
  });
  addEventListener('vista', () => $('.vd video').forEach((v) => v.pause()));

  /* contacto: arma el mensaje de WhatsApp */
  const f = document.getElementById('form');
  if (f) f.addEventListener('submit', (e) => {
    e.preventDefault();
    const q = $('input:checked', f).map((i) => i.value).join(', ');
    const t = ['Hola Studio Lav, quiero hacer una consulta.'];
    if (f.nombre.value.trim()) t.push('Soy: ' + f.nombre.value.trim());
    if (q) t.push('Me interesa: ' + q);
    if (f.mensaje.value.trim()) t.push('Quiero mejorar: ' + f.mensaje.value.trim());
    const a = document.getElementById('listo');
    a.hidden = false;
    a.querySelector('a').href = 'https://wa.me/5491158253429?text=' + encodeURIComponent(t.join('\n'));
    a.querySelector('a').focus();
  });

  /* ejemplo de agenda */
  const ag = document.getElementById('agenda');
  if (ag) {
    const dias = ['Lun 12', 'Mar 13', 'Mié 14', 'Jue 15'], hs = ['9:00', '10:00', '11:30', '14:00', '15:30', '16:30', '17:30', '18:30'];
    const oc = [[1, 4], [0, 2, 6], [3], [1, 5, 7]];
    let d = 0, h = -1;
    const ver = () => {
      $('.ds', ag)[0].innerHTML = dias.map((x, i) => `<button type="button" data-d="${i}" aria-pressed="${i === d}">${x}</button>`).join('');
      $('.hs', ag)[0].innerHTML = hs.map((x, i) => `<button type="button" data-h="${i}" aria-pressed="${i === h}" ${oc[d].includes(i) ? 'disabled' : ''}>${x}</button>`).join('');
      $('[role=status]', ag)[0].textContent = h < 0 ? 'Elegí un horario libre.' : `Turno reservado: ${dias[d]} a las ${hs[h]}. El aviso sale por WhatsApp.`;
    };
    ag.addEventListener('click', (e) => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.d) { d = +b.dataset.d; h = -1; } else h = +b.dataset.h;
      const k = b.dataset.d ? `[data-d="${d}"]` : `[data-h="${h}"]`; ver(); $(k, ag)[0].focus();
    });
    ver();
  }
}
