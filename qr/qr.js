/* Generador de códigos QR propio (modo bytes, versiones 1 a 20). Devuelve una matriz de true/false. */
const QR = (() => {
  const ECW = { M: [0, 10, 16, 26, 18, 24, 16, 18, 22, 22, 26, 30, 22, 22, 24, 24, 28, 28, 26, 26, 26], Q: [0, 13, 22, 18, 26, 18, 24, 18, 22, 20, 24, 28, 26, 24, 20, 30, 24, 28, 28, 26, 30], H: [0, 17, 28, 22, 16, 22, 28, 26, 26, 24, 28, 24, 28, 22, 24, 24, 30, 28, 28, 26, 28] };
  const BLO = { M: [0, 1, 1, 1, 2, 2, 4, 4, 4, 5, 5, 5, 8, 9, 9, 10, 10, 11, 13, 14, 16], Q: [0, 1, 1, 2, 2, 4, 4, 6, 6, 8, 8, 8, 10, 12, 16, 12, 17, 16, 18, 21, 20], H: [0, 1, 1, 2, 4, 4, 4, 5, 6, 8, 8, 11, 11, 16, 16, 18, 16, 19, 21, 25, 25] };
  const FMT = { M: 0, Q: 3, H: 2 };
  const crudos = (v) => { let r = (16 * v + 128) * v + 64; if (v >= 2) { const n = Math.floor(v / 7) + 2; r -= (25 * n - 10) * n - 55; if (v >= 7) r -= 36; } return r; };
  const datosDe = (v, e) => Math.floor(crudos(v) / 8) - ECW[e][v] * BLO[e][v];
  const mul = (x, y) => { let z = 0; for (let i = 7; i >= 0; i--) { z = (z << 1) ^ ((z >>> 7) * 0x11d); z ^= ((y >>> i) & 1) * x; } return z; };
  const divisor = (g) => { const r = Array(g).fill(0); r[g - 1] = 1; let root = 1; for (let i = 0; i < g; i++) { for (let j = 0; j < g; j++) { r[j] = mul(r[j], root); if (j + 1 < g) r[j] ^= r[j + 1]; } root = mul(root, 2); } return r; };
  const resto = (d, div) => { const r = div.map(() => 0); for (const b of d) { const f = b ^ r.shift(); r.push(0); div.forEach((c, i) => (r[i] ^= mul(c, f))); } return r; };
  const bit = (x, i) => ((x >>> i) & 1) !== 0;
  function crea(texto, nivel = 'H') {
    const by = [...new TextEncoder().encode(texto)]; let e, v;
    fuera: for (e of [nivel, 'Q', 'M']) for (v = 1; v <= 20; v++) if (4 + (v < 10 ? 8 : 16) + by.length * 8 <= datosDe(v, e) * 8) break fuera;
    if (v > 20) throw new Error('largo');
    const bits = [], pon = (x, n) => { for (let i = n - 1; i >= 0; i--) bits.push((x >>> i) & 1); };
    pon(4, 4); pon(by.length, v < 10 ? 8 : 16); by.forEach((b) => pon(b, 8));
    const cap = datosDe(v, e) * 8; pon(0, Math.min(4, cap - bits.length)); pon(0, (8 - (bits.length % 8)) % 8);
    for (let p = 0xec; bits.length < cap; p ^= 0xec ^ 0x11) pon(p, 8);
    const dat = []; for (let i = 0; i < bits.length; i += 8) dat.push(parseInt(bits.slice(i, i + 8).join(''), 2));
    const nb = BLO[e][v], ec = ECW[e][v], tot = Math.floor(crudos(v) / 8), cortos = nb - (tot % nb), lc = Math.floor(tot / nb), div = divisor(ec), bl = [];
    for (let i = 0, k = 0; i < nb; i++) { const d = dat.slice(k, k + lc - ec + (i < cortos ? 0 : 1)); k += d.length; const r = resto(d, div); if (i < cortos) d.push(0); bl.push(d.concat(r)); }
    const cw = []; for (let i = 0; i < bl[0].length; i++) bl.forEach((b, j) => { if (i !== lc - ec || j >= cortos) cw.push(b[i]); });
    const n = v * 4 + 17, m = [...Array(n)].map(() => Array(n).fill(false)), f = [...Array(n)].map(() => Array(n).fill(false));
    const fn = (x, y, d) => { m[y][x] = d; f[y][x] = true; };
    for (let i = 0; i < n; i++) { fn(6, i, i % 2 === 0); fn(i, 6, i % 2 === 0); }
    const ojo = (cx, cy) => { for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) { const d = Math.max(Math.abs(dx), Math.abs(dy)), x = cx + dx, y = cy + dy; if (x >= 0 && x < n && y >= 0 && y < n) fn(x, y, d !== 2 && d !== 4); } };
    ojo(3, 3); ojo(n - 4, 3); ojo(3, n - 4);
    if (v > 1) { const na = Math.floor(v / 7) + 2, st = Math.floor((v * 8 + na * 3 + 5) / (na * 4 - 4)) * 2, ps = [6]; for (let p = n - 7; ps.length < na; p -= st) ps.splice(1, 0, p);
      ps.forEach((a, i) => ps.forEach((b, j) => { if ((i === 0 && j === 0) || (i === 0 && j === na - 1) || (i === na - 1 && j === 0)) return; for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) fn(a + dx, b + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1); })); }
    const formato = (k) => { const d = (FMT[e] << 3) | k; let r = d; for (let i = 0; i < 10; i++) r = (r << 1) ^ ((r >>> 9) * 0x537); const b = ((d << 10) | r) ^ 0x5412;
      for (let i = 0; i <= 5; i++) fn(8, i, bit(b, i)); fn(8, 7, bit(b, 6)); fn(8, 8, bit(b, 7)); fn(7, 8, bit(b, 8)); for (let i = 9; i < 15; i++) fn(14 - i, 8, bit(b, i));
      for (let i = 0; i < 8; i++) fn(n - 1 - i, 8, bit(b, i)); for (let i = 8; i < 15; i++) fn(8, n - 15 + i, bit(b, i)); fn(8, n - 8, true); };
    formato(0);
    if (v >= 7) { let r = v; for (let i = 0; i < 12; i++) r = (r << 1) ^ ((r >>> 11) * 0x1f25); const b = (v << 12) | r; for (let i = 0; i < 18; i++) { const a = n - 11 + (i % 3), c = Math.floor(i / 3); fn(a, c, bit(b, i)); fn(c, a, bit(b, i)); } }
    let i = 0; for (let r = n - 1; r >= 1; r -= 2) { if (r === 6) r = 5; for (let q = 0; q < n; q++) for (let j = 0; j < 2; j++) { const x = r - j, y = ((r + 1) & 2) === 0 ? n - 1 - q : q; if (!f[y][x] && i < cw.length * 8) { m[y][x] = bit(cw[i >>> 3], 7 - (i & 7)); i++; } } }
    const MASC = [(x, y) => (x + y) % 2, (x, y) => y % 2, (x) => x % 3, (x, y) => (x + y) % 3, (x, y) => (Math.floor(x / 3) + Math.floor(y / 2)) % 2, (x, y) => ((x * y) % 2) + ((x * y) % 3), (x, y) => (((x * y) % 2) + ((x * y) % 3)) % 2, (x, y) => (((x + y) % 2) + ((x * y) % 3)) % 2];
    const aplica = (k) => { for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (!f[y][x] && MASC[k](x, y) === 0) m[y][x] = !m[y][x]; };
    const pena = () => { let p = 0, osc = 0; const lin = (g) => { for (let a = 0; a < n; a++) { let c = null, l = 0, s = ''; for (let b = 0; b < n; b++) { const d = g(a, b); s += d ? 1 : 0; if (d === c) { l++; if (l === 5) p += 3; else if (l > 5) p++; } else { c = d; l = 1; } } for (const pa of ['10111010000', '00001011101']) for (let k = s.indexOf(pa); k >= 0; k = s.indexOf(pa, k + 1)) p += 40; } };
      lin((a, b) => m[a][b]); lin((a, b) => m[b][a]);
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { if (m[y][x]) osc++; if (x < n - 1 && y < n - 1 && m[y][x] === m[y][x + 1] && m[y][x] === m[y + 1][x] && m[y][x] === m[y + 1][x + 1]) p += 3; }
      return p + Math.floor(Math.abs((osc * 20) / (n * n) - 10)) * 10; };
    let mej = 0, min = Infinity; for (let k = 0; k < 8; k++) { aplica(k); formato(k); const p = pena(); if (p < min) { min = p; mej = k; } aplica(k); }
    aplica(mej); formato(mej); return { m, n, nivel: e, version: v };
  }
  /* Dibuja la matriz como SVG. estilo: 'suave' | 'puntos' | 'clasico'. centro: contenido SVG de 24x24 o texto */
  function svg(texto, { color = '#111', estilo = 'suave', centro = '', margen = 3 } = {}) {
    const { m, n } = crea(texto, 'H'), t = n + margen * 2; let d = '';
    if (estilo === 'puntos' && n > 57) estilo = 'suave'; // con textos muy largos los puntos ya no se leen bien
    const hueco = centro ? Math.ceil(n * .235) | 1 : 0, h0 = (n - hueco) / 2, dentro = (x, y) => hueco && x >= h0 && x < h0 + hueco && y >= h0 && y < h0 + hueco;
    const esOjo = (x, y) => (x < 7 && y < 7) || (x >= n - 7 && y < 7) || (x < 7 && y >= n - 7);
    const on = (x, y) => x >= 0 && y >= 0 && x < n && y < n && m[y][x] && !esOjo(x, y) && !dentro(x, y);
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { if (!on(x, y)) continue; const X = x + margen, Y = y + margen;
      if (estilo === 'clasico') { d += `M${X} ${Y}h1v1h-1z`; continue; }
      if (estilo === 'puntos') { d += `M${X + .015} ${Y + .5}a.485 .485 0 1 0 .97 0a.485 .485 0 1 0-.97 0z`; continue; }
      const a = on(x, y - 1), b = on(x + 1, y), c = on(x, y + 1), e = on(x - 1, y), q = (si) => (si ? 0 : .5), tl = q(a || e), tr = q(a || b), br = q(c || b), bl = q(c || e);
      d += `M${X + tl} ${Y}H${X + 1 - tr}${tr ? `a.5 .5 0 0 1 .5 .5` : ''}V${Y + 1 - br}${br ? `a.5 .5 0 0 1-.5 .5` : ''}H${X + bl}${bl ? `a.5 .5 0 0 1-.5-.5` : ''}V${Y + tl}${tl ? `a.5 .5 0 0 1 .5-.5` : ''}z`; }
    const r = estilo === 'clasico' ? [0, 0] : [2.1, 1], ojos = [[0, 0], [n - 7, 0], [0, n - 7]].map(([x, y]) => `<rect x="${x + margen + .5}" y="${y + margen + .5}" width="6" height="6" rx="${r[0]}" fill="none" stroke="${color}"/><rect x="${x + margen + 2}" y="${y + margen + 2}" width="3" height="3" rx="${r[1]}" fill="${color}"/>`).join('');
    const c = t / 2, l = hueco - 1, cen = !centro ? '' : `<rect x="${c - l / 2}" y="${c - l / 2}" width="${l}" height="${l}" rx="${estilo === 'clasico' ? 0 : l * .3}" fill="${color}"/>` + (centro.startsWith('<') ? `<svg x="${c - l * .32}" y="${c - l * .32}" width="${l * .64}" height="${l * .64}" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">${centro}</svg>` : `<text x="${c}" y="${c}" dy=".36em" text-anchor="middle" fill="#fff" font-family="Gabarito,Arial,sans-serif" font-weight="800" font-size="${centro.length > 2 ? l * .4 : l * .54}">${centro.replace(/[&<>]/g, '')}</text>`);
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${t} ${t}" width="${t * 40}" height="${t * 40}" role="img" aria-label="Código QR"><rect width="${t}" height="${t}" fill="#fff"/><path d="${d}" fill="${color}"/>${ojos}${cen}</svg>`;
  }
  return { crea, svg };
})();
if (typeof module !== 'undefined') module.exports = QR;
