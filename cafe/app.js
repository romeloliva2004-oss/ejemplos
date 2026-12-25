const $ = (i) => document.getElementById(i), lim = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), quieto = matchMedia('(prefers-reduced-motion:reduce)').matches || (location.hostname === 'localhost' && /quieto/.test(location.search));
const L = (n) => 'L\u00a0' + n;
const marca = (new URLSearchParams(location.search).get('n') || '').trim().replace(/\s+/g, ' ').slice(0, 28) || 'Café Uva';
document.querySelectorAll('[data-marca]').forEach((e) => { e.textContent = marca; }); if (marca !== 'Café Uva') document.title = marca;

// ---- Lo que se vende ---- (las cantidades son la parte del vaso que llena cada cosa)
const BEB = [
  { id: 'negro', n: 'Café negro', d: 'Solo café y agua. Para sentir el grano.', p: [30, 40], cafe: .88 },
  { id: 'leche', n: 'Café con leche', d: 'Mitad y mitad, como en la casa.', p: [40, 50], cafe: .46, leche: .44, espuma: .05 },
  { id: 'capu', n: 'Capuchino', d: 'Un tercio café, un tercio leche y un tercio espuma.', p: [55, 70], cafe: .36, leche: .34, espuma: .26, arte: 1 },
  { id: 'latte', n: 'Latte', d: 'Más leche que café. El más suave.', p: [55, 70], cafe: .24, leche: .6, espuma: .1, arte: 2 },
  { id: 'moca', n: 'Moca', d: 'Con chocolate abajo y cacao encima.', p: [65, 80], choco: .15, cafe: .3, leche: .31, espuma: .2, arte: 2, polvo: 1 },
  { id: 'helado', n: 'Café helado', d: 'Con leche fría y seis hielos.', p: [60, 75], cafe: .42, leche: .38, hielo: 1 }
];
const TAM = ['Pequeño', 'Grande'], LECHE = [['Entera', 0], ['Deslactosada', 0], ['De almendra', 10]];
const PAN = [
  { n: 'Pan de banano', d: 'Con banano y nuez.', p: 35, f: '1632931057819-4eefffa8e007' },
  { n: 'Galletas', d: 'De avena o de chocolate.', p: 25, f: '1598839950984-034f6dc7b495' },
  { n: 'Cheesecake', d: 'Horneado, sin cubierta.', p: 75, f: '1635327173758-85badf17f995' },
  { n: 'Croissant', d: 'De mantequilla, tibio.', p: 45, f: '1599940778173-e276d4acb2bb' }
];
const S = { b: BEB[2], t: 1, l: 0, a: 1, h: 0, ped: [] };
let V = null;

// ---- Armar el café ----
const vale = () => S.b.p[S.t] + (S.b.leche ? LECHE[S.l][1] : 0);
$('beb').innerHTML = BEB.map((b, i) => `<button type="button" data-b="${i}">${b.n}</button>`).join(''); $('tam').innerHTML = TAM.map((t, i) => `<button type="button" data-t="${i}">${t}</button>`).join('');
$('leche').innerHTML = LECHE.map(([n, p], i) => `<button type="button" data-l="${i}">${n}${p ? ` +${p}` : ''}</button>`).join('');
function arma() {
  document.querySelectorAll('[data-b]').forEach((e) => e.setAttribute('aria-pressed', BEB[e.dataset.b] === S.b)); document.querySelectorAll('[data-t]').forEach((e) => e.setAttribute('aria-pressed', +e.dataset.t === S.t)); document.querySelectorAll('[data-l]').forEach((e) => { e.setAttribute('aria-pressed', !!S.b.leche && +e.dataset.l === S.l); e.disabled = !S.b.leche; });
  $('f-leche').style.opacity = S.b.leche ? '' : .4; $('des').textContent = S.b.d; $('a-n').textContent = S.a; $('a-m').disabled = S.a < 1; $('a-p').disabled = S.a > 3; $('agrega').textContent = `Agregar, ${L(vale())}`;
}
$('panel').addEventListener('click', (ev) => { const e = ev.target.closest('button'); if (!e) return; const d = e.dataset;
  if (d.b) { const b = BEB[d.b]; if (b !== S.b) { S.b = b; V?.pide(b); } } else if (d.t) { S.t = +d.t; V?.tam(S.t ? 1 : .87); } else if (d.l) S.l = +d.l; else if (e.id === 'a-m') S.a--; else if (e.id === 'a-p') S.a++; else return; arma(); letras(); });
