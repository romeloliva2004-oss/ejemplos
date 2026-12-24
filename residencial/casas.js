/* Las tres casas, hechas de piezas. Medidas en metros. x: ancho del lote (-6 a 6), z: del frente (0) al fondo (25). */
import * as THREE from 'three';

export const uvMetros = (g) => {
  const p = g.attributes.position, n = g.attributes.normal, uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) {
    const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)), az = Math.abs(n.getZ(i));
    if (ay > ax && ay > az) { uv[i * 2] = p.getX(i); uv[i * 2 + 1] = p.getZ(i); }
    else if (ax > az) { uv[i * 2] = p.getZ(i); uv[i * 2 + 1] = p.getY(i); }
    else { uv[i * 2] = p.getX(i); uv[i * 2 + 1] = p.getY(i); }
  }
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); return g;
};
export const caja = (x0, y0, z0, x1, y1, z1) => { const g = new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0).toNonIndexed(); g.translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); return uvMetros(g); };
export const junta = (gs) => {
  const out = new THREE.BufferGeometry();
  for (const [k, s] of [['position', 3], ['normal', 3], ['uv', 2]]) { const t = gs.reduce((a, g) => a + g.attributes[k].array.length, 0), arr = new Float32Array(t); let o = 0; for (const g of gs) { arr.set(g.attributes[k].array, o); o += g.attributes[k].array.length; } out.setAttribute(k, new THREE.BufferAttribute(arr, s)); }
  return out;
};
const plano = (g) => (g.index ? g.toNonIndexed() : g);
const bola = (r, x, y, z, sy = 1, d = 2) => { const g = new THREE.IcosahedronGeometry(r, d), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const a = p.getX(i), b = p.getY(i), c = p.getZ(i), k = 1 + .13 * Math.sin(a * 5.1 / r + x * 3) * Math.cos(c * 4.7 / r + z) + .07 * Math.sin(b * 9 / r); p.setXYZ(i, a * k, b * k * sy, c * k); } g.computeVertexNormals(); g.translate(x, y, z); return plano(g); };

