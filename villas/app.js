const $ = (i) => document.getElementById(i), quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
const U = (id, w, h, fx = .5, fy = .5, z = 1) => `https://images.unsplash.com/photo-${id}?auto=format&q=46&w=${w}&h=${h}&fit=crop&crop=focalpoint&fp-x=${fx}&fp-y=${fy}${z > 1 ? `&fp-z=${z}` : ''}`;
const L = (n) => 'L\u00a0' + n.toLocaleString('en-US'), lim = (a, b, x) => Math.max(a, Math.min(b, x));

/* Nombre del cliente con ?n= */
const suyo = (new URLSearchParams(location.search).get('n') || '').trim().slice(0, 34), marca = suyo || 'Punta Carao';
if (suyo) { document.querySelectorAll('[data-marca]').forEach((e) => (e.textContent = suyo)); document.title = suyo; }
const h1 = document.querySelector('.nombre h1');
const caja = $('nombre'), pie = document.querySelector('.pie');
function ajusta() { // el nombre más grande que quepa a lo ancho y sin tocar el reloj
  const W = Math.min(innerWidth - 40, 1300), r = document.createRange(); r.selectNodeContents(h1); caja.style.transform = 'none'; h1.style.whiteSpace = '';
  let t = innerWidth < 700 ? 118 : Math.min(210, innerHeight * .26); const pon = () => h1.style.setProperty('--fs', t + 'px'), choca = () => r.getBoundingClientRect().width > W || h1.scrollWidth > h1.clientWidth + 1 || caja.offsetTop + caja.offsetHeight > pie.offsetTop - 14;
  for (pon(); t > 26 && choca(); pon()) t *= .95;
}
ajusta(); document.fonts?.load('100px Belleza').then(ajusta);

