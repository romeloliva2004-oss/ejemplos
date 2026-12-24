import * as THREE from 'three';
import { CASAS, caja, junta, uvMetros } from './casas.js';

const V = THREE.Vector3, C = THREE.Color, mix = THREE.MathUtils.lerp, suave = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const azar = (s) => () => { s |= 0; s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
export const FRENTE = 12, FONDO = 25, VARA = .835905;
const CALLES = [-62, 0, 62];

/* ---------- Lotes: aquí se cambia el plano, el estado y los precios ---------- */
export const LOTES = [];
{ const r = azar(21); let n = 1;
  for (const cx of CALLES) for (const s of [-1, 1]) for (let i = 0; i < 8; i++) { const v = r(); LOTES.push({ n: n++, x: cx + s * 6, z: -42 + i * 12, s, estado: v < .42 ? 'vendido' : v < .54 ? 'reservado' : 'libre', casa: Math.floor(r() * 3), tono: Math.floor(r() * 5) }); }
  const pon = (n, e, c) => { LOTES[n - 1].estado = e; if (c !== undefined) LOTES[n - 1].casa = c; }; pon(44, 'libre'); pon(43, 'vendido', 0); pon(45, 'libre'); pon(46, 'vendido', 1); pon(42, 'libre'); pon(36, 'vendido', 2); pon(37, 'vendido', 0);
  const v2 = Math.round(FRENTE * FONDO / (VARA * VARA) * 10) / 10; LOTES.forEach((l) => { l.v2 = v2; l.vista = l.n > 40; l.parque = (l.n - 1) % 8 === 0; l.precio = Math.round(v2 * 1750 * (l.vista ? 1.18 : l.parque ? 1.08 : 1) / 1000) * 1000; }); }
const matLote = (l, m = new THREE.Matrix4()) => m.makeRotationY(l.s * Math.PI / 2).setPosition(l.x, 0, l.z);

/* ---------- Texturas dibujadas aquí mismo (no se descarga ninguna) ---------- */
function lienzo(n, f) { const c = document.createElement('canvas'); c.width = c.height = n; f(c.getContext('2d'), n, azar(n + 7)); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t; }
const color = (t, k) => { t.colorSpace = THREE.SRGBColorSpace; t.repeat.setScalar(1 / k); return t; }, relieve = (t, k) => { t.repeat.setScalar(1 / k); return t; };
const puntos = (x, n, r, cant, cols, tam) => { for (let i = 0; i < cant; i++) { x.fillStyle = cols[Math.floor(r() * cols.length)]; const s = tam * (.4 + r()); const a = r() * n, b = r() * n; for (const dx of [0, -n, n]) for (const dy of [0, -n, n]) if (a + dx > -s && a + dx < n + s && b + dy > -s && b + dy < n + s) x.fillRect(a + dx, b + dy, s, s * (.5 + r())); } };
function materiales() {
  const pasto = lienzo(512, (x, n, r) => { x.fillStyle = '#6f8f45'; x.fillRect(0, 0, n, n); puntos(x, n, r, 14000, ['#7fa04f', '#5f7f3a', '#88a95a', '#66863f', '#93ab5c', '#587536'], 5); });
  const teja = (alto) => lienzo(256, (x, n, r) => { const cw = n / 4, ch = n / 2; for (let j = 0; j < 2; j++) for (let i = 0; i < 4; i++) { const g = x.createLinearGradient(i * cw, 0, (i + 1) * cw, 0); if (alto) { g.addColorStop(0, '#000'); g.addColorStop(.5, '#fff'); g.addColorStop(1, '#000'); x.fillStyle = g; x.fillRect(i * cw, j * ch, cw, ch); const v = x.createLinearGradient(0, j * ch, 0, (j + 1) * ch); v.addColorStop(0, 'rgba(0,0,0,.75)'); v.addColorStop(.18, 'rgba(0,0,0,0)'); x.fillStyle = v; x.fillRect(i * cw, j * ch, cw, ch); } else { const k = r(); const b = ['#b9623d', '#c46f45', '#a9563a', '#cc7d52', '#b46844'][Math.floor(k * 5)]; x.fillStyle = b; x.fillRect(i * cw, j * ch, cw, ch); g.addColorStop(0, 'rgba(50,14,6,.6)'); g.addColorStop(.35, 'rgba(50,14,6,0)'); g.addColorStop(.75, 'rgba(255,220,180,.12)'); g.addColorStop(1, 'rgba(50,14,6,.6)'); x.fillStyle = g; x.fillRect(i * cw, j * ch, cw, ch); x.fillStyle = 'rgba(45,12,5,.55)'; x.fillRect(i * cw, j * ch, cw, 9); } } });
  const listones = (alto) => lienzo(256, (x, n, r) => { const k = n / 8; for (let i = 0; i < 8; i++) { x.fillStyle = alto ? '#ddd' : ['#8d5a34', '#9a653c', '#80502d', '#a06c43'][Math.floor(r() * 4)]; x.fillRect(i * k, 0, k, n); if (!alto) for (let q = 0; q < 18; q++) { x.fillStyle = `rgba(40,18,6,${r() * .22})`; x.fillRect(i * k + r() * k, 0, 1 + r() * 2, n); } x.fillStyle = alto ? '#000' : 'rgba(25,10,3,.8)'; x.fillRect(i * k, 0, 4, n); } });
  const piedra = (alto) => lienzo(512, (x, n, r) => { x.fillStyle = alto ? '#000' : '#4c4640'; x.fillRect(0, 0, n, n); for (let y = 0; y < n; y += 32) { let a = -r() * 60; while (a < n) { const w = 50 + r() * 110; const g = alto ? 150 + r() * 100 : 0; x.fillStyle = alto ? `rgb(${g},${g},${g})` : ['#8f867a', '#a0978a', '#7d756b', '#b0a698', '#8a7f72'][Math.floor(r() * 5)]; x.fillRect(a + 1.5, y + 1.5, w - 3, 29); a += w; } } });
  const barro = lienzo(256, (x, n, r) => { for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) { x.fillStyle = ['#b06a47', '#b97350', '#a86242', '#bd7b58'][Math.floor(r() * 4)]; x.fillRect(i * n / 2, j * n / 2, n / 2, n / 2); } x.strokeStyle = '#d6c2ac'; x.lineWidth = 5; x.strokeRect(0, 0, n / 2, n / 2); x.strokeRect(n / 2, n / 2, n / 2, n / 2); });
  const piso = lienzo(256, (x, n, r) => { x.fillStyle = '#d9d0c1'; x.fillRect(0, 0, n, n); puntos(x, n, r, 500, ['#d2c8b8', '#dfd7c9'], 14); x.strokeStyle = '#b8ad9c'; x.lineWidth = 3; x.strokeRect(0, 0, n, n); });
  const losa = lienzo(256, (x, n, r) => { x.fillStyle = '#c9c4ba'; x.fillRect(0, 0, n, n); puntos(x, n, r, 2600, ['#c2bdb2', '#d0cbc1', '#bcb6ab', '#c9c4ba'], 7); });
  const asfalto = lienzo(256, (x, n, r) => { x.fillStyle = '#55565a'; x.fillRect(0, 0, n, n); puntos(x, n, r, 5000, ['#5d5e63', '#4d4e52', '#626368', '#505155'], 3); });
  const M = (o) => new THREE.MeshStandardMaterial({ roughness: .9, ...o });
  return {
    muro: M({ color: '#f3ede1' }), interior: M({ color: '#f6f3ec' }), blanco: M({ color: '#f7f6f3', roughness: .6 }), marco: M({ color: '#2b2a29', roughness: .5, metalness: .3 }), metal: M({ color: '#b9bec4', roughness: .35, metalness: .7 }),
    puerta: M({ color: '#6d3f22', roughness: .6 }), madera: M({ color: '#8a5a36', roughness: .7 }), tronco: M({ color: '#6b5138' }), hoja: M({ color: '#5f8a3a' }), planta: M({ color: '#4f7a37' }), tela1: M({ color: '#c96b3c' }), tela2: M({ color: '#3f6f73' }),
    teja: M({ map: color(teja(0), 1), bumpMap: relieve(teja(1), 1), bumpScale: 5, roughness: .85 }), listones: M({ map: color(listones(0), 1), bumpMap: relieve(listones(1), 1), bumpScale: 2, roughness: .7 }), piedra: M({ map: color(piedra(0), 1.8), bumpMap: relieve(piedra(1), 1.8), bumpScale: 3 }),
    barro: M({ map: color(barro, .8), roughness: .7 }), piso: M({ map: color(piso, .6), roughness: .45 }), losa: M({ map: color(losa, 2) }), asfalto: M({ map: color(asfalto, 3), roughness: .95 }), pasto: M({ map: color(pasto, 5), roughness: 1 }),
    vidrio: new THREE.MeshStandardMaterial({ color: '#9fc0cc', roughness: .06, metalness: .55, transparent: true, opacity: .5, emissive: '#ffb765', emissiveIntensity: 0, envMapIntensity: 1.6 }), agua: M({ color: '#2f9fb5', roughness: .08, metalness: .25, emissive: '#1b8fae', emissiveIntensity: .08 }),
  };
}

