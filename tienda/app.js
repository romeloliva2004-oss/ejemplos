(() => {
const $ = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const L = (n) => 'L ' + Math.round(n).toLocaleString('es-HN');
const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
const ic = (n) => `<svg class="ic" aria-hidden="true"><use href="#i-${n}"/></svg>`;
const suyo = (new URLSearchParams(location.search).get('n') || '').trim().slice(0, 34);
if (suyo) { document.querySelectorAll('[data-marca]').forEach((e) => (e.textContent = suyo)); document.title = suyo; }
const guarda = { get(k, d) { try { return JSON.parse(localStorage.getItem('buga-' + k)) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem('buga-' + k, JSON.stringify(v)); } catch {} } };

/* ---------- Ropa: aquí se cambian prendas, precios y tallas ----------
   v = colores de la prenda: [nombre, muestra, foto, tallas que hay]
   g = tipo de prenda. fp = qué parte de la foto se muestra (x, y, acercamiento). otra = otra foto de la misma prenda. */
const F = {
  rosa: '1789110520630-71658af7ba7d', naranja: '1789110521321-5884d515be75', morada: '1789111161316-1cf7e753b4ad', mostaza: '1789110520778-cdfb405c611e', negra: '1789110854055-fc924935fd09', blanca: '1789110854086-fd55cb767e94',
  tirantes: '1789110854820-d8f1a772bfcd', encaje: '1789110520528-84b6a0b99400', rayas: '1789110853752-17180c702275', croche: '1789110520784-3845cb0d0694',
  lino1: '1789110520143-9f54f069b43f', lino2: '1789110520148-bb52ba37759b', pesc1: '1789110520410-4fce7246f844', pesc2: '1789110520406-ebee1a8b4f23', pesc3: '1789111161026-1763989e210c',
  cargo1: '1789110520465-efc5ff05c95e', cargo2: '1789110520495-8f1b8545c0ff', jog1: '1789110853628-7453b31f5ef1', jog2: '1789110853665-11a03e391f04',
  ancho1: '1789110520665-f07353f0afbe', ancho2: '1789110520223-57e0438ff94a', ancho3: '1789110854083-ae8c8ad4086f', ancho4: '1789110520755-058df30bf9cb',
  jeans: '1789110520732-77b1e55c32ea', lazo1: '1789110854221-8ba3cd597c2d', lazo2: '1789110854236-8de32351d62a', recto: '1789110854331-6d3cabfef781', cincho: '1789110519976-ea1f044db897', lineas: '1789110854083-e4752bded644',
  sflor: '1789110520012-1f1f9d89961c', spalma: '1789110520133-ddb34c63f49c', sgirasol: '1789110854828-4c7f0292f16f', smezcla: '1789110519827-05438641815b', falda: '1789111161052-fa79455e89e9',
  camisero: '1789110853872-f416085557fa', camisero2: '1789110853833-bc1a883da2d6', lunares: '1789110854238-ca55b1a3559c', flores: '1789110854094-ed530516a6d1', vlino: '1789110520302-3df8ce0410f0', vmezcla: '1789110853330-c31c1e0b4216', negro: '1789110853239-56a3f1f2142e',
  sandalia: '1789110519500-00ec76088f81', bolso: '1789110854729-1753396f6528',
};
const TALLAS = ['S', 'M', 'L', 'XL'];
const CATS = { blusas: 'Blusas', pantalones: 'Pantalones', shorts: 'Shorts y faldas', vestidos: 'Vestidos', extras: 'Zapatos y bolsos' };
const ROPA = [
  { id: 'ancho', g: 'pantalones', n: 'Pantalón ancho estampado', d: 'Fresco y suelto, con elástico en la cintura. Cae hasta el tobillo.', p: 460, gr: 1, fp: [.39, .4, 1.12], v: [['Palmeras', '#b5533f', 'ancho1', 'S M L XL'], ['Flores', '#d9b7ae', 'ancho2', 'S M L'], ['Ramas', '#93a596', 'ancho3', 'M L XL'], ['Negro', '#25262b', 'ancho4', 'S M L XL']] },
  { id: 'corta', g: 'blusas', n: 'Camiseta corta', d: 'Algodón con elastano. Llega justo a la cintura.', p: 190, v: [['Naranja', '#f1512a', 'naranja', 'S M L XL']] },
  { id: 'lazo', g: 'pantalones', n: 'Jeans de lazo', d: 'Mezclilla liviana, pierna recta y lazo en la cintura.', p: 520, v: [['Azul oscuro', '#2f4469', 'lazo2', 'S M L XL'], ['Azul claro', '#86a9d1', 'lazo1', 'M L']] },
  { id: 'ancha', g: 'blusas', n: 'Camiseta ancha', d: 'Hombro caído y largo hasta la cadera. Se usa suelta o amarrada.', p: 280, v: [['Mostaza', '#dcaa2c', 'mostaza', 'S M L XL'], ['Negra', '#17171a', 'negra', 'S M L XL'], ['Blanca', '#f6f5f8', 'blanca', 'S L XL']] },
  { id: 'canale', g: 'blusas', n: 'Blusa de canalé', d: 'Tejido con textura, manga corta y largo a la cintura.', p: 260, v: [['Morada', '#8d6bb8', 'morada', 'M L XL']] },
  { id: 'camisero', g: 'vestidos', n: 'Vestido camisero', d: 'Con cuello, botones y lazo para marcar la cintura. Tiene bolsas.', p: 620, gr: 1, otra: 'camisero2', v: [['Terracota', '#cf4a3c', 'camisero', 'S M L XL']] },
  { id: 'cargo', g: 'pantalones', n: 'Jogger cargo', d: 'Bolsas a los lados, cordón y puño en el tobillo.', p: 450, v: [['Lila', '#9d8fc0', 'cargo1', 'S M L'], ['Rosado viejo', '#c58a8c', 'cargo2', 'S M L XL']] },
  { id: 'tank', g: 'blusas', n: 'Top de canalé', d: 'Sin mangas, cuello alto y espalda deportiva.', p: 220, v: [['Rosado', '#ff6b93', 'rosa', 'S M L']] },
  { id: 'vlino', g: 'vestidos', n: 'Vestido de lino', d: 'Corto y fresco, con cinturón trenzado incluido.', p: 590, v: [['Crudo', '#efe9dd', 'vlino', 'S M L']] },
  { id: 'sflor', g: 'shorts', n: 'Short de florcitas', d: 'Tela suave con elástico y cordón.', p: 250, fp: [.5, .2, 1.45], v: [['Rojo', '#d8323a', 'sflor', 'S L XL']] },
  { id: 'lino', g: 'pantalones', n: 'Pantalón de lino', d: 'Cintura con cordón, bolsas y pierna que se afina abajo.', p: 440, v: [['Mostaza', '#dba12f', 'lino1', 'S M L XL'], ['Café', '#5a432f', 'lino2', 'M L XL']] },
  { id: 'croche', g: 'blusas', n: 'Blusa de croché', d: 'Tejido elástico con vuelitos en la manga.', p: 320, fp: [.5, .52, 1.3], v: [['Lila', '#a893c4', 'croche', 'S M L']] },
  { id: 'lunares', g: 'vestidos', n: 'Vestido de manchas', d: 'Cruzado al frente, con vuelo y largo a la pantorrilla.', p: 680, gr: 1, v: [['Blanco y negro', '#e9e7e4', 'lunares', 'S M L XL']] },
  { id: 'cincho', g: 'pantalones', n: 'Pantalón con cincho', d: 'Corte entallado y tobillo libre. El cincho café va incluido.', p: 480, v: [['Amarillo', '#f0cc52', 'cincho', 'S M L']] },
  { id: 'encaje', g: 'blusas', n: 'Blusa con hombro de encaje', d: 'Algodón blanco con vuelo bordado en el hombro.', p: 310, v: [['Blanca', '#f8f7f5', 'encaje', 'S L XL']] },
  { id: 'spalma', g: 'shorts', n: 'Short de palmeras', d: 'Para la playa o la casa. Elástico atrás y bolsas.', p: 270, fp: [.5, .66, 1.45], v: [['Azul', '#4f74c4', 'spalma', 'S M L']] },
  { id: 'jogger', g: 'pantalones', n: 'Jogger de cordón', d: 'Algodón afelpado por dentro, con puño en el tobillo.', p: 390, v: [['Celeste', '#a5e4e2', 'jog2', 'S M L'], ['Crema', '#ecd9c8', 'jog1', 'M L XL']] },
  { id: 'flores', g: 'vestidos', n: 'Enterizo corto de flores', d: 'Tirantes ajustables y short por dentro.', p: 540, v: [['Rojo y negro', '#c0323e', 'flores', 'S L']] },
  { id: 'jeans', g: 'pantalones', n: 'Jeans rotos', d: 'Tiro alto, entallados y con elastano.', p: 550, v: [['Azul', '#5a7396', 'jeans', 'S L']] },
  { id: 'rayas', g: 'blusas', n: 'Blusa de rayas', d: 'Manga con vuelito. Va bien por dentro o por fuera.', p: 270, fp: [.52, .3, 1.5], v: [['Blanco y negro', '#dcdcdc', 'rayas', 'S M']] },
  { id: 'pescador', g: 'pantalones', n: 'Pantalón pescador', d: 'Pierna ancha a media pantorrilla, con cordón.', p: 420, v: [['Menta', '#b5d3c5', 'pesc1', 'S M L XL'], ['Malva', '#c9adb6', 'pesc2', 'S M'], ['Rosado', '#e59a9d', 'pesc3', 'M L XL']] },
  { id: 'sgirasol', g: 'shorts', n: 'Short de cintura alta', d: 'Cintura con vuelo y dobladillo. Color girasol.', p: 260, fp: [.5, .66, 1.35], v: [['Girasol', '#f5a91c', 'sgirasol', 'S M L']] },
  { id: 'vmezcla', g: 'vestidos', n: 'Vestido de mezclilla', d: 'Hombros descubiertos con vuelo y corte recto.', p: 570, fp: [.5, .3, 1.2], v: [['Azul', '#6f93c4', 'vmezcla', 'S M L']] },
  { id: 'sandalia', g: 'extras', n: 'Sandalia plateada', d: 'Tacón de 10 cm con tres tiras y cierre atrás.', p: 780, num: ['35', '36', '37', '38', '39'], v: [['Plateada', '#c9ccd1', 'sandalia', '35 36 37 39']] },
  { id: 'tirantes', g: 'blusas', n: 'Blusa de tirantes', d: 'Botones de metal y orilla ondulada.', p: 290, v: [['Blanca', '#f8f7f5', 'tirantes', 'S L XL']] },
  { id: 'recto', g: 'pantalones', n: 'Pantalón recto', d: 'Tiro alto y pierna recta, para salir u oficina.', p: 470, v: [['Rojo', '#c9423d', 'recto', 'S M L XL']] },
  { id: 'smezcla', g: 'shorts', n: 'Short de mezclilla', d: 'Con lazo de la misma tela y ruedo doblado.', p: 340, fp: [.5, .2, 1.4], v: [['Azul', '#557ba6', 'smezcla', 'S M L XL']] },
  { id: 'negro', g: 'vestidos', n: 'Vestido negro de tirantes', d: 'Ajustado, de canalé y largo a la rodilla.', p: 480, fp: [.5, .36, 1.2], v: [['Negro', '#17171a', 'negro', 'S M L XL']] },
  { id: 'lineas', g: 'pantalones', n: 'Pantalón de rayas', d: 'Muy ancho y fresco, de cintura alta.', p: 440, v: [['Blanco y negro', '#e6e6e6', 'lineas', 'S L']] },
  { id: 'falda', g: 'shorts', n: 'Minifalda blanca', d: 'Mezclilla blanca con cincho de hebilla.', p: 340, fp: [.5, .2, 1.4], v: [['Blanca', '#f8f7f5', 'falda', 'L XL']] },
  { id: 'bolso', g: 'extras', n: 'Bolsito de cadena', d: 'Cierre arriba y cadena para llevarlo cruzado.', p: 350, num: ['Única'], fp: [.42, .62, 1.35], v: [['Escamas', '#8b8b8b', 'bolso', 'Única']] },
];
const por = (id) => ROPA.find((p) => p.id === id), hay = (v, t) => v[3].split(' ').includes(t);
const url = (k, w, r = 1.5, fp = [.5, .5, 1]) => `https://images.unsplash.com/photo-${F[k]}?auto=format&q=72&fit=crop&crop=focalpoint&fp-x=${fp[0]}&fp-y=${fp[1]}&fp-z=${fp[2]}&w=${w}&h=${Math.round(w * r)}`;

/* ---------- Mi talla: una arriba y otra abajo ---------- */
let mi = guarda.get('talla', null);
const LADO = { blusas: 'a', pantalones: 'b', shorts: 'b' };
const suya = (p) => { if (!mi || p.num) return null; if (LADO[p.g]) return mi[LADO[p.g]]; return TALLAS[Math.max(TALLAS.indexOf(mi.a), TALLAS.indexOf(mi.b))]; };
const leq = (p) => { const t = suya(p); return !t || p.v.some((v) => hay(v, t)); };
const botones = (caja) => { caja.innerHTML = TALLAS.map((t) => `<button type="button" data-t="${t}" aria-pressed="${!!mi && mi.a === t && mi.b === t}">${t}</button>`).join(''); };
function ponTalla(a, b = a) { mi = a ? { a, b } : null; guarda.set('talla', mi); conjunto(); mudar(catalogo); }
/* Fundido propio y no startViewTransition: esa bloquea los toques mientras anima */
function mudar(f) { f(); if (!quieto) $('rejilla').animate([{ opacity: .3 }, { opacity: 1 }], { duration: 280, easing: 'ease-out' }); }

/* ---------- Carrito ---------- */
let carro = guarda.get('carro', []).filter((l) => por(l.id)?.v[l.c]);
const cuantos = () => carro.reduce((a, l) => a + l.q, 0), suma = () => carro.reduce((a, l) => a + l.q * por(l.id).p, 0);
function agrega(id, c, t) { const l = carro.find((x) => x.id === id && x.c === c && x.t === t); if (l) l.q++; else carro.push({ id, c, t, q: 1 }); cambia(); }
function cambia() {
  guarda.set('carro', carro); const n = cuantos();
  document.querySelectorAll('[data-cuantos]').forEach((e) => (e.textContent = n));
  $('flota').classList.toggle('on', n > 0); $('fl-n').textContent = `Ver carrito (${n})`; $('fl-t').textContent = L(suma());
}
function vuela(img) {
  if (quieto || !img) return; const meta = $('flota').classList.contains('tapa') ? document.querySelector('.car') : $('flota'), a = img.getBoundingClientRect(), v = meta.getBoundingClientRect(), g = img.cloneNode(); g.removeAttribute('style');
  const w = Math.min(a.width, 260), h = w * 1.4, x = a.left + (a.width - w) / 2, y = a.top + (a.height - h) / 2; const cs = g.style;
  Object.assign(cs, { position: 'fixed', left: x + 'px', top: y + 'px', width: w + 'px', height: h + 'px', objectFit: 'cover', zIndex: 40, pointerEvents: 'none', borderRadius: '10px' }); document.body.append(g);
  const dx = v.left + v.width / 2 - x - w / 2, dy = (meta === $('flota') ? innerHeight - 44 : v.top + v.height / 2) - y - h / 2;
  g.animate([{ transform: 'none' }, { transform: `translate(${dx * .4}px,${dy * .2 - 30}px) scale(.55) rotate(-5deg)`, offset: .45 }, { transform: `translate(${dx}px,${dy}px) scale(.08) rotate(6deg)`, opacity: .5 }], { duration: 640, easing: 'cubic-bezier(.45,0,.3,1)' }).finished.finally(() => { g.remove(); meta.animate([{ scale: 1 }, { scale: meta === $('flota') ? 1.05 : 1.3 }, { scale: 1 }], { duration: 300 }); });
}

/* ---------- Probador: un álbum partido en dos ----------
   z = tamaño de la foto en la hoja, x = centro del cuerpo, y = altura de la cintura. col = color de la portada con esa blusa. */
const ROSA = ['#ff7fa8', 0], ARRIBA = [
  { id: 'tank', c: 0, z: .84, x: .475, y: .73, col: ROSA }, { id: 'corta', c: 0, z: .84, x: .5, y: .71, col: ['#ff7348', 0] },
  { id: 'canale', c: 0, z: .86, x: .5, y: .78, col: ['#ad90da', 0] }, { id: 'ancha', c: 0, z: .66, x: .5, y: .945, col: ['#f0bd3a', 0] },
  { id: 'ancha', c: 2, z: .7, x: .49, y: .87, col: ['#c8175d', 1] }, { id: 'tirantes', c: 0, z: .84, x: .5, y: .735, col: ['#8fcdea', 0] }, { id: 'ancha', c: 1, z: .64, x: .47, y: .95, col: ['#201a1d', 1] } ];
const ABAJO = [
  { id: 'ancho', c: 0, x: .39, y: .075 }, { id: 'lazo', c: 0, x: .53, y: .05 }, { id: 'cargo', c: 0, x: .53, y: .05 }, { id: 'lino', c: 0, x: .5, y: .035 }, { id: 'jogger', c: 0, x: .49, y: .05 },
  { id: 'ancho', c: 1, x: .41, y: .04 }, { id: 'jeans', c: 0, x: .5, y: .045 }, { id: 'recto', c: 0, x: .52, y: .045 }, { id: 'pescador', c: 0, x: .52, y: .045 }, { id: 'lazo', c: 1, x: .5, y: .045 } ];
const srcH = (o) => url(por(o.id).v[o.c][2], 720);
function Libro(caja, lista, dice) {
  let i = 0, an = null, fin = null;
  caja.innerHTML = `<div class="hojas" tabindex="-1"></div><span class="aro" style="top:22%"></span><span class="aro" style="top:72%"></span><button class="gira a" type="button" aria-label="${dice} anterior">${ic('izq')}</button><button class="gira s" type="button" aria-label="${dice} siguiente">${ic('der')}</button>`;
  const pila = caja.firstChild, N = lista.length, mod = (k) => (k % N + N) % N;
  const hoja = (k) => { const o = lista[k], p = por(o.id), d = document.createElement('div'); d.className = 'hoja'; d.innerHTML = `<img alt="${p.n}, ${p.v[o.c][0].toLowerCase()}" src="${srcH(o)}" style="--z:${o.z || 1.2};--x:${o.x};--y:${o.y}" draggable="false"><i></i>`; return d; };
  const carga = () => [1, -1].forEach((d) => { new Image().src = srcH(lista[mod(i + d)]); });
  const termina = () => { if (an) { const a = an, f = fin; an = fin = null; a.forEach((x) => x.cancel()); f(); } };
  const PASA = [{ transform: 'rotateY(0deg)', opacity: 1 }, { transform: 'rotateY(-96deg)', opacity: 1, offset: .82 }, { transform: 'rotateY(-118deg)', opacity: 0 }];
  /* d = 1 pasa la hoja de encima; d = -1 la trae de vuelta */
  function prepara(d) {
    termina(); const k = mod(i + d), vieja = pila.lastElementChild, nueva = hoja(k), op = { duration: 640, easing: 'cubic-bezier(.5,.05,.25,1)', fill: 'both', direction: d > 0 ? 'normal' : 'reverse' };
    if (d > 0) pila.prepend(nueva); else pila.append(nueva);
    const mueve = d > 0 ? vieja : nueva, queda = d > 0 ? nueva : vieja;
    an = [mueve.animate(PASA, op), queda.lastElementChild.animate([{ opacity: .34 }, { opacity: 0 }], op)];
    fin = () => vieja.remove(); const estos = an;
    return { k, estos, nueva, vieja };
  }
  const acaba = (r) => { r.estos[0].onfinish = () => { if (an === r.estos) termina(); }; };
  function ir(d) { if (quieto) { i = mod(i + d); pila.replaceChildren(hoja(i)); carga(); return conjunto(); } const r = prepara(d); i = r.k; acaba(r); carga(); conjunto(); }
  let g = null;
  pila.addEventListener('pointerdown', (e) => { if (e.button) return; g = { x: e.clientX, id: e.pointerId, t: performance.now() }; pila.setPointerCapture(e.pointerId); });
  pila.addEventListener('pointermove', (e) => {
    if (!g || e.pointerId !== g.id) return; const dx = e.clientX - g.x;
    if (!g.r && !quieto && Math.abs(dx) > 8) { g.d = dx < 0 ? 1 : -1; g.r = prepara(g.d); g.r.estos.forEach((a) => { a.pause(); a.effect.updateTiming({ easing: 'linear' }); }); }
    if (g.r) { g.k = Math.max(0, Math.min(.98, -dx * g.d / pila.clientWidth)); g.r.estos.forEach((a) => (a.currentTime = g.k * 640)); }
  });
  const suelta = (e) => {
    if (!g || e.pointerId !== g.id) return; const q = g; g = null; const dx = e.clientX - q.x;
    if (!q.r) { if (Math.abs(dx) > 30) ir(dx < 0 ? 1 : -1); else if (e.type === 'pointerup') abre(lista[i].id, lista[i].c); return; }
    const si = e.type === 'pointerup' && (q.k > .32 || (q.k > .06 && performance.now() - q.t < 260));
    if (si) { i = q.r.k; acaba(q.r); q.r.estos.forEach((a) => a.play()); carga(); conjunto(); }
    else { fin = () => q.r.nueva.remove(); acaba(q.r); q.r.estos.forEach((a) => a.reverse()); if (!q.k) termina(); }
  };
  pila.addEventListener('pointerup', suelta); pila.addEventListener('pointercancel', suelta);
  const [ba, bs] = caja.querySelectorAll('.gira'); ba.onclick = () => ir(-1); bs.onclick = () => ir(1);
  caja.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight') { e.preventDefault(); ir(1); } if (e.key === 'ArrowLeft') { e.preventDefault(); ir(-1); } });
  pila.append(hoja(0)); carga();
  return { ir, get es() { return lista[i]; }, foto: () => pila.lastElementChild.firstChild, pon(id, c) { const k = lista.findIndex((o) => o.id === id && (c == null || o.c === c)); if (k < 0) return false; termina(); i = k; pila.replaceChildren(hoja(k)); carga(); conjunto(); return true; } };
}
let arr, aba;
const partes = () => [[arr.es, mi?.a], [aba.es, mi?.b]].map(([o, t]) => { const p = por(o.id); return { o, p, v: p.v[o.c], t, si: !t || hay(p.v[o.c], t) }; });
function conjunto() {
  if (!arr || !aba) return; const ps = partes(), [col, claro] = arr.es.col, r = document.querySelector('.probador').style;
  r.setProperty('--fondo', col); r.setProperty('--sobre', claro ? '#fff' : '#3a0a22'); r.setProperty('--bot', claro ? '#fff' : '#3a0a22'); r.setProperty('--botx', claro ? '#3a0a22' : '#fff');
  document.querySelector('meta[name=theme-color]').content = col;
  $('dos').innerHTML = ps.map((x) => `<div><span class="${x.si ? '' : 'no'}">${x.p.n} <small>${x.v[0].toLowerCase()}</small></span><span>${x.si ? L(x.p.p) : `No hay en ${x.t}`}</span></div>`).join('');
  botones($('h-tallas')); const b = $('h-btn'), ok = ps.filter((x) => x.si), t = L(ok.reduce((a, x) => a + x.p.p, 0));
  b.disabled = !mi || !ok.length;
  b.textContent = !mi ? 'Escoja su talla' : ok.length === 2 ? `Agregar el conjunto · ${t}` : ok.length ? `Agregar solo ${ok[0].o === arr.es ? 'lo de arriba' : 'lo de abajo'} · ${t}` : `No hay en ${mi.a}. Pase la hoja`;
}
arr = Libro($('arr'), ARRIBA, 'Prenda de arriba'); aba = Libro($('aba'), ABAJO, 'Prenda de abajo');
$('h-tallas').onclick = (e) => { const b = e.target.closest('[data-t]'); if (b) { ponTalla(b.dataset.t); $('h-tallas').querySelector(`[data-t="${b.dataset.t}"]`).focus({ preventScroll: true }); } };
$('h-btn').onclick = () => { partes().filter((x) => x.si).forEach((x) => { agrega(x.o.id, x.o.c, x.t); vuela((x.o === arr.es ? arr : aba).foto()); }); };
new IntersectionObserver(([e]) => $('flota').classList.toggle('tapa', e.isIntersecting)).observe($('h-btn')); // no tapar el botón del probador
/* Al abrir pasa una hoja sola, para que se entienda que se mueven */
if (!quieto) { let toco = false; $('album').addEventListener('pointerdown', () => (toco = true), { once: true }); setTimeout(() => { if (!toco && !document.hidden && scrollY < 200) aba.ir(1); }, 1500); }

/* ---------- Catálogo ---------- */
let cat = 'todo'; const vista = {}; // color escogido de cada prenda
$('cats').innerHTML = [['todo', 'Todo'], ...Object.entries(CATS)].map(([k, n]) => `<button type="button" data-c="${k}">${n}</button>`).join('');
const colorDe = (p) => { const t = suya(p), c = vista[p.id] ?? 0; return t && !hay(p.v[c], t) ? Math.max(0, p.v.findIndex((v) => hay(v, t))) : c; };
function catalogo() {
  const l = ROPA.filter((p) => (cat === 'todo' || p.g === cat) && leq(p));
  $('cats').querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.c === cat)); botones($('f-tallas'));
  const en = mi ? (mi.a === mi.b ? ` en talla ${mi.a}` : `, ${mi.a} de arriba y ${mi.b} de abajo`) : '';
  $('hay').innerHTML = `${l.length} ${l.length === 1 ? 'prenda' : 'prendas'}${en}${mi ? ' <button class="lig" type="button" id="todas">Ver todas las tallas</button>' : ''}`; if (mi) $('todas').onclick = () => ponTalla(null);
  $('rejilla').innerHTML = l.map((p, i) => {
    const c = colorDe(p), v = p.v[c], t = suya(p), g = p.gr, r = g ? 1.12 : 1.5, u = (w) => url(v[2], w, r, p.fp || (g ? [.5, .42, 1] : undefined));
    return `<article class="pr${g ? ' gr' : ''}"><div class="f"><img ${i > 3 ? 'loading="lazy"' : ''} alt="${p.n}, ${v[0].toLowerCase()}" src="${u(440)}" srcset="${u(300)} 300w,${u(440)} 440w,${u(700)} 700w,${u(1000)} 1000w" sizes="${g ? '(min-width:1000px) 640px, 94vw' : '(min-width:1000px) 310px, 46vw'}">${p.v.length > 1 ? `<div class="cols" aria-hidden="true">${p.v.map((x) => `<i style="background:${x[1]}"></i>`).join('')}</div>` : ''}</div>
    <h3>${p.n}</h3><button class="abre" type="button" data-ver="${p.id}" aria-label="Ver ${p.n}"></button><div class="pie"><span class="pre">${L(p.p)}</span><button class="mas" type="button" data-mas="${p.id}" aria-label="${t ? `Agregar ${p.n} en talla ${t}` : `Escoger talla de ${p.n}`}">${ic('mas')}${t || (p.num?.length === 1 ? 'Agregar' : 'Talla')}</button></div></article>`;
  }).join('') || '<p class="nada">En esta talla no hay de este tipo. Pruebe con otra talla o vea todas.</p>';
}
$('cats').onclick = (e) => { const b = e.target.closest('[data-c]'); if (!b) return; cat = b.dataset.c; mudar(catalogo); sube(); b.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'auto' }); };
const sube = () => { const y = $('rejilla').getBoundingClientRect().top + scrollY - document.querySelector('.barra').offsetHeight; if (scrollY > y) scrollTo({ top: y, behavior: 'auto' }); };
$('f-tallas').onclick = (e) => { const b = e.target.closest('[data-t]'); if (!b) return; const ya = b.getAttribute('aria-pressed') === 'true'; ponTalla(ya ? null : b.dataset.t); sube(); $('f-tallas').querySelector(`[data-t="${b.dataset.t}"]`).focus({ preventScroll: true }); };
$('rejilla').onclick = (e) => {
  const v = e.target.closest('[data-ver]'), m = e.target.closest('[data-mas]'); if (v) return abre(v.dataset.ver); if (!m) return;
  const p = por(m.dataset.mas), t = suya(p) || (p.num?.length === 1 ? p.num[0] : null); if (!t) return abre(p.id);
  agrega(p.id, colorDe(p), t); vuela(m.closest('article').querySelector('img'));
};