let espera; $('panel').addEventListener('submit', (e) => { e.preventDefault(); const lec = S.b.leche ? `leche ${LECHE[S.l][0].toLowerCase()}, ` : '', az = S.a ? `${S.a} de azúcar` : 'sin azúcar'; mete(`${S.b.n} ${TAM[S.t].toLowerCase()}`, lec + az, vale()); $('agrega').textContent = 'Agregado a su pedido'; clearTimeout(espera); espera = setTimeout(arma, 1500); });

$('fotos').innerHTML = PAN.map((p, i) => `<article><img src="https://images.unsplash.com/photo-${p.f}?auto=format&q=55&w=640&h=640&fit=crop" alt="${p.n}" width="640" height="640" loading="lazy"><div><b>${p.n}</b><span>${p.d}</span><button class="btn osc" data-pan="${i}">Agregar, ${L(p.p)}</button></div></article>`).join('');
$('fotos').addEventListener('click', (ev) => { const e = ev.target.closest('[data-pan]'); if (!e) return; const p = PAN[e.dataset.pan]; mete(p.n, '', p.p); e.textContent = 'Agregado'; clearTimeout(e.t); e.t = setTimeout(() => { e.textContent = `Agregar, ${L(p.p)}`; }, 1300); });

// ---- Pedido ----
function mete(n, d, p) { const y = S.ped.find((x) => x.n === n && x.d === d && x.p === p); if (y) y.c++; else S.ped.push({ n, d, p, c: 1 }); pide(); baja(); const b = $('bolsa'); b.classList.remove('salta'); void b.offsetWidth; b.classList.add('salta'); }
$('lista').addEventListener('click', (ev) => { const e = ev.target.closest('button'); if (!e) return; const x = S.ped[e.dataset.i]; x.c += +e.dataset.s; if (x.c < 1) S.ped.splice(e.dataset.i, 1); pide(); });

