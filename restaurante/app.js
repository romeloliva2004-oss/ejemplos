(() => {
const $ = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const L = (n) => 'L ' + Math.round(n).toLocaleString('es-HN');
const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
const ic = (n) => `<svg class="ic" aria-hidden="true"><use href="#i-${n}"/></svg>`;
const suyo = (new URLSearchParams(location.search).get('n') || '').trim().slice(0, 34);
if (suyo) { document.querySelectorAll('[data-marca]').forEach((e) => (e.textContent = suyo)); document.title = suyo; }
const guarda = { get(k, d) { try { return JSON.parse(localStorage.getItem('porra-' + k)) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem('porra-' + k, JSON.stringify(v)); } catch {} } };

/* ---------- Menú: aquí se cambian platos y precios ---------- */
const LADO = ['Tostones', 'Tajadas de guineo verde', 'Arroz con frijoles', 'Ensalada'];
const FOTO = {
  pescado: ['1548704087-b11dab0fbec0', .53, .66, 1.32], asada: ['1594041680534-e8c8cdebd659', .52, .5, 1.02],
  sopa: ['1777828827870-92e3069424bd', .505, .5, 1.12], pollo: ['1610057098265-05f2bcbedd55', .505, .535, 1.17],
  baleada: ['1741117126628-5ff5fdcfb7e4', .51, .51, 1.12], desayuno: ['1746632794962-8034e23cbd31', .49, .7, 1.12],
  chuleta: ['1558030137-a56c1b004fa3', .5, .5, 1], camaron: ['1775480617686-405e19721d88', .5, .5, 1],
  elote: ['1772469625117-412cb49042e6', .5, .5, 1.1], leches: ['1757450296755-f875c2dc80bf', .72, .62, 1.6], jugo: ['1639059700210-501d8d907939', .52, .62, 1.1],
};
const foto = (k, w, h, z = 1) => { const [id, x, y, f] = FOTO[k]; return `https://images.unsplash.com/photo-${id}?auto=format&q=70&fit=crop&crop=focalpoint&fp-x=${x}&fp-y=${y}&fp-z=${(f * z).toFixed(2)}&w=${w}&h=${h}`; };
const CATS = [
  { id: 'fogon-menu', n: 'Del fogón', d: 'Todo lleva dos acompañantes y tortillas recién hechas.', x: [
    { id: 'asada', n: 'Carne asada', d: 'Puyazo a la leña con papas al comal y chismol.', p: 240, f: 'asada', l: 1, fav: 1 },
    { id: 'pollo', n: 'Pollo con achiote', d: 'Marinado desde anoche, con arroz blanco y hojas verdes.', p: 190, f: 'pollo', l: 1 },
    { id: 'chuleta', n: 'Chuleta a las brasas', d: 'Gruesa, con hueso y bien dorada.', p: 210, f: 'chuleta', l: 1 },
    { id: 'parrillada', n: 'Parrillada para cuatro', d: 'Res, pollo, chorizo, tajadas y encurtido.', p: 780 },
    { id: 'chorizo', n: 'Chorizo de la casa', d: 'Con tajadas de guineo y repollo.', p: 145 } ] },
  { id: 'mar', n: 'Del Golfo', d: 'Pescado y marisco que llega de Cedeño cada mañana.', x: [
    { id: 'pescado', n: 'Pescado frito', d: 'Entero y crujiente, con tostones y ensalada de repollo.', p: 290, f: 'pescado', l: 1, fav: 1 },
    { id: 'sopa', n: 'Sopa marinera', d: 'Camarón, jaiba y pescado en leche de coco.', p: 260, f: 'sopa' },
    { id: 'camaron', n: 'Camarones en olla de barro', d: 'Con ajo, achiote y limón.', p: 285, f: 'camaron', l: 1 },
    { id: 'curiles', n: 'Cóctel de curiles', d: 'Con limón, cebolla morada y salsa negra.', p: 160 },
    { id: 'filete', n: 'Filete al ajillo', d: 'Corvina a la plancha con mantequilla y ajo.', p: 245, l: 1 } ] },
  { id: 'comal', n: 'Del comal', d: 'Se sirve todo el día. La harina se amasa aquí.', x: [
    { id: 'desayuno', n: 'Desayuno catracho', d: 'Huevo, carne, frijoles, queso fresco y tortillas.', p: 135, f: 'desayuno', fav: 1 },
    { id: 'baleada', n: 'Baleada sencilla', d: 'Frijoles, queso y mantequilla.', p: 35, f: 'baleada' },
    { id: 'baleadae', n: 'Baleada especial', d: 'Con huevo, aguacate y carne asada.', p: 75 },
    { id: 'pastelitos', n: 'Pastelitos de carne', d: 'Orden de cuatro con repollo y salsa.', p: 80 },
    { id: 'quesillo', n: 'Tortilla con quesillo', d: 'Dorada en el comal, con salsa de tomate.', p: 55 } ] },
  { id: 'dulce', n: 'Dulce y bebidas', d: 'Para cerrar con café de porra.', x: [
    { id: 'elote', n: 'Pan de elote', d: 'Tibio, con almendra tostada.', p: 60, f: 'elote' },
    { id: 'leches', n: 'Tres leches', d: 'Porción generosa.', p: 75, f: 'leches' },
    { id: 'jugo', n: 'Jugo de naranja', d: 'Exprimido al momento.', p: 45, f: 'jugo' },
    { id: 'cafe', n: 'Café de porra', d: 'De altura, colado en calcetín.', p: 30 },
    { id: 'horchata', n: 'Horchata de morro', d: 'Bien helada, con canela.', p: 40 } ] },
];
const PLATOS = CATS.flatMap((c) => c.x), por = (id) => PLATOS.find((p) => p.id === id);
const MESA = (new URLSearchParams(location.search).get('mesa') || '').replace(/\D/g, '').slice(0, 2);

/* ---------- Pedido ---------- */
let pedido = guarda.get('pedido', []).filter((l) => por(l.id));
const cuantos = () => pedido.reduce((a, l) => a + l.q, 0), total = () => pedido.reduce((a, l) => a + l.q * por(l.id).p, 0);
function agrega(id, q = 1, lado = '', nota = '') {
  const l = pedido.find((x) => x.id === id && x.lado === lado && x.nota === nota);
  if (l) l.q += q; else pedido.push({ id, q, lado, nota });
  cambia();
}
function cambia() {
  guarda.set('pedido', pedido);
  const n = cuantos();
  $('flota').classList.toggle('on', n > 0);
  $('fl-n').textContent = `Ver pedido (${n})`; $('fl-t').textContent = L(total());
  $('ver').textContent = n ? `Ver pedido (${n})` : 'Ver pedido';
  document.querySelectorAll('.mas[data-id]').forEach((b) => {
    const c = pedido.filter((l) => l.id === b.dataset.id).reduce((a, l) => a + l.q, 0);
    b.innerHTML = ic('mas') + (c ? `<b>${c}</b>` : '');
  });
}
function vuela(desde, src) {
  if (quieto || !desde) return;
  const a = desde.getBoundingClientRect(), v = $('flota').getBoundingClientRect();
  const s = Math.min(a.width, a.height), g = document.createElement('img');
  g.src = src; g.alt = '';
  Object.assign(g.style, { position: 'fixed', left: a.left + (a.width - s) / 2 + 'px', top: a.top + (a.height - s) / 2 + 'px', width: s + 'px', height: s + 'px', borderRadius: '50%', objectFit: 'cover', zIndex: 40, pointerEvents: 'none' });
  document.body.append(g);
  const dx = v.left + 50 - (a.left + a.width / 2), dy = Math.min(innerHeight - 40, v.top + 28) - (a.top + a.height / 2);
  g.animate([{ transform: 'none' }, { transform: `translate(${dx * .5}px,${dy * .25 - 40}px) scale(.6)`, offset: .45 }, { transform: `translate(${dx}px,${dy}px) scale(.06)`, opacity: .6 }], { duration: 620, easing: 'cubic-bezier(.45,0,.3,1)' }).finished.finally(() => {
    g.remove(); $('flota').animate([{ scale: 1 }, { scale: 1.04 }, { scale: 1 }], { duration: 240 });
  });
}

/* ---------- Portada: mesa giratoria ---------- */
const GIRA = ['pescado', 'asada', 'sopa', 'desayuno', 'pollo', 'baleada'], N = GIRA.length, PASO = 360 / N;
const rueda = $('rueda'), ancho = matchMedia('(min-width: 900px)');
rueda.innerHTML = GIRA.map((id, i) => `<div class="plato" data-i="${i}"><div class="loza"><img draggable="false" alt="${por(id).n}" ${i ? '' : 'fetchpriority="high"'} src="${foto(por(id).f, 760, 760)}" srcset="${foto(por(id).f, 480, 480)} 480w,${foto(por(id).f, 760, 760)} 760w,${foto(por(id).f, 1100, 1100)} 1100w" sizes="(min-width:900px) 520px, 66vw"></div></div>`).join('');
const platos = [...rueda.children];
let ang = quieto ? 0 : 150, meta = 0, vel = 0, actual = -1, radio = 0, corre = false, agarra = null;
function mide() { radio = parseFloat(getComputedStyle(platos[0]).width) * (ancho.matches ? 1.4 : 1.1); pinta(); }
function pinta() {
  const base = ancho.matches ? -90 : 0;
  platos.forEach((p, i) => {
    const a = base + i * PASO + ang, r = a * Math.PI / 180;
    let lejos = Math.abs(((i * PASO + ang) % 360 + 540) % 360 - 180);
    const esc = 1 - Math.min(lejos / PASO, 1) * .2;
    p.style.transform = `translate(${Math.sin(r) * radio}px,${-Math.cos(r) * radio}px) rotate(${(i * PASO + ang) * .9}deg) scale(${esc})`;
    p.style.zIndex = lejos < PASO / 2 ? 2 : 1;
    p.style.visibility = lejos > 125 ? 'hidden' : 'visible';
  });
}
function paso(t0) {
  let ult = t0;
  const f = (t) => {
    const dt = Math.min((t - ult) / 1000, .032); ult = t;
    if (!agarra) { vel += (-(ang - meta) * 90 - vel * 15) * dt; ang += vel * dt; }
    pinta();
    if (!agarra && Math.abs(ang - meta) < .05 && Math.abs(vel) < .3) { ang = meta; vel = 0; corre = false; pinta(); return; }
    requestAnimationFrame(f);
  };
  requestAnimationFrame(f);
}
const anda = () => { if (quieto) { ang = meta; pinta(); return; } if (!corre) { corre = true; paso(performance.now()); } };
function muestra(i) {
  i = ((i % N) + N) % N; if (i === actual) return; const primera = actual < 0; actual = i;
  const p = por(GIRA[i]);
  $('pl-n').textContent = p.n; $('pl-d').textContent = p.d; $('pl-p').textContent = L(p.p); $('num').textContent = `${i + 1} de ${N}`;
  $('pl-b').setAttribute('aria-label', `Agregar ${p.n} al pedido`);
  if (!primera && !quieto) $('pl').animate([{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.16,1,.3,1)' });
}
const gira = (d) => { meta = Math.round(meta / PASO) * PASO - d * PASO; muestra(Math.round(-meta / PASO)); anda(); };
$('sig').onclick = () => gira(1); $('ant').onclick = () => gira(-1);
$('inicio').addEventListener('keydown', (e) => { if (e.key === 'ArrowRight') gira(1); if (e.key === 'ArrowLeft') gira(-1); });
rueda.addEventListener('pointerdown', (e) => {
  if (!e.target.closest('.plato')) return;
  agarra = { x: e.clientX, y: e.clientY, a: ang, m: 0, i: +e.target.closest('.plato').dataset.i, id: e.pointerId, ux: 0, t: performance.now() };
  rueda.setPointerCapture(e.pointerId); vel = 0; if (!quieto && !corre) { corre = true; paso(performance.now()); }
});
rueda.addEventListener('pointermove', (e) => {
  if (!agarra || e.pointerId !== agarra.id) return;
  const d = ancho.matches ? -(e.clientY - agarra.y) : e.clientX - agarra.x, t = performance.now();
  agarra.v = (d - agarra.ux) / Math.max(t - agarra.t, 1); agarra.ux = d; agarra.t = t; agarra.m = Math.max(agarra.m, Math.abs(d));
  ang = agarra.a + d / radio * 57.3; if (quieto) pinta();
});
function suelta(e) {
  if (!agarra || e.pointerId !== agarra.id) return; const g = agarra; agarra = null;
  if (g.m < 6) { let d = ((g.i - actual) % N + N) % N; if (d > N / 2) d -= N; if (d) gira(d); else if (e.type === 'pointerup') abre(GIRA[actual]); anda(); return; }
  const empuje = ang + (g.v || 0) * 160 / radio * 57.3;
  let k = Math.round(empuje / PASO); const antes = Math.round(meta / PASO); k = Math.max(antes - 1, Math.min(antes + 1, k));
  meta = k * PASO; muestra(-k); anda();
}
rueda.addEventListener('pointerup', suelta); rueda.addEventListener('pointercancel', suelta);
$('pl-b').onclick = () => { const p = por(GIRA[actual]); agrega(p.id, 1, p.l ? LADO[0] : ''); vuela(platos[actual], foto(p.f, 480, 480)); };
addEventListener('resize', mide); ancho.addEventListener('change', mide); mide(); muestra(0); anda();
const asienta = () => { if (!agarra) { ang = meta; vel = 0; pinta(); } }; // si la pestaña está oculta no hay animación: dejar el plato en su lugar
if (document.hidden) asienta(); document.addEventListener('visibilitychange', asienta); setTimeout(() => { if (Math.abs(ang - meta) > PASO) asienta(); }, 1800);

/* ---------- Menú ---------- */
$('cats').innerHTML = CATS.map((c) => `<a href="#${c.id}">${c.n}</a>`).join('');
const mas = (p) => `<button class="mas" type="button" data-id="${p.id}" aria-label="Agregar ${p.n}">${ic('mas')}</button>`;
$('menu').innerHTML = CATS.map((c) => {
  const [g, ...r] = c.x;
  return `<section class="cat" id="${c.id}"><div class="rev"><h2 class="rot">${c.n}</h2><p>${c.d}</p></div>
  <article class="gran rev"><div class="f"><img loading="lazy" alt="${g.n}" src="${foto(g.f, 900, 675, .8)}" srcset="${foto(g.f, 640, 480, .8)} 640w,${foto(g.f, 1200, 900, .8)} 1200w" sizes="(min-width:900px) 560px, 92vw"></div><button class="abre" type="button" data-ver="${g.id}" aria-label="Ver ${g.n}"></button>
  <div class="t"><h3>${g.n}</h3><p>${g.d}</p><div class="fila"><span class="precio">${L(g.p)}</span>${mas(g)}</div></div></article>
  <div class="lista rev">${r.map((p) => `<article class="it ${p.f ? '' : 'sin'}">${p.f ? `<div class="mini"><img loading="lazy" alt="" src="${foto(p.f, 200, 200)}"></div>` : ''}<div><h3>${p.n}</h3><p>${p.d}</p><div class="precio">${L(p.p)}</div></div><button class="abre" type="button" data-ver="${p.id}" aria-label="Ver ${p.n}"></button>${mas(p)}</article>`).join('')}</div></section>`;
}).join('');
$('menu').addEventListener('click', (e) => {
  const v = e.target.closest('[data-ver]'), m = e.target.closest('.mas');
  if (m) { const p = por(m.dataset.id); if (p.l) return abre(p.id); agrega(p.id); if (p.f) vuela(m.closest('article').querySelector('img'), foto(p.f, 200, 200)); }
  else if (v) abre(v.dataset.ver);
});
const secs = CATS.map((c) => $(c.id)), lig = [...$('cats').children];
let pend = false;
addEventListener('scroll', () => {
  if (pend) return; pend = true;
  requestAnimationFrame(() => {
    pend = false; let k = -1; secs.forEach((s, i) => { if (s.getBoundingClientRect().top < 190) k = i; });
    if ($('fogon').getBoundingClientRect().top < 100) k = -1;
    lig.forEach((a, i) => { const on = i === k; if (on && !a.classList.contains('on')) $('cats').scrollTo({ left: a.offsetLeft - 60, behavior: quieto ? 'auto' : 'smooth' }); a.classList.toggle('on', on); });
  });
}, { passive: true });

/* ---------- Hoja de un plato ---------- */
const cierra = `<button class="cerrar" type="button" data-cierra aria-label="Cerrar">${ic('x')}</button>`;
function abre(id) {
  const p = por(id), d = $('d-plato'); let q = 1;
  d.innerHTML = `${cierra}${p.f ? `<img class="d-foto" alt="${p.n}" src="${foto(p.f, 1000, 800, .85)}">` : ''}<div class="hj" ${p.f ? '' : 'style="padding-top:76px"'}><div><h2 class="rot" id="dp-n">${p.n}</h2><p>${p.d}</p></div>
  ${p.l ? `<fieldset><legend>¿Con qué lo acompaña?</legend>${LADO.map((l, i) => `<label class="rad">${l}<input type="radio" name="lado" value="${l}" ${i ? '' : 'checked'}></label>`).join('')}</fieldset>` : ''}
  <label class="c">¿Algo especial?<input id="dp-o" maxlength="90" placeholder="Ej. sin cebolla"></label>
  <div class="pie"><div class="cant"><button type="button" data-q="-1" aria-label="Quitar uno">${ic('menos')}</button><span id="dp-q">1</span><button type="button" data-q="1" aria-label="Agregar uno">${ic('mas')}</button></div><button class="btn btn-a" type="button" id="dp-b">Agregar · ${L(p.p)}</button></div></div>`;
  d.onclick = (e) => {
    if (e.target === d || e.target.closest('[data-cierra]')) return d.close();
    const b = e.target.closest('[data-q]');
    if (b) { q = Math.max(1, q + +b.dataset.q); $('dp-q').textContent = q; $('dp-b').textContent = `Agregar · ${L(p.p * q)}`; }
    if (e.target.closest('#dp-b')) { agrega(p.id, q, d.querySelector('[name=lado]:checked')?.value || '', $('dp-o').value.trim()); d.close(); }
  };
  d.showModal(); d.scrollTop = 0;
}

/* ---------- Hoja del pedido ---------- */
let modo = MESA ? 'aqui' : guarda.get('modo', 'llevar');
const datos = { nom: guarda.get('nom', ''), mesa: MESA, dir: '' };
const MODOS = { aqui: 'Comer aquí', llevar: 'Para llevar', casa: 'A domicilio' };
function mensaje() {
  const cab = modo === 'aqui' ? `Pedido de la mesa ${datos.mesa || '__'}` : modo === 'casa' ? 'Pedido a domicilio' : 'Pedido para llevar';
  return [`*${cab}*`, ...pedido.map((l) => `• ${l.q} x ${por(l.id).n}${l.lado ? ` (con ${l.lado.toLowerCase()})` : ''}${l.nota ? ` – ${l.nota}` : ''}`), `*Total: ${L(total())}*`, datos.nom && `Nombre: ${datos.nom}`, modo === 'casa' && datos.dir && `Dirección: ${datos.dir}`].filter(Boolean).join('\n');
}
function hoja() {
  const d = $('d-pedido');
  if (!pedido.length) { d.innerHTML = `${cierra}<div class="hj"><h2 class="rot" id="dq-n">Su pedido</h2><p class="vacio">Todavía está vacío. Toque el botón + de cualquier plato para empezar.</p><button class="btn btn-a" type="button" data-cierra>Ver el menú</button></div>`; return; }
  d.innerHTML = `${cierra}<div class="hj"><h2 class="rot" id="dq-n">Su pedido</h2>
  <div>${pedido.map((l, i) => { const p = por(l.id); return `<div class="lin"><div><b>${p.n}</b><small>${[l.lado, esc(l.nota), L(p.p * l.q)].filter(Boolean).join(' · ')}</small></div><div class="cant"><button type="button" data-l="${i}" data-q="-1" aria-label="Quitar un ${p.n}">${ic('menos')}</button><span>${l.q}</span><button type="button" data-l="${i}" data-q="1" aria-label="Agregar un ${p.n}">${ic('mas')}</button></div></div>`; }).join('')}</div>
  <div class="tot"><span>Total</span><span>${L(total())}</span></div>
  <div class="seg" role="group" aria-label="Cómo lo quiere">${Object.entries(MODOS).map(([k, v]) => `<button type="button" data-m="${k}" aria-pressed="${k === modo}">${v}</button>`).join('')}</div>
  ${modo === 'aqui' ? `<label class="c">Número de mesa<input id="q-mesa" inputmode="numeric" maxlength="2" value="${esc(datos.mesa)}"></label>` : ''}
  <label class="c">Su nombre<input id="q-nom" autocomplete="name" value="${esc(datos.nom)}"></label>
  ${modo === 'casa' ? `<label class="c">Colonia y referencia<input id="q-dir" autocomplete="street-address" value="${esc(datos.dir)}"></label>` : ''}
  <div><p style="font-weight:700;margin-bottom:8px">Así le llega el mensaje al restaurante</p><div class="asi" id="q-msg"></div></div>
  <a class="btn btn-a" id="q-env" target="_blank" rel="noopener">${modo === 'aqui' ? 'Enviar a la cocina' : 'Enviar por WhatsApp'}</a></div>`;
  escribe();
}
const escribe = () => { const m = mensaje(); if ($('q-msg')) { $('q-msg').textContent = m.replace(/\*/g, ''); $('q-env').href = 'https://wa.me/?text=' + encodeURIComponent(m); } };
$('d-pedido').addEventListener('input', (e) => { const k = { 'q-nom': 'nom', 'q-mesa': 'mesa', 'q-dir': 'dir' }[e.target.id]; if (k) { datos[k] = e.target.value; if (k === 'nom') guarda.set('nom', datos.nom); escribe(); } });
$('d-pedido').addEventListener('click', (e) => {
  const d = $('d-pedido'); if (e.target === d || e.target.closest('[data-cierra]')) return d.close();
  const b = e.target.closest('[data-l]'), m = e.target.closest('[data-m]');
  if (b) { const l = pedido[b.dataset.l]; l.q += +b.dataset.q; if (l.q < 1) pedido.splice(b.dataset.l, 1); cambia(); hoja(); }
  if (m) { modo = m.dataset.m; guarda.set('modo', modo); hoja(); }
});
const abrePedido = () => { hoja(); $('d-pedido').showModal(); $('d-pedido').scrollTop = 0; };
$('flota').onclick = abrePedido; $('ver').onclick = abrePedido;
cambia();

/* ---------- Horario, con la hora de Honduras ---------- */
const DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'], HOR = [[7, 20], null, [7, 21], [7, 21], [7, 21], [7, 23], [7, 23]];
const ya = new Date(new Date().toLocaleString('en-US', { timeZone: 'America/Tegucigalpa' }));
const hh = (h) => { const e = Math.floor(h), m = h % 1 ? '30' : '00'; return `${e % 12 || 12}:${m} ${e < 12 ? 'am' : 'pm'}`; };
{ const h = HOR[ya.getDay()], n = ya.getHours() + ya.getMinutes() / 60, si = h && n >= h[0] && n < h[1];
  let txt; if (si) txt = `Abierto ahora, hasta las ${hh(h[1])}`; else { let k = h && n < h[0] ? 0 : 1; while (!HOR[(ya.getDay() + k) % 7]) k++; const d = (ya.getDay() + k) % 7; txt = `Cerrado. Abrimos ${k === 0 ? 'hoy' : k === 1 ? 'mañana' : 'el ' + DIAS[d]} a las ${hh(HOR[d][0])}`; }
  $('estado').classList.toggle('no', !si); $('estado').querySelector('span').textContent = MESA ? `Está en la mesa ${MESA}. Pida desde aquí` : txt;
  $('hor').innerHTML = [1, 2, 3, 4, 5, 6, 0].map((d) => `<tr class="${d === ya.getDay() ? 'hoy' : ''}"><th scope="row">${DIAS[d][0].toUpperCase() + DIAS[d].slice(1)}</th><td>${HOR[d] ? HOR[d].map(hh).join(' a ') : 'Cerrado'}</td></tr>`).join(''); }

/* ---------- Reservas ---------- */
const MESAS = [[1, 14, 32, 2, 'r', 'junto al fogón'], [2, 34, 32, 4, 'c', 'junto al fogón'], [3, 54, 32, 2, 'r', 'junto al fogón'], [4, 16, 56, 4, 'c', 'en el salón'], [5, 45, 56, 8, 'g', 'en el salón'], [6, 15, 81, 2, 'r', 'junto a la entrada'], [7, 54, 81, 4, 'c', 'en el salón'], [8, 84, 32, 4, 'r', 'en el patio'], [9, 84, 56, 4, 'r', 'en el patio'], [10, 84, 82, 6, 'g2', 'en el patio']];
const TAM = { r: [12.5, 12.5], c: [14, 14], g: [27, 13], g2: [15, 22] };
const dias = [...Array(10)].map((_, i) => { const d = new Date(ya); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() + i); return d; });
const R = { d: dias.findIndex((d, i) => HOR[d.getDay()] && (i > 0 || ya.getHours() < 18)), h: 19, p: 2, m: null };
const HORAS = [12, 13, 14, 18, 18.5, 19, 19.5, 20, 21];
const ocup = (m) => { let s = 7; for (const c of `${dias[R.d].toDateString()}${R.h}${m}`) s = (s * 33 + c.charCodeAt(0)) % 9973; return s % 10 < 3; };
$('plano').insertAdjacentHTML('beforeend', MESAS.map(([n, x, y, c, t]) => `<button type="button" class="mesa ${t === 'r' ? 'r' : 'c'}" data-m="${n}" style="left:${x}%;top:${y}%;width:${TAM[t][0]}%;height:${TAM[t][1]}%">${n}</button>`).join(''));
function reserva() {
  const fin = HOR[dias[R.d].getDay()][1], pas = (h) => h > fin - 1 || (R.d === 0 && h <= ya.getHours() + 1);
  if (pas(R.h)) R.h = HORAS.find((h) => !pas(h) && h >= 18) ?? HORAS.find((h) => !pas(h)) ?? 19;
  $('dias').innerHTML = dias.map((d, i) => `<button type="button" data-v="${i}" aria-pressed="${i === R.d}" ${HOR[d.getDay()] ? '' : 'disabled'}>${i === 0 ? 'Hoy' : i === 1 ? 'Mañana' : DIAS[d.getDay()].slice(0, 3) + ' ' + d.getDate()}</button>`).join('');
  $('horas').innerHTML = HORAS.map((h) => `<button type="button" data-v="${h}" aria-pressed="${h === R.h}" ${pas(h) ? 'disabled' : ''}>${hh(h)}</button>`).join('');
  $('pers').innerHTML = [1, 2, 3, 4, 5, 6, 7, 8].map((p) => `<button type="button" data-v="${p}" aria-pressed="${p === R.p}" aria-label="${p} personas">${p}</button>`).join('');
  $('plano').querySelectorAll('.mesa').forEach((b) => {
    const m = MESAS[b.dataset.m - 1], no = m[3] < R.p || ocup(m[0]); if (no && R.m === m[0]) R.m = null;
    b.disabled = no; b.setAttribute('aria-pressed', R.m === m[0]); b.setAttribute('aria-label', `Mesa ${m[0]}, para ${m[3]}, ${m[5]}${no ? ', no disponible' : ''}`);
  });
  const d = dias[R.d], m = MESAS[R.m - 1], cu = `${DIAS[d.getDay()]} ${d.getDate()}, ${hh(R.h)}, ${R.p} ${R.p === 1 ? 'persona' : 'personas'}`;
  $('rtxt').textContent = m ? `Mesa ${m[0]}, ${m[5]}. ${cu[0].toUpperCase() + cu.slice(1)}.` : 'Toque una mesa libre en el plano.';
  const nom = $('rnom').value.trim(), b = $('rbtn');
  b.style.display = m ? '' : 'none'; if (m) b.href = 'https://wa.me/?text=' + encodeURIComponent(`Hola, quiero reservar la mesa ${m[0]} (${m[5]}) para el ${cu}.${nom ? ` A nombre de ${nom}.` : ''}`);
}
[['dias', 'd'], ['horas', 'h'], ['pers', 'p']].forEach(([id, k]) => $(id).addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; const x = $(id).scrollLeft; R[k] = +b.dataset.v; reserva(); $(id).scrollLeft = x; }));
$('plano').addEventListener('click', (e) => { const b = e.target.closest('.mesa'); if (b) { R.m = +b.dataset.m; reserva(); } });
$('rnom').addEventListener('input', reserva); reserva();

new IntersectionObserver(([e]) => $('flota').classList.toggle('tapa', e.isIntersecting), { rootMargin: '-45% 0px -45% 0px' }).observe($('reservar'));

/* ---------- Brasas ---------- */
{ const c = $('brasas'), x = c.getContext('2d'); let ve = false, on = false, W, H, P = [];
  const nace = (y) => ({ x: Math.random() * W, y: y ?? H + 10, r: .7 + Math.random() * 2, v: 26 + Math.random() * 70, f: Math.random() * 6.3, a: .4 + Math.random() * .6 });
  const tam = () => { const e = Math.min(devicePixelRatio, 2); W = c.clientWidth; H = c.clientHeight; c.width = W * e; c.height = H * e; x.setTransform(e, 0, 0, e, 0, 0); P = [...Array(Math.min(60, W / 9 | 0))].map(() => nace(Math.random() * H)); };
  let u = 0; const f = (t) => { if (!ve) { on = false; return; } const dt = Math.min((t - u) / 1000, .05); u = t; x.clearRect(0, 0, W, H);
    P.forEach((p, i) => { p.y -= p.v * dt; p.x += Math.sin(t / 700 + p.f) * 16 * dt; if (p.y < -10) P[i] = nace(); const k = p.a * Math.min(1, p.y / (H * .55)); x.globalAlpha = Math.max(0, k * (.7 + .3 * Math.sin(t / 130 + p.f))); x.fillStyle = p.r > 1.7 ? '#ffd08a' : '#ff8a3c'; x.beginPath(); x.arc(p.x, p.y, p.r, 0, 6.3); x.fill(); });
    requestAnimationFrame(f); };
  if (!quieto) { new ResizeObserver(tam).observe(c); new IntersectionObserver(([e]) => { ve = e.isIntersecting; if (ve && !on) { on = true; u = performance.now(); requestAnimationFrame(f); } }).observe(c); } }

/* ---------- Aparecer al bajar ---------- */
const rev = document.querySelectorAll('.rev'), todo = () => rev.forEach((e) => e.classList.add('is'));
if (!('IntersectionObserver' in window)) todo();
else { const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('is'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' }); rev.forEach((e) => io.observe(e)); }
addEventListener('beforeprint', todo);
})();
