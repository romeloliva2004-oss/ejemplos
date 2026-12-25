const $ = (i) => document.getElementById(i), L = (n) => 'L ' + Math.round(n).toLocaleString('es-HN'), quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
const FRENTE = 12, FONDO = 25, VARA = .835905, TASA = .115, V2 = Math.round(FRENTE * FONDO / (VARA * VARA) * 10) / 10;

/* ---------- Datos: aquí se cambian los lotes, las casas y los precios ---------- */
/* q = esquinas del lote en la foto aérea (1400 x 1124): fondo izq, fondo der, frente der, frente izq */
const FILAS = { mar: ['Primera fila frente al golfo', 1.18], centro: ['Calle central, con vista al golfo', 1], parque: ['A un paso del parque', 1.08] };
const LOTES = [
  [3, 'parque', 1, [237, 707, 391, 709, 345, 833, 166, 827]], [5, 'parque', 1, [573, 714, 784, 715, 796, 845, 550, 841]], [7, 'parque', 0, [947, 715, 1110, 716, 1172, 845, 981, 847]],
  [12, 'centro', 1, [311, 550, 434, 550, 407, 654, 254, 653]], [14, 'centro', 1, [601, 553, 771, 553, 781, 658, 584, 658]], [16, 'centro', 1, [921, 551, 1049, 550, 1095, 656, 944, 656]], [18, 'centro', 1, [1215, 553, 1326, 552, 1398, 656, 1271, 656]],
  [22, 'mar', 1, [290, 425, 453, 425, 425, 508, 240, 507]], [24, 'mar', 1, [601, 428, 762, 428, 768, 508, 588, 510]], [26, 'mar', 0, [901, 433, 1046, 433, 1080, 505, 919, 508]], [27, 'mar', 1, [1049, 433, 1150, 433, 1203, 508, 1083, 505]],
].map(([n, fila, libre, q]) => ({ n, libre, q, donde: FILAS[fila][0], precio: Math.round(V2 * 1750 * FILAS[fila][1] / 1000) * 1000 }));
/* obra = etapas de la foto en obra gris: hasta qué altura de la foto (0 arriba, 1124 abajo) llega cada una */
const CASAS = [
  { n: 'Corredor', d: 'Techo de teja y corredor con hamaca, como las casas de siempre.', m2: 110, cuartos: 2, banos: 1, precio: 1350000, obra: [['Cimientos', 690], ['Paredes', 460], ['Techo', 300]], fin: 'Jardín' },
  { n: 'Alero', d: 'Techo plano, fachada de madera y piedra, y cochera techada.', m2: 112, cuartos: 3, banos: 1, precio: 1780000, obra: [['Cimientos', 725], ['Paredes', 500], ['Losa', 385]], fin: 'Jardín' },
  { n: 'Mirador', d: 'Dos plantas con terraza, pérgola y piscina.', m2: 179, cuartos: 3, banos: 2, precio: 2890000, obra: [['Cimientos', 695], ['Primera planta', 540], ['Segunda planta', 330], ['Losa', 275]], fin: 'Piscina y jardín' },
];
const LUGARES = [['Piscina', 262, 1100], ['Cancha', 522, 1100], ['Entrada', 1180, 1078]];

const libres = LOTES.filter((l) => l.libre), S = { lote: LOTES.find((l) => l.n === 14), casa: 0, conCasa: true };
const suyo = (new URLSearchParams(location.search).get('n') || '').trim().slice(0, 34), NOMBRE = suyo || 'Altos del Nance';
if (suyo) { const ps = suyo.split(/\s+/), h = document.querySelector('h1'); h.replaceChildren(...ps.flatMap((p, i) => { const s = document.createElement('span'); s.textContent = p; if (i === ps.length - 1) s.className = 'an'; return [s, ' ']; })); h.style.setProperty('--k', Math.min(1, 5.3 / Math.max(...ps.map((p, i) => p.length * (i === ps.length - 1 ? 1 : .8))))); document.querySelector('footer b').textContent = suyo; document.title = suyo + ' · Lotes y casas'; }

