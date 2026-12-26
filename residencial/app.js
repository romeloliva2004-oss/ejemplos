import { motor } from './motor.js';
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
/* x = de dónde a dónde va la casa en la foto. pasos = [nombre, segundos, fila que separa las dos zonas, zona de arriba, zona de abajo]
   zona = [modo, inicio, fin, caída, fila de arriba, fila de abajo, ancho y alto de la pieza] · modos: 1 bloques, 2 tejas y madera, 3 tierra y repello, 4 pintura, 5 jardín */
const TIERRA = [3, 0, 1, 0, 430, 850, 1, 1];
const CASAS = [
  { n: 'Corredor', d: 'Techo de teja y corredor con hamaca, como las casas de siempre.', m2: 110, cuartos: 2, banos: 1, precio: 1350000, x: [300, 1060], fin: 'Jardín', pasos: [
    ['Cimientos', 2.8, 0, TIERRA, TIERRA],
    ['Paredes', 3.4, 655, [1, .14, 1, 26, 350, 662, 27, 14], [3, 0, .5, 0, 655, 850, 1, 1]],
    ['Techo', 3.4, 470, [2, .4, 1, 34, 300, 470, 30, 170], [1, 0, .66, 26, 440, 680, 27, 14]],
    ['Repello y tejas', 3.2, 470, [2, 0, .82, 16, 310, 475, 19, 13], [3, .2, 1, 0, 470, 700, 1, 1]],
    ['Pintura', 3.6, 655, [4, 0, .62, 0, 310, 690, 44, 1], [5, .4, 1, 0, 640, 850, 1, 1]]] },
  { n: 'Alero', d: 'Techo plano, fachada de madera y piedra, y cochera techada.', m2: 112, cuartos: 3, banos: 1, precio: 1780000, x: [310, 1110], fin: 'Jardín', pasos: [
    ['Cimientos', 2.8, 0, TIERRA, TIERRA],
    ['Paredes', 3.4, 700, [1, .14, 1, 26, 430, 712, 27, 14], [3, 0, .5, 0, 700, 850, 1, 1]],
    ['Losa', 3.4, 500, [2, .45, 1, 34, 415, 500, 60, 90], [1, 0, .7, 26, 470, 715, 27, 14]],
    ['Repello', 3.2, 0, TIERRA, [3, 0, 1, 0, 415, 850, 1, 1]],
    ['Fachada', 3.6, 700, [4, 0, .62, 0, 415, 720, 44, 1], [5, .4, 1, 0, 690, 850, 1, 1]]] },
  { n: 'Mirador', d: 'Dos plantas con terraza, pérgola y piscina.', m2: 179, cuartos: 3, banos: 2, precio: 2890000, x: [400, 1010], fin: 'Piscina y jardín', pasos: [
    ['Cimientos', 2.8, 0, TIERRA, TIERRA],
    ['Primera planta', 3.4, 690, [1, .14, 1, 26, 420, 700, 27, 14], [3, 0, .5, 0, 690, 850, 1, 1]],
    ['Segunda planta', 3.6, 545, [1, .1, 1, 30, 320, 548, 27, 14], [3, 0, .8, 0, 540, 850, 1, 1]],
    ['Repello y pérgola', 3.2, 470, [2, 0, .85, 18, 320, 475, 40, 26], [3, .15, 1, 0, 470, 850, 1, 1]],
    ['Fachada', 3.6, 690, [4, 0, .62, 0, 320, 700, 44, 1], [5, .4, 1, 0, 680, 850, 1, 1]]] },
];
CASAS.forEach((c) => { let t = 0; const total = c.dura = c.pasos.reduce((a, p) => a + p[1], 0); c.pasos = c.pasos.map(([n, seg, yc, a, b]) => ({ n, yc, x: c.x, z: [a.slice(0, 4), b.slice(0, 4)], c: [a.slice(4), b.slice(4)], de: t / total, a: (t += seg) / total })); c.pasos.forEach((p, k) => { const q = c.pasos[k - 1]; p.ini = q ? p.de - (q.a - q.de) * .3 : 0; }); });   /* ini: cada etapa arranca antes de que termine la anterior */
const LUGARES = [['Piscina', 262, 1100], ['Cancha', 522, 1100], ['Entrada', 1180, 1078]];

const libres = LOTES.filter((l) => l.libre), S = { lote: LOTES.find((l) => l.n === 14), casa: 0, conCasa: true };
const suyo = (new URLSearchParams(location.search).get('n') || '').trim().slice(0, 34), NOMBRE = suyo || 'Altos del Nance';
if (suyo) { const ps = suyo.split(/\s+/), h = document.querySelector('h1'); h.replaceChildren(...ps.flatMap((p, i) => { const s = document.createElement('span'); s.textContent = p; if (i === ps.length - 1) s.className = 'an'; return [s, ' ']; })); h.style.setProperty('--k', Math.min(1, 5.3 / Math.max(...ps.map((p, i) => p.length * (i === ps.length - 1 ? 1 : .8))))); document.querySelector('footer b').textContent = suyo; document.title = suyo + ' · Lotes y casas'; }