/* ---------- Hoja de una prenda ---------- */
const cierra = `<button class="cerrar" type="button" data-cierra aria-label="Cerrar">${ic('x')}</button>`;
function abre(id, c0) {
  const p = por(id), d = $('d-prenda'), ts = p.num || TALLAS; let c = c0 ?? colorDe(p), t = suya(p) || (ts.length === 1 ? ts[0] : null), foto = null;
  const enLibro = () => [...ARRIBA, ...ABAJO].some((o) => o.id === id);
  function pinta() {
    const v = p.v[c]; if (t && !hay(v, t)) t = null; const fotos = [v[2], p.otra].filter(Boolean); foto = fotos.includes(foto) ? foto : v[2];
    d.innerHTML = `${cierra}<div class="caja"><div class="izq"><div class="zoom" id="dp-z"><img alt="${p.n}, ${v[0].toLowerCase()}" src="${url(foto, 900)}" srcset="${url(foto, 600)} 600w,${url(foto, 900)} 900w,${url(foto, 1400)} 1400w" sizes="(min-width:900px) 520px, 100vw"></div><div class="minis">${fotos.length > 1 ? fotos.map((f, i) => `<button type="button" data-f="${f}" aria-pressed="${f === foto}" aria-label="${i ? 'De espalda' : 'De frente'}"><img alt="" src="${url(f, 140, 1.33)}"></button>`).join('') : ''}</div></div>
    <div class="hj"><div><h2 id="dp-n">${p.n}</h2><p class="d">${p.d}</p><div class="pre">${L(p.p)}</div></div>
    ${p.v.length > 1 ? `<div><div class="et">Color</div><div class="colores" role="group" aria-label="Color">${p.v.map((x, i) => `<button type="button" data-v="${i}" aria-pressed="${i === c}"><i style="background:${x[1]}"></i>${x[0]}</button>`).join('')}</div></div>` : ''}
    <div><div class="et">Talla ${ts.some((x) => !hay(v, x)) ? '<span>las tachadas se agotaron</span>' : ''}</div><div class="tallas" role="group" aria-label="Talla">${ts.map((x) => `<button type="button" data-t="${x}" aria-pressed="${x === t}" ${hay(v, x) ? '' : 'disabled'}>${x}</button>`).join('')}</div></div>
    <button class="btn" type="button" id="dp-b" ${t ? '' : 'disabled'}>${t ? `Agregar al carrito · ${L(p.p)}` : 'Escoja una talla'}</button>
    ${enLibro() ? '<button class="lig" type="button" id="dp-c">Combinarla en el probador</button>' : p.num ? '' : '<button class="lig" type="button" id="dp-m">No sé mi talla</button>'}</div></div>`;
  }
  d.onclick = (e) => {
    if (e.target === d || e.target.closest('[data-cierra]')) return d.close(); const b = (s) => e.target.closest(s); let x, sc = d.scrollTop;
    if ((x = b('[data-v]'))) { c = vista[id] = +x.dataset.v; foto = null; pinta(); d.scrollTop = sc; d.querySelector(`[data-v="${c}"]`).focus({ preventScroll: true }); }
    else if ((x = b('[data-t]'))) { t = x.dataset.t; pinta(); d.scrollTop = sc; d.querySelector(`[data-t="${t}"]`).focus({ preventScroll: true }); }
    else if ((x = b('[data-f]'))) { foto = x.dataset.f; pinta(); d.scrollTop = sc; }
    else if ((x = b('#dp-z'))) { const r = x.getBoundingClientRect(); x.style.setProperty('--ox', (e.clientX - r.left) / r.width * 100 + '%'); x.style.setProperty('--oy', (e.clientY - r.top) / r.height * 100 + '%'); x.classList.toggle('z'); }
    else if (b('#dp-b')) { agrega(id, c, t); d.close(); catalogo(); abreCarro(); }
    else if (b('#dp-m')) { d.close(); $('talla').scrollIntoView(); }
    else if (b('#dp-c')) { d.close(); (arr.pon(id, c) || aba.pon(id, c) || arr.pon(id) || aba.pon(id)); scrollTo({ top: 0 }); }
  };
  pinta(); d.showModal(); d.scrollTop = 0;
}