function taller() {
  const P = [];
  const pon = (g, m, grupo, orden = 0) => { g.computeBoundingBox(); P.push({ g, m, grupo, orden, y0: g.boundingBox.min.y }); };
  const c = (x0, y0, z0, x1, y1, z1, m, grupo, orden) => pon(caja(x0, y0, z0, x1, y1, z1), m, grupo, orden ?? (x0 + 5) * .03 + z0 * .02);
  /* Muro recto con puertas y ventanas. eje 'x' corre a lo ancho, eje 'z' corre hacia el fondo. */
  function muro(eje, fijo, a, b, y, h, vanos = [], { m = 'muro', e = .18, grupo = 'muro' } = {}) {
    const k = (u0, y0, u1, y1, w = e, d = 0) => (eje === 'x' ? caja(u0, y0, fijo - w / 2 + d, u1, y1, fijo + w / 2 + d) : caja(fijo - w / 2 + d, y0, u0, fijo + w / 2 + d, y1, u1));
    const o = (u) => (eje === 'x' ? (u + 5) * .035 + fijo * .02 : (fijo + 5) * .03 + u * .03);
    const orden = [...vanos].sort((p, q) => p[0] - q[0]); let u = a;
    for (const [v0, v1, y0, y1, t] of orden) {
      if (v0 > u) pon(k(u, y, v0, y + h), m, grupo, o(u));
      if (y0 > 0) pon(k(v0, y, v1, y + y0), m, grupo, o(v0));
      if (y1 < h) pon(k(v0, y + y1, v1, y + h), m, grupo, o(v0) + .2);
      const f = .06, Y0 = y + y0, Y1 = y + y1, W = e + .05;
      if (t === 'v' || t === 'c') {
        const n = Math.max(1, Math.round((v1 - v0) / (t === 'c' ? 1.15 : 1))), marco = [k(v0, Y0, v0 + f, Y1, W), k(v1 - f, Y0, v1, Y1, W), k(v0, Y0, v1, Y0 + f, W), k(v0, Y1 - f, v1, Y1, W)];
        for (let i = 1; i < n; i++) { const x = v0 + (v1 - v0) * i / n; marco.push(k(x - f / 2, Y0, x + f / 2, Y1, e * .5)); }
        pon(junta(marco), 'marco', 'vidrio', o(v0)); pon(k(v0 + f, Y0 + f, v1 - f, Y1 - f, .03), 'vidrio', 'vidrio', o(v0) + .02);
      } else if (t === 'p') pon(junta([k(v0 + .03, Y0, v1 - .03, Y1 - .03, .07)]), 'puerta', 'vidrio', o(v0));
      else if (t === 'g') { const l = []; for (let q = Y0 + .04; q < Y1 - .1; q += .2) l.push(k(v0 + .05, q, v1 - .05, q + .165, .07)); pon(junta(l), 'puerta', 'vidrio', o(v0)); }
      u = v1;
    }
    if (u < b) pon(k(u, y, b, y + h), m, grupo, o(u));
  }
  const inte = (eje, fijo, a, b, y, vanos, h = 2.55, grupo = 'interior') => muro(eje, fijo, a, b, y, h, vanos, { m: 'interior', e: .12, grupo });
  /* Muebles */
  const cama = (x, z, w, l, y = .16, t = 'tela1', g = 'mueble') => { c(x, y, z, x + w, y + .3, z + l, 'madera', g); c(x + .04, y + .3, z + .04, x + w - .04, y + .52, z + l - .02, 'blanco', g); c(x + .03, y + .5, z + .04 + l * .32, x + w - .03, y + .57, z + l, t, g); c(x + w * .1, y + .52, z + .12, x + w * .9, y + .66, z + .5, 'blanco', g); c(x - .05, y, z - .08, x + w + .05, y + 1, z, 'madera', g); };
  const sofa = (x, z, w, y = .16, t = 'tela2', r = 1) => { c(x, y + .1, z, x + w, y + .42, z + .9, t, 'mueble'); c(x, y + .42, r > 0 ? z : z + .68, x + w, y + .85, r > 0 ? z + .22 : z + .9, t, 'mueble'); c(x, y + .1, z, x + .18, y + .62, z + .9, t, 'mueble'); c(x + w - .18, y + .1, z, x + w, y + .62, z + .9, t, 'mueble'); };
  const mesa = (x, z, w, l, y = .16, g = 'mueble') => { c(x, y + .7, z, x + w, y + .75, z + l, 'madera', g); pon(junta([[x + .06, z + .06], [x + w - .12, z + .06], [x + .06, z + l - .12], [x + w - .12, z + l - .12]].map(([a, b]) => caja(a, y, b, a + .06, y + .7, b + .06))), 'marco', g, .4); const s = []; for (let q = z + .15; q + .45 < l + z; q += .7) for (const a of [x - .5, x + w + .06]) s.push(caja(a, y + .42, q, a + .44, y + .47, q + .44), caja(a < x ? a : a + .4, y + .47, q, (a < x ? a : a + .4) + .04, y + .9, q + .44), caja(a + .04, y, q + .04, a + .08, y + .42, q + .08), caja(a + .36, y, q + .36, a + .4, y + .42, q + .4)); pon(junta(s), 'tela1', g, .5); };
  const cocina = (x, z, l, y = .16) => { c(x, y, z, x + .6, y + .88, z + l, 'blanco', 'mueble'); c(x, y + .88, z, x + .63, y + .92, z + l, 'marco', 'mueble'); c(x, y, z + l, x + .7, y + 1.85, z + l + .75, 'metal', 'mueble'); };
  const bano = (x, z, y = .16, g = 'mueble') => { c(x, y, z, x + .4, y + .42, z + .62, 'blanco', g); c(x, y + .42, z, x + .18, y + .82, z + .5, 'blanco', g); c(x, y + .5, z + .9, x + .5, y + .86, z + 1.6, 'blanco', g); };
  /* Jardín común */
  function jardin({ camino, carro, arboles = [] }) {
    const [a, b, l] = camino; const s = []; for (let z = .1; z < l - .3; z += .95) s.push(caja(a, .02, z, b, .15, z + .8)); pon(junta(s), 'losa', 'jardin', .1);
    if (carro) { const t = []; for (let i = 0; i < 2; i++) t.push(caja(carro[0] + i * 1.55, .02, 0, carro[0] + i * 1.55 + .85, .14, carro[1])); pon(junta(t), 'losa', 'jardin', .12); }
    const h = []; for (let z = 1; z < 24; z += .78) h.push(bola(.42, -5.62, .4, z, 1.05, 1), bola(.42, 5.62, .4, z, 1.05, 1)); for (let x = -5; x <= 5; x += .8) h.push(bola(.45, x, .42, 24.5, 1.15, 1)); pon(junta(h), 'planta', 'jardin', .5);
    arboles.forEach(([x, z, r], i) => { const t = new THREE.CylinderGeometry(.09 * r, .15 * r, 1.9 * r, 7).toNonIndexed(); t.translate(x, .95 * r, z); pon(uvMetros(t), 'tronco', 'jardin', .6 + i * .1); pon(junta([bola(1.15 * r, x, 2.6 * r, z), bola(.85 * r, x + .8 * r, 2.25 * r, z + .3), bola(.8 * r, x - .75 * r, 2.35 * r, z - .3), bola(.7 * r, x + .1, 3.3 * r, z + .2)]), 'hoja', 'jardin', .68 + i * .1); });
  }
  return { P, pon, c, muro, inte, cama, sofa, mesa, cocina, bano, jardin };
}