// Hora de Honduras (UTC−6, sin cambio de horario)
const ABRE = (d) => d === 0 ? [420, 720] : [390, 1140], hora = (m) => { const h = Math.floor(m / 60) % 24, x = String(m % 60).padStart(2, '0'); return m === 720 ? '12:00 m.' : `${h % 12 || 12}:${x} ${h < 12 ? 'a. m.' : 'p. m.'}`; };
function reloj(ms = Date.now()) { const f = new Date(ms - 6 * 36e5), d = f.getUTCDay(), m = f.getUTCHours() * 60 + f.getUTCMinutes(), [a, c] = ABRE(d); if (m >= a && m < c) return { abierto: true, m, c }; const hoy = m < a, q = hoy ? a : ABRE((d + 1) % 7)[0]; return { abierto: false, m, abre: q, dia: hoy ? 'hoy' : 'mañana' }; }
function horas(k = reloj()) { if (!k.abierto) return [`${k.dia === 'hoy' ? 'Hoy' : 'Mañana'} al abrir, ${hora(k.abre)}`]; return [...[10, 20, 30].filter((x) => k.m + x <= k.c).map((x) => `En ${x} minutos`), 'Lo tomo ahí']; }
function frase(h) { return h === 'Lo tomo ahí' ? 'Lo tomo ahí.' : h.startsWith('En ') ? `Paso por él ${h.toLowerCase()}.` : `Paso por él ${h[0].toLowerCase() + h.slice(1)}`; }
function pide() {
  const n = S.ped.reduce((s, x) => s + x.c, 0), t = S.ped.reduce((s, x) => s + x.c * x.p, 0), hay = n > 0; $('bolsa').textContent = hay ? `Ver pedido, ${L(t)}` : 'Pedir'; $('bolsa').href = hay ? '#pedido' : '#arme';
  $('vacio').hidden = hay; $('total').hidden = $('manda').hidden = !hay; $('suma').textContent = L(t);
  $('lista').innerHTML = S.ped.map((x, i) => `<li><div><b>${x.n}</b><small>${x.d ? x.d + '. ' : ''}${L(x.p * x.c)}</small></div><div class="mas"><button data-i="${i}" data-s="-1" aria-label="Quitar uno: ${x.n}">−</button><output>${x.c}</output><button data-i="${i}" data-s="1" aria-label="Agregar uno: ${x.n}">+</button></div></li>`).join('');
  const hs = horas(); S.h = Math.min(S.h, hs.length - 1); $('hora').innerHTML = hs.map((h, i) => `<button type="button" data-h="${i}" aria-pressed="${i === S.h}">${h}</button>`).join('');
  const q = $('quien').value.trim(), m = `Hola, quiero pedir en ${marca}:\n\n${S.ped.map((x) => `${x.c} ${x.n}${x.d ? ` (${x.d})` : ''}: L ${x.c * x.p}`).join('\n')}\n\nTotal: L ${t}\n${frase(hs[S.h])}${q ? `\nA nombre de ${q}.` : ''}`;
  $('msg').textContent = m; $('wa').href = 'https://wa.me/?text=' + encodeURIComponent(m);
}
$('hora').addEventListener('click', (ev) => { const e = ev.target.closest('[data-h]'); if (e) { S.h = +e.dataset.h; pide(); } }); $('quien').addEventListener('input', pide);
const abre = () => { const k = reloj(); $('abierto').textContent = k.abierto ? `Abierto hasta las ${hora(k.c)}` : `Cerrado. Abre ${k.dia} a las ${hora(k.abre)}`; }; abre(); setInterval(() => { abre(); if (S.ped.length) pide(); }, 6e4);

// ---- Letras gigantes detrás del vaso ----
const fondo = [...document.querySelectorAll('.fondo>*')], pasos = [...$('pasos').children], lz = document.querySelector('.lienzo'), arme = $('arme'), tramo = document.querySelector('.tramo'), cap = $('capas'); let W = 1, H = 1, ancha = false, libre = [0, 1], fr = .5, corre = 0;
function cabe(e, w, h, max) { let t = max; const c = document.createRange(); c.selectNodeContents(e); const pon = () => e.style.setProperty('--fs', t + 'px'); for (pon(); t > 24 && (c.getBoundingClientRect().width > w || e.offsetHeight > h || e.scrollWidth > e.clientWidth + 1); pon()) t *= .94; }
function letras() {
  W = lz.clientWidth; H = lz.clientHeight; ancha = matchMedia('(min-width:900px),(min-width:600px) and (orientation:landscape)').matches; const ts = fondo.map((e) => e.style.transform); fondo.forEach((e) => { e.style.transform = 'none'; });
  cabe(fondo[0], W - 32, H * (ancha ? .4 : .3), ancha ? 460 : 220); fondo.slice(1, 4).forEach((e) => cabe(e, W * (ancha ? .9 : .94), H * .6, ancha ? 520 : 300)); cabe(fondo[4], W * (ancha ? .44 : .9), H * (ancha ? .5 : .17), ancha ? 400 : 300);
  const ph = $('panel').offsetHeight, techo = 66; if (ancha) { libre = [.04, 1]; corre = -.23; fr = .62; } else { const l = Math.max(150, H - ph); libre = [techo / H * .7, l / H]; corre = 0; fr = lim((l - techo) / H * .86, .16, .5); }
  fondo.forEach((e, i) => { e.style.transform = ts[i]; }); V?.meta({ libre: [...libre, corre], fr, ancha });
}

// ---- Al bajar la página ----
let b = 0, q = 0;
function baja() { const y = scrollY - $('barra').offsetTop, t = Math.max(1, tramo.offsetHeight - H); $('bolsa').style.visibility = !S.ped.length && y > t + H * .7 && y < t + H * 1.5 ? 'hidden' : ''; // ya está viendo el panel
  b = lim(y / t) * 5; q = lim((y - t) / H); V?.meta({ b, q }); }
