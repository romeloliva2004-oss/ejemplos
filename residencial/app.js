import { crearMundo, LOTES, FRENTE, FONDO } from './mundo.js';
import { CASAS } from './casas.js';
const $ = (i) => document.getElementById(i), L = (n) => 'L ' + Math.round(n).toLocaleString('es-HN'), quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
const TASA = .115, libres = LOTES.filter((l) => l.estado === 'libre');
const S = { lote: 44, casa: 0, conCasa: true };
let mundo = null;
const suyo = (new URLSearchParams(location.search).get('n') || '').trim().slice(0, 34), NOMBRE = suyo || 'Altos del Nance';
if (suyo) { const ps = suyo.split(/\s+/), h = document.querySelector('h1'); h.replaceChildren(...ps.flatMap((p, i) => { const s = document.createElement('span'); s.textContent = p; if (i === ps.length - 1) s.className = 'an'; return [s, ' ']; })); h.style.setProperty('--k', Math.min(1, 5.3 / Math.max(...ps.map((p, i) => p.length * (i === ps.length - 1 ? 1 : .8))))); document.querySelector('footer b').textContent = suyo; document.title = suyo + ' · Lotes en 3D'; }

/* Textos y botones */
const cuenta = (e) => LOTES.filter((l) => l.estado === e).length;
$('ley').innerHTML = `<li><i></i>${cuenta('libre')} libres</li><li><i class="r"></i>${cuenta('reservado')} reservados</li><li><i class="v"></i>${cuenta('vendido')} vendidos</li>`;
$('tabs').innerHTML = CASAS.map((c, i) => `<button type="button" data-c="${i}">${c.n}</button>`).join('');
const PAREDES = [['#f3ede1', 'Blanco hueso'], ['#e6c48f', 'Arena'], ['#cf8a5f', 'Barro'], ['#a9bca8', 'Verde salvia'], ['#8fa9bd', 'Azul gris']];
$('col').innerHTML = PAREDES.map(([c, n], i) => `<button type="button" data-p="${c}" style="background:${c}" aria-label="${n}" aria-pressed="${!i}"></button>`).join('');
function pinta() {
  const l = LOTES[S.lote - 1], c = CASAS[S.casa];
  $('esc').innerHTML = `<div><b>Lote ${l.n}</b><span>${FRENTE * FONDO} m² · ${L(l.precio)}</span></div><a class="btn" href="#lote">Ver este lote</a>`;
  $('l-n').textContent = `Lote ${l.n}`;
  $('med').innerHTML = `<div><dt>Frente</dt><dd>${FRENTE.toFixed(2)} m</dd></div><div><dt>Fondo</dt><dd>${FONDO.toFixed(2)} m</dd></div><div><dt>Área</dt><dd>${FRENTE * FONDO} m²<small>${l.v2.toLocaleString('es-HN')} varas²</small></dd></div><div><dt>Precio</dt><dd>${L(l.precio)}<small>${l.vista ? 'Con vista al golfo' : l.parque ? 'A un paso del parque' : 'Calle interna'}</small></dd></div>`;
  document.querySelectorAll('[data-c]').forEach((b) => b.setAttribute('aria-pressed', +b.dataset.c === S.casa));
  $('c-d').textContent = c.d; $('c-x').innerHTML = `<li><b>${c.m2}</b> m²</li><li><b>${c.cuartos}</b> cuartos</li><li><b>${c.banos}</b> ${c.banos > 1 ? 'baños' : 'baño'}</li><li><b>${L(c.precio)}</b></li>`;
  cuentas();
}
function cuentas() {
  const l = LOTES[S.lote - 1], c = CASAS[S.casa], total = l.precio + (S.conCasa ? c.precio : 0), p = +$('r-p').value / 100, a = +$('r-a').value, fin = total * (1 - p), i = TASA / 12, q = fin * i / (1 - (1 + i) ** (-a * 12));
  $('que').innerHTML = `<label><input type="checkbox" checked disabled><span>Lote ${l.n}</span><b>${L(l.precio)}</b></label><label><input type="checkbox" id="concasa" ${S.conCasa ? 'checked' : ''}><span>Casa ${c.n}</span><b>${L(c.precio)}</b></label>`;
  $('o-p').textContent = `${$('r-p').value} %, ${L(total * p)}`; $('o-a').textContent = `${a} años`; $('cuota').textContent = L(q);
  $('des').innerHTML = [['Precio total', L(total)], ['Prima', L(total * p)], ['A financiar', L(fin)], ['Tasa de ejemplo', (TASA * 100).toFixed(1) + ' % anual']].map(([x, y]) => `<div><dt>${x}</dt><dd>${y}</dd></div>`).join('');
  $('wa').href = 'https://wa.me/?text=' + encodeURIComponent(`Hola, me interesa el lote ${l.n} de ${NOMBRE} (${FRENTE} x ${FONDO} m)${S.conCasa ? ` con la casa ${c.n} de ${c.m2} m²` : ''}.\nTotal: ${L(total)}\nPrima: ${L(total * p)}\nPlazo: ${a} años\nCuota aproximada: ${L(q)} al mes`);
}
const ponLote = (n) => { S.lote = n; mundo?.escoger(n); pinta(); };
const salta = (d) => { const i = libres.findIndex((l) => l.n === S.lote); ponLote(libres[(i + d + libres.length) % libres.length].n); };
$('l-a').onclick = () => salta(-1); $('l-s').onclick = () => salta(1);
$('tabs').onclick = (e) => { const b = e.target.closest('[data-c]'); if (!b) return; S.casa = +b.dataset.c; mundo?.armar(S.casa); pinta(); };
$('dentro').onclick = () => { const s = $('dentro').getAttribute('aria-pressed') !== 'true'; $('dentro').setAttribute('aria-pressed', s); $('dentro').textContent = s ? 'Poner el techo' : 'Ver por dentro'; mundo?.dentro(s); };
$('hora').onclick = (e) => { const b = e.target.closest('[data-h]'); if (!b) return; document.querySelectorAll('[data-h]').forEach((x) => x.setAttribute('aria-pressed', x === b)); mundo?.hora(b.dataset.h); };
$('col').onclick = (e) => { const b = e.target.closest('[data-p]'); if (!b) return; document.querySelectorAll('[data-p]').forEach((x) => x.setAttribute('aria-pressed', x === b)); mundo?.pared(b.dataset.p); };
$('r-p').oninput = cuentas; $('r-a').oninput = cuentas; $('que').onchange = (e) => { if (e.target.id === 'concasa') { S.conCasa = e.target.checked; cuentas(); $('concasa').focus(); } };
pinta();
new IntersectionObserver(([q]) => document.querySelector('.top').classList.toggle('fuera', q.isIntersecting || q.boundingClientRect.top < 0), { rootMargin: '0px 0px -80% 0px' }).observe($('cuentas'));

