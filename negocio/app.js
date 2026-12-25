// Panel del dueño: aquí están las cuentas. El estante en 3D vive en estante.js.
const $ = (i) => document.getElementById(i), quieto = matchMedia('(prefers-reduced-motion:reduce)').matches;
const L = (n) => 'L\u00a0' + Math.round(n).toLocaleString('en-US'), limpia = (s) => s.replace(/[<>&"]/g, '').replace(/\s+/g, ' ').trim().slice(0, 28);
const otro = limpia(new URLSearchParams(location.search).get('n') || ''), marca = otro || 'Pulpería La Lunita';
document.querySelectorAll('[data-marca]').forEach((e) => { e.textContent = marca; }); document.title = `${marca} · Panel del dueño`;
if (location.hash === '#catalogo') location.replace('../tienda/' + location.search);

// v: cuántos se venden en un día normal; st: cuántos hay en el estante
const PR = [
  { id: 'cafe', n: 'Café molido', d: 'bolsa de 8 onzas', e: 'Café', p: 68, c: 51, v: 2.4, st: 2 },
  { id: 'sardina', n: 'Sardina', d: 'lata', e: 'Sardina', p: 28, c: 21, v: 3.5, st: 14 },
  { id: 'churro', n: 'Churritos', d: 'bolsa grande', e: 'Churritos', p: 12, c: 8, v: 7, st: 2 },
  { id: 'leche', n: 'Leche entera', d: '1 litro', e: 'Leche', p: 36, c: 31, v: 3.6, st: 8 },
  { id: 'azucar', n: 'Azúcar', d: 'bolsa de 2 libras', e: 'Azúcar', p: 34, c: 30, v: 2.8, st: 7 },
  { id: 'papel', n: 'Papel higiénico', d: '4 rollos', e: 'Papel', p: 48, c: 37, v: 1.7, st: 8 },
  { id: 'aceite', n: 'Aceite', d: 'botella de 750 ml', e: 'Aceite', p: 62, c: 52, v: 2, st: 9 },
  { id: 'jabon', n: 'Jabón para ropa', d: 'barra', e: 'Jabón', p: 22, c: 16, v: 3, st: 13 },
  { id: 'frijol', n: 'Frijoles rojos', d: 'bolsa de 2 libras', e: 'Frijoles', p: 52, c: 44, v: 3.2, st: 8 },
  { id: 'arroz', n: 'Arroz', d: 'bolsa de 5 libras', e: 'Arroz', p: 85, c: 72, v: 2.2, st: 6 },
  { id: 'fresco', n: 'Refresco de naranja', d: '2 litros', e: 'Refresco', p: 42, c: 35, v: 4.4, st: 5 },
  { id: 'huevo', n: 'Huevos', d: 'cartón de 30', e: 'Huevos', p: 135, c: 118, v: 1.8, st: 2 }];
const CUPO = { cafe: 9, sardina: 18, churro: 12, leche: 9, azucar: 9, papel: 12, aceite: 12, jabon: 16, frijol: 9, arroz: 9, fresco: 9, huevo: 12 }, por = Object.fromEntries(PR.map((p, i) => [p.id, i]));

// ---- Treinta días de ventas inventadas: siempre las mismas para la misma fecha (hora de Honduras) ----
const DIA = 864e5, ahora = new Date(Date.now() - 6 * 36e5), base = Date.UTC(ahora.getUTCFullYear(), ahora.getUTCMonth(), ahora.getUTCDate());
const SEM = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'], COR = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'], MES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'], FAC = [1.1, .78, .74, .84, .88, 1.2, 1.55];
const azar = (a, b) => { let x = Math.imul(a ^ 0x9e3779b9, 0x85ebca6b) ^ Math.imul(b + 17, 0xc2b2ae35); x = Math.imul(x ^ x >>> 15, 0x2c1b3c6d); x ^= x >>> 12; x = Math.imul(x, 0x297a2d39); return ((x ^ x >>> 15) >>> 0) / 4294967296; };
const dias = Array.from({ length: 30 }, (_, i) => { const f = new Date(base - (29 - i) * DIA), n = Math.round(f / DIA), s = f.getUTCDay(), m = f.getUTCDate(), pago = [15, 16, 30, 31, 1].includes(m) ? 1.22 : 1, va = i < 29 ? 1 : Math.min(1, Math.max(.35, (ahora.getUTCHours() - 5) / 14));
  return { s, m, me: f.getUTCMonth(), q: PR.map((p, k) => Math.round(p.v * FAC[s] * pago * (.6 + .8 * azar(n, k)) * va)) }; });
const venta = (d) => d.q.reduce((t, q, i) => t + q * PR[i].p, 0), costo = (d) => d.q.reduce((t, q, i) => t + q * PR[i].c, 0), gan = (d) => venta(d) - costo(d), hoy = dias[29], largo = (d) => `${SEM[d.s]} ${d.m} de ${MES[d.me]}`, May = (t) => t[0].toUpperCase() + t.slice(1);
const wa = (t) => 'https://wa.me/?text=' + encodeURIComponent(t.replace(/\u00a0/g, ' '));
const S = { r: 7, i: 29, todos: false, ult: null };

// ---- Hoy ----
let pinta = 0; function cuenta(hasta) { const e = $('gana'), de = +e.dataset.v || 0; e.dataset.v = hasta; cancelAnimationFrame(pinta); if (quieto || document.hidden) { e.textContent = L(hasta); return; } const t0 = performance.now(), d = de ? 420 : 1100; const f = (t) => { const k = Math.min(1, Math.max(0, (t - t0) / d)); e.textContent = L(de + (hasta - de) * (1 - (1 - k) ** 3)); if (k < 1) pinta = requestAnimationFrame(f); }; pinta = requestAnimationFrame(f); setTimeout(() => { if (+e.dataset.v === hasta) e.textContent = L(hasta); }, d + 200); }
const uni = (n) => n === 1 ? '1 producto' : `${n} productos`;
function cifras() { cuenta(gan(hoy)); $('vendio').textContent = `Vendió ${L(venta(hoy))} en ${uni(hoy.q.reduce((a, b) => a + b, 0))}.`; }

// ---- Ventas ----
function graf() {
  const v = dias.slice(30 - S.r), max = Math.max(...v.map(venta)), g = $('graf'), mes = S.r > 7; S.i = Math.max(S.i, 30 - S.r); g.classList.toggle('m', mes);
  if (g.children.length !== S.r) g.innerHTML = v.map(() => '<div><div class="t"><i class="k"></i><i class="g"><em></em></i></div><div class="e"><span></span></div></div>').join('');
  v.forEach((d, j) => { const e = g.children[j], i = 30 - S.r + j, on = i === S.i; e.className = on ? 'on' : ''; e.querySelector('.k').style.height = `${costo(d) / max * 96}%`; e.querySelector('.g').style.height = `${gan(d) / max * 96}%`; e.querySelector('em').textContent = mes ? '' : Math.round(gan(d)); e.querySelector('.e span').textContent = mes ? (on || ((29 - i) % 7 === 0 && Math.abs(i - S.i) > 2) ? d.m : '') : i === 29 ? 'Hoy' : COR[d.s]; });
  const d = dias[S.i], n = i29(S.i); $('dia').innerHTML = `<b>${S.i === 29 ? 'Hoy lleva' : `${n} ganó`} ${L(gan(d))}</b>Vendió ${L(venta(d))}. La mercadería le había costado ${L(costo(d))}.`;
  g.setAttribute('aria-valuemax', S.r); g.setAttribute('aria-valuenow', S.i - 29 + S.r); g.setAttribute('aria-valuetext', `${n}, ganó ${L(gan(d))}`);
  $('v-tit').textContent = `En ${S.r} días ha ganado ${L(v.reduce((t, x) => t + gan(x), 0))}`;
  const pm = SEM.map((_, s) => { const x = dias.slice(0, 29).filter((q) => q.s === s); return x.reduce((t, q) => t + gan(q), 0) / x.length; }), a = pm.indexOf(Math.max(...pm)), b = pm.indexOf(Math.min(...pm)), pl = (s) => SEM[s] + (s === 0 || s === 6 ? 's' : ''); $('mejor').textContent = `Los ${pl(a)} gana ${L(pm[a])} en promedio. Los ${pl(b)}, ${L(pm[b])}.`;
  $('tabla').innerHTML = [...dias].reverse().map((x, j) => `<tr><td>${j ? `${COR[x.s]} ${x.m}` : 'Hoy'}</td><td>${L(venta(x))}</td><td>${L(costo(x))}</td><td>${L(gan(x))}</td></tr>`).join('');
}
const i29 = (i) => i === 29 ? 'Hoy' : i === 28 ? 'Ayer' : May(largo(dias[i]));
$('rango').addEventListener('click', (ev) => { const r = ev.target.dataset.r; if (!r) return; S.r = +r; for (const b of $('rango').children) b.setAttribute('aria-pressed', b === ev.target); graf(); });
const toca = (ev) => { const b = $('graf').getBoundingClientRect(), i = 30 - S.r + Math.min(S.r - 1, Math.max(0, Math.floor((ev.clientX - b.left) / b.width * S.r))); if (i !== S.i) { S.i = i; graf(); } };
$('graf').addEventListener('pointerdown', toca); $('graf').addEventListener('pointermove', (ev) => { if (ev.pointerType === 'mouse' || ev.buttons) toca(ev); });
$('graf').addEventListener('keydown', (ev) => { const p = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1 }[ev.key]; if (!p) return; ev.preventDefault(); S.i = Math.min(29, Math.max(30 - S.r, S.i + p)); graf(); });