/* ---------- Carrito ---------- */
const ENV = { tienda: ['Recoger en tienda', 0, 'Lista el mismo día'], chol: ['Choluteca', 50, 'Llega el mismo día si pide antes de las 3'], pais: ['Resto del país', 120, 'Llega en uno o dos días por encomienda'] };
const PAGO = { trans: 'Transferencia', recibir: 'Al recibir' };
const S = { env: guarda.get('env', 'chol'), pago: 'trans', nom: guarda.get('nom', ''), dir: '' };
const mensaje = () => ['*Pedido de ropa*', ...carro.map((l) => { const p = por(l.id); return `• ${l.q} x ${p.n}, ${p.v[l.c][0].toLowerCase()}, talla ${l.t.toLowerCase() === 'única' ? 'única' : l.t} – ${L(p.p * l.q)}`; }), `Entrega: ${ENV[S.env][0]}${ENV[S.env][1] ? ` (${L(ENV[S.env][1])})` : ''}`, `*Total: ${L(suma() + ENV[S.env][1])}*`, `Pago: ${PAGO[S.pago].toLowerCase()}`, S.nom && `Nombre: ${S.nom}`, S.env !== 'tienda' && S.dir && `Dirección: ${S.dir}`].filter(Boolean).join('\n');
function pintaCarro() {
  const d = $('d-carrito');
  if (!carro.length) { d.innerHTML = `${cierra}<div class="hj"><h2 id="dc-n">Su carrito</h2><p>Todavía está vacío. Arme un conjunto o agregue una prenda del catálogo.</p><button class="btn" type="button" data-cierra>Ver la ropa</button></div>`; return; }
  const e = ENV[S.env];
  d.innerHTML = `${cierra}<div class="hj"><h2 id="dc-n">Su carrito</h2><div>${carro.map((l, i) => { const p = por(l.id), v = p.v[l.c]; return `<div class="lin"><img alt="" src="${url(v[2], 140, 1.33, p.fp)}"><div><b>${p.n}</b><small>${v[0]}, talla ${l.t}</small><small>${L(p.p * l.q)}</small></div><div class="cant"><button type="button" data-l="${i}" data-q="-1" aria-label="Quitar ${p.n}">${ic('menos')}</button><span>${l.q}</span><button type="button" data-l="${i}" data-q="1" aria-label="Agregar otra ${p.n}">${ic('mas')}</button></div></div>`; }).join('')}</div>
  <div><div class="et">Entrega</div><div class="seg" role="group" aria-label="Entrega">${Object.entries(ENV).map(([k, x]) => `<button type="button" data-e="${k}" aria-pressed="${k === S.env}">${x[0]}</button>`).join('')}</div><p class="d">${e[2]}.</p></div>
  <div><div class="et">Pago</div><div class="seg" role="group" aria-label="Pago">${Object.entries(PAGO).map(([k, x]) => `<button type="button" data-p="${k}" aria-pressed="${k === S.pago}">${x}</button>`).join('')}</div></div>
  <label>Su nombre<input id="c-nom" autocomplete="name" value="${esc(S.nom)}"></label>${S.env === 'tienda' ? '' : `<label>Dirección y referencia<input id="c-dir" autocomplete="street-address" value="${esc(S.dir)}"></label>`}
  <div class="tot"><div><span>Prendas</span><span>${L(suma())}</span></div><div><span>Entrega</span><span>${e[1] ? L(e[1]) : 'Gratis'}</span></div><div class="g"><span>Total</span><span>${L(suma() + e[1])}</span></div></div>
  <div><div class="et">Así le llega el mensaje a la tienda</div><div class="asi" id="c-msg"></div></div><a class="btn" id="c-env" target="_blank" rel="noopener">Enviar por WhatsApp</a></div>`; escribe();
}
const escribe = () => { const m = mensaje(); if ($('c-msg')) { $('c-msg').textContent = m.replace(/\*/g, ''); $('c-env').href = 'https://wa.me/?text=' + encodeURIComponent(m); } };
$('d-carrito').addEventListener('input', (e) => { const k = { 'c-nom': 'nom', 'c-dir': 'dir' }[e.target.id]; if (k) { S[k] = e.target.value; if (k === 'nom') guarda.set('nom', S.nom); escribe(); } });
$('d-carrito').addEventListener('click', (ev) => {
  const d = $('d-carrito'); if (ev.target === d || ev.target.closest('[data-cierra]')) return d.close(); const l = ev.target.closest('[data-l]'), e = ev.target.closest('[data-e]'), p = ev.target.closest('[data-p]'), sc = d.scrollTop; let foco;
  if (l) { const x = carro[l.dataset.l]; x.q += +l.dataset.q; foco = `[data-l="${l.dataset.l}"][data-q="${l.dataset.q}"]`; if (x.q < 1) carro.splice(l.dataset.l, 1); cambia(); } else if (e) { S.env = e.dataset.e; guarda.set('env', S.env); foco = `[data-e="${S.env}"]`; } else if (p) { S.pago = p.dataset.p; foco = `[data-p="${S.pago}"]`; } else return;
  pintaCarro(); d.scrollTop = sc; (d.querySelector(foco) || d.querySelector('.cerrar')).focus({ preventScroll: true });
});
function abreCarro() { pintaCarro(); $('d-carrito').showModal(); $('d-carrito').scrollTop = 0; }
document.querySelectorAll('[data-carrito]').forEach((b) => (b.onclick = abreCarro));

