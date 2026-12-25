// El estante en 3D: es el inventario. Lo que se vende sale, lo que se compra entra. La página lleva las cuentas; aquí solo se dibuja.
import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const lim = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mez = (a, b, t) => a + (b - a) * t, suave = (t) => t * t * (3 - 2 * t), PI = Math.PI;
let semilla = 7; const az = () => (semilla = (semilla * 16807) % 2147483647) / 2147483647, entre = (a, b) => a + (b - a) * az();
const TIT = 'Sansita,"Arial Black",sans-serif';

// ---- Lienzos: se dibuja en centésimas de unidad, así nada sale estirado ----
let aniso = 4;
function lam(an, al, px, dibuja, color = true) { const c = document.createElement('canvas'); c.width = Math.round(an * px); c.height = Math.round(al * px); const x = c.getContext('2d'); x.setTransform(px / 100, 0, 0, px / 100, 0, 0); dibuja(x, an * 100, al * 100, c); const t = new T.CanvasTexture(c); if (color) t.colorSpace = T.SRGBColorSpace; t.anisotropy = aniso; return t; }
const caja = (x, c, a, b, w, h) => { x.fillStyle = c; x.fillRect(a, b, w, h); };
const elip = (x, c, a, b, rx, ry, g = 0) => { x.fillStyle = c; x.beginPath(); x.ellipse(a, b, rx, ry, g, 0, PI * 2); x.fill(); };
function letra(x, t, a, b, tam, max, c, borde) { x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; for (x.font = `900 ${tam}px ${TIT}`; x.measureText(t).width > max && tam > 3; x.font = `900 ${tam}px ${TIT}`) tam -= .5; if (borde) { x.strokeStyle = borde; x.lineWidth = tam * .22; x.strokeText(t, a, b); } x.fillStyle = c; x.fillText(t, a, b); }
const granos = (x, W, H, n, cs, rx, ry) => { for (let i = 0; i < n; i++) { const a = az() * W, b = az() * H, g = az() * PI; elip(x, 'rgba(30,8,0,.3)', a + rx * .2, b + ry * .5, rx, ry, g); elip(x, cs[i % cs.length], a, b, rx, ry, g); elip(x, 'rgba(255,255,255,.3)', a - rx * .15, b - ry * .3, rx * .42, ry * .28, g); } };
const sellos = (x, W, H, c, h = 6) => { for (const b of [0, H - h]) { caja(x, c, 0, b, W, h); for (let i = 0; i < W; i += 2) caja(x, 'rgba(0,0,0,.13)', i, b, 1, h); } };

// ---- Formas ----
// Bolsa inflada: dos caras que se juntan en las orillas, más gorda abajo
function bolsa(w, h, d, { gordo = .16, arr = .02, s = 1, sello = .06 } = {}) {
  const p = [], u = [], ix = [];
  for (let c = 0; c < 2; c++) { const A = c ? 8 : 20, B = c ? 10 : 26, b0 = p.length / 3, sg = c ? -1 : 1; for (let j = 0; j <= B; j++) for (let i = 0; i <= A; i++) {
    const a = i / A * 2 - 1, v = j / B * 2 - 1, vi = lim(v / (1 - sello * 2), -1, 1), ll = Math.pow(Math.max(0, 1 - Math.pow(Math.abs(a), 2.5)), .52) * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(vi), 3.6)), .5);
    const ar = arr * (Math.sin(a * 7 + s * 3 + v * 2) * Math.sin(v * 9 + s) + .6 * Math.sin(a * 17 - v * 6 + s * 5)) * Math.sqrt(ll) * (.5 + Math.abs(v) * .7);
    p.push(a * w / 2 * (1 - .075 * (1 - Math.pow(Math.abs(vi), 2.6))), (v + 1) / 2 * h, sg * (d / 2 * ll * (1 - gordo * v) + ar)); u.push(c ? 1 - i / A : i / A, j / B); }
    for (let j = 0; j < B; j++) for (let i = 0; i < A; i++) { const q = b0 + j * (A + 1) + i, r = q + 1, t = q + A + 1, z = t + 1; c ? ix.push(q, t, r, r, t, z) : ix.push(q, r, t, r, z, t); } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(u, 2)); g.setIndex(ix); g.computeVertexNormals(); return g;
}
// Torno: el dibujo va por altura y su centro queda al frente
function torno(pf, seg = 30) { const g = new T.LatheGeometry(pf.map(([a, b]) => new T.Vector2(a, b)), seg), H = Math.max(...pf.map((q) => q[1])), y = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < y.count; i++) u.setY(i, y.getY(i) / H); g.rotateY(PI); return g; }
function caras(qs) { const p = [], u = []; for (const [a, b, c, d, [u0, v0, u1, v1]] of qs) { p.push(...a, ...b, ...c, ...a, ...c, ...d); u.push(u0, v0, u1, v0, u1, v1, u0, v0, u1, v1, u0, v1); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(u, 2)); g.computeVertexNormals(); return g; }
const sube = (g, y) => { g.translate(0, y, 0); return g; };