// ---- Compras: avisa lo que no llega a dos días ----
const dura = (p) => p.st / p.v, bajo = (p) => dura(p) < 1.6, falta = (p) => CUPO[p.id] - p.st, quedan = (n) => n === 1 ? 'Queda 1' : `Quedan ${n}`;
function compras() {
  const f = PR.filter(bajo).sort((a, b) => dura(a) - dura(b)), tot = f.reduce((t, p) => t + falta(p) * p.c, 0);
  $('c-tit').textContent = !f.length ? 'El estante está surtido' : f.length === 1 ? 'Hay que comprar 1 producto' : `Hay que comprar ${f.length} productos`; $('c-sub').textContent = f.length ? 'El panel mira cuánto vende al día y avisa antes de que se acabe.' : 'Nada se acaba entre hoy y mañana. Si vende algo del estante, el aviso aparece aquí.';
  $('lista').innerHTML = f.map((p) => `<li data-id="${p.id}"><b>${p.n}</b><span>${p.st ? `${quedan(p.st)}. <i>${dura(p) < 1 ? 'Se acaba hoy' : 'Se acaba mañana'}</i>` : '<i>Ya no hay</i>'}. Compre ${falta(p)}</span><button data-c="${p.id}" aria-label="Ya compré ${p.n}">Ya lo compré</button></li>`).join('');
  $('c-pie').hidden = !f.length; $('c-tot').textContent = L(tot); $('c-wa').href = wa(`Buenas. Necesito este pedido para ${marca}:\n\n${f.map((p) => `${falta(p)} ${p.n} (${p.d})`).join('\n')}\n\n¿Me lo puede traer mañana?`);
}
$('lista').addEventListener('click', (ev) => { const id = ev.target.dataset.c; if (!id) return; const p = PR[por[id]], n = falta(p), li = ev.target.closest('li'); if (li.classList.contains('ya')) return; li.classList.add('ya'); p.st += n; S.ult = null; $('deshace').hidden = true; E?.repone(id, n); $('dice').textContent = `Entraron ${n} de ${p.n}.`; marcaEti(p); setTimeout(() => { compras(); botones(); }, quieto ? 0 : 480); });