/* Una noche: 3:00 p. m. → 11:00 a. m. */
const RATOS = [ // minutos desde las 3 p. m., foto, punto de interés en vertical, texto
  [0, null, 0, 'Su villa está lista y la piscina también.'],
  [165, ['1596178060727-1f6885ee334d', .2, .74, 1.3], 0, 'El sol se mete en el mar. Usted lo ve desde la arena.'],
  [285, ['1596178064540-ba689ebd70c3', .82, .5], 0, 'La cena se sirve a la orilla de la piscina.'],
  [430, ['1596178064200-b6decfcd17bc', .5, .6], 0, 'Cama grande, aire acondicionado y nadie haciendo ruido.'],
  [925, ['1596436625790-374de967e411', .86, .5], 0, 'Amanece sobre las palmeras.'],
  [1080, ['1596178060810-72f53ce9a65c', .22, .6], 0, 'El desayuno va incluido.'],
  [1200, null, 0, 'Entrega la llave. Esa es una noche aquí.'],
];
const partes = (min) => { const t = (900 + Math.round(min)) % 1440, h = Math.floor(t / 60); return [`${h % 12 || 12}:${String(t % 60).padStart(2, '0')}`, h < 12 ? 'a. m.' : 'p. m.']; }, diaria = (min) => partes(min).join(' ');
const ratos = $('ratos'), fotos = $('fotos'); ratos.innerHTML = RATOS.map((r) => `<li><span class="voz">${diaria(r[0])}. </span>${r[3]}</li>`).join('');
const capas = [fotos.firstElementChild];
function cargaFotos() { RATOS.forEach((r) => { if (!r[1]) return; const [id, x, y, z] = r[1], p = document.createElement('picture'); p.style.opacity = 0; p.innerHTML = `<source media="(orientation:portrait)" srcset="${U(id, 800, 1510, x, y, z)}"><img class="f" alt="" src="${U(id, 1800, 1140, .5, y)}">`; fotos.append(p); capas.push(p); const im = p.querySelector('img'); im.decode?.().catch(() => {}).then(() => { p.dataset.ok = 1; pide(); }); }); }
if (document.readyState === 'complete') cargaFotos(); else addEventListener('load', cargaFotos);
const NR = RATOS.length - 1; let meta = 0, va = -1, cuadro = 0, dicho = -1, hora = -1;
const reloj = $('reloj'); let cifras = '';
function pintaHora(min) { const [s, ap] = partes(min), k = s + ap; if (k === cifras) return; cifras = k; reloj.innerHTML = [...s].map((c) => `<i${c === ':' ? ' class="p"' : ''}>${c}</i>`).join('') + `<small>${ap}</small>`; }
function dibuja() {
  cuadro = 0; const s = $('noche'), largo = s.offsetHeight - innerHeight; meta = lim(0, 1, scrollY / largo);
  if (va < 0 || quieto) va = meta; else va += (meta - va) * .16; if (Math.abs(meta - va) < .0004) va = meta;
  const x = va * NR, i = Math.min(NR - 1, Math.floor(x)), f = lim(0, 1, (x - i - .3) / .5), e = f * f * (3 - 2 * f); // cada rato descansa y luego el reloj corre
  pintaHora(RATOS[i][0] + (RATOS[i + 1][0] - RATOS[i][0]) * e);
  const j = e > .5 ? i + 1 : i; if (j !== dicho) { dicho = j; [...ratos.children].forEach((li, k) => li.classList.toggle('on', k === j)); }
  capas.forEach((p, k) => { const ult = capas.length - 1; let o = k < i ? 1 : k === i ? 1 : k === i + 1 ? e : 0; if (k > ult) return; if (k && !p.dataset.ok) o = 0; p.style.opacity = o; p.style.visibility = o <= 0 || (k < i && capas[i]?.dataset.ok) ? 'hidden' : 'visible'; if (o > 0 && !quieto) p.lastElementChild.style.transform = `scale(${(1.16 - .1 * lim(0, 1.6, x - k + .6)).toFixed(4)})`; });
  $('linea').style.transform = `scaleX(${va})`; const n = $('nombre'); n.style.opacity = lim(0, 1, 1 - (x - .25) / .4); n.style.transform = quieto ? '' : `translateY(${-x * 46}px)`; n.style.visibility = x > .68 ? 'hidden' : 'visible';
  if (va !== meta) pide();
}
function pide() { if (!cuadro) cuadro = requestAnimationFrame(dibuja); }
addEventListener('scroll', () => { if (scrollY < $('noche').offsetHeight + 200) pide(); }, { passive: true }); addEventListener('resize', () => { ajusta(); pide(); }); dibuja();

/* Fechas: se cuentan en días, sin horas, para que no se corran */
const DIA = 864e5, hoyD = new Date(), HOY = Date.UTC(hoyD.getFullYear(), hoyD.getMonth(), hoyD.getDate()) / DIA;
const F = (n) => new Date(n * DIA), num = (a, m, d) => Date.UTC(a, m, d) / DIA, sem = (n) => F(n).getUTCDay();
const MES = 'enero febrero marzo abril mayo junio julio agosto septiembre octubre noviembre diciembre'.split(' '), SEM = 'domingo lunes martes miércoles jueves viernes sábado'.split(' ');
const larga = (n) => `${SEM[sem(n)]} ${F(n).getUTCDate()} de ${MES[F(n).getUTCMonth()]}`, corta = (n) => `${F(n).getUTCDate()} de ${MES[F(n).getUTCMonth()]}`;
const tramo = (a, b) => F(a).getUTCMonth() === F(b).getUTCMonth() ? `del ${F(a).getUTCDate()} al ${corta(b)}` : `del ${corta(a)} al ${corta(b)}`;
const noches = (k) => k === 1 ? '1 noche' : `${k} noches`, pers = (k) => k === 1 ? '1 persona' : `${k} personas`;
function pascua(a) { const b = a % 19, c = Math.floor(a / 100), d = a % 100, e = (19 * b + c - Math.floor(c / 4) - Math.floor((c - Math.floor((c + 8) / 25) + 1) / 3) + 15) % 30, f = (32 + 2 * (c % 4) + 2 * Math.floor(d / 4) - e - d % 4) % 7, g = Math.floor((b + 11 * e + 22 * f) / 451), h = e + f - 7 * g + 114; return num(a, Math.floor(h / 31) - 1, h % 31 + 1); }
const morazan = (a) => { let n = num(a, 9, 1); while (sem(n) !== 3) n++; return n; }; // primer miércoles de octubre
const TIPO = { s: ['entre semana', 1], f: ['de fin de semana', 1.2], a: ['de temporada alta', 1.4] };
function tipo(n) { const d = F(n), a = d.getUTCFullYear(), m = d.getUTCMonth(), x = d.getUTCDate(), p = pascua(a), z = morazan(a); if ((m === 11 && x >= 20) || (m === 0 && x <= 4) || (n >= p - 8 && n < p) || (n >= z && n < z + 4)) return 'a'; return sem(n) > 4 ? 'f' : 's'; }