function corredor() {
  const T = taller(), { P, pon, c, muro, inte } = T, y = .16;
  c(-5.1, 0, 5, 5.1, .14, 16.1, 'losa', 'base', 0); c(-4.95, .14, 7.3, 4.95, y, 15.95, 'piso', 'base', .1); c(-5.05, .14, 5.05, 5.05, y, 7.2, 'barro', 'base', .12);
  const h = 2.75;
  muro('x', 7.2, -5, 5, y, h, [[-3.9, -2.1, .85, 2.15, 'v'], [-.75, .3, 0, 2.2, 'p'], [1.7, 3.7, .85, 2.15, 'v']]);
  muro('x', 16, -5, 5, y, h, [[-4.3, -3.1, 1.1, 2.1, 'v'], [-2.2, -.4, 0, 2.2, 'c'], [1.9, 3.7, .9, 2.1, 'v']]);
  muro('z', -4.91, 7.29, 15.91, y, h, [[8.4, 10, .9, 2.1, 'v'], [12.6, 14, 1.1, 2.1, 'v']]);
  muro('z', 4.91, 7.29, 15.91, y, h, [[8.4, 9.9, .9, 2.1, 'v'], [11.4, 12, 1.6, 2.1, 'v'], [13.6, 15, .9, 2.1, 'v']]);
  inte('z', .9, 7.3, 15.9, y, [[9.9, 10.75, 0, 2.1, 'h'], [12.9, 13.75, 0, 2.1, 'h']]); inte('x', 10.9, .96, 4.8, y, []); inte('x', 12.7, .96, 4.8, y, []);
  // techo a dos aguas
  const zc = 10.55, z0 = 4.45, z1 = 16.65, alt = 2.25, ye = y + h - .28;
  for (const s of [1, -1]) { const run = s > 0 ? zc - z0 : z1 - zc, L = Math.hypot(run, alt) + .05, an = Math.atan2(alt, run); const g = uvMetros(new THREE.BoxGeometry(11.3, .13, L).toNonIndexed()); g.rotateX(s > 0 ? -an : an); g.translate(0, ye + alt / 2 + .16, s > 0 ? zc - run / 2 : zc + run / 2); pon(g, 'teja', 'techo', s > 0 ? .1 : .3);
    const a = caja(-5.65, -.16, -.06, 5.65, .02, .06); a.translate(0, ye + .1, s > 0 ? z0 : z1); pon(a, 'madera', 'techo', .5); }
  const cum = new THREE.CylinderGeometry(.16, .16, 11.35, 10).toNonIndexed(); cum.rotateZ(Math.PI / 2); cum.translate(0, ye + alt + .2, zc); pon(uvMetros(cum), 'teja', 'techo', .8);
  for (const s of [-1, 1]) { const f = new THREE.Shape(); const k = alt / (zc - z0); f.moveTo(7.2 - zc, 0); f.lineTo(16 - zc, 0); f.lineTo(16 - zc, (z1 - 16) * k * .98); f.lineTo(0, alt - .06); f.lineTo(7.2 - zc, (7.2 - z0) * k * .98); const g = plano(new THREE.ExtrudeGeometry(f, { depth: .18, bevelEnabled: false })); g.rotateY(-Math.PI / 2); g.translate(s * 4.91 + .09, ye + .06, zc); pon(uvMetros(g), 'muro', 'techo', 0); }
  for (const x of [-4.8, -1.75, 1.3, 4.8]) { const b = new THREE.CylinderGeometry(.1, .1, 2.45, 10).toNonIndexed(); b.translate(x, y + 1.22, 5.3); pon(uvMetros(b), 'madera', 'muro', .5); c(x - .19, y, 5.11, x + .19, y + .32, 5.49, 'losa', 'muro', .3); }
  c(-5, y + 2.42, 5.2, 5, y + 2.62, 5.4, 'madera', 'techo', 0);
  // corredor: hamaca y bancas
  { const g = new THREE.PlaneGeometry(2.2, .9, 16, 6), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const u = p.getX(i) / 1.1, v = p.getY(i) / .45; p.setXYZ(i, p.getX(i), .62 + .8 * u * u + .12 * v * v * (1 - u * u), 6.1 + p.getY(i) * (1 - u * u * .75)); } g.computeVertexNormals(); g.translate(3.05, y, 0); pon(uvMetros(g.toNonIndexed()), 'tela1', 'jardin', .9); }
  c(-4.6, y + .4, 6.3, -2.6, y + .46, 6.8, 'madera', 'jardin', .8); c(-4.5, y, 6.4, -4.4, y + .4, 6.7, 'madera', 'jardin', .8); c(-2.8, y, 6.4, -2.7, y + .4, 6.7, 'madera', 'jardin', .8);
  T.sofa(-4.2, 7.7, 2.3); c(-3.6, y, 9.1, -2.5, y + .36, 9.7, 'madera', 'mueble'); T.mesa(-2.6, 11.3, 1, 1.7); T.cocina(-4.8, 12.2, 2.7); T.cama(2.2, 7.7, 1.6, 2); T.cama(2.4, 13.2, 1.4, 2, y, 'tela2'); T.bano(4.2, 11.05);
  T.jardin({ camino: [-.75, .35, 5], carro: [-4.7, 5], arboles: [[3.7, 2.2, .85], [-3.6, 20.6, 1.3], [3.4, 21.6, 1]] });
  return P;
}