/* ---------- Textos y botones ---------- */
$('ley').innerHTML = `<li><i></i>${libres.length} libres</li><li><i class="r"></i>${LOTES.length - libres.length} reservados</li>`;
$('nums').innerHTML = libres.map((l) => `<button type="button" data-l="${l.n}" aria-label="Lote ${l.n}">${l.n}</button>`).join('');
$('tabs').innerHTML = CASAS.map((c, i) => `<button type="button" data-c="${i}">Tipo ${i + 1}</button>`).join('');
$('lotes').innerHTML = LOTES.map((l) => { const q = l.q, cx = (q[0] + q[2] + q[4] + q[6]) / 4, cy = (q[1] + q[3] + q[5] + q[7]) / 4; return `<g data-l="${l.n}"${l.libre ? '' : ' class="apartado"'}><path d="M${q[0]} ${q[1]}L${q[2]} ${q[3]}L${q[4]} ${q[5]}L${q[6]} ${q[7]}Z"/><text x="${cx}" y="${cy}">${l.n}</text></g>`; }).join('');
/* lo que cambia de texto entra con un movimiento corto, no de golpe */
const entra = (...ids) => { if (!quieto) ids.forEach((i, k) => $(i).animate([{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 420, delay: k * 45, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'backwards' })); };
function pinta() {
  const l = S.lote, c = CASAS[S.casa];
  document.querySelectorAll('#nums [data-l]').forEach((b) => b.setAttribute('aria-pressed', +b.dataset.l === l.n));
  document.querySelectorAll('#lotes g').forEach((g) => g.classList.toggle('si', +g.dataset.l === l.n));
  $('elegido').innerHTML = `<b>Lote ${l.n}, ${L(l.precio)}</b><span>${l.donde}</span>`;
  $('l-n').textContent = `Lote ${l.n}`;
  $('med').innerHTML = `<div><dt>Frente</dt><dd>${FRENTE.toFixed(2)} m</dd></div><div><dt>Fondo</dt><dd>${FONDO.toFixed(2)} m</dd></div><div><dt>Área</dt><dd>${FRENTE * FONDO} m²<small>${V2.toLocaleString('es-HN')} varas²</small></dd></div><div><dt>Precio</dt><dd>${L(l.precio)}<small>${l.donde}</small></dd></div>`;
  document.querySelectorAll('[data-c]').forEach((b) => b.setAttribute('aria-pressed', +b.dataset.c === S.casa));
  $('tabs').style.setProperty('--i', S.casa);
  if (pinta.casa !== undefined && pinta.casa !== S.casa) entra('c-n', 'c-d', 'c-x'); if (pinta.lote && pinta.lote !== l) entra('med', 'elegido'); pinta.casa = S.casa; pinta.lote = l;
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
const LOTE = camara([403, 500, 992, 500, 1285, 842, 100, 842], 163);
const css = (m) => { const [[a, b, c], [d, e, f], [g, h, i]] = por(por([[1, 0, 0], [0, 1, -SUELO], [0, 0, 1]], m), [[1, 0, 0], [0, 1, SUELO], [0, 0, 1]]); return `matrix3d(${[a, d, 0, g, b, e, 0, h, 0, 0, i, 0, c, f, 0, i].map((v) => (v / i).toFixed(9)).join(',')})`; };
LOTES.forEach((l) => { l.cam = camara(l.q, 157); });
/* Las cuatro alturas de la bajada. suelo = en qué fila de la foto empieza el terreno, mar = fila del horizonte */
const ALTURAS = [{ n: 'aire', suelo: [290, 380], mar: 154 }, { n: 'medio1', cam: camara([546, 556, 831, 556, 861.5, 713.5, 511, 713.5], 156), suelo: [330, 410], mar: 154 }, { n: 'medio2', cam: camara([497, 530, 889, 530, 1018, 775, 351, 775], 157), suelo: [290, 530], mar: 155 }, { n: 'lote', cam: LOTE, suelo: [230, 500], mar: 163 }];
const K0 = LOTES.find((l) => l.n === 14).cam.k, TAU = ALTURAS.map((a) => (a.cam ? Math.log(a.cam.k / K0) / Math.log(LOTE.k / K0) : 0));
/* Curva suave que pasa por las cuatro alturas, sin frenar en ninguna */
const curva = (y, t) => { const n = y.length, h = (i) => TAU[i + 1] - TAU[i], d = (i) => (y[i + 1] - y[i]) / h(i), m = (i) => (i === 0 ? d(0) : i === n - 1 ? d(n - 2) : d(i - 1) * d(i) <= 0 ? 0 : 2 * d(i - 1) * d(i) / (d(i - 1) + d(i))); let i = 0; while (i < n - 2 && t > TAU[i + 1]) i++; const u = (t - TAU[i]) / h(i), u2 = u * u, u3 = u2 * u; return (2 * u3 - 3 * u2 + 1) * y[i] + (u3 - 2 * u2 + u) * h(i) * m(i) + (3 * u2 - 2 * u3) * y[i + 1] + (u3 - u2) * h(i) * m(i + 1); };
/* La vista desde el cielo continúa la foto aérea: de unidades de esa foto a coordenadas de la imagen */
const parado = matchMedia('(max-aspect-ratio: 62/100)'), CIELOS = { cielo: [.400016 / 1400, .40024 / 1124, 419.96 / 1400, 371.96 / 1124], 'cielo-alto': [.39943 / 1080, .39941 / 1917, 269.54 / 1080, 851.11 / 1917] };
const cielo = () => (parado.matches ? 'cielo-alto' : 'cielo');

const eti = (t, k) => { const s = document.createElement('span'); s.textContent = t; s.className = k || ''; $('eti').append(s); return s; };
const lugares = LUGARES.map(([t, x, y]) => [eti(t), x, y]), m12 = eti('12.00 m', 'm'), m25 = eti('25.00 m', 'm');
let ancho = 0, alto = 0, lado = false, pH = 0, sobra = 0, subida = [], den = 1;
function mide() {
  ancho = $('vista').clientWidth; alto = $('vista').clientHeight; lado = ancho >= 900; pH = lado ? $('hoja').offsetWidth : $('hoja').offsetHeight; sobra = lado ? 0 : Math.max(0, pH - document.querySelector('[data-p="3"]').offsetHeight); subida = ['plano', 'lote', 'casa'].map((i) => $(i).offsetTop + $('viaje').offsetTop);
  den = Math.min(devicePixelRatio || 1, 2, Math.sqrt(3.4e6 / (ancho * alto))) * ritmo.nivel; const w = Math.round(ancho * den), h = Math.round(alto * den); if ($('lienzo').width !== w || $('lienzo').height !== h) { $('lienzo').width = w; $('lienzo').height = h; } if (M) sube(cielo()).then(ensucia, () => {}); ensucia();
}
/* Cada parada: punto que mira y cuántos píxeles de la foto caben a lo ancho */
/* en el celular el plano vuela hacia el lote escogido */
const mira = { x: 686, y: 590 }, blanco = () => { const q = (baja && baja.t < .5 ? baja.a : S.lote).q; return [tope((q[0] + q[2] + q[4] + q[6]) / 4, 262, 1138), tope((q[1] + q[3] + q[5] + q[7]) / 4, 480, 760)]; };
const PARADAS = () => [0, lado ? [760, 520, 1400] : [mira.x, mira.y, 520], [lado ? 735 : 710, 640, lado ? 1330 : 1235], [690, lado ? 560 : alto > 740 ? 482 : 508, lado ? 1080 : 850]];
let v = 0, meta = 0, sucio = true, vivo = 0, antes = 0, baja = null, entrada = quieto ? 1 : 0, deriva = 0, avance = 0, obra = null, quita = null, quiere = null, puesta = false, lista = false, enVista = 0, M = null, abierto = false;
/* reloj de la brisa y el mar, la cámara que rodea la casa, y la noche (0 a 1) */
let hora = 0, giro = 0, jala = 0, noche = 0, anochece = 0, pausa = 0, enPantalla = true, tocado = 0, pintado = 0, ultimo = null; const ojo = { x: 0, y: 0, z: 0 };
const ensucia = () => { sucio = true; despierta(); };
const lee = () => { const y = scrollY; meta = y < subida[0] ? y / subida[0] : y < subida[1] ? 1 + (y - subida[0]) / (subida[1] - subida[0]) : 2 + tope((y - subida[1]) / (subida[2] - subida[1])); despierta(); };
const pon = (e, x, y, o, cx = -50, cy = -50) => { e.style.opacity = o; e.style.visibility = o > .01 ? 'visible' : 'hidden'; e.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(${cx}%,${cy}%)`; };
/* la cámara nunca choca con la orilla de la foto: llega frenando */
const mayor = (a, b, k) => { const h = k > 1e-6 ? Math.max(k - Math.abs(a - b), 0) / k : 0; return Math.max(a, b) + h * h * k / 4; };
const cabe = (p, a, b) => { const m = (a + b) / 2, w = (b - a) / 2; if (w < 1e-3) return m; const u = (p - m) / w; return m + w * u / (1 + u ** 4) ** .25; };
const ver = (e, o) => { e.style.opacity = o; e.style.visibility = o > .004 ? 'visible' : 'hidden'; };

function dibuja() {
  /* bajada: 0 = desde el aire, 1 = parado frente al lote; arranca y frena suave, sin correr a la mitad */
  const suave = (t) => (quieto ? +(t > .5) : .4 * t + .6 * t * t * (3 - 2 * t)), tv = tope((v - 1.03) / .92), t = suave(baja ? Math.min(tv, 1 - Math.sin(Math.PI * baja.t) ** 2) : tv), G = camaraEn(t);
  if (v > .5 && t < .6) $('a-suelo').style.transform = css(por(G, inversa(suelo(S.lote.cam))));
  const P = PARADAS(), i = Math.min(2, Math.floor(v)), e = paso(0, 1, v - i), aparta = lado || quieto ? 0 : .5 * Math.sin(Math.PI * tope((v - 1.04) / .9)) ** 2, hoja = paso(.45, .95, v) * (1 - aparta), libra = sobra * paso(2.3, 3, v);
  /* zona de la pantalla que la hoja no tapa; en el celular la hoja se aparta mientras la cámara baja */
  const zx = lado ? pH * hoja : 0, zw = ancho - zx, zh = lado ? alto : alto - pH * hoja + libra, util = lado ? ancho - pH : ancho, C = CIELOS[cielo()], c = { x: -C[2] / C[0], y: -C[3] / C[1], w: 1 / C[0], h: 1 / C[1] };
  /* A y B = centro y escala de la parada anterior y la siguiente; la primera es la foto del cielo llenando la pantalla */
  const s0 = Math.max(ancho / c.w, alto / c.h), de = (j) => (j ? [P[j][0], P[j][1], Math.max(util / P[j][2], j === 1 ? Math.max(util / W, (lado ? alto : alto - pH) / H) : 0)] : [c.x + c.w * .5, c.y + (alto / 2 - (alto - c.h * s0) * .12) / s0, s0]), A = de(i), B = de(i + 1);
  let s = logar(A[2], B[2], e); if (v >= 1) s = mayor(s, Math.max(zw / W, zh / H), lado || v > 2 ? 0 : .22 * Math.sin(Math.PI * (v - 1)) ** 2);
  /* al acercarse, el punto al que se va queda quieto en la pantalla, como en un dron de verdad */
  const r = logar(A[2], B[2], e), f = Math.abs(1 / B[2] - 1 / A[2]) < 1e-5 ? e : (1 / r - 1 / A[2]) / (1 / B[2] - 1 / A[2]), libre = 1 - paso(.6, 1, v), px = zx + zw / 2 - entre(A[0], B[0], f) * s, py = zh / 2 - entre(A[1], B[1], f) * s;
  /* en la bajada, la vista sigue al lote */
  const sigue = i === 1 ? (centro(baja ? camaraEn(suave(tv)) : G) - entre(centro(camaraEn(0)), centro(camaraEn(1)), f)) * s : 0;
  const x = entre(entre(tope(px - sigue, zx + zw - W * s, zx), cabe(px - sigue, zx + zw - W * s, zx), paso(1, 1.4, v)), tope(px, ancho - (c.x + c.w) * s, -c.x * s), libre); let y = entre(cabe(py, zh - H * s, 0), tope(py, alto - (c.y + c.h) * s, -c.y * s), libre);
  /* al salir de la nube, la cámara no baja más allá de la orilla de la foto */
  if (v >= 1 && t > 0 && t < TAU[2] && !lado && !quieto && S.lote.cam.k !== K0 && M && M.tiene('medio1')) { const m = por(G, inversa(suelo(ALTURAS[1].cam))), z = m[2][1] * H + m[2][2]; if (z > 0) y = Math.min(0, y + mayor(0, Math.min(0, zh - (m[1][1] * H + m[1][2]) / z * s) - y, 60) * paso(.1, .6, t / TAU[1])); }
  $('marco').style.transform = `translate(${x.toFixed(2)}px,${y.toFixed(2)}px) scale(${s.toFixed(5)})`; $('marco').style.setProperty('--u', (1 / s).toFixed(3));
  $('hoja').style.transform = lado ? `translateX(${(hoja - 1) * 101}%)` : `translateY(calc(${(1 - hoja) * 101}% + ${libra.toFixed(1)}px))`;
  ver($('inicio'), 1 - paso(.1, .42, v)); $('inicio').style.transform = `translateY(${(-v * 90).toFixed(1)}px)`;
  if (M && abierto) { M.ventana(zx * den, zh * den); pinta3d(...(ultimo = [[x * den, y * den, s * den], G, t])); } else sinLienzo(t);
  const luz = $('luz'), hayLuz = v > 2.7 && lista && !quita && avance >= 1 && (!M || M.tiene(foto(enVista, 6))); if (luz.hidden === hayLuz) luz.hidden = !hayLuz; if (hayLuz) luz.style.transform = `translate(${(ancho - (lado ? 28 : 14)).toFixed(1)}px,${(zh - (lado ? 28 : 14)).toFixed(1)}px) translate(-100%,-100%)`;
  const plano = paso(.6, .95, v) * (1 - paso(.1, .45, t)); $('lotes').style.opacity = plano; $('lotes').classList.toggle('ver', v > .8 && v < 1.2);
  const q = (X, Y) => [x + X * s, y + Y * s];
  lugares.forEach(([el, X, Y]) => { const [a, b] = q(X, Y); pon(el, a, b, plano * (1 - paso(0, .06, t)) * (b < zh + 2 ? 1 : 0), -50, -100); });
  const casa = paso(2.35, 2.75, v), med = paso(.96, 1, t) * paso(1.78, 1.98, v) * (1 - casa); ver($('medidas'), med); $('medidas').style.setProperty('--d', 1 - paso(1.82, 2, v));
  pon(m12, ...q(692, 842), med, -50, lado ? 30 : -120); pon(m25, ...q(1138, 671), med, lado ? -50 : -80, -50);
  /* la casa se arma al llegar y se quita al subir */
  if (v > 2.55 && !puesta) { puesta = true; arma(); } else if (v < 2.3 && puesta) { puesta = false; vez++; limpia(); pintaObra(); }
  const p = v < .7 ? 0 : v < 1.55 ? 1 : v < 2.5 ? 2 : 3; if (p !== dibuja.p) { dibuja.p = p; document.querySelectorAll('.paso').forEach((d) => { d.classList.toggle('si', +d.dataset.p === p); d.classList.toggle('pas', +d.dataset.p < p); }); }
}

/* Dónde está la cámara en cada momento: pasa por las cuatro alturas de corrido */
const C0 = inversa(suelo(LOTE)), centro = (g) => { const p = [0, 1, 2].map((i) => C0[i][0] * 693 + C0[i][1] * 640 + C0[i][2]), q = g.map((r) => r[0] * p[0] + r[1] * p[1] + r[2] * p[2]); return q[0] / q[2]; };   /* dónde queda el centro del lote */
const cams = () => ALTURAS.map((a) => a.cam || S.lote.cam);
function camaraEn(t) { const k = cams(), l = (n) => Math.exp(curva(k.map((c) => Math.log(c[n])), t)), r = (n) => curva(k.map((c) => c[n]), t); return suelo({ h: r('h'), vF: l('vF'), a: l('a'), k: l('k'), X: r('X'), xv: r('xv') }); }
const UNO = [[1, 0, 0], [0, 1, 0], [0, 0, 1]], PLANA = [1 / W, 1 / H, 0, 0], ORILLA = [0, .12, 0, .14];
/* Cámara y brisa del momento. total = avance de la obra (0 a 5): al levantarse las paredes, la casa ya tapa lo de atrás */
const vida = (casa, total) => ({ cual: [0, 1, 2, 3].map((k) => +(k === casa + 1)), ojo: [ojo.x, ojo.y, ojo.z, paso(1.2, 2.7, total)], aire: [hora, quieto ? 0 : paso(1.95, 2.03, v), paso(4.6, 5, total)] });
/* La casa como va en el avance p: la etapa del momento y, si ya arrancó, la que sigue */
function casaEn(vista, casa, p) {
  const { pasos } = CASAS[casa], i = pasos.findIndex((q) => p <= q.a + 1e-6), e = pasos[i], s = pasos[i + 1], u = (q) => tope((p - q.ini) / (q.a - q.ini)), hay = s && p > s.ini && M.tiene(foto(casa, i + 2));
  M.obra(vista, [i ? foto(casa, i) : 'lote', foto(casa, i + 1), foto(casa, hay ? i + 2 : i + 1)], e, hay ? s : e, u(e), hay ? u(s) : 0, i + (p - e.de) / (e.a - e.de), vida(casa, i + (p - e.de) / (e.a - e.de)), [foto(casa, 6), M.tiene(foto(casa, 6)) ? noche * paso(.9, 1, p) : 0]);
}
/* si la persona sube, el barrido se apura para terminar antes de que la cámara despegue */
const barrido = () => Math.max(quita.t, 1 - tope((v - 2) / .28));
function pinta3d(vista, G, t) {
  const nube = [quieto ? 0 : 1 - paso(.6, .95, v), -.5 + .72 * (1 - (1 - entrada) ** 3) + v * 2.3, deriva, 1];
  if (v < 1 && t === 0) {
    const n = M.tiene(cielo()) ? cielo() : Object.keys(CIELOS).find(M.tiene); if (n) return M.bajada(vista, { n, m: UNO, l: [1, 0, 0], u: CIELOS[n], g: [1e5, 1e5 + 1] }, M.tiene('aire') && { n: 'aire', m: UNO, l: [1, 0, 0], u: PLANA, g: [-1e5, 1 - 1e5] }, [1, 1, paso(.75, 1, v), .3], nube, null, [154, hora]);
  }
  if (t >= 1 && quita) { casaEn(vista, quita.casa, quita.de); return M.barre(vista, 'lote', barrido(), vida(0, 0)); }
  if (t >= 1 && avance > 0 && lista && listas(enVista) > CASAS[enVista].pasos.findIndex((q) => avance <= q.a + 1e-6)) return casaEn(vista, enVista, avance);
  if (t >= 1 && M.tiene('lote')) { const e = CASAS[0].pasos[0]; return M.obra(vista, ['lote', 'lote', 'lote'], e, e, 0, 0, 0, vida(0, 0), ['lote', 0]); }
  /* las dos fotos ya cargadas entre las que va la cámara */
  let i = 0, j = 3; ALTURAS.forEach((a, k) => { if (M.tiene(a.n)) { if (TAU[k] <= t + 1e-6) i = k; else if (k < j) j = k; } }); if (!M.tiene(ALTURAS[j].n) || j < i) j = i;
  const f = j > i ? (t - TAU[i]) / (TAU[j] - TAU[i]) : 0, k = cams(), Gi = inversa(G), mar = curva(ALTURAS.map((a) => a.mar), t), de = (q) => ({ n: ALTURAS[q].n, m: por(suelo(k[q]), Gi), l: [1, 0, ALTURAS[q].mar - mar], u: PLANA, g: ALTURAS[q].suelo });
  /* fuera del lote del centro cambian los vecinos: una nube cruza justo en ese momento */
  const otro = ALTURAS[i].n === 'aire' && j > i && S.lote.cam.k !== K0 && !quieto, n = otro ? tope((f - .08) / .84) : 0;
  /* si se sabe a dónde camina cada punto, una foto se vuelve la otra; si no, se funden */
  const va = j === i + 1 && !otro && !quieto && M.sabe(ALTURAS[j].n) && { w: paso(0, 1, f), m: por(suelo(k[i]), inversa(suelo(k[j]))), dy: ALTURAS[i].mar - ALTURAS[j].mar }, medio = j === i + 1 && ALTURAS[j].n === 'medio2' && !quieto, color = medio ? paso(.3, .66, f) : paso(.16, .84, f);
  /* donde la calle de atrás se vuelve arboleda, la cámara atraviesa una nube fina */
  const fina = medio ? tope((f - .1) / .76) : 0;
  M.bajada(vista, de(i), j > i && de(j), j > i ? (va ? [color, color, paso(.9, 1, f), 0] : otro ? [paso(.36, .64, f), paso(.36, .7, f), paso(.36, .64, f), 0] : [paso(.22, .72, f), paso(.35, .92, f), paso(.9, 1, f), 0]) : [0, 0, 1, 0], medio ? [.95 * Math.sin(Math.PI * fina) ** 1.6, -.3 + fina * 1.3, 8 + deriva, -.62] : [Math.sin(Math.PI * n) ** 1.5, -.25 + n * 1.25, 3 + deriva, -.55], va, [mar, hora]);
}
/* Si el teléfono no puede con el lienzo: las mismas fotos, una sobre otra */
const capas = {};
function sinLienzo(t) {
  if (M || M === null) return;
  const on = { cielo: 1, aire: v < 1 ? paso(.35, .75, v) : 1, lote: paso(.3, .8, t) }, h = quita ? quita.casa : enVista, a = quita ? quita.de : avance; if (t >= 1 && a > 0 && (quita || lista)) { const { pasos } = CASAS[h], i = pasos.findIndex((p) => a <= p.a + 1e-6), p = pasos[i], k = quita ? 1 - paso(0, 1, barrido()) : 1; if (i) on[foto(h, i)] = k; on[foto(h, i + 1)] = k * paso(.1, .9, (a - p.de) / (p.a - p.de)); if (noche > 0) on[foto(h, 6)] = k * noche; }
  for (const n of Object.keys(on)) if (!capas[n] && on[n] > 0) { const im = capas[n] = new Image, C = CIELOS[cielo()]; im.src = `fotos/${n === 'cielo' ? cielo() : n}.${ext}`; im.alt = ''; if (n === 'cielo') im.style.cssText = `left:${-C[2] / C[0]}px;top:${-C[3] / C[1]}px;width:${1 / C[0]}px;height:${1 / C[1]}px`; $('fotos').append(im); }
  for (const n in capas) ver(capas[n], on[n] || 0);
}

/* ---------- La forma del lugar ---------- */
/* Con qué fila de la foto toca el suelo cada cosa se sabe qué tan cerca está; así, al moverse la cámara, lo de cerca corre más que lo de lejos.
   Cada figura: [esquinas x,y…, y función que da esa cercanía] */
const recta = (a, b, c, d) => (q) => b + (d - b) * tope((q - a) / (c - a)), base = (y) => (y - 163) / 679;
const VECINOS = [
  [[-60, 325, 160, 325, 332, 378, 322, 505, 45, 700, -60, 700], (x) => base(recta(45, 690, 315, 500)(x))],
  [[1460, 325, 1280, 325, 1094, 374, 1104, 510, 1375, 705, 1460, 705], (x) => base(recta(1105, 505, 1375, 695)(x))],
  [[1230, 545, 1290, 520, 1390, 545, 1400, 640, 1330, 765, 1265, 765, 1215, 690], () => base(745)], [[1100, 520, 1155, 495, 1222, 530, 1200, 632, 1120, 632], () => base(628)],
];
const FORMAS = [
  [[[308, 472, 650, 314, 762, 314, 1062, 472, 1006, 480, 1006, 668, 352, 668, 352, 480], (x, y) => recta(318, .62, 470, .74)(y)]],
  [[[316, 500, 405, 430, 622, 426, 800, 424, 968, 430, 988, 498, 1062, 498, 1112, 562, 1078, 715, 835, 712, 325, 695], (x, y) => recta(430, .6, 540, .79)(y)]],
  [[[436, 328, 830, 326, 838, 426, 1000, 428, 1008, 668, 840, 682, 438, 668, 428, 535, 412, 408, 436, 398], (x, y) => recta(326, .7, 352, .735)(y)]],
];
/* Plantas que mueve la brisa: [centro x,y, ancho, alto, fuerza]. Las del fondo cubren todo; el color verde decide */
const PLANTAS = [[[700, 372, 460, 100, .85], [1270, 290, 130, 85, 1.25], [945, 335, 70, 75, 1.2], [70, 285, 180, 60, .7], [1305, 620, 100, 95, 1.25], [1155, 548, 66, 52, 1.1], [1090, 505, 50, 38, 1], [330, 520, 60, 60, .5], [90, 700, 130, 110, .55]], [[462, 690, 112, 76, .55]], [[800, 750, 60, 60, .3]], [[272, 690, 88, 66, 1.1], [385, 570, 55, 50, .9]]];
function mapas() {
  const w = 176, h = 141, dentro = (q, x, y) => { let d = false; for (let i = 0, j = q.length - 2; i < q.length; j = i, i += 2) if (q[i + 1] > y !== q[j + 1] > y && x < (q[j] - q[i]) * (y - q[i + 1]) / (q[j + 1] - q[i + 1]) + q[i]) d = !d; return d; };
  const fondo = [[163, 0], [230, .05], [320, .33], [445, .46], [500, .496], [842, 1], [1124, 1.42]], piso = (y) => { if (y <= 163) return 0; const i = fondo.findIndex((f) => y <= f[0]); return i < 0 ? 1.42 : recta(...fondo[i - 1], ...fondo[i])(y); };
  const a = new Uint8Array(w * h * 4), b = new Uint8Array(w * h * 4);
  for (let c = 0; c < 4; c++) {
    const figuras = c ? [...VECINOS, ...FORMAS[c - 1]] : VECINOS; let f = new Float32Array(w * h), caja = new Float32Array(w * h);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const x = (i + .5) * W / w, y = (j + .5) * H / h; f[j * w + i] = piso(y); for (const [q, fn] of figuras) if (dentro(q, x, y)) caja[j * w + i] = Math.max(caja[j * w + i], fn(x, y));
      b[(j * w + i) * 4 + c] = 170 * PLANTAS[c].reduce((m, [cx, cy, rx, ry, g]) => Math.max(m, g * paso(1.25, .75, Math.hypot((x - cx) / rx, (y - cy) / ry))), 0);
    }
    /* cada cosa crece un poco hacia afuera y su orilla se suaviza ahí: así la casa gira entera, sin doblarse, y nada se corta */
    f = f.map((q, n) => { const i = n % w, j = n / w | 0; for (let y = -2; y < 3; y++) for (let x = -2; x < 3; x++) q = Math.max(q, caja[tope(j + y, 0, h - 1) * w + tope(i + x, 0, w - 1)]); return q; });
    for (const [dx, dy] of [[1, 0], [0, 1], [1, 0], [0, 1]]) { const g = new Float32Array(w * h); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { let s = 0; for (let k = -1; k < 2; k++) s += f[tope(j + k * dy, 0, h - 1) * w + tope(i + k * dx, 0, w - 1)]; g[j * w + i] = s / 3; } f = g; }
    f.forEach((q, i) => { a[i * 4 + c] = Math.min(255, q / 1.5 * 255); });
  }
  M.mapa(7, a); M.mapa(8, b);
}

/* ---------- Las fotos ---------- */
let ext = 'jpg'; const bajadas = {}, foto = (i, k) => `casa${i + 1}-${k}`, respira = () => new Promise((r) => setTimeout(r));
const trae = (n) => (bajadas[n] ||= fetch(`fotos/${n}.${ext}`).then((r) => { if (!r.ok) throw Error(r.status); return r.blob(); }).catch((e) => { delete bajadas[n]; throw e; }));
const abre = async (b) => { try { return await createImageBitmap(b); } catch { const i = new Image; i.src = URL.createObjectURL(b); await i.decode(); URL.revokeObjectURL(i.src); return i; } };
async function sube(n) { if (!M || M.tiene(n)) return; const im = await abre(await trae(n)); if (M && !M.tiene(n)) M.sube(n, im); im.close?.(); }
async function cargaCasa(i, cuantas = 5) {
  const n = [1, 2, 3, 4, 5].map((k) => foto(i, k)); n.forEach((q) => trae(q).catch(() => {}));
  if (!M) { await Promise.all(n.map(trae)); return; }
  if (!quita) CASAS.forEach((c, j) => { if (j !== i) [1, 2, 3, 4, 5, 6].forEach((k) => M?.suelta(foto(j, k))); });
  await sube('lote'); for (let k = 0; k < cuantas; k++) { await sube(n[k]); await respira(); }
}
const listas = (i) => { const k = M ? [1, 2, 3, 4, 5].findIndex((q) => !M.tiene(foto(i, q))) : -1; return k < 0 ? 5 : k; };   /* cuántas etapas seguidas ya tienen su foto */
async function abreLienzo() {
  const p = $('poster'); if (!p.complete) await new Promise((r) => { p.onload = p.onerror = r; }); await Promise.race([p.decode().catch(() => {}), new Promise((r) => setTimeout(r, 600))]); if (/avif/.test(p.currentSrc)) ext = 'avif';
  try { M = motor($('lienzo')) || undefined; if (M) mapas(); } catch (e) { console.warn(e); M = undefined; }
  if (!M) { $('poster').hidden = true; ensucia(); return; }
  $('lienzo').addEventListener('webglcontextlost', () => { M = undefined; abierto = false; $('lienzo').classList.remove('si'); $('poster').hidden = true; ensucia(); });
  try { await sube(cielo()); await sube('aire'); } catch { await sube('aire').catch(() => {}); }
  if (!M.tiene('aire')) return; abierto = true; dibuja(); $('lienzo').classList.add('si'); ensucia();
  for (const n of ['lote', 'medio1', 'medio2']) { trae(n).catch(() => {}); } traeCaminos(); for (const n of ['medio1', 'medio2', 'lote']) { await sube(n).catch(() => {}); ensucia(); await respira(); }
  cargaCasa(S.casa).catch(() => {});
}
/* Los puntos que caminan entre foto y foto */
async function traeCaminos() {
  if (!M || !window.DecompressionStream) return;
  for (const n of ['medio1', 'medio2', 'lote']) try { const q = await fetch(`fotos/${n}.bin`); if (q.ok && M) { M.camina(n, new Int16Array(await new Response(q.body.pipeThrough(new DecompressionStream('deflate'))).arrayBuffer())); ensucia(); } } catch {}
}

/* ---------- La construcción ---------- */
function pintaObra() {
  const c = CASAS[enVista], p = avance, r = $('avance'), i = Math.max(0, c.pasos.findIndex((q) => p <= q.a + 1e-6)), e = c.pasos[i];
  if (r.dataset.c !== '' + enVista) { r.dataset.c = enVista; r.style.setProperty('--cortes', c.pasos.slice(0, 4).map((q) => `linear-gradient(#fff,#fff) calc(15px + (100% - 30px)*${q.a.toFixed(4)})/3px 100% no-repeat`).join(',')); }
  if (quiere === null) r.value = (quita ? quita.de * (1 - paso(0, .8, barrido())) : p) * 1000; llena(r); r.disabled = !lista;
  $('etapa').textContent = p <= 0 ? (quita && puesta ? 'Limpiando el lote' : puesta && !lista ? 'Preparando la obra' : 'Terreno') : p >= 1 ? (anochece ? (noche < 1 ? 'Cae la tarde' : 'De noche') : 'Terminada') : `${i === 4 && p > entre(e.de, e.a, .58) ? c.fin : e.n}, ${i + 1} de 5`; r.setAttribute('aria-valuetext', $('etapa').textContent); $('luz').setAttribute('aria-pressed', !!anochece); $('luz').title = anochece ? 'Ver de día' : 'Ver de noche'; sucio = true;
}
/* Barre lo que haya y deja el lote limpio */
function limpia() {
  obra = quiere = null;
  if (!quita && avance > 0 && lista && !quieto) { quita = { casa: enVista, de: avance, t: 0 }; quita.listo = new Promise((r) => { quita.fin = r; }); }
  avance = anochece = pausa = 0; despierta();
}
/* Quita la casa anterior, espera las primeras fotos y arranca la obra; las demás llegan mientras se construye */
let vez = 0;
async function arma() {
  const i = S.casa, yo = ++vez; limpia(); lista = false; pintaObra();
  [1, 2, 3, 4, 5, 6].forEach((k) => trae(foto(i, k)).catch(() => {}));
  if (quita) { await quita.listo; if (yo !== vez) return; }
  enVista = i; pintaObra();
  try { await cargaCasa(i, quieto ? 5 : 2); } catch { if (yo === vez) $('etapa').textContent = 'Sin conexión'; return; }
  if (yo !== vez) return; lista = true; if (!puesta) return pintaObra(); if (quieto) avance = 1; else obra = {}; pintaObra(); despierta();
  if (M && quieto) await sube(foto(i, 6)).then(() => { if (yo === vez) { pintaObra(); despierta(); } }).catch(() => {});
  if (M && !quieto) try { for (const k of [3, 4, 5, 6]) { await trae(foto(i, k)); await new Promise((r) => setTimeout(r, 260)); if (yo !== vez) return; await sube(foto(i, k)); despierta(); } } catch { if (yo === vez && listas(i) < 5) $('etapa').textContent = 'Sin conexión'; }
}
const guarda = () => { if (!navigator.connection?.saveData) CASAS.forEach((c, j) => [1, 2, 3, 4, 5, 6].forEach((k) => trae(foto(j, k)).catch(() => {}))); };
$('avance').oninput = (e) => { obra = null; pausa = 0; quiere = e.target.value / 1000; if (quieto) { avance = quiere; quiere = null; } pintaObra(); despierta(); };
$('otra').onclick = arma;
$('luz').onclick = () => { pausa = 0; anochece = +!anochece; if (quieto) noche = anochece; pintaObra(); despierta(); };
$('tabs').onclick = (e) => { const b = e.target.closest('[data-c]'); if (!b) return; S.casa = +b.dataset.c; pinta(); arma(); ensucia(); };

/* ---------- Movimiento ---------- */
function cuadro(ahora) {
  const crudo = (ahora - antes) / 1000 || .016, dt = Math.min(.05, Math.max(.001, crudo)); antes = ahora; vivo = 0; let sigue = false;
  if (Math.abs(meta - v) > .0005) { v = quieto ? meta : v + (meta - v) * (1 - Math.exp(-dt * 7)); sucio = sigue = true; } else if (v !== meta) { v = meta; sucio = true; }
  if (abierto && entrada < 1) { entrada = Math.min(1, entrada + dt / 3.2); sucio = sigue = true; }
  if (abierto && !quieto && v < .7 && deriva < 14) { deriva += dt * Math.min(1, (14 - deriva) / 5 + .02); sucio = sigue = true; }
  if (!lado) { const [x, y] = blanco(), k = quieto ? 1 : 1 - Math.exp(-dt * 4.2); if (Math.hypot(x - mira.x, y - mira.y) > .4) { mira.x += (x - mira.x) * k; mira.y += (y - mira.y) * k; sucio = sigue = true; } }
  if (baja) { const m = baja.t; baja.t += dt / 2.8; if (m < .5 && baja.t >= .5) { S.lote = baja.a; pinta(); } if (baja.t >= 1) baja = null; sucio = sigue = true; }
  if (quita) { quita.t = Math.min(1, quita.t + dt / 1.6); sucio = sigue = true; if (barrido() >= 1 || v < 2) { const q = quita; quita = null; q.fin(); } pintaObra(); }
  if (lista && (obra || quiere !== null)) {
    const { pasos, dura } = CASAS[enVista], n = listas(enVista), max = n < 5 ? pasos[n].ini : 1, antesDe = avance;
    if (quiere !== null) { const m = Math.min(quiere, max); avance = Math.abs(m - avance) < .0008 ? m : avance + (m - avance) * (1 - Math.exp(-dt * 9)); if (avance === quiere) quiere = null; }
    else { avance = Math.min(max, avance + dt / dura); if (avance >= 1) { obra = null; pausa = 1.1; guarda(); } }
    if (avance !== antesDe) { pintaObra(); sigue = true; }
  }
  /* terminada la casa, cae la tarde y se encienden las luces */
  if (pausa > 0) { if (avance < 1) pausa = 0; else if (M?.tiene(foto(enVista, 6))) { pausa -= dt; if (pausa <= 0) { anochece = 1; pintaObra(); } sigue = true; } }
  if (avance < 1 && !quita) anochece = 0;
  if (noche !== anochece) { noche = anochece ? Math.min(1, noche + dt / 7) : Math.max(0, noche - dt / 1.5); pintaObra(); sigue = true; }
  const vivaz = M && abierto && !quieto && enPantalla && ahora - tocado < 9e4;
  if (vivaz) { hora += dt; rodea(dt); }
  if (sigue) mideRitmo(crudo);
  /* lo que solo se mece se dibuja 30 veces por segundo, para no gastar batería */
  if (sucio) { sucio = false; pintado = ahora; dibuja(); } else if (vivaz && ultimo && ahora - pintado > 30) { pintado = ahora; pinta3d(...ultimo); }
  if (sigue || vivaz) despierta();
}
/* La cámara camina alrededor de la casa: media vuelta mientras se construye, y después va y viene despacio */
function rodea(dt) {
  const k = paso(2.45, 3, v), p = quita ? 0 : avance, enObra = p < 1; giro = enObra ? Math.PI * (1 - p) : giro + dt * .22;
  const l = 1 - Math.exp(-dt * (jala ? 5 : 1.5)), x = 27 * Math.cos(giro) + jala, z = .012 + (enObra ? .045 * Math.sin(Math.PI * p) : .012 * Math.sin(giro * 1.3)), y = enObra ? -7 * Math.sin(Math.PI * p) : 0;
  rodea.x = (rodea.x || 0) + (x - (rodea.x || 0)) * l; rodea.y = (rodea.y || 0) + (y - (rodea.y || 0)) * l; rodea.z = (rodea.z || 0) + (z - (rodea.z || 0)) * l;
  ojo.x = rodea.x * k; ojo.y = rodea.y * k; ojo.z = rodea.z * k;
}
/* Si el teléfono no alcanza, se dibuja con menos puntos; si eso no lo ayuda, se deja como estaba */
const ritmo = { n: 0, s: 0, antes: 0, nivel: 1, ya: false };
function mideRitmo(d) {
  if (ritmo.ya || d > .25) return; ritmo.n++; ritmo.s += d; if (ritmo.n < 50) return; const m = ritmo.s / ritmo.n; ritmo.n = ritmo.s = 0;
  if (ritmo.antes && m > ritmo.antes * .9) { ritmo.nivel /= .75; ritmo.ya = true; } else if (m > .025 && ritmo.nivel > .6) { ritmo.antes = m; ritmo.nivel *= .75; } else { ritmo.antes = 0; return; }
  mide();
}
function despierta() { if (!vivo) { if (performance.now() - antes > 200) antes = performance.now() - 16; vivo = requestAnimationFrame(cuadro); } }
/* Con el mouse, o jalando la foto de lado con el dedo, la persona también mueve la cámara */
let dedo = null; const vista = $('vista'), toca = () => { tocado = performance.now(); despierta(); };
vista.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse' && v > 2.6) dedo = { id: e.pointerId, x: e.clientX }; });
vista.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') jala = v > 2.6 ? -(e.clientX / innerWidth - .5) * 40 : 0; else if (dedo && dedo.id === e.pointerId) jala = tope((dedo.x - e.clientX) * .5, -46, 46); else return; toca(); });
['pointerup', 'pointercancel', 'pointerleave'].forEach((t) => vista.addEventListener(t, () => { dedo = null; jala = 0; toca(); }));
['scroll', 'pointerdown', 'keydown'].forEach((t) => addEventListener(t, toca, { passive: true })); tocado = performance.now();
new IntersectionObserver(([q]) => { enPantalla = q.isIntersecting; if (enPantalla) despierta(); }).observe(vista);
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
  const de = scrollY, y = d.getBoundingClientRect().top + de, id = d.id, dura = quieto ? 0 : id === 'lote' ? 5600 : id === 'plano' ? 3600 : id === 'cuentas' ? 1300 : 2200, t0 = performance.now(), fin = () => { const h = id === 'plano' ? document.querySelector('[data-p="1"] h2') : id === 'lote' ? $('l-n') : id === 'casa' ? $('c-n') : d.querySelector('h2'); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); } };
  if (!dura) { scrollTo(0, y); setTimeout(fin, 60); return; }
  const anda = () => { const u = tope((performance.now() - t0) / dura); scrollTo(0, entre(de, y, anda.s(u))); if (u < 1) viaje = requestAnimationFrame(anda); else { viaje = 0; setTimeout(fin, 350); } }; anda.s = (u) => entre(.5 - Math.cos(Math.PI * u) / 2, u * u * u * (u * (u * 6 - 15) + 10), .35); viaje = requestAnimationFrame(anda);
});