const VILLAS = [
  { id: 'jicaro', n: 'Jícaro', cap: 2, p: 1900, d: 'Para dos. Un patio cerrado con su propia piscinita y un cuarto de techo alto con mosquitero.', am: ['1 cama queen', 'Piscina propia', 'Ducha al aire libre'], f: [['1720161263981-84281892ee4b', 'Patio con piscina pequeña y sillas de mimbre', .5, .6], ['1791535767080-42f5c51e49d0', 'Cama con mosquitero blanco y techo de madera', .5, .5]] },
  { id: 'tamarindo', n: 'Tamarindo', cap: 4, p: 2900, d: 'Piscina larga entre buganvilias, sala abierta al jardín y ducha entre las plantas.', am: ['2 cuartos', 'Piscina propia', 'Cocina'], f: [['1661069543197-9a96b6d24288', 'Piscina larga con flores rojas alrededor', .5, .6], ['1651108066208-c5ee56cdffc7', 'Cuarto blanco con cama de dosel y techo de teja vista', .5, .7], ['1661069543196-9712dc126a91', 'Sala abierta al jardín', .5, .6], ['1661069543192-98a5a598ae9e', 'Ducha exterior entre plantas', .5, .5]] },
  { id: 'maranon', n: 'Marañón', cap: 6, p: 4600, d: 'La del frente. Sale de la sala a la piscina y de la piscina camina a la playa.', am: ['3 cuartos', 'Piscina con vista al mar', 'Cocina y sala'], f: [['1596178067639-5c6e68aea6dc', 'Piscina angosta entre palmeras con el mar al fondo', .5, .6], ['1596436887689-da7f170bd20c', 'Cuarto claro con piso de mosaico', .4, .6], ['1596178064746-2029b1c336d9', 'Sala con techo de madera y piso de mosaico', .5, .5]] },
  { id: 'almendro', n: 'Almendro', cap: 8, p: 5900, d: 'La más grande, para venir con toda la familia. Terraza, asador y piscina honda.', am: ['4 cuartos', 'Piscina grande', 'Asador y terraza'], f: [['1721222204632-bf9abe6f023f', 'Casa de una planta frente a la piscina', .6, .5], ['1721989519334-40923a0ee1c0', 'Piscina y sombrillas entre plantas', .5, .6], ['1612301988752-5a5b19021f45', 'Cuarto amplio con techo de madera y salida al jardín', .5, .6]] },
];
const precio = (v, n) => Math.round(v.p * TIPO[tipo(n)][1] / 50) * 50;
/* Ocupación de muestra: siempre la misma para cada villa */
const FIN = num(F(HOY).getUTCFullYear(), F(HOY).getUTCMonth() + 11, 1);
VILLAS.forEach((v, k) => { v.oc = new Set(); let s = 7919 * (k + 3), n = num(2026, 0, 1); const r = () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; while (n < FIN + 40) { n += tipo(n) === 'a' ? 1 + Math.floor(r() * 3) : 2 + Math.floor(r() * 7); const q = 1 + Math.floor(r() * 4); for (let i = 0; i < q; i++) v.oc.add(n + i); n += q; } });
const libre = (v, a, b) => { for (let n = a; n < b; n++) if (v.oc.has(n)) return false; return true; };
const caben = () => VILLAS.filter((v) => v.cap >= S.g), suma = (v, a, b) => { let t = 0; for (let n = a; n < b; n++) t += precio(v, n); return t; };
const cerca = (v, a, k) => { for (let d = 0; d < 90; d++) for (const n of [a + d, a - d]) if (n >= HOY && n + k <= FIN && libre(v, n, n + k)) return n; return null; };