// ---- Los productos: medidas, cuántos caben (a lo ancho, a lo alto, al fondo) y cómo se ven ----
function productos(arruga) {
  const M = (map, o = {}) => new T.MeshStandardMaterial({ map, roughness: .5, ...o }), plast = (map, r = .34) => M(map, { roughness: r, bumpMap: arruga, bumpScale: 1.6 });
  const P = {};
  P.cafe = { w: .6, h: 1.04, d: .42, n: [3, 1, 3], partes: [[bolsa(.6, 1.04, .44, { gordo: .1, s: 2 }), plast(lam(.6, 1.04, 420, (x, W, H) => { caja(x, '#3a1408', 0, 0, W, H); sellos(x, W, H, '#5a2410', 7); caja(x, '#f7b718', 0, 22, W, 3); caja(x, '#f7b718', 0, 86, W, 3);
    letra(x, 'Café', 30, 39, 26, 52, '#ffce3a'); letra(x, 'molido', 30, 54, 11, 40, '#fff'); for (const [a, b, g] of [[19, 71, .5], [32, 73, -.4], [43, 69, .8]]) { elip(x, '#a85a28', a, b, 7, 4.6, g); x.strokeStyle = '#3a1408'; x.lineWidth = 1.2; x.beginPath(); x.moveTo(a - 5 * Math.cos(g), b - 5 * Math.sin(g)); x.quadraticCurveTo(a + 1, b - 1.6, a + 5 * Math.cos(g), b + 5 * Math.sin(g)); x.stroke(); } }), .42)]] };
  { const R = .285, H = .4, pf = [[0, 0], [R - .02, 0], [R, .012], [R, .028], [R - .012, .04]], fin = [[R - .012, H - .04], [R, H - .028], [R, H - .012], [R - .02, H - .004], [R - .03, H - .02], [0, H - .02]];
    const met = new T.MeshStandardMaterial({ color: '#cfd6da', roughness: .26, metalness: .95 });
    P.sardina = { w: .57, h: .4, d: .57, n: [3, 3, 2], partes: [[mergeGeometries([torno(pf, 34), torno(fin, 34)]), met], [torno([[R - .012, .038], [R - .012, H - .038]], 34), M(lam(2 * PI * R, H, 420, (x, W, h) => { caja(x, '#d81e2a', 0, 0, W, h); caja(x, '#ffd21f', 0, 0, W, 6); caja(x, '#ffd21f', 0, h - 6, W, 6); for (const c of [0, W / 2, W]) { letra(x, 'Sardina', c, 14.5, 12, 44, '#fff'); elip(x, '#dfeaf2', c - 2, 26.5, 13, 4.6); x.fillStyle = '#dfeaf2'; x.beginPath(); x.moveTo(c + 9, 26.5); x.lineTo(c + 18, 21.5); x.lineTo(c + 16, 26.5); x.lineTo(c + 18, 31.5); x.fill(); elip(x, '#22405e', c - 9.5, 25.6, 1.2, 1.2); x.strokeStyle = '#6f93b0'; x.lineWidth = .9; x.beginPath(); x.moveTo(c - 5, 26.8); x.lineTo(c + 9, 26.8); x.stroke(); } }), { roughness: .38 })]] }; }
  P.churro = { w: .64, h: .92, d: .4, n: [3, 1, 4], partes: [[bolsa(.64, .92, .42, { gordo: .02, s: 5, arr: .028 }), plast(lam(.64, .92, 420, (x, W, H) => { const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#ff5a1f'); g.addColorStop(1, '#ffc21a'); caja(x, g, 0, 0, W, H); sellos(x, W, H, '#e8431a', 6); x.save(); x.translate(32, 62); x.lineCap = 'round'; for (let i = 0; i < 9; i++) { x.save(); x.rotate(-.9 + i * .23); x.translate(0, (i % 3) * 4 - 4); for (const [c, l] of [['#a83c08', 9.4], ['#ffb02e', 7.4], ['#ffd777', 2.4]]) { x.strokeStyle = c; x.lineWidth = l; x.beginPath(); x.moveTo(-15, 3); x.quadraticCurveTo(0, -5, 15, 3); x.stroke(); } x.restore(); } x.restore(); x.save(); x.translate(32, 28); x.rotate(-.09); letra(x, 'Churritos', 0, 0, 19, 53, '#fff', '#b3200c'); x.restore(); }), .22)]] };
  { const w = .23, y = .98, r = 1.17, f = 1.27, e = .012, F = [0, 0, .5, y / f], S = [.5, 0, 1, y / f], v = (h) => h / f;
    P.leche = { w: .47, h: f, d: .47, n: [3, 1, 3], partes: [[caras([[[-w, 0, w], [w, 0, w], [w, y, w], [-w, y, w], F], [[w, 0, w], [w, 0, -w], [w, y, -w], [w, y, w], S], [[w, 0, -w], [-w, 0, -w], [-w, y, -w], [w, y, -w], F], [[-w, 0, -w], [-w, 0, w], [-w, y, w], [-w, y, -w], S],
      [[-w, y, w], [w, y, w], [w, r, e], [-w, r, e], [0, v(y), .5, v(r)]], [[w, y, -w], [-w, y, -w], [-w, r, -e], [w, r, -e], [0, v(y), .5, v(r)]], [[w, y, w], [w, y, -w], [w * .82, r, -e], [w * .82, r, e], [.96, .05, .99, .06]], [[-w, y, -w], [-w, y, w], [-w * .82, r, e], [-w * .82, r, -e], [.96, .05, .99, .06]],
      [[-w, r, e], [w, r, e], [w, f, e], [-w, f, e], [0, v(r), .5, 1]], [[w, r, -e], [-w, r, -e], [-w, f, -e], [w, f, -e], [0, v(r), .5, 1]], [[-w, f, e], [w, f, e], [w, f, -e], [-w, f, -e], [0, .97, .5, 1]]]),
    M(lam(.94, f, 400, (x, W, H) => { caja(x, '#fbfbf7', 0, 0, W, H); caja(x, '#1769c9', 0, 0, W, 29); caja(x, '#1769c9', 0, H - 14, W, 14); for (const c of [23.5, 70.5]) { letra(x, 'Leche', c, 48, 19, 41, '#1769c9'); letra(x, 'entera', c, 60, 9, 30, '#123a6b'); x.fillStyle = '#d9ecfb'; x.beginPath(); x.moveTo(c - 23.5, 98); x.quadraticCurveTo(c - 8, 82, c, 92); x.quadraticCurveTo(c + 10, 104, c + 23.5, 88); x.lineTo(c + 23.5, H - 14); x.lineTo(c - 23.5, H - 14); x.fill(); elip(x, '#d9ecfb', c, 76, 4.4, 5.6); } }), { roughness: .46 })]] }; }
  P.azucar = { w: .6, h: .92, d: .44, n: [3, 1, 3], partes: [[bolsa(.6, .92, .46, { gordo: .22, s: 3, arr: .012 }), plast(lam(.6, .92, 420, (x, W, H) => { caja(x, '#fffdf8', 0, 0, W, H); for (let i = 0; i < 900; i++) caja(x, i % 2 ? 'rgba(160,140,120,.16)' : '#fff', az() * W, az() * H, .8, .8); sellos(x, W, H, '#f3b6cb', 6); elip(x, '#e02f74', 30, 44, 26, 21); elip(x, '#fff', 30, 44, 24, 19); elip(x, '#e02f74', 30, 44, 22.6, 17.6); letra(x, 'Azúcar', 30, 43, 15, 38, '#fff'); }), .3)]] };
  { const R = .215, y = .3, rollo = () => torno([[.07, 0], [R - .03, 0], [R, .03], [R, y - .03], [R - .03, y], [.07, y]], 22), gs = []; for (const a of [-1, 1]) for (const b of [0, 1]) { const g = rollo(); g.translate(a * R, b * (y + .008), 0); gs.push(g); }
    P.papel = { w: .88, h: .61, d: .45, n: [2, 2, 3], partes: [[mergeGeometries(gs), M(lam(1.3, .3, 260, (x, W, H) => { caja(x, '#fdfcfa', 0, 0, W, H); x.strokeStyle = 'rgba(150,140,170,.34)'; x.lineWidth = .8; for (let i = -40; i < W; i += 9) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i + 30, H); x.moveTo(i + 30, 0); x.lineTo(i, H); x.stroke(); } }), { roughness: .8 })],
      [sube(new RoundedBoxGeometry(.872, .3, .446, 3, .13), .304), M(lam(.872, .3, 380, (x, W, H) => { caja(x, '#7a4fc4', 0, 0, W, H); caja(x, '#ffd21f', 0, 0, W, 2.4); caja(x, '#ffd21f', 0, H - 2.4, W, 2.4); letra(x, 'Papel suave', W / 2, 15.4, 14.5, 68, '#fff'); }), { roughness: .3 })]] }; }
  P.aceite = { w: .46, h: 1.32, d: .46, n: [4, 1, 3], partes: [[torno([[0, 0], [.19, 0], [.222, .03], [.225, .1], [.212, .14], [.222, .18], [.222, .74], [.21, .8], [.18, .92], [.105, 1.06], [.082, 1.1], [.082, 1.16], [.1, 1.165], [.1, 1.3], [.09, 1.32], [0, 1.32]]), M(lam(2 * PI * .22, 1.32, 400, (x, W, H) => { const g = x.createLinearGradient(0, 24, 0, H); g.addColorStop(0, '#ffd452'); g.addColorStop(1, '#eea209'); caja(x, g, 0, 0, W, H); caja(x, '#0e8a43', 0, 0, W, 17); for (let i = 0; i < W; i += 3) caja(x, 'rgba(0,0,0,.14)', i, 0, 1.2, 16); caja(x, '#0e8a43', 0, 62, W, 46); caja(x, '#fff', 0, 62, W, 2); caja(x, '#fff', 0, 106, W, 2); for (const c of [0, W / 2, W]) { letra(x, 'Aceite', c, 80, 15, 37, '#fff'); letra(x, 'vegetal', c, 94, 9.5, 30, '#ffe04d'); } }), { roughness: .13 })]] };
  P.jabon = { w: .93, h: .29, d: .46, n: [2, 4, 2], partes: [[sube(new RoundedBoxGeometry(.92, .285, .45, 3, .045), .143), M(lam(.92, .285, 420, (x, W, H) => { const g = x.createLinearGradient(0, 0, W, 0); g.addColorStop(0, '#0aa5a0'); g.addColorStop(1, '#0c6fd1'); caja(x, g, 0, 0, W, H); for (const [a, b, r] of [[8, 9, 4], [15, 20, 2.6], [84, 8, 3], [79, 21, 4.4], [88, 18, 1.8]]) { elip(x, 'rgba(255,255,255,.35)', a, b, r, r); elip(x, '#fff', a - r * .3, b - r * .35, r * .26, r * .26); } letra(x, 'Jabón', W / 2, 15, 19, 54, '#fff', '#083f7d'); }), { roughness: .28 })]] };
  P.frijol = { w: .6, h: .98, d: .46, n: [3, 1, 3], partes: [[bolsa(.6, .98, .48, { gordo: .22, s: 7, arr: .012 }), plast(lam(.6, .98, 440, (x, W, H) => { caja(x, '#4a0f0a', 0, 0, W, H); granos(x, W, H, 520, ['#7d1a12', '#94251a', '#6a130d', '#a5301f'], 3.1, 2); sellos(x, W, H, '#ffd21f', 7); caja(x, '#ffd21f', 0, 25, W, 27); caja(x, '#fff3b8', 0, 25, W, 1.4); letra(x, 'Frijoles', 30, 36, 16, 50, '#8e1410'); letra(x, 'rojos', 30, 46.5, 8, 30, '#5a0c08'); }), .22)]] };
  P.arroz = { w: .62, h: 1.24, d: .5, n: [3, 1, 3], partes: [[bolsa(.62, 1.24, .52, { gordo: .2, s: 9, arr: .013 }), plast(lam(.62, 1.24, 440, (x, W, H) => { caja(x, '#e9e2d0', 0, 0, W, H); granos(x, W, H, 1500, ['#fffdf5', '#f6f0df', '#ffffff'], 2.1, .75); sellos(x, W, H, '#0b7d3e', 7); caja(x, '#0b7d3e', 0, 26, W, 40); x.fillStyle = '#ffd21f'; x.beginPath(); x.moveTo(0, 66); x.quadraticCurveTo(31, 56, 62, 66); x.lineTo(62, 69); x.quadraticCurveTo(31, 60, 0, 69); x.fill(); letra(x, 'Arroz', 31, 40, 23, 52, '#fff'); letra(x, '5 libras', 31, 53.5, 9, 36, '#ffe04d'); }), .24)]] };
  P.fresco = { w: .56, h: 1.52, d: .56, n: [3, 1, 3], partes: [[torno([[0, .03], [.12, .02], [.2, 0], [.25, .05], [.272, .14], [.268, .3], [.25, .4], [.262, .5], [.272, .56], [.272, .98], [.262, 1.04], [.225, 1.16], [.14, 1.3], [.092, 1.36], [.085, 1.4], [.105, 1.405], [.105, 1.51], [.095, 1.52], [0, 1.52]]), M(lam(2 * PI * .27, 1.52, 380, (x, W, H) => { const g = x.createLinearGradient(0, 12, 0, H); g.addColorStop(0, '#ff9a2b'); g.addColorStop(.2, '#ff7a0a'); g.addColorStop(1, '#e85a00'); caja(x, g, 0, 0, W, H); caja(x, '#143a8c', 0, 0, W, 12); for (let i = 0; i < W; i += 3) caja(x, 'rgba(255,255,255,.16)', i, 0, 1.2, 11.5); for (let i = 0; i < 90; i++) elip(x, 'rgba(255,225,170,.5)', az() * W, entre(16, H), .8, .8); caja(x, '#143a8c', 0, 55, W, 40); caja(x, '#ffd21f', 0, 55, W, 2.4); caja(x, '#ffd21f', 0, 92.6, W, 2.4); for (const c of [0, W / 2, W]) { letra(x, 'Naranja', c, 70, 17, 45, '#fff'); letra(x, '2 litros', c, 84, 9, 34, '#ffd21f'); } }), { roughness: .12 })]] };
  { const g = new T.PlaneGeometry(.94, .8, 48, 40); g.rotateX(-PI / 2); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const a = p.getX(i), b = p.getZ(i), o = Math.max(Math.abs(a) / .47, Math.abs(b) / .4); p.setY(i, o > .985 ? .02 : .075 + .035 * Math.cos(a / .155 * PI * 2) * Math.cos(b / .155 * PI * 2)); } g.computeVertexNormals();
    const hs = []; for (let i = 0; i < 6; i++) for (let j = 0; j < 5; j++) { const h = new T.SphereGeometry(.07, 9, 7); h.scale(1, 1.28, 1); h.translate((i - 2.5) * .155, .145, (j - 2) * .155); hs.push(h); }
    const falda = new T.BoxGeometry(.94, .07, .8); falda.translate(0, .035, 0);
    P.huevo = { w: .96, h: .215, d: .82, n: [2, 6, 1], partes: [[mergeGeometries([g.toNonIndexed(), falda.toNonIndexed()]), new T.MeshStandardMaterial({ color: '#a39a8f', roughness: .95, side: T.DoubleSide })], [mergeGeometries(hs), new T.MeshStandardMaterial({ color: '#d9935f', roughness: .52 })]] }; }
  return P;
}

// ---- El mueble ----
const FILAS = [{ p: ['cafe', 'sardina', 'churro'], a: 1.36 }, { p: ['leche', 'azucar', 'papel'], a: 1.4 }, { p: ['aceite', 'jabon', 'frijol'], a: 1.44 }, { p: ['arroz', 'fresco', 'huevo'], a: 1.64 }];
const AN = 2.06, HO = 1.78, TA = .13, LAB = .36;      // ancho de casilla, hondo, grueso de tabla y alto de la etiqueta

export function creaEstante({ lienzo, marca, nombres, quieto, alTocar }) {
  const r = new T.WebGLRenderer({ canvas: lienzo, antialias: true, alpha: true, powerPreference: 'high-performance' }); if (!r.capabilities.isWebGL2) throw 0;
  const movil = matchMedia('(max-width:899px)').matches, justo = (navigator.deviceMemory || 8) <= 4; let pr = Math.min(devicePixelRatio || 1, justo ? 1.6 : 2); r.setPixelRatio(pr); aniso = Math.min(8, r.capabilities.getMaxAnisotropy());
  r.toneMapping = T.NeutralToneMapping; r.toneMappingExposure = .98; r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap; r.shadowMap.autoUpdate = false;
  const e = new T.Scene(), cam = new T.PerspectiveCamera(23, 1, 1, 80);
  { const s = new T.Scene(), c = (k, i, w, h, d, x, y, z) => { const m = new T.Mesh(new T.BoxGeometry(w, h, d), new T.MeshBasicMaterial({ color: new T.Color(k).multiplyScalar(i), side: T.DoubleSide })); m.position.set(x, y, z); s.add(m); };
    c('#9fd4e8', .75, 24, 24, 24, 0, 0, 0); c('#fff', 11, .2, 9, 5, -9, 4, 6); c('#fff', 5, .2, 9, 2, 9, 3, 7); c('#fffaf0', 7, 9, .2, 6, 0, 10, 5); c('#c08a55', .5, 24, .2, 24, 0, -10, 0); const g = new T.PMREMGenerator(r); e.environment = g.fromScene(s, .02).texture; e.environmentIntensity = .5; g.dispose(); }

  const ALTO = FILAS.reduce((s, f) => s + f.a + LAB, 0) + TA, ANCHO = AN * 3 + TA * 2, ROT = 1.02, PIE = .62;
  const sol = new T.DirectionalLight('#fff1dc', 2.95); sol.position.set(-6, ALTO + 6.5, 9); sol.target.position.set(0, ALTO / 2, 0); sol.castShadow = true; sol.shadow.mapSize.setScalar(movil ? 1024 : 2048); sol.shadow.radius = movil ? 3.5 : 6; sol.shadow.bias = -.0005; sol.shadow.normalBias = .025; Object.assign(sol.shadow.camera, { left: -5.6, right: 5.6, top: 6.6, bottom: -6.2, near: 2, far: 26 }); e.add(sol, sol.target, new T.HemisphereLight('#e8f7ff', '#7a5432', .6));

  // Madera
  const madera = (c, veta, W = 2, H = .5) => { const t = lam(W, H, 300, (x, w, h) => { caja(x, c, 0, 0, w, h); for (let i = 0; i < 190; i++) { x.strokeStyle = veta; x.globalAlpha = entre(.05, .3); x.lineWidth = entre(.2, 1.1); const b = az() * h, o = entre(.4, 2.4), f = az() * 9; x.beginPath(); for (let a = 0; a <= w; a += 6) x.lineTo(a, b + Math.sin(a * .025 + f) * o); x.stroke(); } x.globalAlpha = 1; for (let i = 0; i < 3; i++) { const a = az() * w, b = az() * h; for (let k = 5; k > 0; k--) { x.strokeStyle = veta; x.globalAlpha = .3; x.lineWidth = .5; x.beginPath(); x.ellipse(a, b, k * 1.5, k * .7, 0, 0, 7); x.stroke(); } x.globalAlpha = 1; } }); t.wrapS = t.wrapT = T.RepeatWrapping; return t; };
  const mClara = new T.MeshStandardMaterial({ map: madera('#dba566', '#7d4a1c'), roughness: .62 }), mFondo = new T.MeshStandardMaterial({ map: madera('#a8703c', '#4f2a0c'), roughness: .8 });
  const palos = new Map([[mClara, []], [mFondo, []]]), tabla = (w, h, d, x, y, z, m = mClara, gira) => { const g = new RoundedBoxGeometry(w, h, d, 2, .022); if (gira) { const u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getY(i) * 1.5, u.getX(i) * .3 + x * .37); } else { const u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i), u.getY(i) * .3 + y * .29); } g.translate(x, y, z); palos.get(m).push(g); };
  for (const s of [-1, 1]) tabla(TA, ALTO, HO, s * (ANCHO / 2 - TA / 2), ALTO / 2, 0, mClara, true);
  for (let i = 0; i < 9; i++) { const w = (ANCHO - TA * 2) / 9; tabla(w - .015, ALTO, .06, -ANCHO / 2 + TA + w * (i + .5), ALTO / 2, -HO / 2 + .03, mFondo, true); }
  tabla(ANCHO + .16, TA, HO + .1, 0, ALTO, 0); tabla(ANCHO, PIE, HO - .1, 0, -PIE / 2, 0);
  { const m = new T.Mesh(new T.PlaneGeometry(ANCHO - .1, ALTO), new T.MeshBasicMaterial({ color: '#2a1406' })); m.position.set(0, ALTO / 2, -HO / 2 + .012); e.add(m); }
  const pared = new T.Mesh(new T.PlaneGeometry(40, 40), new T.ShadowMaterial({ color: '#05506e', opacity: .42 })); pared.position.set(0, ALTO / 2, -HO / 2 - .02); pared.receiveShadow = true; e.add(pared);

  // El rótulo con el nombre del negocio
  { const w = ANCHO - .5, t = lam(w, ROT, movil ? 170 : 230, (x, W, H) => { caja(x, '#143a8c', 0, 0, W, H); x.strokeStyle = '#ffd21f'; x.lineWidth = 2.6; x.strokeRect(6, 6, W - 12, H - 12); let tam = 62; for (x.font = `900 ${tam}px ${TIT}`; x.measureText(marca).width > W - 50 && tam > 16; x.font = `900 ${tam}px ${TIT}`) tam--; x.textAlign = 'center'; x.textBaseline = 'middle'; const y = H / 2 + tam * .04; for (let k = tam * .075; k > 0; k -= .5) { x.fillStyle = '#d81e2a'; x.fillText(marca, W / 2 + k, y + k); } x.fillStyle = '#ffe04d'; x.fillText(marca, W / 2, y); x.globalAlpha = .07; for (let i = 0; i < 260; i++) caja(x, '#fff', az() * W, az() * H, entre(2, 18), .5); });
    const lado = new T.MeshStandardMaterial({ color: '#0d2860', roughness: .6 }), m = new T.Mesh(new T.BoxGeometry(w, ROT, .12), [lado, lado, lado, lado, new T.MeshStandardMaterial({ map: t, roughness: .52 }), lado]); m.position.set(0, ALTO + ROT / 2 + .1, HO / 2 - .32); m.rotation.x = -.04; m.castShadow = m.receiveShadow = true; e.add(m);
    for (const s of [-1, 1]) tabla(.1, .5, .1, s * (w / 2 - .5), ALTO + .16, HO / 2 - .44); }

  // Sombra suave dentro de cada casilla: más oscuro arriba y al fondo
  const osc = lam(.64, .64, 100, (x, W, H) => { const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, 'rgba(40,16,2,.82)'); g.addColorStop(.55, 'rgba(40,16,2,.3)'); g.addColorStop(1, 'rgba(40,16,2,.5)'); caja(x, g, 0, 0, W, H); }), mOsc = new T.MeshBasicMaterial({ map: osc, transparent: true, depthWrite: false }), mPiso = new T.MeshBasicMaterial({ map: lam(.64, .64, 100, (x, W, H) => { const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, 'rgba(40,16,2,.75)'); g.addColorStop(.75, 'rgba(40,16,2,.42)'); g.addColorStop(1, 'rgba(40,16,2,0)'); caja(x, g, 0, 0, W, H); }), transparent: true, depthWrite: false });
  const arruga = lam(1, 1, 256, (x, W, H) => { caja(x, '#808080', 0, 0, W, H); for (let i = 0; i < 90; i++) { const a = az() * W, b = az() * H, g = az() * 6.3, l = entre(8, 34); x.strokeStyle = i % 2 ? 'rgba(255,255,255,.16)' : 'rgba(0,0,0,.16)'; x.lineWidth = entre(.6, 3); x.lineCap = 'round'; x.beginPath(); x.moveTo(a, b); x.quadraticCurveTo(a + Math.cos(g) * l * .5 + 3, b + Math.sin(g) * l * .5 - 3, a + Math.cos(g) * l, b + Math.sin(g) * l); x.stroke(); } }, false);

  // ---- Casillas ----
  const P = productos(arruga), O = new T.Object3D(), toca = [], C = {}; let y = ALTO;
  for (const f of FILAS) { y -= f.a + LAB; const piso = y; tabla(ANCHO - TA * 2, TA, HO - .06, 0, piso - TA / 2, .03);
    { const m = new T.Mesh(new T.PlaneGeometry(ANCHO - TA * 2, f.a + LAB - TA), mOsc); m.position.set(0, piso + (f.a + LAB - TA) / 2, -HO / 2 + .065); e.add(m); const k = new T.Mesh(new T.PlaneGeometry(ANCHO - TA * 2, HO - .08), mPiso); k.rotation.x = -PI / 2; k.position.set(0, piso + .003, .03); e.add(k); }
    f.p.forEach((id, i) => { const p = P[id], x = (i - 1) * AN, [nx, ny, nz] = p.n, pw = Math.min(p.w * 1.13, (AN - .16) / nx), pd = Math.min(p.d * 1.02, (HO - .16) / nz); p.id = id;
      const c = C[id] = { p, x, piso, alto: f.a, cap: nx * ny * nz, cols: Array.from({ length: nx }, () => []), libres: [], n: 0 };
      c.sitio = (col, q) => new T.Vector3(x + (col - (nx - 1) / 2) * pw, piso + (q % ny) * p.h, HO / 2 - .12 - p.d / 2 - Math.floor(q / ny) * pd);
      const cupo = c.cap + 4; c.mallas = p.partes.map(([g, m]) => { const k = new T.InstancedMesh(g, m, cupo); k.castShadow = k.receiveShadow = true; k.frustumCulled = false; O.scale.setScalar(0); O.updateMatrix(); for (let j = 0; j < cupo; j++) k.setMatrixAt(j, O.matrix); e.add(k); return k; }); for (let j = cupo - 1; j >= 0; j--) c.libres.push(j);
      const b = new T.Mesh(new T.BoxGeometry(AN, f.a + LAB, HO), new T.MeshBasicMaterial({ visible: false })); b.position.set(x, piso + (f.a - LAB) / 2 + .05, 0); b.userData.id = id; toca.push(b); e.add(b);
      // Etiqueta: nombre y cuántos quedan
      const lc = document.createElement('canvas'); lc.width = 560; lc.height = 104; const lt = new T.CanvasTexture(lc); lt.colorSpace = T.SRGBColorSpace; lt.anisotropy = aniso; c.lc = lc; c.lt = lt; c.eti = new T.Mesh(new T.BoxGeometry(AN - .12, LAB - .02, .03), new T.MeshStandardMaterial({ map: lt, roughness: .5 })); c.eti.position.set(x, piso - LAB / 2 + .01, HO / 2 + .02); c.eti.castShadow = c.eti.receiveShadow = true; e.add(c.eti); }); }

  for (const [m, gs] of palos) { const t = new T.Mesh(mergeGeometries(gs), m); t.castShadow = t.receiveShadow = true; e.add(t); }

  function etiqueta(id, n, bajo) { const c = C[id], x = c.lc.getContext('2d'); x.fillStyle = bajo ? '#d81e2a' : '#ffd21f'; x.fillRect(0, 0, 560, 104); x.fillStyle = bajo ? '#fff' : '#0b2540'; x.textBaseline = 'middle'; x.textAlign = 'left'; let t = 60; for (x.font = `800 ${t}px ${TIT}`; x.measureText(nombres[id]).width > 390; x.font = `800 ${t}px ${TIT}`) t -= 2; x.fillText(nombres[id], 24, 56); x.fillStyle = bajo ? '#fff' : '#0b2540'; x.beginPath(); x.roundRect(444, 12, 102, 80, 14); x.fill(); x.fillStyle = bajo ? '#c0141f' : '#ffd21f'; x.textAlign = 'center'; x.font = `900 66px ${TIT}`; x.fillText(n, 495, 57); c.lt.needsUpdate = true; mueve(); }

  // ---- Unidades ----
  const vuelan = new Set();
  function pon(u) { O.position.copy(u.pos); O.rotation.set(u.gx, u.ry + u.gy, u.gz); O.scale.setScalar(u.es); O.updateMatrix(); u.c.mallas.forEach((m) => { m.setMatrixAt(u.k, O.matrix); m.instanceMatrix.needsUpdate = true; }); }
  const nueva = (c) => { if (!c.libres.length) for (const u of vuelan) if (u.c === c && u.an.tipo === 'sale') { suelta(u); break; } return { c, k: c.libres.pop(), pos: new T.Vector3(), ry: (c.p.n[1] > 1 ? .025 : .07) * entre(-1, 1), gx: 0, gy: 0, gz: 0, es: 1 }; };
  function mete(c, tarde, rapido) { const i = c.cols.reduce((a, q, j) => q.length < c.cols[a].length ? j : a, 0), q = c.cols[i], u = nueva(c); q.push(u); c.n++; const fin = c.sitio(i, q.length - 1); u.fin = fin; if (rapido) { u.pos.copy(fin); pon(u); return; } u.an = { t: -tarde, d: .8, tipo: 'entra', a: new T.Vector3(fin.x * .7 + entre(-.6, .6), -2.6, HO / 2 + 2.6), b: fin, giro: entre(-1.4, 1.4) }; u.es = 0; vuelan.add(u); }
  function corre(u, fin, tarde) { u.an = { t: -tarde, d: .42, tipo: 'corre', a: u.pos.clone(), b: fin }; u.fin = fin; vuelan.add(u); }
  function saca(c) { if (!c.n) return false; const i = c.cols.reduce((a, q, j) => q.length >= c.cols[a].length ? j : a, 0), q = c.cols[i], ny = c.p.n[1], k = Math.min(q.length, ny) - 1, u = q[k];
    if (ny > 1) { const z = q.pop(); if (z !== u) { q[k] = z; corre(z, c.sitio(i, k), .16); } } else { q.shift(); q.forEach((v, j) => corre(v, c.sitio(i, j), .14 + j * .07)); }
    c.n--; if (quieto) { suelta(u); r.shadowMap.needsUpdate = true; mueve(); return true; } u.an = { t: 0, d: .95, tipo: 'sale', a: u.pos.clone(), giro: c.x < -.1 || (c.x < .1 && az() > .5) ? 1 : -1 }; u.es = 1; vuelan.add(u); mueve(); return true; }
  function suelta(u) { u.es = 0; pon(u); u.an = null; vuelan.delete(u); u.c.libres.push(u.k); }

  function anima(u, dt) { const a = u.an; a.t += dt; if (a.t < 0) return; const t = lim(a.t / a.d);
    if (a.tipo === 'corre') { u.pos.lerpVectors(a.a, a.b, suave(t)); u.pos.y += Math.sin(t * PI) * .03; }
    else if (a.tipo === 'entra') { const k = 1 - Math.pow(1 - t, 3); u.es = Math.min(1, t * 5); u.pos.lerpVectors(a.a, a.b, k); const z = suave(lim((t - .45) / .55)); u.pos.z = mez(a.a.z, a.b.z, z); u.pos.y = mez(a.a.y, a.b.y + .16, 1 - Math.pow(1 - lim(t / .62), 3)) - .16 * suave(lim((t - .75) / .25)); u.gy = a.giro * (1 - k); u.gz = a.giro * .3 * (1 - k); }
    else { const f = 1 - Math.pow(1 - lim(t / .42), 3), c = lim((t - .3) / .7); u.pos.set(a.a.x + a.giro * .25 * c, a.a.y + .2 * f - c * c * 15, a.a.z + 1.25 * f + c * 1.3); u.gx = c * .9; u.gy = a.giro * (f * .35 + c * .8); u.gz = -a.giro * c * .7; u.es = 1 + .1 * f; }
    if (t >= 1) { if (a.tipo === 'sale') return suelta(u); u.pos.copy(a.b); u.gx = u.gy = u.gz = 0; u.es = 1; u.an = null; vuelan.delete(u); } pon(u); }

  // ---- Cámara: de frente, un poco arriba, y se mueve con el dedo o el mouse ----
  const K = { x: 0, y: 0, tx: 0, ty: 0 }; let lejos = 24; const mira = new T.Vector3(0, (ALTO + ROT) / 2 + .02, .2);
  function encuadra() { const w = lienzo.clientWidth, h = lienzo.clientHeight; if (!w || !h) return; r.setSize(w, h, false); cam.aspect = w / h; const t = Math.tan(cam.fov * PI / 360), al = ALTO + ROT + PIE + .1, an = ANCHO + .42; lejos = Math.max(al / 2 / t, an / 2 / t / cam.aspect) + HO / 2 + .1; mira.y = t * (lejos - HO / 2) - PIE + .04; cam.updateProjectionMatrix(); r.shadowMap.needsUpdate = true; mueve(); }
  function camara() { const a = K.x * .36, b = .05 + K.y * .13; cam.position.set(Math.sin(a) * lejos * Math.cos(b), mira.y + Math.sin(b) * lejos, mira.z + Math.cos(a) * Math.cos(b) * lejos); cam.lookAt(mira); }

  let vivo = false, visto = true, ult = 0, lento = 0, cuadros = 0;
  function mueve() { if (!vivo && visto) { vivo = true; ult = performance.now(); requestAnimationFrame(paso); } }
  function paso(t) { const crudo = (t - ult) / 1000, dt = lim(crudo, 0, .05); ult = t; let algo = vuelan.size > 0; if (algo) { for (const u of [...vuelan]) anima(u, dt); r.shadowMap.needsUpdate = true; }
    const q = 1 - Math.exp(-dt * 7); K.x += (K.tx - K.x) * q; K.y += (K.ty - K.y) * q; if (Math.abs(K.tx - K.x) + Math.abs(K.ty - K.y) > .0008) algo = true;
    camara(); r.render(e, cam); if (!algo || !visto) { vivo = false; return; }
    if (crudo < .3 && ++cuadros > 12) { lento += crudo > .03 ? 1 : -.5; lento = Math.max(0, lento); if (lento > 14 && pr > 1) { pr = Math.max(1, pr * .78); r.setPixelRatio(pr); encuadra(); lento = 0; cuadros = 0; } } requestAnimationFrame(paso); }
  new ResizeObserver(encuadra).observe(lienzo); new IntersectionObserver(([v]) => { visto = v.isIntersecting; if (visto) mueve(); }).observe(lienzo);

  const rayo = new T.Raycaster(), pt = new T.Vector2(); const cual = (ev) => { const b = lienzo.getBoundingClientRect(); pt.set((ev.clientX - b.left) / b.width * 2 - 1, 1 - (ev.clientY - b.top) / b.height * 2); rayo.setFromCamera(pt, cam); return rayo.intersectObjects(toca)[0]?.object.userData.id; };
  let ini = null; lienzo.addEventListener('pointerdown', (ev) => { ini = { x: ev.clientX, y: ev.clientY, k: K.tx, mov: false }; });
  addEventListener('pointermove', (ev) => { if (quieto) return; const b = lienzo.getBoundingClientRect(); if (ev.pointerType === 'mouse') { K.tx = lim((ev.clientX - b.left) / b.width * 2 - 1, -1, 1) * .75; K.ty = lim((ev.clientY - b.top) / b.height * 2 - 1, -1, 1) * -.5; if (ev.target === lienzo) lienzo.style.cursor = cual(ev) ? 'pointer' : ''; mueve(); } else if (ini) { const d = ev.clientX - ini.x; if (Math.abs(d) > 9) ini.mov = true; if (ini.mov) { K.tx = lim(ini.k - d / 190, -1, 1); mueve(); } } }, { passive: true });
  addEventListener('pointerup', (ev) => { if (!ini) return; const d = Math.hypot(ev.clientX - ini.x, ev.clientY - ini.y); if (d < 10 && ev.target === lienzo) { const id = cual(ev); if (id) alTocar(id); } ini = null; }); addEventListener('pointercancel', () => { ini = null; });

  encuadra();
  return {
    cupo: Object.fromEntries(Object.entries(C).map(([k, c]) => [k, c.cap])), etiqueta,
    llena(st) { let i = 0; for (const f of [...FILAS].reverse()) for (const id of f.p) for (let k = 0; k < st[id]; k++) mete(C[id], .1 + i++ * .013, quieto); r.shadowMap.needsUpdate = true; mueve(); },
    vende: (id) => saca(C[id]),
    repone(id, n) { for (let k = 0; k < n; k++) mete(C[id], k * .08, quieto); r.shadowMap.needsUpdate = true; mueve(); },
    donde(id) { const c = C[id], v = new T.Vector3(c.x, c.piso + c.alto * .6, HO / 2).project(cam), b = lienzo.getBoundingClientRect(); return [(v.x + 1) / 2 * b.width, (1 - v.y) / 2 * b.height]; },
    prueba: { r, cam, K, mueve, encuadra, vuelan, C, avanza(s) { for (let i = 0; i < s * 60; i++) for (const u of [...vuelan]) anima(u, 1 / 60); r.shadowMap.needsUpdate = true; K.x = K.tx; K.y = K.ty; camara(); r.render(e, cam); }, info: r.info }
  };
}