function alero() {
  const T = taller(), { P, pon, c, muro, inte } = T, y = .16;
  c(-5, 0, 3.6, 5.05, .14, 18.1, 'losa', 'base', 0); c(-1.3, .14, 5.6, 4.9, y, 17.9, 'piso', 'base', .1); c(-4.9, .14, 9.1, -1.3, y, 17.9, 'piso', 'base', .15);
  const H = 3.35, h = 2.85;
  muro('x', 5.6, -1.4, 5, y, H, [[-1.05, .05, 0, 2.45, 'p'], [.9, 4.5, 0, 2.6, 'c']]);
  muro('z', 4.91, 5.69, 17.9, y, H, [[7, 8.2, .1, 2.6, 'v'], [10.6, 12, .9, 2.2, 'v'], [14.6, 16.6, .9, 2.2, 'v']]);
  muro('x', 18, -5, 5, y, h, [[-4.2, -2.4, .9, 2.2, 'v'], [-.6, 3.4, 0, 2.5, 'c']]);
  muro('z', -1.31, 5.69, 9, y, H, [], { m: 'piedra' });
  muro('x', 9, -5, -1.4, y, h, [[-3.9, -2.9, 0, 2.2, 'p']], { m: 'listones' });
  muro('z', -4.91, 9.09, 17.9, y, h, [[10.6, 12.2, 1.2, 2.2, 'v'], [14.6, 16.2, .9, 2.2, 'v']]);
  inte('z', -1.31, 9, 17.9, y, [[9.6, 10.5, 0, 2.1, 'h'], [16.2, 17.1, 0, 2.1, 'h']]); inte('x', 13.2, -4.8, -1.37, y, []); inte('x', 13.4, 1.7, 4.8, y, [[1.9, 2.75, 0, 2.1, 'h']]); inte('z', 1.7, 13.4, 17.9, y, [[16.6, 17.5, 0, 2.1, 'h']]);
  // losas y alero largo
  c(-1.42, y + H - .35, 5.5, 5.02, y + H - .1, 18.1, 'interior', 'techo', .1); c(-1.48, y + H - .1, 5.42, 5.08, y + H + .16, 18.1, 'muro', 'techo', .2);
  c(-5.25, y + h - .12, 3.35, 2.1, y + h + .02, 9.4, 'listones', 'techo', .35); c(-5.35, y + h + .02, 3.25, 2.2, y + h + .22, 9.5, 'marco', 'techo', .4); c(-5.05, y + h, 9.3, -1.4, y + h + .22, 18.15, 'losa', 'techo', .3);
  for (const x of [-4.95, -4.6]) c(x, y, 3.7, x + .09, y + h - .1, 3.79, 'marco', 'muro', .7);
  { const l = []; for (let x = 2.35; x < 5; x += .17) l.push(caja(x, y + 2.62, 5.2, x + .07, y + H + .05, 5.42)); pon(junta(l), 'madera', 'techo', .6); }
  T.sofa(1.6, 9, 2.6, y, 'tela1', -1); c(2.1, y, 7.4, 3.7, y + .34, 8.2, 'madera', 'mueble'); c(1.7, y, 6.1, 4.1, y + .45, 6.45, 'marco', 'mueble'); T.mesa(-.1, 14.2, 1, 2.2); T.cocina(-1.2, 10.7, 2.6); T.cama(2.8, 14.2, 1.7, 2.1, y, 'tela2'); T.cama(-3.9, 9.6, 1.4, 2); T.cama(-3.9, 13.8, 1.4, 2, y, 'tela2'); T.bano(4.25, 11.2);
  c(-.8, .14, 18.1, 3.6, .17, 21, 'listones', 'jardin', .3); T.mesa(.6, 18.7, .9, 1.5, .17, 'jardin');
  c(2.4, 0, 3.2, 4.9, .55, 4.1, 'piedra', 'jardin', .3);
  T.jardin({ camino: [-1, 0, 5.4], carro: [-4.5, 3.6], arboles: [[3.6, 3.6, .8], [-3.4, 21.4, 1.35], [4.1, 22.4, .9]] });
  return P;
}