/* ---------- Horas del día ---------- */
const HORAS = {
  dia: { arr: '#2f74c9', hor: '#cfe4f0', sol: '#fff0d8', fs: 3.3, dir: [-.62, .92, .38], hemi: 1.15, suelo: '#8c8a62', luz: 0, exp: .92, bri: .5 },
  tarde: { arr: '#3f74c4', hor: '#ffc68c', sol: '#ffbf7d', fs: 3.6, dir: [-.86, .4, .44], hemi: .85, suelo: '#8a7450', luz: .25, exp: 1.12, bri: 1 },
  noche: { arr: '#050a1c', hor: '#24345f', sol: '#8ea8ff', fs: .55, dir: [-.5, .8, .5], hemi: .32, suelo: '#1c2233', luz: 1, exp: 1.15, bri: .15 },
};

export function crearMundo(canvas, { alTocarLote, quieto, nombre = 'Altos del Nance' } = {}) {
  const r = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; r.shadowMap.autoUpdate = false; r.toneMapping = THREE.ACESFilmicToneMapping;
  const movil = matchMedia('(max-width: 900px)').matches; let dpr = Math.min(devicePixelRatio, movil ? 1.75 : 1.6);
  const e = new THREE.Scene(), cam = new THREE.PerspectiveCamera(38, 1, 1, 6000), M = materiales(); e.fog = new THREE.Fog('#fff', 260, 3200);
  const hemi = new THREE.HemisphereLight('#fff', '#888', 1); e.add(hemi);
  const sol = new THREE.DirectionalLight('#fff', 3); sol.castShadow = true; sol.shadow.mapSize.setScalar(movil ? 2048 : 3072); sol.shadow.bias = -.0004; sol.shadow.normalBias = .06; e.add(sol, sol.target);
  let sucia = true, animando = 0; const ensucia = () => (sucia = true);

  /* Cielo */
  const cieloU = { arr: { value: new C() }, hor: { value: new C() }, sc: { value: new C() }, dir: { value: new V() }, bri: { value: 1 }, est: { value: 0 } };
  const cielo = new THREE.Mesh(new THREE.SphereGeometry(5200, 32, 20), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: cieloU, vertexShader: 'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `uniform vec3 arr,hor,sc,dir;uniform float bri,est;varying vec3 d;float h(vec3 p){return fract(sin(dot(p,vec3(12.9,78.2,37.7)))*43758.5);}
    void main(){vec3 n=normalize(d);float y=max(n.y,0.);vec3 c=mix(hor,arr,pow(y,.48));float s=max(dot(n,normalize(dir)),0.);c+=sc*bri*(pow(s,6.)*.16+pow(s,60.)*.28+smoothstep(.9994,.9998,s)*2.);
    vec3 q=floor(n*260.);c+=est*step(.9975,h(q))*smoothstep(.05,.4,n.y)*(.4+.6*h(q+3.));gl_FragColor=vec4(c,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    }` })); cielo.renderOrder = -2; e.add(cielo);

  /* Terreno, mar e islas */
  const ruido = (x, z) => Math.sin(x * .0061 + 1.3) * Math.cos(z * .0053 - .4) + .5 * Math.sin(x * .0137 - z * .0112) + .28 * Math.sin(x * .031 + z * .027 + 2) + .12 * Math.sin(x * .071 - z * .063);
  const altura = (x, z) => { const d = Math.max(Math.abs(x) - 104, Math.abs(z) - 118, 0), lejos = suave(0, 420, d); let h = lejos * (ruido(x, z) * 34 + 20); h -= suave(20, 900, x - 104) * 118; h += suave(250, 1300, -x) * 170 * (.7 + .3 * ruido(x * 1.7, z)); h += suave(500, 1700, Math.abs(z)) * 90 * (.8 + .4 * ruido(x, z * 1.3)) * (1 - suave(300, 1000, x)); if (x > 104) { const e2 = x - 104; h = mix(h, -e2 * .135 + ruido(x, z) * 5 * suave(0, 160, e2), suave(0, 70, e2)); } return h - (d > 0 ? .3 : .25); };
  { const g = new THREE.PlaneGeometry(5200, 5200, 200, 200); g.rotateX(-Math.PI / 2); const p = g.attributes.position; const cc = new Float32Array(p.count * 3), a = new C('#8b9a55'), b = new C('#5f7d3e'), s = new C('#b09a62'), t = new C();
    for (let i = 0; i < p.count; i++) { let x = p.getX(i), z = p.getZ(i); x = Math.sign(x) * 2600 * Math.pow(Math.abs(x) / 2600, 1.7); z = Math.sign(z) * 2600 * Math.pow(Math.abs(z) / 2600, 1.7); p.setXYZ(i, x, altura(x, z), z); const k = .5 + .5 * ruido(x * 3, z * 3) / 1.6; t.copy(a).lerp(b, k).lerp(s, suave(.55, 1, .5 + .5 * Math.sin(x * .012 + z * .019)) * .5); t.toArray(cc, i * 3); }
    g.computeVertexNormals(); g.setAttribute('color', new THREE.BufferAttribute(cc, 3)); const q = p.count, uv = g.attributes.uv; for (let i = 0; i < q; i++) uv.setXY(i, p.getX(i), p.getZ(i)); const m = M.pasto.clone(); m.vertexColors = true; m.color.set('#f3ecca').multiplyScalar(3.1); m.map = m.map.clone(); m.map.repeat.setScalar(1 / 26); const t2 = new THREE.Mesh(g, m); t2.receiveShadow = true; e.add(t2); }
  const mar = new THREE.Mesh(new THREE.PlaneGeometry(9000, 9000).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#3d7f95', roughness: .22, metalness: .35 })); mar.position.set(4700, -62, 0); e.add(mar);
  const isla = (x, z, rad, alt, pico) => { const g = new THREE.ConeGeometry(rad, alt, 48, 16, true), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i) / alt + .5, an = Math.atan2(p.getZ(i), p.getX(i)); const k = Math.pow(1 - y, pico) / Math.max(1 - y, .02) * (1 + .1 * Math.sin(an * 5 + x) * (1 - y) + .06 * Math.sin(an * 11)); p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); } g.computeVertexNormals(); const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: '#4c6a4a', roughness: 1 })); m.position.set(x, alt / 2 - 66, z); e.add(m); };
  isla(2150, -560, 640, 470, 1.55); isla(2500, 420, 560, 210, 1.2); isla(2700, 1050, 700, 150, 1); isla(3000, -1500, 900, 230, 1.2);

  /* Calles, aceras, muro y portón */
  const malla = (g, m, s = true) => { const q = new THREE.Mesh(g, m); q.receiveShadow = true; q.castShadow = s; e.add(q); return q; };
  { const a = [], ac = [], li = [], bo = []; for (const x of CALLES) { a.push(caja(x - 4, -.2, -53.5, x + 4, .02, 53.5)); for (const s of [-1, 1]) { ac.push(caja(x + s * 5 - 1, -.2, -48, x + s * 5 + 1, .14, 54)); } for (let z = -46; z < 48; z += 5) li.push(caja(x - .08, .02, z, x + .08, .035, z + 2.2)); }
    a.push(caja(-68, -.2, -62, 68, .02, -53.5), caja(-68, -.2, 53.5, 68, .02, 62), caja(-4.5, -.2, 62, 4.5, .02, 190)); for (let z = 64; z < 188; z += 5) li.push(caja(-.08, .02, z, .08, .035, z + 2.2));
    ac.push(caja(-95, -.2, -64.4, 95, .14, -62)); malla(junta(a), M.asfalto, false); malla(junta(ac), M.losa, false); malla(junta(li), M.blanco, false);
    const w = (x0, z0, x1, z1) => { bo.push(caja(x0, -.3, z0, x1, 2.1, z1)); }; w(-94.2, -112, -93.9, 66); w(93.9, -112, 94.2, 66); w(-94, -112.3, 94, -112); w(-94, 66, -9, 66.3); w(9, 66, 94, 66.3); malla(junta(bo), M.muro);
    malla(junta([caja(-10, 0, 64.8, -5.4, 3.4, 67.4), caja(5.4, 0, 64.8, 10, 3.4, 67.4)]), M.piedra); malla(junta([caja(-11.4, 5, 63.6, 11.4, 5.35, 68.6), caja(-7.4, 3.4, 65.6, -7, 5, 66.6), caja(7, 3.4, 65.6, 7.4, 5, 66.6)]), M.listones); malla(junta([caja(-1.4, 0, 64.6, 1.4, 2.7, 67.6)]), M.muro); malla(junta([caja(-1.45, 1, 65, 1.45, 2.1, 67.2)]), M.vidrio); malla(junta([caja(-4.6, .9, 66.2, -1.5, 1.02, 66.3), caja(1.5, .9, 66.2, 4.6, 1.02, 66.3)]), M.tela1);
    const t = lienzoTexto(nombre.toUpperCase(), 1024, 128, '#f5efe2'); const l = new THREE.Mesh(new THREE.PlaneGeometry(11, 1.375), new THREE.MeshBasicMaterial({ map: t, transparent: true, toneMapped: false })); l.position.set(0, 6.15, 68.2); e.add(l); }
  function lienzoTexto(t, w, h, col) { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.fillStyle = col; x.font = `800 ${h * .66}px Arial, sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(t, w / 2, h / 2, w * .98); const q = new THREE.CanvasTexture(c); q.colorSpace = THREE.SRGBColorSpace; q.anisotropy = 8; return q; }

  /* Parque: piscina, casa club, cancha y juegos */
  { { const mp = M.pasto.clone(); mp.color.setScalar(1.5); malla(caja(-93.5, -.2, -111.8, 93.5, .05, -64.4), mp, false); } malla(caja(-34, 0, -104, 6, .16, -72), M.listones, false); malla(caja(-30, 0, -100, -6, .2, -84), M.losa, false); const p = malla(caja(-29.3, .1, -99.3, -6.7, .23, -84.7), M.agua, false); p.castShadow = false;
    malla(junta([caja(-30, 0, -80, -10, .3, -73), caja(-29.6, .3, -79.6, -29.3, 3.4, -79.3), caja(-10.7, .3, -79.6, -10.4, 3.4, -79.3), caja(-29.6, .3, -73.7, -29.3, 3.4, -73.4), caja(-10.7, .3, -73.7, -10.4, 3.4, -73.4)]), M.muro); malla(caja(-31, 3.4, -81, -9, 3.7, -72), M.listones); malla(caja(-24, .3, -79.4, -16, 3.4, -76), M.piedra);
    const s = [], t = []; for (let i = 0; i < 6; i++) { const x = -4.4, z = -98 + i * 2.6; s.push(caja(x, .3, z, x + 1.9, .42, z + .7), caja(x + 1.4, .4, z, x + 1.9, .9, z + .7)); const so = new THREE.ConeGeometry(1.35, .5, 8).toNonIndexed(); so.translate(-31.6, 2.5, z + .3); t.push(uvMetros(so), caja(-31.63, .1, z + .27, -31.57, 2.4, z + .33)); } malla(junta(s), M.blanco); malla(junta(t), M.tela1);
    const cx = 48, cz = -87; malla(caja(cx - 17, 0, cz - 9.5, cx + 17, .1, cz + 9.5), new THREE.MeshStandardMaterial({ color: '#b3573a', roughness: .9 }), false); malla(caja(cx - 14, .05, cz - 7.5, cx + 14, .12, cz + 7.5), new THREE.MeshStandardMaterial({ color: '#2f7a78', roughness: .85 }), false);
    const l = [], q = (a, b, c, d) => l.push(caja(cx + a, .1, cz + b, cx + c, .14, cz + d)); q(-14, -7.5, 14, -7.35); q(-14, 7.35, 14, 7.5); q(-14, -7.5, -13.85, 7.5); q(13.85, -7.5, 14, 7.5); q(-.08, -7.5, .08, 7.5); q(-9, -2.4, -8.88, 2.4); q(8.88, -2.4, 9, 2.4); q(-14, -2.4, -9, -2.28); q(-14, 2.28, -9, 2.4); q(9, -2.4, 14, -2.28); q(9, 2.28, 14, 2.4); const ci = new THREE.RingGeometry(1.7, 1.84, 40).toNonIndexed(); ci.rotateX(-Math.PI / 2); ci.translate(cx, .135, cz); l.push(uvMetros(ci)); malla(junta(l), M.blanco, false);
    const g = []; for (const s of [-1, 1]) g.push(caja(cx + s * 14.6 - .06, 0, cz - .06, cx + s * 14.6 + .06, 3.4, cz + .06), caja(cx + s * 13.9 - .04, 2.8, cz - .9, cx + s * 13.9 + .04, 3.9, cz + .9)); malla(junta(g), M.blanco);
    malla(junta([caja(18, 0, -98, 18.2, 2.6, -97.8), caja(22, 0, -98, 22.2, 2.6, -97.8), caja(18, 2.5, -98, 22.2, 2.7, -97.8), caja(19, .5, -98.1, 19.7, .56, -97.7), caja(20.600, .5, -98.1, 21.3, .56, -97.7)]), M.tela1); malla(caja(14, 0, -104, 28, .1, -92), new THREE.MeshStandardMaterial({ color: '#d9bf8c' }), false); }

  /* Lotes */
  const geoL = caja(-5.94, -.2, .06, 5.94, .08, 24.94), lot = new THREE.InstancedMesh(geoL, new THREE.MeshStandardMaterial({ map: M.pasto.map, roughness: 1 }), 48); lot.receiveShadow = true; const TON = { libre: new C('#e6ee9a').multiplyScalar(1.75), reservado: new C('#eebf8e').multiplyScalar(1.6), vendido: new C('#e4e8cc').multiplyScalar(1.45) };
  LOTES.forEach((l, i) => { lot.setMatrixAt(i, matLote(l)); lot.setColorAt(i, TON[l.estado]); }); e.add(lot);
  const matB = new THREE.MeshBasicMaterial({ color: '#ffd34d', transparent: true, opacity: .95 }), borde = (a = .16) => junta([caja(-6 + .1, .08, .1, 6 - .1, .16, .1 + a), caja(-5.9, .08, 24.9 - a, 5.9, .16, 24.9), caja(-5.9, .08, .1, -5.9 + a, .16, 24.9), caja(5.9 - a, .08, .1, 5.9, .16, 24.9)]);
  const libres = LOTES.filter((l) => l.estado === 'libre'), marcos = new THREE.InstancedMesh(borde(.22), matB, libres.length); libres.forEach((l, i) => marcos.setMatrixAt(i, matLote(l))); e.add(marcos);
  { const n = 7, c = document.createElement('canvas'); c.width = c.height = n * 128; const x = c.getContext('2d'); x.font = '800 84px Arial'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#fff'; const gs = LOTES.filter((l) => l.estado !== 'vendido').map((l) => { const i = l.n - 1, u = i % n, v = Math.floor(i / n); x.fillText(l.n, u * 128 + 64, v * 128 + 68); const g = new THREE.PlaneGeometry(7, 7).toNonIndexed(); g.rotateX(-Math.PI / 2); const uv = g.attributes.uv; for (let k = 0; k < uv.count; k++) uv.setXY(k, (u + uv.getX(k)) / n, 1 - (v + 1 - uv.getY(k)) / n); g.rotateY(-.5); g.translate(l.x + l.s * 12.5, .2, l.z); return g; }); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; var nums = new THREE.Mesh(junta(gs), new THREE.MeshBasicMaterial({ map: t, transparent: true, opacity: .95, depthWrite: false })); e.add(nums); }
  { const res = LOTES.filter((l) => l.estado === 'reservado'), g = junta([caja(-.05, 0, 1.4, .05, 2.4, 1.5), caja(-.9, 1.5, 1.4, .9, 2.4, 1.46)]), m = new THREE.InstancedMesh(g, M.tela1, res.length); res.forEach((l, i) => m.setMatrixAt(i, matLote(l))); m.castShadow = true; e.add(m); }

  /* Casas de los lotes vendidos, repetidas por instancias */
  const PIEZAS = CASAS.map((c) => c.hace()), FACH = ['#f3ede1', '#e9d3ad', '#d99f77', '#c9d3c4', '#f6f1e8'].map((c) => new C(c)), vecinos = [];
  PIEZAS.forEach((pz, k) => { const ls = LOTES.filter((l) => l.estado === 'vendido' && l.casa === k), por = {}; pz.filter((p) => !['mueble', 'interior'].includes(p.grupo) && p.m !== 'interior').forEach((p) => (por[p.m] ??= []).push(p.g));
    for (const [m, gs] of Object.entries(por)) { let mt = M[m]; if (m === 'muro') { mt = M.muro.clone(); mt.color.set('#fff'); } const im = new THREE.InstancedMesh(junta(gs), mt, ls.length); im.castShadow = m !== 'vidrio' && m !== 'agua'; im.receiveShadow = true; ls.forEach((l, i) => { im.setMatrixAt(i, matLote(l)); if (m === 'muro') im.setColorAt(i, FACH[l.tono]); }); im.userData.ls = ls; e.add(im); vecinos.push(im); } });
  let baj = {}; const agacha = (n, k) => { if ((baj[n] ?? 1) === k) return; baj[n] = k; const l = LOTES[n - 1]; if (!l) return; vecinos.forEach((im) => { const i = im.userData.ls.indexOf(l); if (i < 0) return; im.setMatrixAt(i, matLote(l).multiply(new THREE.Matrix4().makeScale(k ? 1 : 0, k, k ? 1 : 0))); im.instanceMatrix.needsUpdate = true; r.shadowMap.needsUpdate = true; }); };

  /* Árboles, palmeras y carros */
  const hojas = (det) => { const f = (rr, x, y, z) => { const g = new THREE.IcosahedronGeometry(rr, det), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const a = p.getX(i), b = p.getY(i), c = p.getZ(i), k = 1 + .14 * Math.sin(a * 4 + x * 5) * Math.cos(c * 4.4 + z * 3) + .08 * Math.sin(b * 7); p.setXYZ(i, a * k, b * k * .82, c * k); } g.computeVertexNormals(); g.translate(x, y, z); return uvMetros(g.index ? g.toNonIndexed() : g); }; return junta([f(1.5, 0, 3.6, 0), f(1.1, 1.15, 3.1, .4), f(1.05, -1.05, 3.2, -.35), f(.95, .2, 3.1, -1.1), f(.9, -.2, 4.6, .3), f(.9, -.3, 3, 1.1)]); };
  const tronco = uvMetros(new THREE.CylinderGeometry(.14, .24, 3.2, 7).translate(0, 1.6, 0).toNonIndexed());
  const siembra = (pts, det, sombra) => { const a = new THREE.InstancedMesh(tronco, M.tronco, pts.length), b = new THREE.InstancedMesh(hojas(det), new THREE.MeshStandardMaterial({ roughness: 1 }), pts.length), m = new THREE.Matrix4(), q = new THREE.Quaternion(), rr = azar(5), cs = ['#6d9440', '#547f35', '#86a24a', '#4b7434', '#9aa84f'].map((c) => new C(c)); pts.forEach(([x, z, s], i) => { q.setFromAxisAngle(new V(0, 1, 0), rr() * 6.3); m.compose(new V(x, altura(x, z), z), q, new V(s, s * (.9 + rr() * .3), s)); a.setMatrixAt(i, m); b.setMatrixAt(i, m); b.setColorAt(i, cs[Math.floor(rr() * 5)]); }); a.castShadow = b.castShadow = sombra; b.receiveShadow = sombra; e.add(a, b); };
  { const rr = azar(77), cerca = [], lejos = []; for (let i = 0; i < 74; i++) { const x = -90 + rr() * 180, z = -110 + rr() * 44; if ((x > -37 && x < 9) || (x > 27 && x < 69) || (x > 11 && x < 31 && z < -89) || z > -67) continue; cerca.push([x, z, .9 + rr() * .9]); }
    for (let i = 0; i < (movil ? 340 : 700); i++) { const an = rr() * 6.283, d = 112 + Math.pow(rr(), 1.7) * 780, x = Math.cos(an) * d * 1.05, z = Math.sin(an) * d * 1.15; if ((Math.abs(x) < 97 && Math.abs(z) < 116) || (Math.abs(x) < 9 && z > 0 && z < 196) || altura(x, z) < -56) continue; if (x > 94 && x < 210 && Math.abs(z) < 90 && rr() < .8) continue; lejos.push([x, z, 1.3 + rr() * 1.7]); } siembra(cerca, 2, true); siembra(lejos, 1, false); }
  { const tr = []; for (let i = 0; i < 7; i++) { const g = new THREE.CylinderGeometry(.15 - i * .006, .165 - i * .006, 1.02, 8).toNonIndexed(); g.translate(Math.pow(i / 7, 2) * .5, .5 + i, 0); tr.push(uvMetros(g)); } const ho = []; for (let i = 0; i < 13; i++) { const g = new THREE.PlaneGeometry(3.3, .72, 9, 2), p = g.attributes.position; for (let k = 0; k < p.count; k++) { const u = p.getX(k) / 3.3 + .5, v = p.getY(k); p.setXYZ(k, u * 3.1, .55 * Math.sin(u * 2.1) - u * u * 1.75 - Math.abs(v) * .5, v * Math.sin(Math.min(1, u * 1.25 + .12) * Math.PI) * 1.25); } g.rotateZ(i % 2 ? .28 : -.02); g.rotateY(i / 13 * 6.283); g.translate(.5, 7, 0); g.computeVertexNormals(); ho.push(uvMetros(g.toNonIndexed())); }
    const pts = []; for (const x of CALLES) for (const s of [-1, 1]) for (let i = 0; i < 9; i++) pts.push([x + s * 5, -48 + i * 12, 1]); for (let i = 0; i < 9; i++) for (const s of [-1, 1]) pts.push([s * 7.5, 74 + i * 13, 1.15]); for (let i = 0; i < 6; i++) pts.push([-37 + i * 9, -70, 1.05]);
    const mh = new THREE.MeshStandardMaterial({ color: '#6f9342', roughness: .9, side: THREE.DoubleSide }), a = new THREE.InstancedMesh(junta(tr), M.tronco, pts.length), b = new THREE.InstancedMesh(junta(ho), mh, pts.length), m = new THREE.Matrix4(), q = new THREE.Quaternion(), rr = azar(9); pts.forEach(([x, z, s], i) => { q.setFromAxisAngle(new V(0, 1, 0), rr() * 6.3); m.compose(new V(x, 0, z), q, new V(s, s * (.82 + rr() * .3), s)); a.setMatrixAt(i, m); b.setMatrixAt(i, m); }); a.castShadow = b.castShadow = true; e.add(a, b); const base = pts.map((_, i) => { const k = new THREE.Matrix4(); a.getMatrixAt(i, k); return k; }), nada = new THREE.Matrix4().makeScale(0, 0, 0); var despeja = (l) => { pts.forEach(([x, z], i) => { const k = (Math.abs(x - (l.x - l.s)) < .2 && Math.abs(z - l.z) < 6.5) || (Math.abs(x - (l.x - l.s * 11)) < .2 && Math.abs(z - l.z) < 19) ? nada : base[i]; a.setMatrixAt(i, k); b.setMatrixAt(i, k); }); a.instanceMatrix.needsUpdate = b.instanceMatrix.needsUpdate = true; }; }
  { const cu = junta([caja(-.88, .32, -2.1, .88, .86, 2.1), caja(-.76, .86, -1.35, .76, 1.42, 1.05)]), vi = junta([caja(-.78, .92, -1.37, .78, 1.34, 1.07)]), ru = junta([[-.8, -1.35], [.8, -1.35], [-.8, 1.35], [.8, 1.35]].map(([x, z]) => { const g = new THREE.CylinderGeometry(.33, .33, .24, 14).toNonIndexed(); g.rotateZ(Math.PI / 2); g.translate(x, .33, z); return uvMetros(g); }));
    const pts = LOTES.filter((l) => l.estado === 'vendido' && l.n % 3).map((l) => [l, l.casa === 1 ? 6 : 2.7, -3.3]); const col = ['#e8e8e6', '#9b2f28', '#3f4a55', '#c9c5bb', '#27496b'].map((c) => new C(c)); [[cu, new THREE.MeshStandardMaterial({ roughness: .3, metalness: .4 })], [vi, M.marco], [ru, M.marco]].forEach(([g, m], k) => { const im = new THREE.InstancedMesh(g, m, pts.length); pts.forEach(([l, z, x], i) => { const q = matLote(l).multiply(new THREE.Matrix4().makeTranslation(x, .12, z)); im.setMatrixAt(i, q); if (!k) im.setColorAt(i, col[i % 5]); }); im.castShadow = true; e.add(im); }); }
  /* Postes de luz */
  const foco = new THREE.MeshBasicMaterial({ color: '#ffe2ae' }), halo = new THREE.MeshBasicMaterial({ color: '#ffb35c', transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, map: (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, '#fff'); g.addColorStop(.4, 'rgba(255,255,255,.35)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c); })() });
  { const pts = []; for (const x of CALLES) for (let i = 0; i < 5; i++) pts.push([x + (i % 2 ? 4.4 : -4.4), -42 + i * 24, i % 2 ? -1 : 1]); const g = junta([caja(-.05, 0, -.05, .05, 5.4, .05), caja(-.05, 5.34, -.05, 1.3, 5.42, .05)]), f = caja(.9, 5.26, -.12, 1.4, 5.34, .12), h = new THREE.PlaneGeometry(17, 17).rotateX(-Math.PI / 2).translate(1.1, .19, 0); [[g, M.marco], [f, foco], [h, halo]].forEach(([a, m], k) => { const im = new THREE.InstancedMesh(a, m, pts.length); pts.forEach(([x, z, s], i) => im.setMatrixAt(i, new THREE.Matrix4().makeRotationY(s > 0 ? 0 : Math.PI).setPosition(x, 0, z))); im.castShadow = k === 0; if (k === 2) im.renderOrder = 3; e.add(im); }); }

  /* Nubes de la entrada */
  const nubes = []; { const t = (() => { const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'), rr = azar(3); for (let i = 0; i < 46; i++) { const an = rr() * 6.3, d = Math.pow(rr(), .8) * 74, a = 128 + Math.cos(an) * d * 1.05, b = 128 + Math.sin(an) * d * .72, s = 22 + rr() * 34, g = x.createRadialGradient(a, b, 0, a, b, s); g.addColorStop(0, 'rgba(255,255,255,.26)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 256, 256); } return new THREE.CanvasTexture(c); })(); const rr = azar(12); for (let i = 0; i < 30; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false, opacity: .8, rotation: rr() * 6.3, fog: false })); const an = i / 30 * 6.283 * 2.4, d = 118 + rr() * 150; s.position.set(Math.cos(an) * d * 1.15 - 8, 150 + rr() * 90, Math.sin(an) * d + 62); s.scale.setScalar(60 + rr() * 85); s.userData = { x: s.position.x, v: .6 + rr(), o: .45 + rr() * .45 }; e.add(s); nubes.push(s); } }

  /* Lote escogido: borde, medidas y casa */
  const sel = new THREE.Group(); e.add(sel); const bs = new THREE.Mesh(borde(.2), new THREE.MeshBasicMaterial({ color: '#ffd34d' })); sel.add(bs); const relleno = new THREE.Mesh(new THREE.PlaneGeometry(11.6, 24.6).rotateX(-Math.PI / 2).translate(0, .17, 12.5), new THREE.MeshBasicMaterial({ color: '#ffc21f', transparent: true, opacity: 0, depthWrite: false })); relleno.renderOrder = 1; nums.renderOrder = 2; sel.add(relleno);
  const medM = new THREE.MeshBasicMaterial({ color: '#fff' }), medF = new THREE.Mesh(junta([caja(-6, .3, -.9, 6, .38, -.78), caja(-6, .3, -1.4, -5.88, .38, -.3), caja(5.88, .3, -1.4, 6, .38, -.3)]), medM), medL = new THREE.Mesh(junta([caja(6.9, .3, 0, 7.02, .38, 25), caja(6.4, .3, 0, 7.5, .38, .12), caja(6.4, .3, 24.88, 7.5, .38, 25)]), medM); sel.add(medF, medL);
  const estacas = new THREE.Mesh(junta([[-5.9, .1], [5.9, .1], [-5.9, 24.9], [5.9, 24.9]].map(([x, z]) => caja(x - .06, 0, z - .06, x + .06, 1.1, z + .06))), new THREE.MeshStandardMaterial({ color: '#ffd34d', roughness: .6 })); estacas.castShadow = true; sel.add(estacas);
  const casa = new THREE.Group(); sel.add(casa); const luces = [new THREE.PointLight('#ffb566', 0, 16, 1.7), new THREE.PointLight('#ffb566', 0, 16, 1.7), new THREE.PointLight('#ffc37d', 0, 13, 1.6)]; luces[0].position.set(2, 2.3, 8.5); luces[1].position.set(-2.5, 2.3, 13); luces[2].position.set(0, 2.6, 4.4); sel.add(...luces);
  const muroC = M.muro.clone(); let piezas = [], cual = -1, reloj = 0, saliendo = null, dentro = 0, dentroM = 0, lote = LOTES[43];
  const T0 = { base: 0, muro: .35, interior: .8, alto: 1.25, vidrio: 1.45, techo: 1.75, mueble: 1.3, jardin: 2.35 };
  function armar(k, ya) {
    if (k === cual) return; cual = k; const viejas = piezas; if (saliendo) saliendo.forEach((p) => { casa.remove(p.o); }); saliendo = viejas.length && !ya ? viejas : (viejas.forEach((p) => casa.remove(p.o)), null); reloj = ya || quieto ? 99 : saliendo ? -.45 : 0; piezas = [];
    if (k < 0) { ensucia(); return; }
    for (const p of PIEZAS[k]) { const o = new THREE.Mesh(p.g, p.m === 'muro' ? muroC : M[p.m]); o.castShadow = p.m !== 'vidrio' && p.m !== 'agua'; o.receiveShadow = true; o.visible = false; casa.add(o); const orden = Math.min(1, Math.max(0, p.orden)); piezas.push({ o, y0: p.y0, g: p.grupo, t: T0[p.grupo] + orden * (p.grupo === 'jardin' ? .7 : .62) }); } ensucia();
  }
  const sal = (t) => 1 - Math.pow(1 - t, 3.2);
  function obra(dt) {
    let vivo = false; if (reloj < 4.2) { reloj += dt; vivo = true; }
    if (saliendo) { const k = 1 - Math.min(1, (reloj + .45) / .42); saliendo.forEach((p) => { p.o.scale.y = Math.max(.001, k * k); p.o.position.y = p.y0 * (1 - p.o.scale.y); }); if (k <= 0) { saliendo.forEach((p) => casa.remove(p.o)); saliendo = null; } }
    if (Math.abs(dentroM - dentro) > .001) { dentro += (dentroM - dentro) * (1 - Math.exp(-dt * 4.5)); if (Math.abs(dentroM - dentro) < .002) dentro = dentroM; vivo = true; }
    if (!vivo) return false;
    for (const p of piezas) { const t = Math.min(1, Math.max(0, (reloj - p.t) / .62)); p.o.visible = t > 0; if (!p.o.visible) continue; const k = sal(t); let y = 0; if (p.g === 'techo') { y = (1 - k) * 5.5; p.o.scale.setScalar(1); } else if (p.g === 'vidrio' || p.g === 'mueble') { p.o.scale.y = Math.max(.001, k); y = p.y0 * (1 - k); } else { p.o.scale.y = Math.max(.001, k); y = p.y0 * (1 - k); }
      const alza = p.g === 'techo' ? (cual === 2 ? 15 : 9) : p.g === 'alto' ? 5.5 : 0; p.o.position.y = y + alza * dentro; if (p.g === 'techo' && dentro > .97) p.o.visible = false; }
    return true;
  }
  function escoger(n) { lote = LOTES[n - 1]; sel.matrixAutoUpdate = true; sel.rotation.y = lote.s * Math.PI / 2; sel.position.set(lote.x, 0, lote.z); sel.updateMatrixWorld(true); despeja(lote); ensucia(); }

  /* Luz */
  let L = null, meta = null; const pm = new THREE.PMREMGenerator(r), envE = new THREE.Scene(), envC = cielo.clone(); envE.add(envC, new THREE.Mesh(new THREE.CircleGeometry(4000, 24).rotateX(-Math.PI / 2).translate(0, -40, 0), new THREE.MeshBasicMaterial({ color: '#6d7350' }))); let envT = null;
  const lee = (h) => ({ arr: new C(h.arr), hor: new C(h.hor), sol: new C(h.sol), suelo: new C(h.suelo), dir: new V(...h.dir).normalize(), fs: h.fs, hemi: h.hemi, luz: h.luz, exp: h.exp, bri: h.bri });
  const aplicaLuz = () => { cieloU.arr.value.copy(L.arr); cieloU.hor.value.copy(L.hor); cieloU.sc.value.copy(L.sol); cieloU.dir.value.copy(L.dir); cieloU.bri.value = L.bri; cieloU.est.value = Math.max(0, L.luz - .4) * 1.5; e.fog.color.copy(L.hor); sol.color.copy(L.sol); sol.intensity = L.fs; hemi.color.copy(L.arr).lerp(new C('#fff'), .45); hemi.groundColor.copy(L.suelo); hemi.intensity = L.hemi; r.toneMappingExposure = L.exp; M.vidrio.emissiveIntensity = L.luz * 1.1; M.vidrio.opacity = .5 + L.luz * .2; halo.opacity = Math.max(0, L.luz - .2) * .75; foco.color.set('#ffe2ae').multiplyScalar(.6 + L.luz); M.agua.emissiveIntensity = .08 + Math.max(0, L.luz - .3) * .9; luces.forEach((l, i) => (l.intensity = Math.max(0, L.luz - .2) * (i === 2 ? 16 : 26) * (cual >= 0 ? 1 : 0))); nubes.forEach((n) => n.material.color.copy(L.hor).lerp(new C('#fff'), .72 * (1 - L.luz * .8)).multiplyScalar(1.25 - L.luz * .5)); };
  const ambiente = () => { const t = pm.fromScene(envE, 0, 1, 6000); envT?.dispose(); envT = t; e.environment = t.texture; };
  function hora(h, ya) { meta = lee(HORAS[h]); e.environmentIntensity = h === 'noche' ? .35 : .55; if (!L || ya || quieto) { L = lee(HORAS[h]); meta = null; aplicaLuz(); ambiente(); } ensucia(); }
  hora('tarde', true);

  /* Cámara */
  const VI = [], P = new V(), Q = new V(), a = new V(), b = new V(), c1 = new V(), c2 = new V(); let vista = 0, vistaM = 0, giro = 0, giroM = 0, W = 1, H = 1, ref = 0, extra = 1;
  const mundo = (v, x, y, z) => v.set(x, y, z).applyMatrix4(sel.matrixWorld);
  function ponVista(i, p, q) {
    const an = W / H, k = an < 1 ? 1.04 : 1;
    if (i === 0) { p.set(-34, 330 * (an < 1 ? 1.12 : 1), 205); q.set(an < 1 ? 0 : -16, 0, an < 1 ? -14 : -38); }
    else if (i === 1) { p.set(-108 * k * (an < 1 ? .62 : 1), 118 * k * 1.06, 128 * k * (an < 1 ? 1.12 : 1)); q.set(an < 1 ? 4 : 14, 0, an < 1 ? -2 : -4); }
    else if (i === 2) { mundo(p, -13 * k, 26 * k, -21 * k); mundo(q, 1.2, 0, 11.5); }
    else { const kc = W < 900 && an < 1 ? 1.2 : k, an2 = -.62 + giro, lado = suave(.85, 1.6, Math.abs(Math.atan2(Math.sin(an2), Math.cos(an2)))), d = (cual === 2 ? 25.5 : 23) * kc * extra; mundo(p, Math.sin(an2) * d, (cual === 2 ? 8.2 : 5.6) * k + dentro * 11 + lado * 7 * (1 - dentro * .6), 10.5 - Math.cos(an2) * d); mundo(q, 0, (cual === 2 ? 3 : 1.9) - dentro * 1, 10.5); }
  }
  function camara() {
    const i = Math.min(2, Math.floor(vista)), t = suave(0, 1, vista - i); ponVista(i, a, c1); ponVista(i + 1, b, c2); P.lerpVectors(a, b, t); Q.lerpVectors(c1, c2, t);
    if (i === 1) P.y += Math.sin(t * Math.PI) * 6; cam.position.copy(P); cam.lookAt(Q);
    // dejar libre el espacio del panel
    const lib = W < 900 ? [0, H * .17 * suave(.4, 1, vista) + H * .02 * suave(1.6, 3, vista)] : [-W * .13 * suave(.5, 1, vista), 0]; cam.setViewOffset(W, H, lib[0] * (W < 900 ? 1 : 1), lib[1], W, H);
    const cer = suave(1.3, 2, vista), S = mix(135, 24, cer); mundo(a, 0, 0, 11); sol.target.position.set(mix(0, a.x, cer), 0, mix(-22, a.z, cer)); const dl = (L || meta).dir; sol.position.copy(sol.target.position).addScaledVector(dl, 260); const sc = sol.shadow.camera; if (Math.abs(sc.right - S) > .5 || sucia) { sc.left = -S; sc.right = S; sc.top = S; sc.bottom = -S; sc.near = 20; sc.far = 560; sc.updateProjectionMatrix(); r.shadowMap.needsUpdate = true; }
    { const w = Math.atan2(Math.sin(-.62 + giro), Math.cos(-.62 + giro)), act = suave(2.5, 2.9, vista), f = (v) => Math.round((1 - act * suave(.8, 1.25, v) * (1 - suave(2.55, 2.95, v))) * 50) / 50, izq = f(-w), der = f(w), i8 = (lote.n - 1) % 8, z1 = i8 < 7 ? lote.n + 1 : 0, z0 = i8 > 0 ? lote.n - 1 : 0, menos = lote.s > 0 ? z1 : z0, mas = lote.s > 0 ? z0 : z1; for (const k in baj) if (+k !== menos && +k !== mas) agacha(+k, 1); if (menos) agacha(menos, izq); if (mas) agacha(mas, der); }
    const me = suave(1.35, 1.95, vista) * (1 - suave(2.25, 2.8, vista)); medF.scale.x = Math.max(.001, me); medL.scale.z = Math.max(.001, me); medF.visible = medL.visible = me > .01; estacas.visible = vista > 1.2; bs.material.color.set('#ffd34d'); marcos.material.opacity = .95 * (1 - suave(2.2, 2.9, vista)); marcos.visible = vista < 2.9; nums.material.opacity = .95 * suave(.35, .8, vista) * (1 - suave(1.35, 1.8, vista)); nums.visible = nums.material.opacity > .01; bs.visible = vista > .7; relleno.material.opacity = .82 * suave(.6, .95, vista) * (1 - suave(1.3, 1.9, vista)); relleno.visible = relleno.material.opacity > .01;
    nubes.forEach((n) => { const d = n.position.distanceTo(cam.position); n.material.opacity = n.userData.o * suave(25, 130, d) * (1 - suave(.55, 1.05, vista)); n.visible = n.material.opacity > .01; });
    return me;
  }
  /* Etiquetas HTML que siguen a un punto */
  const eti = []; const etiqueta = (el, punto, vis) => eti.push({ el, punto, vis }); const pv = new V();
  function etiquetas() { for (const q of eti) { const o = q.vis(vista); if (o <= .02) { if (q.on) { q.el.style.opacity = 0; q.el.style.visibility = 'hidden'; q.on = false; } continue; } pv.copy(q.punto(pv)).project(cam); const an = (q.an ??= q.el.offsetWidth / 2 + 8), x = Math.min(W - an, Math.max(an, (pv.x * .5 + .5) * W)), y = (-pv.y * .5 + .5) * H; q.el.style.visibility = 'visible'; q.el.style.opacity = o; q.el.style.transform = `translate(-50%,-50%) translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`; q.on = true; } }
  const punto = (x, y, z) => (v) => v.set(x, y, z), enLote = (x, y, z) => (v) => mundo(v, x, y, z);

  /* Dedo o mouse: tocar un lote, girar la casa */
  const ray = new THREE.Raycaster(), m2 = new THREE.Vector2(); let ab = null;
  const toca = (x, y) => { const q = canvas.getBoundingClientRect(); m2.set((x - q.left) / q.width * 2 - 1, -(y - q.top) / q.height * 2 + 1); ray.setFromCamera(m2, cam); const h = ray.intersectObjects([lot, ...vecinos], false)[0]; if (!h) return null; if (h.object === lot) return LOTES[h.instanceId]; let mj = null, d = 1e9; for (const l of LOTES) { const k = Math.hypot(l.x + l.s * 12 - h.point.x, l.z - h.point.z); if (k < d) { d = k; mj = l; } } return mj; };
  canvas.addEventListener('pointerdown', (ev) => { ab = { x: ev.clientX, y: ev.clientY, g: giroM, id: ev.pointerId, m: 0 }; });
  addEventListener('pointermove', (ev) => { if (!ab || ev.pointerId !== ab.id) { if (ev.pointerType === 'mouse' && ev.target === canvas) { canvas.style.cursor = vista > 2.5 ? 'grab' : vista > .6 && vista < 1.5 && toca(ev.clientX, ev.clientY)?.estado === 'libre' ? 'pointer' : ''; } return; } const d = ev.clientX - ab.x; ab.m = Math.max(ab.m, Math.abs(d), Math.abs(ev.clientY - ab.y)); if (vista > 2.4) { giroM = ab.g - d * .0075; } });
  addEventListener('pointerup', (ev) => { if (ab && ab.m < 7 && ev.target === canvas && vista > .6 && vista < 1.6) { const l = toca(ev.clientX, ev.clientY); if (l) alTocarLote?.(l); } ab = null; }); addEventListener('pointercancel', () => (ab = null));

  function mide() { W = canvas.clientWidth; H = canvas.clientHeight; r.setPixelRatio(dpr); r.setSize(W, H, false); cam.aspect = W / H; cam.fov = cam.aspect < 1 ? mix(53, 38, Math.max(0, (cam.aspect - .45) / .55)) : 38; cam.updateProjectionMatrix(); ensucia(); }
  new ResizeObserver(mide).observe(canvas); mide(); escoger(44);

  let visible = true, ult = 0, lento = 0, cuenta = 0, tnube = 0; new IntersectionObserver(([q]) => { visible = q.isIntersecting; ensucia(); }).observe(canvas);
  function cuadro(t) {
    requestAnimationFrame(cuadro); if (!visible || document.hidden) { ult = t; return; } const real = (t - ult) / 1000, dt = Math.min(real, .05); ult = t;
    let vivo = sucia; const dv = vistaM - vista; if (Math.abs(dv) > .0004) { vista = quieto ? vistaM : vista + dv * (1 - Math.exp(-dt * 5.2)); vivo = true; } else vista = vistaM;
    if (Math.abs(giroM - giro) > .0004) { giro += (giroM - giro) * (1 - Math.exp(-dt * 8)); vivo = true; }
    if (obra(dt)) { vivo = true; r.shadowMap.needsUpdate = true; }
    if (meta) { const k = 1 - Math.exp(-dt * 3.2); for (const q of ['arr', 'hor', 'sol', 'suelo']) L[q].lerp(meta[q], k); L.dir.lerp(meta.dir, k).normalize(); for (const q of ['fs', 'hemi', 'luz', 'exp', 'bri']) L[q] = mix(L[q], meta[q], k); aplicaLuz(); vivo = true; r.shadowMap.needsUpdate = true; if (Math.abs(L.luz - meta.luz) + Math.abs(L.fs - meta.fs) + L.dir.distanceTo(meta.dir) < .012) { L = meta; meta = null; aplicaLuz(); ambiente(); } }
    if (vista < 1 && !quieto) { tnube += dt; nubes.forEach((n) => (n.position.x = n.userData.x + Math.sin(tnube * .06 * n.userData.v + n.userData.x) * 20)); vivo = true; }
    if (!vivo) return; camara(); r.render(e, cam); etiquetas(); sucia = false;
    if (real > 0 && real < .5) { lento = lento * .94 + real * .06; if (++cuenta > 50 && lento > .034 && dpr > .9) { dpr = Math.max(.85, dpr * .82); cuenta = 0; mide(); } }
  }
  const pintaYa = () => { if (meta) { L = meta; meta = null; } aplicaLuz(); vista = vistaM; giro = giroM; reloj = 99; dentro = dentroM; if (saliendo) { saliendo.forEach((p) => casa.remove(p.o)); saliendo = null; } obra(.0001); piezas.forEach((p) => { p.o.visible = true; p.o.scale.set(1, 1, 1); p.o.position.y = (p.g === 'techo' ? (cual === 2 ? 15 : 9) : p.g === 'alto' ? 5.5 : 0) * dentro; if (p.g === 'techo' && dentro > .97) p.o.visible = false; }); r.shadowMap.needsUpdate = true; sucia = true; camara(); r.shadowMap.needsUpdate = true; r.render(e, cam); etiquetas(); };
  requestAnimationFrame(cuadro);
  return { vista: (v) => { vistaM = v; }, girar: (g) => { giroM += g; }, enfrente: () => { giroM = 0; }, escoger, armar, hora, dentro: (s) => { dentroM = s ? 1 : 0; ensucia(); }, pared: (c) => { muroC.color.set(c); ensucia(); }, etiqueta, punto, enLote, pintaYa, info: () => ({ ...r.info.render, dpr, vista, lento }) };
}