/* Abre con el próximo fin de semana que tenga villas libres */
const S = { a: null, b: null, g: 2, v: null };
for (let n = HOY + 5; n < HOY + 70; n++) if (sem(n) === 5 && VILLAS.filter((v) => libre(v, n, n + 2)).length > 1) { S.a = n; S.b = n + 2; break; }
let ver = [F(S.a ?? HOY).getUTCFullYear(), F(S.a ?? HOY).getUTCMonth()];
const orden = ([a, m]) => a * 12 + m, M0 = orden([F(HOY).getUTCFullYear(), F(HOY).getUTCMonth()]), doble = matchMedia('(min-width:900px)');

function pintaMeses(foco) {
  const escogeSalida = S.a !== null && S.b === null, vs = caben(); let h = '';
  for (const q of [0, 1]) {
    const a = ver[0] + Math.floor((ver[1] + q) / 12), m = (ver[1] + q) % 12, uno = num(a, m, 1), tot = num(a, m + 1, 1) - uno; let c = '';
    for (let d = 0; d < tot; d++) {
      const n = uno + d, pas = n < HOY || n > FIN, lib = vs.filter((v) => !v.oc.has(n)), lleno = !pas && !lib.length;
      const salida = escogeSalida && n > S.a && n - S.a <= 21, no = pas || n === FIN && !salida || (lleno && !salida);
      const cl = ['d']; if (lleno) cl.push('lleno'); if (n === S.a) cl.push('ini'); if (S.b) { if (n === S.a) cl.push('dos'); if (n === S.b) cl.push('fin'); if (n > S.a && n < S.b) cl.push('en'); }
      const pr = lib.length ? Math.min(...lib.map((v) => precio(v, n))) : 0;
      c += `<button type="button" class="${cl.join(' ')}" data-d="${n}"${no ? ' disabled' : ''}${d ? '' : ` style="grid-column:${(sem(n) + 6) % 7 + 1}"`} aria-label="${larga(n)}${pas ? '' : lleno ? ', lleno' : `, desde ${pr} lempiras`}"${n === S.a || n === S.b ? ' aria-pressed="true"' : ''}><b>${d + 1}</b>${pas ? '' : `<small>${n === S.b ? 'salida' : lleno ? 'lleno' : pr.toLocaleString('en-US')}</small>`}</button>`;
    }
    h += `<div class="mes"><h3>${MES[m]} ${a}</h3><div class="dias">${['lun', 'mar', 'mié', 'jue', 'vie', 'sáb', 'dom'].map((x) => `<span>${x}</span>`).join('')}${c}</div></div>`;
  }
  $('meses').innerHTML = h; if (foco) document.querySelector(`[data-d="${foco}"]`)?.focus({ preventScroll: true });
  $('m-a').disabled = orden(ver) <= M0; $('m-s').disabled = orden(ver) >= M0 + (doble.matches ? 9 : 10);
}
const mueve = (k) => { const o = lim(M0, M0 + 10, orden(ver) + k); ver = [Math.floor(o / 12), o % 12]; pintaMeses(); };
$('m-a').onclick = () => mueve(-1); $('m-s').onclick = () => mueve(1);
let x0 = null, y0 = 0; $('meses').addEventListener('touchstart', (e) => { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
$('meses').addEventListener('touchend', (e) => { if (x0 === null) return; const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0; x0 = null; if (Math.abs(dx) > 60 && Math.abs(dx) > 2 * Math.abs(dy)) mueve(dx < 0 ? 1 : -1); }, { passive: true });
$('meses').addEventListener('click', (e) => { const b = e.target.closest('.d'); if (!b) return; const n = +b.dataset.d; if (S.a === null || S.b !== null || n <= S.a || n - S.a > 21) { S.a = n; S.b = null; } else S.b = n; pinta(n); });
$('g-m').onclick = () => { S.g--; pinta(); }; $('g-p').onclick = () => { S.g++; pinta(); };

/* Villas */
$('lista').innerHTML = VILLAS.map((v) => `<article class="vi" id="v-${v.id}"><div class="gal"><div class="car" tabindex="0" role="group" aria-label="Fotos de la villa ${v.n}">${v.f.map(([id, alt, x, y]) => `<img loading="lazy" alt="${alt}" src="${U(id, 1000, 875, x, y)}" srcset="${U(id, 800, 700, x, y)} 800w, ${U(id, 1400, 1100, x, y)} 1400w" sizes="(min-width:900px) 62vw, 100vw">`).join('')}</div><div class="pasa"><button type="button" data-k="-1" aria-label="Foto anterior"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button><span>1 de ${v.f.length}</span><button type="button" data-k="1" aria-label="Foto siguiente"><svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg></button></div></div><div class="vt"><h3>${v.n}</h3><p>${v.d}</p><ul class="am"><li>Hasta ${pers(v.cap)}</li>${v.am.map((x) => `<li>${x}</li>`).join('')}</ul><div class="est" data-e="${v.id}"></div></div></article>`).join('');
document.querySelectorAll('.gal').forEach((g) => { const c = g.querySelector('.car'), t = g.querySelector('.pasa span'), k = c.children.length; let i = 0; c.addEventListener('scroll', () => { i = Math.round(c.scrollLeft / c.clientWidth); t.textContent = `${i + 1} de ${k}`; }, { passive: true }); g.querySelector('.pasa').onclick = (e) => { const b = e.target.closest('button'); if (b) c.scrollTo({ left: (i + +b.dataset.k + k) % k * c.clientWidth, behavior: quieto ? 'auto' : 'smooth' }); }; });
function pintaVillas() {
  const k = S.b ? S.b - S.a : 0, lib = k ? caben().filter((v) => libre(v, S.a, S.b)).length : 0;
  $('v-t').textContent = !k ? 'Las cuatro villas' : lib === 0 ? 'Esas noches no queda ninguna' : lib === 1 ? 'Le queda una villa libre' : `Tiene ${['', '', 'dos', 'tres', 'cuatro'][lib]} villas libres`;
  $('ir').hidden = !k; $('ir').textContent = lib === 0 ? 'Ver otras fechas cercanas' : lib === 1 ? 'Ver la villa libre' : `Ver las ${lib} villas libres`;
  VILLAS.forEach((v) => {
    const e = document.querySelector(`[data-e="${v.id}"]`), chica = v.cap < S.g, si = k && !chica && libre(v, S.a, S.b); let h;
    if (chica) h = `<p class="no">Es para ${pers(v.cap)} y ustedes son ${S.g}.</p>`;
    else if (!k) h = `<strong>${L(v.p)}</strong><span>por noche, entre semana</span><a class="btn sec" href="#fechas">Escoger fechas</a>`;
    else if (si) h = `<strong>${L(suma(v, S.a, S.b))}</strong><span>por ${noches(k)}, ${tramo(S.a, S.b)}</span><button type="button" class="btn" data-v="${v.id}">${S.v === v.id ? 'Ver la cuenta' : `Escoger ${v.n}`}</button>`;
    else { const n = cerca(v, S.a, k); h = `<p class="no">Ocupada ${tramo(S.a, S.b)}.</p>` + (n === null ? '' : `<span>Esas ${noches(k)} las tiene libres ${tramo(n, n + k)}, a ${L(suma(v, n, n + k))}.</span><button type="button" class="btn sec" data-v="${v.id}" data-a="${n}">Cambiar a esas fechas</button>`); if (k === 1) h = h.replace('Esas 1 noche las tiene libres', 'Tiene libre la noche'); }
    e.innerHTML = h; $('v-' + v.id).classList.toggle('fuera', chica || (k > 0 && !si));
  });
}
$('lista').addEventListener('click', (e) => { const b = e.target.closest('[data-v]'); if (!b) return; S.v = b.dataset.v; if (b.dataset.a) { const k = S.b - S.a; S.a = +b.dataset.a; S.b = S.a + k; ver = [F(S.a).getUTCFullYear(), F(S.a).getUTCMonth()]; } pinta(); $('cuenta').scrollIntoView({ behavior: quieto ? 'auto' : 'smooth' }); });

/* Cuenta y mensaje */
function pintaCuenta() {
  const k = S.b ? S.b - S.a : 0, hay = k && caben().filter((v) => libre(v, S.a, S.b)); if (!hay || !hay.some((v) => v.id === S.v)) S.v = null;
  const v = VILLAS.find((x) => x.id === S.v), c = $('cuenta'), falta = !v; c.hidden = falta; $('barra').hidden = falta || enCuenta; if (falta) return;
  const t = suma(v, S.a, S.b), g = {}; for (let n = S.a; n < S.b; n++) (g[tipo(n)] ??= [0, precio(v, n)])[0]++;
  $('c-t').textContent = `Villa ${v.n}`; $('c-s').textContent = L(t); $('c-a').textContent = `Con la mitad, ${L(t / 2)}, queda apartada. El resto lo paga al llegar.`;
  $('c-f').innerHTML = `<div><dt>Llegada, 3:00 p. m.</dt><dd>${larga(S.a)}</dd></div><div><dt>Salida, 11:00 a. m.</dt><dd>${larga(S.b)}</dd></div>`;
  $('c-n').innerHTML = Object.entries(g).map(([q, [m, p]]) => `<li><span>${noches(m)} ${TIPO[q][0]}, a ${L(p)}</span><b>${L(m * p)}</b></li>`).join('') + `<li><span>Desayuno para ${S.g}</span><b>Incluido</b></li>`;
  $('b-t').textContent = `${v.n}, ${noches(k)}: ${L(t)}`;
  const quien = $('quien').value.trim(), m = `Hola, quiero consultar estas fechas en ${marca}.\n\n*Villa ${v.n}* para ${pers(S.g)}\nLlegada: ${larga(S.a)} de ${F(S.a).getUTCFullYear()}\nSalida: ${larga(S.b)} de ${F(S.b).getUTCFullYear()}\n${noches(k)}: ${L(t)}${quien ? `\n\nA nombre de ${quien}.` : ''}\n\n¿Está disponible?`;
  $('msg').textContent = m.replace(/\*/g, ''); $('wa').href = 'https://wa.me/?text=' + encodeURIComponent(m);
}
let enCuenta = false; new IntersectionObserver(([e]) => { enCuenta = e.isIntersecting || e.boundingClientRect.top < 0; $('barra').hidden = !S.v || enCuenta; }, { rootMargin: '0px 0px -25% 0px' }).observe($('cuenta'));
$('quien').addEventListener('input', pintaCuenta);
function pinta(foco) {
  S.g = lim(1, 8, S.g); $('g-n').textContent = S.g; $('g-m').disabled = S.g === 1; $('g-p').disabled = S.g === 8;
  const g = $('guia'); g.textContent = S.a === null ? 'Toque el día de llegada.' : S.b === null ? `Llega el ${larga(S.a)}. Ahora toque el día de salida.` : `${noches(S.b - S.a)}, ${tramo(S.a, S.b)}. Toque otro día para cambiar.`;
  pintaMeses(foco); pintaVillas(); pintaCuenta();
}
doble.addEventListener('change', () => pintaMeses()); pinta();
if (location.hostname === 'localhost') window.__v = { S, VILLAS, HOY, FIN, F, num, tipo, precio, libre, suma, cerca, pascua, morazan, larga, pinta };