pinta(); pintaObra(); mide(); lee(); v = meta; dibuja(); abreLienzo();
addEventListener('scroll', lee, { passive: true }); new ResizeObserver(() => { mide(); lee(); }).observe($('vista'));
new IntersectionObserver(([q]) => document.querySelector('.top').classList.toggle('fuera', q.isIntersecting || q.boundingClientRect.top < 0), { rootMargin: '0px 0px -80% 0px' }).observe($('cuentas'));
if (location.hostname === 'localhost') window.__r = { S, ALTURAS, TAU, CASAS, camara, async ir(n, a, i = S.casa) { [mira.x, mira.y] = blanco(); while (!abierto) await respira(); for (const q of ['medio1', 'medio2', 'lote']) await sube(q); if (a !== undefined) { S.casa = enVista = i; pinta(); await cargaCasa(i); await sube(foto(i, 6)); lista = true; } vez++; entrada = 1; deriva = 14; baja = obra = quita = quiere = null; v = meta = n; puesta = n > 2.55; if (a !== undefined) avance = a; dibuja(); obra = null; pintaObra(); dibuja(); M.gl.finish(); }, get v() { return v; }, get avance() { return avance; }, get M() { return M; }, get ultimo() { return ultimo; }, get noche() { return noche; }, ojo, ritmo, pon(o) { if ('noche' in o) noche = anochece = o.noche; if ('hora' in o) hora = o.hora; tocado = o.corre ? performance.now() : -1e9; if (o.ojo) { [ojo.x, ojo.y, ojo.z] = o.ojo; } dibuja(); M.gl.finish(); } };