/* ---------- Textos y botones ---------- */
$('ley').innerHTML = `<li><i></i>${libres.length} libres</li><li><i class="r"></i>${LOTES.length - libres.length} reservados</li>`;
$('nums').innerHTML = libres.map((l) => `<button type="button" data-l="${l.n}" aria-label="Lote ${l.n}">${l.n}</button>`).join('');
$('tabs').innerHTML = CASAS.map((c, i) => `<button type="button" data-c="${i}">Tipo ${i + 1}</button>`).join('');
$('lotes').innerHTML = LOTES.map((l) => { const q = l.q, cx = (q[0] + q[2] + q[4] + q[6]) / 4, cy = (q[1] + q[3] + q[5] + q[7]) / 4; return `<g data-l="${l.n}"${l.libre ? '' : ' class="apartado"'}><path d="M${q[0]} ${q[1]}L${q[2]} ${q[3]}L${q[4]} ${q[5]}L${q[6]} ${q[7]}Z"/><text x="${cx}" y="${cy}">${l.n}</text></g>`; }).join('');
function pinta() {
  const l = S.lote, c = CASAS[S.casa];
  document.querySelectorAll('#nums [data-l]').forEach((b) => b.setAttribute('aria-pressed', +b.dataset.l === l.n));
  document.querySelectorAll('#lotes g').forEach((g) => g.classList.toggle('si', +g.dataset.l === l.n));
  $('elegido').innerHTML = `<b>Lote ${l.n}, ${L(l.precio)}</b><span>${l.donde}</span>`;
  $('l-n').textContent = `Lote ${l.n}`;
  $('med').innerHTML = `<div><dt>Frente</dt><dd>${FRENTE.toFixed(2)} m</dd></div><div><dt>Fondo</dt><dd>${FONDO.toFixed(2)} m</dd></div><div><dt>Área</dt><dd>${FRENTE * FONDO} m²<small>${V2.toLocaleString('es-HN')} varas²</small></dd></div><div><dt>Precio</dt><dd>${L(l.precio)}<small>${l.donde}</small></dd></div>`;
  document.querySelectorAll('[data-c]').forEach((b) => b.setAttribute('aria-pressed', +b.dataset.c === S.casa));
  $('c-n').textContent = c.n; $('c-d').textContent = c.d;
  $('c-x').innerHTML = `<li><b>${c.m2}</b> m²</li><li><b>${c.cuartos}</b> cuartos</li><li><b>${c.banos}</b> ${c.banos > 1 ? 'baños' : 'baño'}</li><li><b>${L(c.precio)}</b></li>`;
  cuentas();
}
const llena = (r) => r.style.setProperty('--l', (r.value - r.min) / (r.max - r.min) * 100 + '%');
function cuentas() {
  const l = S.lote, c = CASAS[S.casa], total = l.precio + (S.conCasa ? c.precio : 0), p = +$('r-p').value / 100, a = +$('r-a').value, fin = total * (1 - p), i = TASA / 12, q = fin * i / (1 - (1 + i) ** (-a * 12));
  llena($('r-p')); llena($('r-a'));
  $('que').innerHTML = `<label><input type="checkbox" checked disabled><span>Lote ${l.n}</span><b>${L(l.precio)}</b></label><label><input type="checkbox" id="concasa" ${S.conCasa ? 'checked' : ''}><span>Casa Tipo ${S.casa + 1}, ${c.n}</span><b>${L(c.precio)}</b></label>`;
  $('o-p').textContent = `${$('r-p').value} %, ${L(total * p)}`; $('o-a').textContent = `${a} años`; $('cuota').textContent = L(q);
  $('des').innerHTML = [['Precio total', L(total)], ['Prima', L(total * p)], ['A financiar', L(fin)], ['Tasa de ejemplo', (TASA * 100).toFixed(1) + ' % anual']].map(([x, y]) => `<div><dt>${x}</dt><dd>${y}</dd></div>`).join('');
  $('wa').href = 'https://wa.me/?text=' + encodeURIComponent(`Hola, me interesa el lote ${l.n} de ${NOMBRE} (${FRENTE} x ${FONDO} m)${S.conCasa ? ` con la casa Tipo ${S.casa + 1}, ${c.n}, de ${c.m2} m²` : ''}.\nTotal: ${L(total)}\nPrima: ${L(total * p)}\nPlazo: ${a} años\nCuota aproximada: ${L(q)} al mes`);
}
$('r-p').oninput = cuentas; $('r-a').oninput = cuentas;
$('que').onchange = (e) => { if (e.target.id === 'concasa') { S.conCasa = e.target.checked; cuentas(); $('concasa').focus(); } };