// ---- Lo que más deja ----
function deja() {
  const q = PR.map((p, i) => { const n = dias.reduce((t, d) => t + d.q[i], 0); return { p, n, g: n * (p.p - p.c) }; }).sort((a, b) => b.g - a.g), m = q[0], mv = [...q].sort((a, b) => b.n - a.n)[0], max = m.g;
  $('d-tit').textContent = `${m.p.n} es lo que más le deja`; $('d-sub').textContent = m === mv ? `También es lo que más vende: ${mv.n} en 30 días.` : `Lo que más vende es ${mv.p.n}: ${mv.n} en 30 días. Pero ahí gana ${L(mv.p.p - mv.p.c)} por unidad, y en ${m.p.n} gana ${L(m.p.p - m.p.c)}.`;
  $('rank').innerHTML = q.slice(0, S.todos ? 12 : 5).map(({ p, n, g }) => `<li><p><span>${p.n}</span><b>${L(g)}</b></p><i style="width:${g / max * 100}%"></i><small>${n} vendidos a ${L(p.p)}, le cuestan ${L(p.c)}</small></li>`).join('');
  $('todos').textContent = S.todos ? 'Ver solo los 5 primeros' : 'Ver los 12 productos'; $('todos').setAttribute('aria-expanded', S.todos);
}
$('todos').addEventListener('click', () => { S.todos = !S.todos; deja(); });