const ver = (x, i) => lim(1.6 - Math.abs(x - i) * 3.2);
function pinta() {
  const B = V ? V.S.b : b, Q = V ? V.S.q : q, sal = 1 - lim(Q * 2.5); lz.style.setProperty('--pie', sal);
  fondo.forEach((e, i) => { let o, dy; if (i === 0) { o = lim(1.35 - B * 2.6); dy = (ancha ? Math.max(Math.min(72, H * .16), H * .27 - e.offsetHeight / 2) : 0) - B * H * .3; } else { o = ver(B, i); dy = H * (ancha ? .44 : i === 4 ? .185 : .36) - e.offsetHeight / 2 - (B - i) * H * (i === 4 ? .12 : .34); } e.style.opacity = o; e.style.visibility = o > .01 ? '' : 'hidden'; e.style.transform = `translate3d(0,${dy.toFixed(1)}px,0)`; });
  pasos.forEach((e, i) => { const o = i === 0 ? lim(1.5 - B * 3.4) : i === 4 ? ver(Math.min(B, 4.15), 4) * sal * lim(1 - (B - 4.6) * 3) : ver(B, i); e.style.opacity = o; e.style.visibility = o > .01 ? 'visible' : 'hidden'; e.style.transform = `translate3d(0,${((1 - o) * (B > i ? -14 : 14)).toFixed(1)}px,0)`; });
  $('linea').style.transform = `scaleX(${(B / 5).toFixed(4)})`;
  if (V) { const cs = Q > .85 ? V.capas() : []; while (cap.children.length < 4) cap.append(document.createElement('span')); [...cap.children].forEach((e, i) => { const c = cs[i]; e.style.opacity = c ? lim((Q - .85) * 7) : 0; if (c) { if (e.textContent !== c.n) e.textContent = c.n; e.style.transform = `translate3d(${c.x.toFixed(1)}px,${(c.y - 11).toFixed(1)}px,0)`; } }); }
}
arma(); pide(); letras(); baja(); pinta();
addEventListener('scroll', () => { baja(); if (!V) pinta(); }, { passive: true });
addEventListener('resize', () => { letras(); V?.mide(); baja(); pinta(); }); document.fonts?.ready.then(() => { letras(); pinta(); });

// ---- 3D: se carga después de las letras; si no se puede, queda la foto ----
try {
  const pr = document.createElement('canvas'); if (/[?&]sin3d/.test(location.search) || !(pr.getContext('webgl2'))) throw 0;
  const [m] = await Promise.all([import('./vaso.js'), document.fonts?.load('100px "Saira Stencil One"', marca).catch(() => 0)]);
  V = m.creaVaso({ lienzo: $('c'), marca, letra: '"Saira Stencil One","Arial Black",sans-serif', quieto }); V.pide(S.b, false); V.alPintar = pinta; letras(); baja(); V.S.b = b; V.S.q = q; V.cuadro(); pinta(); document.body.classList.add('ya');
  $('c').addEventListener('webglcontextlost', () => { V.para(); V = null; document.body.classList.replace('ya', 'sin'); letras(); baja(); pinta(); });
  let cerca = true; const mira = () => cerca && !document.hidden ? V?.anda() : V?.para(); new IntersectionObserver(([e]) => { cerca = e.isIntersecting; mira(); }).observe($('barra')); document.addEventListener('visibilitychange', mira); mira();
} catch (e) { if (e) console.warn('Sin 3D:', e); document.body.classList.add('sin'); letras(); baja(); pinta(); }
if (location.hostname === 'localhost') window.__c = { va: async (x) => { document.documentElement.style.scrollBehavior = 'auto'; scrollTo(0, x <= 5 ? x / 5 * (tramo.offsetHeight - H) : tramo.offsetHeight - H + (x - 5) * H); await new Promise((r) => setTimeout(r, 1100)); return [b, q]; }, S, BEB, reloj, horas, hora, frase, letras, get V() { return V; } };