/* ---------- La cámara ---------- */
const tope = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), entre = (a, b, t) => a + (b - a) * t, logar = (a, b, t) => a * (b / a) ** t, paso = (a, b, v) => { const t = tope((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const W = 1400, H = 1124, SUELO = 290;                       /* medidas de las fotos y dónde empieza la capa del suelo */
const por = (a, b) => a.map((f) => [0, 1, 2].map((j) => f[0] * b[0][j] + f[1] * b[1][j] + f[2] * b[2][j]));
const inversa = ([[a, b, c], [d, e, f], [g, h, i]]) => { const A = e * i - f * h, B = f * g - d * i, C = d * h - e * g, k = 1 / (a * A + b * B + c * C); return [[A, c * h - b * i, b * f - c * e], [B, a * i - c * g, c * d - a * f], [C, b * g - a * h, a * e - b * d]].map((r) => r.map((v) => v * k)); };
/* De las cuatro esquinas del lote sale dónde está la cámara: altura, distancia y horizonte */
const camara = (q, h) => { const vF = (q[5] + q[7]) / 2 - h, vB = (q[1] + q[3]) / 2 - h, xF = (q[4] + q[6]) / 2, xB = (q[0] + q[2]) / 2, X = (xF - xB) / (vF - vB); return { h, vF, a: 1 / (vF / vB - 1), k: ((q[4] - q[6]) / vF + (q[2] - q[0]) / vB) / 2, X, xv: xF - X * vF }; };
const suelo = (c) => { const z = 1 / c.vF, d = z / c.a; return [[c.k, c.xv * d, c.xv * z + c.X], [0, c.h * d, c.h * z + 1], [0, d, z]]; };
const LOTE = camara([403, 500, 992, 500, 1285, 842, 100, 842], 163), LOTE_I = inversa(suelo(LOTE));
const css = (m) => { const [[a, b, c], [d, e, f], [g, h, i]] = por(por([[1, 0, 0], [0, 1, -SUELO], [0, 0, 1]], m), [[1, 0, 0], [0, 1, SUELO], [0, 0, 1]]); return `matrix3d(${[a, d, 0, g, b, e, 0, h, 0, 0, i, 0, c, f, 0, i].map((v) => (v / i).toFixed(9)).join(',')})`; };
LOTES.forEach((l) => { l.cam = camara(l.q, 157); l.inv = inversa(suelo(l.cam)); });

const eti = (t, k) => { const s = document.createElement('span'); s.textContent = t; s.className = k || ''; $('eti').append(s); return s; };
const lugares = LUGARES.map(([t, x, y]) => [eti(t), x, y]), m12 = eti('12.00 m', 'm'), m25 = eti('25.00 m', 'm');
let ancho = 0, alto = 0, lado = false, pH = 0, sobra = 0, subida = [];
function mide() { ancho = $('vista').clientWidth; alto = $('vista').clientHeight; lado = ancho >= 900; pH = lado ? $('hoja').offsetWidth : $('hoja').offsetHeight; sobra = lado ? 0 : Math.max(0, pH - document.querySelector('[data-p="3"]').offsetHeight); subida = ['plano', 'lote', 'casa'].map((i) => $(i).offsetTop + $('viaje').offsetTop); sucio = true; despierta(); }
/* Cada parada: punto que mira y cuántos píxeles de la foto caben a lo ancho */
const PARADAS = () => [lado ? [760, 520, 1400] : [770, 560, 520], [lado ? 735 : 710, 640, lado ? 1330 : 1235], [693, 600, lado ? 1330 : 1235], [690, lado ? 560 : alto > 740 ? 482 : 508, lado ? 1080 : 850]];
let v = 0, meta = 0, sucio = true, vivo = 0, antes = 0, baja = null, entrada = quieto ? 1 : 0, avance = 0, obra = null, puesta = false;
const lee = () => { const y = scrollY; meta = y < subida[0] ? y / subida[0] : y < subida[1] ? 1 + (y - subida[0]) / (subida[1] - subida[0]) : 2 + tope((y - subida[1]) / (subida[2] - subida[1])); despierta(); };
const pon = (e, x, y, o, cx = -50, cy = -50) => { e.style.opacity = o; e.style.visibility = o > .01 ? 'visible' : 'hidden'; e.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(${cx}%,${cy}%)`; };
const ver = (e, o) => { e.style.opacity = o; e.style.visibility = o > .004 ? 'visible' : 'hidden'; };

function dibuja() {
  const P = PARADAS(), i = Math.min(2, Math.floor(v)), f = v - i, e = paso(0, 1, f), hoja = paso(.45, .95, v), libra = sobra * paso(2.3, 3, v), A = P[i], B = P[i + 1];
  /* zona de la pantalla que la hoja no tapa */
  const zx = lado ? pH * hoja : 0, zw = ancho - zx, zh = lado ? alto : alto - pH * hoja + libra, fx = entre(A[0], B[0], e), fy = entre(A[1], B[1], e);
  const s = Math.max(zw / W, zh / H, logar(...[A, B].map((q, j) => { const w = i + j === 0 ? ancho : lado ? ancho - pH : ancho; return w / q[2]; }), e)) * entre(1.16, 1, 1 - (1 - entrada) ** 3), x = tope(zx + zw / 2 - fx * s, zx + zw - W * s, zx), y = tope(zh / 2 - fy * s, zh - H * s, 0);
  $('marco').style.transform = `translate(${x.toFixed(2)}px,${y.toFixed(2)}px) scale(${s.toFixed(5)})`; $('marco').style.setProperty('--u', (1 / s).toFixed(3));
  $('hoja').style.transform = lado ? `translateX(${(hoja - 1) * 101}%)` : `translateY(calc(${(1 - hoja) * 101}% + ${libra.toFixed(1)}px))`;
  ver($('inicio'), 1 - paso(.12, .55, v)); $('inicio').style.transform = `translateY(${(-v * 60).toFixed(1)}px)`;
  /* bajada: 0 = desde el cielo, 1 = parado frente al lote */
  let t = tope((v - 1.08) / .8); if (baja) t = Math.min(t, 1 - Math.sin(Math.PI * baja.t) ** 2); t = quieto ? +(t > .5) : t * t * (3 - 2 * t);
  const c = S.lote.cam, G = suelo({ h: entre(c.h, LOTE.h, t), vF: logar(c.vF, LOTE.vF, t), a: logar(c.a, LOTE.a, t), k: logar(c.k, LOTE.k, t), X: entre(c.X, LOTE.X, t), xv: entre(c.xv, LOTE.xv, t) });
  const cerca = paso(.42, .74, t), todo = paso(.8, .98, t);
  ver($('a-suelo'), todo < 1 ? 1 : 0); ver($('l-suelo'), todo < 1 ? cerca : 0); ver($('l-lejos'), todo);
  if (todo < 1) { $('a-suelo').style.transform = css(por(G, S.lote.inv)); if (cerca) $('l-suelo').style.transform = css(por(G, LOTE_I)); }
  const plano = paso(.6, .95, v) * (1 - paso(.12, .5, t)); $('lotes').style.opacity = plano; $('lotes').classList.toggle('ver', v > .8 && v < 1.2);
  const q = (X, Y) => [x + X * s, y + Y * s];
  lugares.forEach(([el, X, Y]) => { const [a, b] = q(X, Y); pon(el, a, b, plano * (1 - paso(0, .08, t)) * (b < zh + 2 ? 1 : 0), -50, -100); });
  const casa = paso(2.35, 2.75, v), med = paso(.94, 1, t) * paso(1.78, 1.98, v) * (1 - casa); ver($('medidas'), med); $('medidas').style.setProperty('--d', 1 - paso(1.8, 2, v));
  pon(m12, ...q(692, 842), med, -50, lado ? 30 : -120); pon(m25, ...q(1138, 671), med, lado ? -50 : -80, -50);
  /* la casa se arma al llegar y se quita al subir */
  if (v > 2.55 && !puesta) { puesta = true; arma(); } else if (v < 2.3 && puesta) { puesta = false; obra = null; avance = 0; pintaObra(); }
  const p = v < .7 ? 0 : v < 1.55 ? 1 : v < 2.5 ? 2 : 3; if (p !== dibuja.p) { dibuja.p = p; document.querySelectorAll('.paso').forEach((d) => d.classList.toggle('si', +d.dataset.p === p)); }
}

/* ---------- La construcción ---------- */
/* Cada casa son dos fotos sobre el terreno: la obra gris sube desde el suelo y los acabados bajan desde el techo */
const SUBE = .6, PAUSA = .66, ACERA = 980;
CASAS.forEach((c) => { let y = ACERA, p = 0; const alto = c.obra[0][1] - c.obra.at(-1)[1]; c.pasos = c.obra.map(([t, a], i) => { const q = { t, de: y, a, p, q: p = i ? p + (SUBE - .13) * (y - a) / alto : .13 }; y = a; return q; }); c.techo = y; });
const capas = CASAS.map(() => { const d = document.createElement('div'); d.className = 'casa'; $('casas').append(d); return d; }), fotos = [];
const capa = (f, k, alt) => `<div class="nivel ${k}"><div><picture><source type="image/avif" srcset="fotos/${f}.avif"><img src="fotos/${f}.jpg" alt="${alt}" width="1400" height="1124" decoding="async"></picture></div></div>`;
function carga(i) {
  if (fotos[i]) return fotos[i].lista;
  capas[i].innerHTML = capa('obra' + (i + 1), 'gris', '') + capa('tipo' + (i + 1), 'color', `Casa Tipo ${i + 1} terminada: ${CASAS[i].d}`) + '<i class="regla"></i>';
  const f = fotos[i] = { ya: false }; f.lista = Promise.all([...capas[i].querySelectorAll('img')].map((m) => m.decode().catch(() => {}))).then(() => { f.ya = true; }); return f.lista;
}
const nivel = (n, y, d) => { n.style.transform = `translateY(${d}px)`; n.firstChild.style.transform = `translateY(${-d}px)`; n.style.visibility = y ? 'visible' : 'hidden'; };
function pintaObra() {
  const c = CASAS[S.casa], p = avance, ya = !!fotos[S.casa]?.ya, r = $('avance');
  capas.forEach((d, i) => { const si = i === S.casa && p > 0 && ya; d.style.visibility = si ? 'visible' : 'hidden'; if (!si) d.querySelectorAll('.nivel').forEach((n) => (n.style.visibility = 'hidden')); });
  const e = c.pasos.find((q) => p < q.q) || c.pasos.at(-1), y1 = p >= SUBE ? c.techo : entre(e.de, e.a, paso(e.p, e.q, p)), y2 = entre(c.techo - 30, ACERA, paso(PAUSA, 1, p));
  r.value = p * 1000; llena(r); r.disabled = !ya;
  $('etapa').textContent = p <= 0 ? (puesta && !ya ? 'Cargando' : 'Terreno') : p < SUBE ? e.t : p < PAUSA ? 'Obra gris' : p >= 1 ? 'Terminada' : y2 < c.pasos[0].a ? 'Acabados' : c.fin; r.setAttribute('aria-valuetext', $('etapa').textContent);
  if (!p || !ya) return;
  const [g, k, regla] = capas[S.casa].children;
  nivel(g, p < 1, y1); nivel(k, p > PAUSA, p < 1 ? y2 - H : 0);
  regla.style.transform = `translateY(${(p > PAUSA ? y2 - 14 : y1 + 14).toFixed(1)}px)`; regla.style.opacity = p < PAUSA ? 1 - paso(SUBE - .03, SUBE, p) : paso(PAUSA, PAUSA + .02, p) * (1 - paso(.97, 1, p));
}
/* Espera las fotos de la casa y arranca la obra; las otras dos se bajan después, sin estorbar */
function arma() {
  const i = S.casa; avance = 0; obra = null; const va = () => { if (i !== S.casa || (!puesta && v < 2.3)) return; if (quieto) avance = 1; else obra = { t: 0 }; pintaObra(); despierta(); };
  carga(i).then(va).then(() => CASAS.forEach((c, j) => carga(j)));
  pintaObra(); despierta();
}
$('avance').oninput = (e) => { obra = null; avance = e.target.value / 1000; pintaObra(); };
$('otra').onclick = arma;
$('tabs').onclick = (e) => { const b = e.target.closest('[data-c]'); if (!b) return; S.casa = +b.dataset.c; pinta(); arma(); sucio = true; };

/* ---------- Movimiento ---------- */
function cuadro(ahora) {
  const dt = Math.min(.05, (ahora - antes) / 1000 || .016); antes = ahora; vivo = 0; let sigue = false;
  if (Math.abs(meta - v) > .0006) { v = quieto ? meta : v + (meta - v) * (1 - Math.exp(-dt * 8)); sucio = sigue = true; } else if (v !== meta) { v = meta; sucio = true; }
  if (entrada < 1) { entrada = Math.min(1, entrada + dt / 2.6); sucio = sigue = true; }
  if (baja) { const m = baja.t; baja.t += dt / 2.3; if (m < .5 && baja.t >= .5) { S.lote = baja.a; pinta(); } if (baja.t >= 1) baja = null; sucio = sigue = true; }
  if (obra) { obra.t += dt / 7.5; const u = tope(obra.t); avance = u; if (u >= 1) obra = null; pintaObra(); sigue = true; }
  if (sucio) { sucio = false; dibuja(); sigue ||= !!obra; }
  if (sigue) despierta();
}
function despierta() { if (!vivo) { if (performance.now() - antes > 200) antes = performance.now() - 16; vivo = requestAnimationFrame(cuadro); } }
const ponLote = (l) => { if (baja) { baja.a = l; return; } if (l === S.lote) return; if (!quieto && v > 1.6) { baja = { t: 0, a: l }; despierta(); } else { S.lote = l; pinta(); sucio = true; despierta(); } };
const salta = (d) => { const a = baja && baja.t < .5 ? baja.a : S.lote; ponLote(libres[(libres.indexOf(a) + d + libres.length) % libres.length]); $('l-n').textContent = `Lote ${(baja ? baja.a : S.lote).n}`; };
$('l-a').onclick = () => salta(-1); $('l-s').onclick = () => salta(1);
$('nums').onclick = (e) => { const b = e.target.closest('[data-l]'); if (b) ponLote(LOTES.find((l) => l.n === +b.dataset.l)); };
$('lotes').onclick = (e) => { const g = e.target.closest('g'); if (!g) return; const l = LOTES.find((x) => x.n === +g.dataset.l); if (l.libre) ponLote(l); else $('elegido').innerHTML = `<b>Lote ${l.n}, reservado</b><span>Toque uno de los amarillos</span>`; };

/* Los botones bajan despacio; si la persona mueve la página, manda ella */
let viaje = 0; const suelta = () => { cancelAnimationFrame(viaje); viaje = 0; };
['wheel', 'touchstart', 'keydown'].forEach((t) => addEventListener(t, suelta, { passive: true }));
document.addEventListener('click', (e) => {
  const a = e.target.closest('a[href^="#"]'), d = a && $(a.getAttribute('href').slice(1)); if (!d) return; e.preventDefault(); suelta();
  const de = scrollY, y = d.getBoundingClientRect().top + de, id = d.id, dura = quieto ? 0 : id === 'lote' ? 3600 : id === 'cuentas' ? 1300 : 2200, t0 = performance.now(), fin = () => { const h = id === 'plano' ? document.querySelector('[data-p="1"] h2') : id === 'lote' ? $('l-n') : id === 'casa' ? $('c-n') : d.querySelector('h2'); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); } };
  if (!dura) { scrollTo(0, y); setTimeout(fin, 60); return; }
  const anda = () => { const u = tope((performance.now() - t0) / dura); scrollTo(0, entre(de, y, u < .5 ? 4 * u ** 3 : 1 - (2 - 2 * u) ** 3 / 2)); if (u < 1) viaje = requestAnimationFrame(anda); else { viaje = 0; setTimeout(fin, 350); } }; viaje = requestAnimationFrame(anda);
});

pinta(); pintaObra(); mide(); lee(); v = meta; dibuja();
addEventListener('scroll', lee, { passive: true }); new ResizeObserver(() => { mide(); lee(); }).observe($('vista'));
new IntersectionObserver(([q]) => document.querySelector('.top').classList.toggle('fuera', q.isIntersecting || q.boundingClientRect.top < 0), { rootMargin: '0px 0px -80% 0px' }).observe($('cuentas'));
addEventListener('load', () => setTimeout(carga, 1200, S.casa));
if (location.hostname === 'localhost') window.__r = { async ir(n, a) { await carga(S.casa); entrada = 1; baja = null; obra = null; v = meta = n; puesta = n > 2.55; if (a !== undefined) avance = a; dibuja(); obra = null; if (a !== undefined) avance = a; pintaObra(); }, S };