// ---- Fiado ----
const FI = [{ n: 'Don Chepe', l: 620, h: 23 }, { n: 'Karen, la del taller', l: 340, h: 9 }, { n: 'Doña Lupe', l: 185, h: 4 }, { n: 'Nahúm', l: 95, h: 2 }];
function fiado() { const t = FI.reduce((s, x) => s + (x.ya ? 0 : x.l), 0); $('f-tit').textContent = t ? `En fiado le deben ${L(t)}` : 'Nadie le debe';
  FI.forEach((x, i) => { const e = $('cuaderno').children[i], f = new Date(base - x.h * DIA); e.className = x.ya ? 'ya' : ''; e.querySelector('small').textContent = x.ya ? 'Pagó hoy' : `Desde hace ${x.h} días`; e.querySelector('button').textContent = x.ya ? 'Deshacer' : 'Ya pagó'; e.querySelector('a').href = wa(`Buenas, ${x.n.split(',')[0]}. Le escribo de ${marca}. Tiene pendiente ${L(x.l)} desde el ${f.getUTCDate()} de ${MES[f.getUTCMonth()]}. ¿Qué día le queda bien pasar? Gracias.`); }); }
$('cuaderno').innerHTML = FI.map((x, i) => `<li><p><span>${x.n}</span><b>${L(x.l)}</b></p><small></small><a target="_blank" rel="noopener" aria-label="Cobrarle a ${x.n} por WhatsApp">Cobrar</a><button data-f="${i}"></button></li>`).join('');
$('cuaderno').addEventListener('click', (ev) => { const i = ev.target.dataset.f; if (i === undefined) return; FI[i].ya = !FI[i].ya; fiado(); });

// ---- Vender desde el estante ----
let E = null; const marcaEti = (p) => E?.etiqueta(p.id, p.st, bajo(p));
function flota(id, t, no) { if (!E) return; const [x, y] = E.donde(id), b = document.createElement('b'), W = $('vuela').parentElement.clientWidth; b.textContent = t; if (no) b.className = 'no'; b.style.cssText = `left:${Math.min(W - 62, Math.max(62, x))}px;top:${y}px`; $('vuela').append(b); setTimeout(() => b.remove(), 1300); }
function vende(id) { const i = por[id], p = PR[i]; if (!p.st) { flota(id, 'Ya no hay', true); S.ult = null; $('deshace').hidden = true; $('dice').textContent = `Se acabó ${p.n}. Ya está en su lista de compras.`; return; }
  p.st--; hoy.q[i]++; E?.vende(id); flota(id, `+${L(p.p - p.c)}`); S.ult = id; $('deshace').hidden = false; $('dice').textContent = `${p.n}: vendió ${L(p.p)} y le quedan ${L(p.p - p.c)}.`; todo(p); const g = $('gana'); g.classList.remove('sube'); void g.offsetWidth; g.classList.add('sube'); }
$('deshace').addEventListener('click', () => { const id = S.ult; if (!id) return; const i = por[id], p = PR[i]; p.st++; hoy.q[i]--; E?.repone(id, 1); S.ult = null; $('deshace').hidden = true; $('dice').textContent = `Listo, ${p.n} volvió al estante.`; todo(p); });
function botones() { const h = $('botones'); if (!h.children.length) h.innerHTML = PR.map((p) => `<button data-v="${p.id}"></button>`).join(''); PR.forEach((p, i) => { h.children[i].innerHTML = `${p.n}, ${L(p.p)}<small>${p.st ? quedan(p.st) : 'Ya no hay'}</small>`; }); }
$('botones').addEventListener('click', (ev) => { const b = ev.target.closest('button'); if (b) vende(b.dataset.v); });
function todo(p) { cifras(); graf(); compras(); deja(); botones(); if (p) marcaEti(p); }
todo(); fiado();

try { if (new URLSearchParams(location.search).has('sin3d')) throw 0; await Promise.race([Promise.all([document.fonts.load('900 40px Sansita', 'Lunita ñé'), document.fonts.load('800 40px Sansita', 'Café')]), new Promise((r) => setTimeout(r, 2500))]);
  const { creaEstante } = await import('./estante.js'); E = creaEstante({ lienzo: $('c'), marca, quieto, nombres: Object.fromEntries(PR.map((p) => [p.id, p.e])), alTocar: vende });
  PR.forEach(marcaEti); E.llena(Object.fromEntries(PR.map((p) => [p.id, p.st]))); if (['localhost', '127.0.0.1'].includes(location.hostname)) window.__p = { E, PR, dias, vende, S, CUPO };
} catch (e) { if (e) console.warn(e); E = null; document.body.classList.add('sin'); $('dice').textContent = 'Toque un producto y véndalo.'; }