function mirador() {
  const T = taller(), { P, pon, c, muro, inte } = T, y = .16, h = 2.8, y2 = y + h + .28, h2 = 2.75;
  c(-5.05, 0, 5.4, 5.05, .14, 16.1, 'losa', 'base', 0); c(-4.9, .14, 6.1, 4.9, y, 15.9, 'piso', 'base', .1);
  muro('x', 6, -5, 5, y, h, [[-4.6, -1.7, 0, 2.35, 'g'], [-.9, .2, 0, 2.35, 'p'], [1.2, 4.5, 0, 2.4, 'c']], { m: 'piedra' });
  muro('x', 16, -5, 5, y, h, [[-3.8, -2.4, 1, 2.1, 'v'], [.4, 4, 0, 2.4, 'c']]);
  muro('z', -4.91, 6.09, 15.91, y, h, [[12.4, 14, 1, 2.1, 'v']]); muro('z', 4.91, 6.09, 15.91, y, h, [[8, 9.6, .5, 2.3, 'v'], [12.6, 14.4, .5, 2.3, 'v']]);
  inte('z', -1.35, 6.1, 15.9, y, [[8.6, 9.5, 0, 2.1, 'h'], [13.2, 14.1, 0, 2.1, 'h']]); inte('x', 11.2, -4.8, -1.4, y, []);
  { const e = []; for (let i = 0; i < 14; i++) e.push(caja(-1.2, y + i * .21, 9 + i * .27, -.2, y + i * .21 + .08, 9.3 + i * .27)); pon(junta(e), 'madera', 'mueble', .3); }
  // planta alta
  const A = { grupo: 'alto' };
  c(-5.15, y + h, 4.85, 5.1, y2, 16.1, 'losa', 'alto', 0); c(-4.95, y2, 5.1, 2.1, y2 + .02, 15.9, 'madera', 'alto', .05); c(2.25, y2, 5.95, 5, y2 + .02, 15.9, 'listones', 'alto', .05);
  muro('x', 5, -5, 2.3, y2, h2, [[-4.4, -1.6, .1, 2.35, 'c'], [-.4, 1.8, .9, 2.35, 'v']], A);
  muro('x', 16, -5, 2.3, y2, h2, [[-4, -2.4, .9, 2.1, 'v'], [-.4, 1.2, .9, 2.1, 'v']], A); muro('z', -4.91, 5.09, 15.91, y2, h2, [[7.4, 8.4, 1.1, 2.1, 'v'], [12, 13.4, .9, 2.1, 'v']], A);
  muro('z', 2.21, 5.09, 15.91, y2, h2, [[6.6, 9.4, 0, 2.35, 'c'], [12.4, 13.8, .9, 2.1, 'v']], { grupo: 'alto', m: 'listones' });
  P.forEach((p) => { if (p.grupo === 'vidrio' && p.y0 > y2 - .1) { p.grupo = 'alto'; p.orden += .5; } });
  inte('x', 9.8, -4.8, 2.1, y2, [[-.6, .3, 0, 2.1, 'h']], 2.4, 'alto'); inte('z', -1.3, 9.9, 15.9, y2, [[10.2, 11.1, 0, 2.1, 'h']], 2.4, 'alto');
  T.cama(-3.9, 6.2, 1.9, 2.1, y2, 'tela1', 'alto'); T.cama(-4, 12.8, 1.4, 2, y2, 'tela2', 'alto'); T.cama(-.4, 12.9, 1.4, 2, y2, 'tela1', 'alto');
  c(-5.2, y2 + h2, 4.7, 2.5, y2 + h2 + .24, 16.25, 'muro', 'techo', .1); c(-5.25, y2 + h2 + .24, 4.6, 2.55, y2 + h2 + .32, 16.3, 'marco', 'techo', .2);
  // terraza: baranda de vidrio y pérgola
  c(2.4, y2 + .06, 5.55, 5, y2 + 1, 5.59, 'vidrio', 'alto', .8); c(4.98, y2 + .06, 5.6, 5.02, y2 + 1, 15.9, 'vidrio', 'alto', .85); c(2.4, y2 + 1, 5.53, 5.04, y2 + 1.05, 5.61, 'marco', 'alto', .9); c(4.96, y2 + 1, 5.55, 5.04, y2 + 1.05, 15.95, 'marco', 'alto', .9);
  { const l = []; for (let z = 6.2; z < 11.5; z += .42) l.push(caja(2.3, y2 + 2.45, z, 5.05, y2 + 2.6, z + .09)); l.push(caja(4.9, y2, 6.1, 5.02, y2 + 2.45, 6.22), caja(4.9, y2, 11.3, 5.02, y2 + 2.45, 11.42), caja(4.88, y2 + 2.34, 6, 5.04, y2 + 2.46, 11.5)); pon(junta(l), 'madera', 'techo', .6); }
  T.mesa(3.3, 7.6, .8, 1.5, y2 + .02, 'alto'); T.bano(-4.7, 10.3, y2, 'alto'); P.filter((p) => p.grupo === 'mueble' && p.y0 > y2 - .1).forEach((p) => (p.grupo = 'alto'));
  T.sofa(1.5, 9.6, 2.7, y, 'tela2', -1); c(2, y, 7.9, 3.6, y + .34, 8.7, 'madera', 'mueble'); T.mesa(2, 12.4, 1.1, 2.2); T.cocina(-1.25, 12.9, 2); T.bano(-4.7, 13.2); c(-4.3, y, 6.6, -2.3, y + 1.25, 10.8, 'marco', 'mueble');
  c(.2, .14, 16.1, 4.4, .17, 18.6, 'listones', 'jardin', .3); c(-4.6, .1, 18.8, 1.2, .16, 23, 'losa', 'jardin', .3); c(-4.2, .165, 19.2, .8, .175, 22.6, 'agua', 'jardin', .4);
  T.jardin({ camino: [-.9, .2, 5.6], carro: [-4.4, 5.6], arboles: [[3.5, 3, .95], [3.7, 21.6, 1.35]] });
  return P;
}

export const CASAS = [
  { id: 'corredor', n: 'Corredor', d: 'Techo de teja y corredor con hamaca, como las casas de siempre.', m2: 110, cuartos: 2, banos: 1, plantas: 1, precio: 1350000, hace: corredor },
  { id: 'alero', n: 'Alero', d: 'Líneas rectas, cochera techada y sala abierta al patio.', m2: 112, cuartos: 3, banos: 1, plantas: 1, precio: 1780000, hace: alero },
  { id: 'mirador', n: 'Mirador', d: 'Dos plantas con terraza, pérgola y piscina.', m2: 179, cuartos: 3, banos: 2, plantas: 2, precio: 2890000, hace: mirador },
];