/* 3D */
try {
  mundo = crearMundo($('c'), { quieto, nombre: NOMBRE, alTocarLote: (l) => { if (l.estado === 'libre') ponLote(l.n); else { $('esc').innerHTML = `<div><b>Lote ${l.n}, ${l.estado}</b><span>Toque uno con borde amarillo</span></div>`; } } });
  const tope = (a, b, c, d) => (v) => Math.min(1, Math.max(0, Math.min((v - a) / (b - a), (d - v) / (d - c)))), pon = (t, p, vis, k = '') => { const s = document.createElement('span'); s.textContent = t; s.className = k; $('eti').append(s); mundo.etiqueta(s, p, vis); };
  const vp = tope(.6, .95, 1.1, 1.4), vm = tope(1.7, 1.95, 2.15, 2.4);
  pon('Piscina', mundo.punto(-18, 6, -92), vp); pon('Cancha', mundo.punto(48, 6, -87), vp); pon('Entrada', mundo.punto(0, 9, 67), vp);
  pon('12.00 m', mundo.enLote(0, .6, -1.9), vm, 'm'); pon('25.00 m', mundo.enLote(7.6, .6, 12.5), vm, 'm');
  mundo.pared(PAREDES[0][0]); mundo.armar(-1);
  const secs = ['inicio', 'plano', 'lote', 'casa'].map($); let puesta = false;
  const lee = () => { const h = innerHeight; let v = 0; for (let i = 1; i < secs.length; i++) { const t = secs[i].getBoundingClientRect().top; v = Math.max(v, i - 1 + Math.min(1, Math.max(0, (h * .92 - t) / (h * .85)))); if (t > h * .92) break; } mundo.vista(v); if (v > 2.45 && !puesta) { puesta = true; mundo.armar(S.casa); } else if (v < 2.1 && puesta) { puesta = false; mundo.armar(-1); } };
  addEventListener('scroll', lee, { passive: true }); addEventListener('resize', lee); lee();
  requestAnimationFrame(() => requestAnimationFrame(() => $('carga').classList.add('ya'))); setTimeout(() => $('carga').classList.add('ya'), 2500);
  if (location.hostname === "localhost") window.__mundo = mundo;
} catch (err) { console.error(err); document.body.classList.add('sin3d'); $('carga').classList.add('ya'); }