/* ---------- ¿Qué talla es? Medidas en centímetros ---------- */
const MED = [
  { id: 'busto', n: 'Busto', min: 78, max: 114, v: 92, top: [89, 95, 102], y: 62 },
  { id: 'cintura', n: 'Cintura', min: 58, max: 94, v: 72, top: [69, 75, 82], y: 100 },
  { id: 'cadera', n: 'Cadera', min: 84, max: 120, v: 98, top: [95, 101, 108], y: 136 } ];
const tallaDe = (m) => { const k = m.top.findIndex((t) => m.v <= t); return k < 0 ? 3 : k; };
$('m-foto').src = url('negro', 600);
$('cintas').innerHTML = MED.map((m, i) => { const r = m.max - m.min, ns = []; for (let k = Math.ceil(m.min / 5) * 5; k <= m.max; k += 5) if (k - m.min > 1 && m.max - k > 1) ns.push(`<span style="left:calc(var(--th)/2 + (100% - var(--th))*${((k - m.min) / r).toFixed(4)})">${k}</span>`); return `<div class="ct"><label for="${m.id}">${m.n}<output id="o-${m.id}"></output></label><div class="t" style="--n:${r}">${ns.join('')}<input type="range" id="${m.id}" data-i="${i}" min="${m.min}" max="${m.max}" value="${m.v}"></div></div>`; }).join('');
let salen = ['M', 'M'];
function medidas(activa = -1) {
  MED.forEach((m, i) => { $('o-' + m.id).textContent = `${m.v} cm`; $(m.id).setAttribute('aria-valuetext', `${m.v} centímetros`); const p = $('m-aros').children[i]; if (p) p.classList.toggle('on', i === activa); });
  const [b, c, k] = MED.map(tallaDe); salen = [TALLAS[Math.max(b, c)], TALLAS[Math.max(c, k)]]; const igual = salen[0] === salen[1], pasa = MED.some((m) => m.v > m.top[2] + 8);
  $('m-letra').textContent = igual ? salen[0] : salen.join('·'); $('m-letra').style.fontSize = igual ? '' : 'clamp(78px,10vw,128px)';
  $('m-txt').textContent = pasa ? 'Le puede quedar justo. Escríbanos y lo revisamos juntas.' : igual ? 'Le queda en blusas, pantalones y vestidos.' : `De arriba es ${salen[0]} y de abajo es ${salen[1]}. El catálogo toma en cuenta las dos.`;
}
$('m-aros').innerHTML = '<path/><path/><path/>';
$('cintas').addEventListener('input', (e) => { const m = MED[e.target.dataset.i]; m.v = +e.target.value; medidas(+e.target.dataset.i); });
$('cintas').addEventListener('focusin', (e) => { if (e.target.dataset.i) medidas(+e.target.dataset.i); });
$('m-btn').onclick = () => { cat = 'todo'; ponTalla(...salen); $('ropa').scrollIntoView(); };
const AROS = [[78, 128, 62], [73, 125, 97], [71, 138, 133]]; // izquierda, derecha y altura de cada medida sobre la foto
[...$('m-aros').children].forEach((p, i) => { const [a, b, y] = AROS[i]; p.setAttribute('d', `M${a} ${y - 3}Q${(a + b) / 2} ${y + 9} ${b} ${y - 3}`); });

$('envios').innerHTML = Object.values(ENV).map((e) => `<div><dt>${e[0]}</dt><dd>${e[2]}</dd><dd class="p">${e[1] ? L(e[1]) : 'Gratis'}</dd></div>`).join('');
cambia(); catalogo(); conjunto(); medidas();
if (location.hostname === 'localhost') window.__t = { arr, aba, abre, carro: () => carro };
})();
