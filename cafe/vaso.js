// El vaso en 3D: vidrio, café, leche, espuma, granos y cámara. La página le dice por dónde va; aquí se dibuja.
import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const Y0 = .26, YM = 2.46, ALTO = 2.7;               // fondo por dentro, tope del líquido y altura del vaso
const dentro = (y) => .74 + (y - Y0) / (ALTO - Y0) * .27, fuera = (y) => .8 + y / ALTO * .27;
const lim = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ss = (a, b, x) => { const t = lim((x - a) / (b - a)); return t * t * (3 - 2 * t); }, mez = (a, b, t) => a + (b - a) * t;
const CAPU = { cafe: .36, leche: .34, espuma: .26, arte: 1 };

const RUIDO = `
float az(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float ru(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(az(i),az(i+vec3(1,0,0)),f.x),mix(az(i+vec3(0,1,0)),az(i+vec3(1,1,0)),f.x),f.y),mix(mix(az(i+vec3(0,0,1)),az(i+vec3(1,0,1)),f.x),mix(az(i+vec3(0,1,1)),az(i+vec3(1,1,1)),f.x),f.y),f.z);}
float nube(vec3 p){return ru(p)*.55+ru(p*2.1+3.7)*.3+ru(p*4.3+9.1)*.15;}`;
const COLORES = `
uniform vec3 cChoco,cCafe,cCara,cLeche,cEspuma;uniform vec4 uY;uniform float uTurb,uT;varying vec3 vP;
vec3 rampa(float m){return m<.5?mix(cCafe,cCara,m*2.):mix(cCara,cLeche,(m-.5)*2.);}`;

export function creaVaso({ lienzo, marca, letra, quieto }) {
  const r = new T.WebGLRenderer({ canvas: lienzo, antialias: true, alpha: true, powerPreference: 'high-performance' });
  const movil = matchMedia('(max-width:899px)').matches; const justo = (navigator.deviceMemory || 8) <= 4 || (navigator.hardwareConcurrency || 8) <= 4; let pobre = false, pr = Math.min(devicePixelRatio || 1, justo ? 1.5 : movil ? 2 : 1.75); r.setPixelRatio(pr);
  r.toneMapping = T.NeutralToneMapping; r.toneMappingExposure = 1.05; r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap; r.shadowMap.autoUpdate = false;
  const e = new T.Scene(), cam = new T.PerspectiveCamera(26, 1, .1, 80);

  // Estudio de fotos: paredes rojas y pantallas de luz, solo para los reflejos
  { const s = new T.Scene(), caja = (c, k, w, h, d, x, y, z) => { const m = new T.Mesh(new T.BoxGeometry(w, h, d), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(k), side: T.DoubleSide })); m.position.set(x, y, z); s.add(m); return m; };
    caja('#8a1024', .6, 20, 30, 20, 0, 4, 0); caja('#fff6f0', 17, .2, 15, 2.2, -8, 1, -1.2); caja('#fff6f0', 9, .2, 13, .7, 8, 1, -2.2); caja('#fff6f0', 5, .2, 13, .3, 8, 1, -.6); caja('#ffeee4', 6, 8, .2, 6, 0, 10.5, 0); caja('#ffd9d0', 4, 1.6, 12, .2, 5, 2, -8);
    const g = new T.PMREMGenerator(r); e.environment = g.fromScene(s, .01).texture; g.dispose(); }
  const refleja = (m, k) => { m.envMap = e.environment; m.envMapIntensity = k; return m; };
  const sol = new T.DirectionalLight('#fff0e4', 2.7); sol.position.set(-4.2, 7, 4.2); sol.castShadow = true; sol.shadow.mapSize.set(movil ? 1024 : 2048, movil ? 1024 : 2048); sol.shadow.radius = 7; sol.shadow.bias = -.0006; sol.shadow.normalBias = .02;
  Object.assign(sol.shadow.camera, { left: -5.5, right: 5.5, top: 5.5, bottom: -5.5, near: 1, far: 20 }); e.add(sol, new T.HemisphereLight('#ffe9e0', '#6d0a18', .55));
  const piso = new T.Mesh(new T.PlaneGeometry(40, 40), new T.ShadowMaterial({ color: '#4d0410', opacity: .5 })); piso.rotation.x = -Math.PI / 2; piso.receiveShadow = true; e.add(piso);
  { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 16, 64, 64, 64); g.addColorStop(0, 'rgba(50,2,10,.85)'); g.addColorStop(.42, 'rgba(50,2,10,.42)'); g.addColorStop(1, 'rgba(50,2,10,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128);
    const m = new T.Mesh(new T.PlaneGeometry(3.7, 3.7), new T.MeshBasicMaterial({ map: new T.CanvasTexture(c), transparent: true, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.y = .004; e.add(m); }

  const vaso = new T.Group(); e.add(vaso);
  const U = { cChoco: { value: new T.Color('#2a0f07') }, cCafe: { value: new T.Color('#270f07') }, cCara: { value: new T.Color('#a56b40') }, cLeche: { value: new T.Color('#fbeedd') }, cEspuma: { value: new T.Color('#fff3e4') }, uY: { value: new T.Vector4() }, uTurb: { value: 0 }, uT: { value: 0 }, uArte: { value: 0 }, uPolvo: { value: 0 }, uDib: { value: null }, uHielo: { value: 0 } };

  // Líquido: un solo cuerpo; el color de cada altura sale de cuánto café, leche y espuma hay
  const pl = [[0, Y0], [.5, Y0], [.64, Y0 + .02], [.71, Y0 + .07], [dentro(Y0 + .14) - .006, Y0 + .14]]; for (let i = 1; i <= 24; i++) { const y = mez(Y0 + .14, 2.62, i / 24); pl.push([dentro(y) - .006, y]); }
  const mLiq = refleja(new T.MeshStandardMaterial({ roughness: .4 }), .2);
  mLiq.onBeforeCompile = (s) => { Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvP=position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>' + RUIDO + COLORES + `
      vec4 liquido(vec3 p){float l=clamp((uY.z-uY.y)/max(uY.z-uY.x,.001),0.,1.),t=(p.y-uY.x)/max(uY.z-uY.x,.001);
        float n=nube(vec3(p.x*1.2,p.y*.9-uT*.22,p.z*1.2)+uT*.05),n2=nube(p*vec3(2.1,1.35,2.1)+n*1.9+vec3(0.,-uT*.3,0.));
        float g=smoothstep(0.,1.,t+(n2-.5)*(.34+uTurb*1.5));float m=l*mix(.22,1.12,g)+uTurb*l*smoothstep(.5,.72,n2)*.7;
        vec3 c=rampa(clamp(m,0.,1.));if(uY.x>${(Y0 + .01).toFixed(2)})c=mix(cChoco,c,smoothstep(uY.x-.06,uY.x+.1,p.y+(n-.5)*.25));
        float esp=uY.w-uY.z;if(esp>.012){float b=ru(p*26.)*ru(p*13.+4.);c=mix(c,cEspuma*(1.-.2*b),smoothstep(uY.z-.02,uY.z+.045,p.y+(n2-.5)*.07));}
        return vec4(c,m);}`)
      .replace('#include <color_fragment>', '#include <color_fragment>\nif(vP.y>uY.w)discard;vec4 li=liquido(vP);diffuseColor.rgb=li.rgb;')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\nfloat bor=1.-abs(dot(normalize(normal),normalize(vViewPosition)));totalEmissiveRadiance+=li.rgb*vec3(.93,1.02,1.)*mix(.08,.62,smoothstep(.2,.9,li.g))+vec3(.3,.075,.015)*pow(bor,2.4)*max(0.,1.-li.a*2.4)*.45;'); };
  const liq = new T.Mesh(new T.LatheGeometry(pl.map(([x, y]) => new T.Vector2(x, y)), 96), mLiq); vaso.add(liq);

  // La superficie, con el dibujo de espuma
  U.uDib.value = dibujo(1); const dib = { 1: U.uDib.value, 2: dibujo(2) };
  const mSup = refleja(new T.MeshStandardMaterial({ roughness: .34 }), .4);
  mSup.onBeforeCompile = (s) => { Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vP;uniform float uT,uTurb;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvP=position;float rr=length(position.xy);transformed.z+=sin(rr*16.-uT*9.)*.012*uTurb*(1.-rr);');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>' + RUIDO + COLORES + `
      uniform sampler2D uDib;uniform float uArte,uPolvo;
      vec3 encima(vec2 q){float d=length(q),n=nube(vec3(q*3.,uT*.1*uTurb)),l=clamp((uY.z-uY.y)/max(uY.z-uY.x,.001),0.,1.),esp=uY.w-uY.z;
        vec3 crema=mix(vec3(.62,.29,.1),vec3(.3,.105,.03),smoothstep(.45,1.,d+(n-.5)*.3));
        vec3 c=l>.02?rampa(clamp(l*1.1+uTurb*(n-.45),0.,1.)):mix(cCafe*1.1,crema,smoothstep(.8,.98,d+(n-.5)*.22));
        if(esp>.012){vec3 lisa=mix(cEspuma*.96,rampa(.62),smoothstep(.2,1.,d+(n-.5)*.7)*.55);
          float rev=smoothstep(0.,.18,uArte*1.25-d*.95),w=texture2D(uDib,q*.5+.5).r*rev;vec3 f=mix(lisa,mix(crema,cEspuma,w),smoothstep(0.,.12,uArte));
          f*=1.-.1*ru(vec3(q*46.,1.));f=mix(f,vec3(.16,.055,.02),uPolvo*smoothstep(.62,.78,ru(vec3(q*34.,7.)))*smoothstep(.95,.3,d)*.85);c=mix(c,f,smoothstep(.012,.06,esp));}
        return c;}`).replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb=encima(vP.xy);').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=diffuseColor.rgb*mix(.05,.34,smoothstep(.3,.95,diffuseColor.g));'); };
  const sup = new T.Mesh(new T.CircleGeometry(1, 96, 0, Math.PI * 2), mSup); sup.rotation.x = -Math.PI / 2; vaso.add(sup);
  { // el círculo necesita anillos para que se formen ondas
    const g = new T.RingGeometry(.0001, 1, 72, 14); sup.geometry.dispose(); sup.geometry = g; }
  const bulto = new T.Mesh(new T.CylinderGeometry(.98, .78, 1, 40), new T.MeshBasicMaterial({ colorWrite: false, depthWrite: false })); bulto.castShadow = true; vaso.add(bulto); // da la sombra del café

  // Vidrio: casi solo reflejos y borde, sin el efecto pesado de refracción
  const vidrio = (lado, base, borde, brillo) => { const m = refleja(new T.MeshPhysicalMaterial({ color: 0, roughness: .03, ior: 1.62, transparent: true, depthWrite: false, side: lado, premultipliedAlpha: true }), 1.5);
    m.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', `float fr=1.-abs(dot(normalize(normal),normalize(vViewPosition)));gl_FragColor=vec4(totalSpecular*${brillo.toFixed(2)}+vec3(1.,.86,.84)*(${base.toFixed(4)}+pow(fr,4.2)*${borde.toFixed(3)}),1.);`)
      .replace('#include <premultiplied_alpha_fragment>', 'gl_FragColor.rgb=min(gl_FragColor.rgb,1.);gl_FragColor.a=max(gl_FragColor.r,max(gl_FragColor.g,gl_FragColor.b));'); }; m.customProgramCacheKey = () => `v${lado}${base}${borde}${brillo}`; return m; };
  const torno = (p) => new T.LatheGeometry(p.map(([x, y]) => new T.Vector2(x, y)), 112);
  const pared = torno([[.74, .015], [.79, .03], [fuera(.08), .08], [fuera(1), 1], [fuera(2), 2], [fuera(2.66), 2.66], [fuera(2.7) - .012, 2.695], [1.035, 2.706], [dentro(2.68), 2.69]]), hondo = torno([[0, Y0 - .005], [.62, Y0 - .005], [.715, Y0 + .06], [dentro(Y0 + .15), Y0 + .15], [dentro(2.68), 2.68]]);
  const atras = new T.Mesh(hondo, vidrio(T.BackSide, .001, .05, .4)), adentro = new T.Mesh(hondo, vidrio(T.FrontSide, 0, .02, .1)), frente = new T.Mesh(pared, vidrio(T.FrontSide, .0008, .3, .9)), base = new T.Mesh(torno([[0, .02], [.72, .02], [.785, .07], [.79, .2], [.7, Y0 - .03], [0, Y0 - .05]]), vidrio(T.DoubleSide, .003, .22, 1.1));
  atras.renderOrder = 1; base.renderOrder = 2; adentro.renderOrder = 3; frente.renderOrder = 5; vaso.add(atras, base, adentro, frente);

  // El nombre del negocio, impreso en el vidrio
  const ct = document.createElement('canvas'); ct.width = 1024; ct.height = 660; const tt = new T.CanvasTexture(ct); tt.colorSpace = T.SRGBColorSpace; tt.anisotropy = 8;
  const ya = .5, yb = 1.62, rot = new T.Mesh(new T.CylinderGeometry(fuera(yb) + .006, fuera(ya) + .006, yb - ya, 48, 1, true, -.86, 1.72), new T.MeshStandardMaterial({ map: tt, emissive: '#fff', emissiveMap: tt, emissiveIntensity: .4, transparent: true, roughness: .6, depthWrite: false })); rot.position.y = (ya + yb) / 2; rot.renderOrder = 6; vaso.add(rot);
  { const x = ct.getContext('2d'), ps = marca.split(/\s+/), filas = []; for (const p of ps) { const u = filas[filas.length - 1]; if (u && (u + ' ' + p).length <= Math.max(9, Math.ceil(marca.length / 2.4))) filas[filas.length - 1] = u + ' ' + p; else filas.push(p); }
    let t = 260; const pon = () => { x.font = `400 ${t}px ${letra}`; }; for (pon(); t > 40 && (Math.max(...filas.map((f) => x.measureText(f).width)) > 790 || filas.length * t * .98 > 620); pon()) t -= 6;
    x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#fff'; filas.forEach((f, i) => x.fillText(f, 512, 335 + (i - (filas.length - 1) / 2) * t * .98)); tt.needsUpdate = true; }

  // Hielo
  const mHie = refleja(new T.MeshStandardMaterial({ color: '#fff6ef', roughness: .08, transparent: true, opacity: .46, depthWrite: false }), 1.5), gHie = new RoundedBoxGeometry(.56, .56, .56, 3, .1);
  const hielos = [[-.34, 2.36, .42, .4, .3, .2], [.42, 2.3, .28, .9, .1, .6], [.02, 2.44, -.38, .2, .8, .3], [-.5, 1.86, .4, 1.1, .5, .1], [.5, 1.74, .46, .3, 1.2, .5], [.03, 2.0, .66, .7, .2, .9]].map(([x, y, z, a, b, c]) => { const m = new T.Mesh(gHie, mHie); m.position.set(x, y, z); m.rotation.set(a, b, c); m.userData.y = y; m.renderOrder = 4; m.visible = false; vaso.add(m); return m; });

  // Chorro
  const mCho = refleja(new T.MeshStandardMaterial({ roughness: .14 }), .9); mCho.onBeforeCompile = (s) => { s.uniforms.uT = U.uT; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float uT;').replace('#include <begin_vertex>', '#include <begin_vertex>\nfloat yy=(modelMatrix*vec4(position,1.)).y;transformed.xz*=1.+.16*sin(yy*7.+uT*17.)+.08*sin(yy*17.+uT*31.);transformed.x+=.014*sin(yy*3.+uT*11.);'); };
  const cho = new T.Mesh(new T.CylinderGeometry(.085, .062, 1, 20, 60), mCho); cho.visible = false; cho.castShadow = true; vaso.add(cho);

  // Vapor
  const mVap = new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uT: U.uT, uA: { value: 0 } }, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec2 v;uniform float uT,uA;${RUIDO}void main(){vec2 q=v;q.x+=(ru(vec3(q.y*2.6-uT*.34,1.7,uT*.07))-.5)*.5*q.y;float n=nube(vec3(q.x*3.4,q.y*2.3-uT*.42,uT*.1));n=smoothstep(.42,.86,n+.12);float a=n*smoothstep(0.,.14,v.y)*smoothstep(1.,.3,v.y)*smoothstep(.5,.12,abs(q.x-.5));gl_FragColor=vec4(1.,.95,.92,a*uA);}` });
  const vap = new T.Mesh(new T.PlaneGeometry(2.1, 2.7), mVap); vap.renderOrder = 7; e.add(vap);

  // Granos: caen y se quedan alrededor del vaso
  const gG = new T.SphereGeometry(1, movil ? 22 : 26, movil ? 15 : 18); { const p = gG.attributes.position; for (let i = 0; i < p.count; i++) { let x = p.getX(i), y = p.getY(i), z = p.getZ(i); const pla = y > 0 ? .5 : 1; y *= pla; if (p.getY(i) > 0) { const s = x - .07 * Math.sin(z * 3.1); y -= .3 * Math.exp(-(s * s) / .012) * (1 - z * z * .55); } p.setXYZ(i, x * .125, y * .11, z * .185); } gG.computeVertexNormals(); }
  const N = movil ? 104 : 180, granos = new T.InstancedMesh(gG, refleja(new T.MeshStandardMaterial({ roughness: .36 }), .5), N); granos.castShadow = granos.receiveShadow = true; granos.frustumCulled = false; e.add(granos);
  let semilla = 11; const az = () => (semilla = (semilla * 16807) % 2147483647) / 2147483647; const G = [], c = new T.Color();
  for (let i = 0, veces = 0; i < N && veces < 9000; veces++) { const a = az() * Math.PI * 2, d = 1.12 + Math.pow(az(), 1.5) * 4.2, x = Math.cos(a) * d, z = Math.sin(a) * d * .9; if (z > 2.9) continue; const cerca = G.filter((g) => Math.hypot(g.x - x, g.z - z) < .27).length; if (cerca > (i > N * .72 ? 1 : 0)) continue;
    const boca = az() > .38; G.push({ x, z, y: (cerca ? .24 : .075), rx: (boca ? 0 : Math.PI) + (az() - .5) * .5 + (cerca ? .4 : 0), ry: az() * 6.3, rz: (az() - .5) * .5, h: 4.5 + az() * 4.5, t: az() * .55, v: 2 + az() * 5, s: .9 + az() * .3 });
    granos.setColorAt(i, c.setHSL(.04 + az() * .02, .6, .06 + az() * .055)); i++; }
  // Algunos quedan flotando en la portada
  G.forEach((g, i) => { if (i % (movil ? 9 : 8)) return; const a = az() * 6.28, d = 1.5 + az() * 1.9; g.f = [Math.cos(a) * d, .7 + az() * 3.6, Math.sin(a) * d * .8, .75 + az() * 1.1, (az() - .5) * 2.2]; });
  const M = new T.Matrix4(), q4 = new T.Quaternion(), eu = new T.Euler(), v3 = new T.Vector3(), es = new T.Vector3();
  let gAntes = -1; const ponGranos = (b, t) => { const cae = b * 1.0, flota = b < .5 && !quieto; if (!flota && Math.abs(cae - gAntes) < .0005) return; gAntes = cae;
    G.forEach((g, i) => { const f = lim((cae - .12 - g.t) / .52), k = f * f; let x = g.x, z = g.z, y = g.y + g.h * (1 - k), rx = g.rx + (1 - f) * g.v, ry = g.ry + (1 - f) * g.v * .6; if (f >= 1) { const u = lim((cae - .64 - g.t) / .2); y += Math.sin(u * Math.PI) * .1 * (1 - u); }
      if (g.f) { const f2 = ss(.1 + g.t * .4, .62 + g.t * .4, cae); x = mez(g.f[0], g.x, f2); z = mez(g.f[2], g.z, f2); y = mez(g.f[1] + (quieto ? 0 : Math.sin(t * .8 + i) * .05), g.y, f2 * f2); rx = mez(g.f[3] + (quieto ? 0 : Math.sin(t * .5 + i) * .35), g.rx, f2); ry = mez(g.f[4] + (quieto ? 0 : Math.sin(t * .37 + i * 2) * .5), g.ry, f2); }
      M.compose(v3.set(x, y, z), q4.setFromEuler(eu.set(rx, ry, g.rz)), es.setScalar(g.f || cae > .1 ? g.s : 0)); granos.setMatrixAt(i, M); }); granos.instanceMatrix.needsUpdate = true; };

  // ---- estado ----
  const L = [0, 0, 0, 0]; const S = { b: 0, q: 0, arte: 1, polvo: 0, hielo: 0, turb: 0, esc: 1, vap: 1 }; let meta = { b: 0, q: 0, libre: [0, 1] }, beb = CAPU, sirve = 1, tam = 1, primera = true, huella = '', giro = 0, W = 1, H = 1, T0 = 0;
  const etapas = (a, s) => { const o = [['choco', .5], ['cafe', 1], ['leche', 1], ['espuma', .5]].filter(([k]) => a[k]), tot = o.reduce((x, [, d]) => x + d, 0); let en = 0, sale = {}, cual = null; for (const [k, d] of o) { const f = lim((s * tot - en) / d); sale[k] = a[k] * f; if (f > 0 && f < 1) cual = [k, f]; en += d; } return [[sale.choco || 0, sale.cafe || 0, sale.leche || 0, sale.espuma || 0], cual]; };
  const cuento = (b) => { const v = 1 - ss(.06, .62, b); if (b < 1.25) return [[0, CAPU.cafe * v, CAPU.leche * v, CAPU.espuma * v], null]; const k = lim((b - 1.4) / .85), l = lim((b - 2.5) / .75), s = ss(3.2, 3.75, b); return [[0, CAPU.cafe * k, CAPU.leche * l, CAPU.espuma * s], k > 0 && k < 1 ? ['cafe', k] : l > 0 && l < 1 ? ['leche', l] : null]; };
  //            elevación, tamaño, altura a la que mira, giro
  const TM = [[[10, .41, 1.36, 0], [25, .42, .95, -14], [7, .5, 1.42, 9], [10, .56, 1.6, -9], [79, .46, 2.3, 0], [12, .44, 1.36, 0]], [[9, .6, 1.36, 0], [23, .62, 1.0, -14], [6, .72, 1.42, 9], [9, .82, 1.55, -9], [79, .86, 2.3, 0], [12, .62, 1.36, 0]]];
  const toma = (b) => { const TOMAS = TM[meta.ancha ? 1 : 0], i = Math.min(4, Math.floor(b)), t = ss(.12, .88, b - i); return TOMAS[i].map((x, k) => mez(x, TOMAS[i + 1][k], t)); };
  const mide = () => { W = lienzo.clientWidth || 1; H = lienzo.clientHeight || 1; r.setSize(W, H, false); };
  const y3 = (f) => Y0 + f * (YM - Y0);

  function dibuja(dt, t) {
    const k = (v) => primera || quieto ? 1 : 1 - Math.exp(-dt * v); S.b += (meta.b - S.b) * k(9); S.q += (meta.q - S.q) * k(9); U.uT.value = quieto ? 3 : t;
    if (sirve < 1) sirve = Math.min(1, sirve + (quieto ? 1 : dt / 3)); const enBarra = S.q > .02, s = sirve < .14 ? 0 : (sirve - .14) / .86, [m, cual] = enBarra ? etapas(beb, s) : cuento(S.b);
    for (let i = 0; i < 4; i++) L[i] += (m[i] - L[i]) * k(sirve < .14 && enBarra ? 9 : 14);
    const a = enBarra ? beb : CAPU, hie = enBarra && beb.hielo ? ss(.02, .4, s) : 0; const h1 = L[0], h2 = h1 + L[1], h3 = h2 + L[2], h4 = h3 + L[3]; U.uY.value.set(y3(h1), y3(h2), y3(h3), y3(h4));
    const verte = cual && (cual[0] === 'leche' || cual[0] === 'espuma') ? 1 : 0; S.turb += (verte - S.turb) * k(verte ? 6 : 1.6); U.uTurb.value = S.turb;
    const arte = a.arte ? (enBarra ? ss(.86, 1, s) : S.b < 1 ? 1 : ss(3.55, 4.15, S.b)) : 0; S.arte += (arte - S.arte) * k(sirve < .2 ? 12 : 5); U.uArte.value = S.arte; if (a.arte) U.uDib.value = dib[a.arte]; S.polvo += ((a.polvo ? arte : 0) - S.polvo) * k(5); U.uPolvo.value = S.polvo;
    const hay = h4 > .004; liq.visible = sup.visible = hay; const yt = y3(h4); sup.position.y = yt; sup.scale.setScalar(Math.max(.001, yt < Y0 + .14 ? mez(.62, dentro(Y0 + .14), (yt - Y0) / .14) : dentro(yt) - .006)); bulto.visible = hay; bulto.scale.y = Math.max(.01, yt - .1); bulto.position.y = (yt - .1) / 2 + .05;
    S.hielo += (hie - S.hielo) * k(7); hielos.forEach((o, i) => { const f = lim(S.hielo * 1.6 - i * .1); o.visible = f > .02; o.position.y = o.userData.y + (1 - f) * 2.2 + (yt - y3(.8)) * .6 + (quieto ? 0 : Math.sin(t * 1.3 + i) * .008); });
    cho.visible = !!cual && cual[0] !== 'espuma'; if (cho.visible) { const f = cual[1], cima = 8, y1 = mez(cima, yt - .02, ss(0, .07, f)), y2 = mez(cima, yt, ss(.94, 1, f)), al = Math.max(.01, y2 - y1); cho.scale.set(1, al, 1); cho.position.y = y1 + al / 2; mCho.color.copy(cual[0] === 'leche' ? U.cLeche.value : cual[0] === 'choco' ? U.cChoco.value : U.cCafe.value); }
    S.esc += (mez(1, tam, S.q) - S.esc) * k(7); vaso.scale.setScalar(S.esc); vaso.rotation.y = quieto ? 0 : Math.sin(t * .45) * .07 + Math.sin(S.b * 1.26) * .16 * (1 - S.q);
    ponGranos(S.b, t);
    // cámara
    let [el, fr, my, az] = toma(S.b); const dx = meta.libre[2] || 0, alto = (meta.libre[1] - meta.libre[0]); if (!meta.ancha && S.b < 1) fr *= mez(lim(H / 740, .84), 1, S.b); fr = mez(fr, meta.fr || .5, S.q); el = mez(el, 13, S.q); my = mez(my, 1.36, S.q); const cy = mez(!meta.ancha ? mez(.5, .47, lim(S.b)) + (S.b < 1 ? .08 * (1 - S.b) : 0) + .085 * ss(3.3, 3.9, S.b) * (1 - ss(4.3, 4.9, S.b)) : .5 + .085 * (1 - lim(S.b)), meta.libre[0] + alto / 2, S.q);
    const ancho = 2.5 / (W / H * .92), vis = Math.max(ALTO / fr, S.b > 3.4 && S.q < .5 ? 0 : ancho), d = vis / (2 * Math.tan(cam.fov * Math.PI / 360)), E = el * Math.PI / 180, A = az * Math.PI / 180;
    cam.aspect = W / H; cam.position.set(Math.sin(A) * Math.cos(E) * d, my + Math.sin(E) * d, Math.cos(A) * Math.cos(E) * d); cam.lookAt(0, my, 0); cam.setViewOffset(W, H, -dx * W * Math.max(S.q, ss(3.15, 3.9, S.b)), (.5 - cy) * H, W, H); cam.updateProjectionMatrix();
    const vp = hay && !a.hielo && !quieto ? lim(h4 * 1.4) * (1 - ss(28, 60, el)) : 0; S.vap += (vp - S.vap) * k(2.5); mVap.uniforms.uA.value = S.vap * .5; vap.visible = S.vap > .01 && !pobre; vap.position.set(0, yt * S.esc + 1.28, 0); vap.rotation.y = A;
    const hu = `${S.b < 1.5 ? S.b.toFixed(3) : 2}|${h4.toFixed(2)}|${cho.visible}|${S.esc.toFixed(2)}`; if (hu !== huella || (S.b < .5 && !quieto && !pobre && ++giro % 3 === 0)) { r.shadowMap.needsUpdate = true; huella = hu; }
    r.render(e, cam); primera = false;
  }
  // Tarda mucho por cuadro: baja la resolución; nunca la sube, para que no parpadee
  let suma = 0, cuenta = 0; const cuida = (ms) => { if (ms > 200) return; suma += ms; if (++cuenta < 40) return; const m = suma / cuenta; suma = cuenta = 0; if (m > 26 && pr > 1) { pr = Math.max(1, pr * .8); r.setPixelRatio(pr); mide(); } else if (m > 34 && !pobre) { pobre = true; granos.count = Math.round(N * .55); r.shadowMap.needsUpdate = true; } };
  let viva = false, ult = 0; const paso = (ms) => { if (!viva) return; const dt = Math.min(.05, (ms - ult) / 1000 || .016); if (ult) cuida(ms - ult); ult = ms; T0 += dt; dibuja(dt, T0); api.alPintar?.(); requestAnimationFrame(paso); };
  const pv = new T.Vector3(), punto = (x, y) => { pv.set(x * S.esc, y * S.esc, 0).project(cam); return [(pv.x + 1) / 2 * W, (1 - pv.y) / 2 * H]; };
  const api = {
    S, meta: (m) => { meta = { ...meta, ...m }; }, mide, tarda: (n = 12) => { const g = r.getContext(), px = new Uint8Array(4), t = performance.now(); for (let i = 0; i < n; i++) { T0 += .016; dibuja(.016, T0); g.readPixels(0, 0, 1, 1, g.RGBA, g.UNSIGNED_BYTE, px); } return +((performance.now() - t) / n).toFixed(1); }, resol: (x) => { pr = x; r.setPixelRatio(x); mide(); }, info: () => ({ pr, tri: r.info.render.triangles, dib: r.info.render.calls, L: [...L], sirve }),
    pide: (b, corre = true) => { beb = b; sirve = corre ? 0 : 1; }, tam: (x) => { tam = x; }, sirviendo: () => sirve < 1,
    capas: () => { const n = ['Chocolate', 'Café', 'Leche', 'Espuma']; let y = 0; return L.map((f, i) => { const m = y + f / 2; y += f; const p = punto(fuera(y3(m)) + .02, y3(m)); return { n: n[i], x: p[0], y: p[1], f }; }).filter((o) => o.f > .03); },
    anda: () => { if (viva) return; viva = true; ult = 0; requestAnimationFrame(paso); }, para: () => { viva = false; }, cuadro: (dt = .016) => { T0 += dt; dibuja(dt, T0); }
  };
  mide(); [cho, vap, ...hielos].forEach((o) => { o.visible = true; }); U.uY.value.set(.3, .8, 1.4, 2); cam.position.set(0, 3, 9); cam.lookAt(0, 1.3, 0); r.shadowMap.needsUpdate = true; r.render(e, cam); // prepara todo de una vez, para que no se trabe al bajar
  return api;
}

// Dibujos de la espuma: 1 hoja, 2 corazón
function dibujo(tipo) {
  const c = document.createElement('canvas'); c.width = c.height = 512; const x = c.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, 512, 512); x.fillStyle = '#fff'; x.shadowColor = '#fff'; x.shadowBlur = 5;
  const corazon = (cx, cy, s) => { x.beginPath(); x.moveTo(cx, cy + s); x.bezierCurveTo(cx - s * 1.25, cy + s * .25, cx - s * 1.15, cy - s * .85, cx - s * .5, cy - s * .8); x.bezierCurveTo(cx - s * .2, cy - s * .78, cx - s * .05, cy - s * .6, cx, cy - s * .42); x.bezierCurveTo(cx + s * .05, cy - s * .6, cx + s * .2, cy - s * .78, cx + s * .5, cy - s * .8); x.bezierCurveTo(cx + s * 1.15, cy - s * .85, cx + s * 1.25, cy + s * .25, cx, cy + s); x.fill(); };
  if (tipo === 2) { [[190, '#fff'], [160, '#000'], [146, '#fff'], [112, '#000'], [98, '#fff'], [62, '#000'], [50, '#fff']].forEach(([s, f]) => { x.fillStyle = x.shadowColor = f; corazon(256, 262 + (190 - s) * .12, s); }); }
  else { for (let i = 0; i < 6; i++) { const y = 418 - i * 47, w = [112, 156, 174, 166, 138, 104][i], g = [30, 34, 34, 32, 28, 24][i]; for (const l of [-1, 1]) { x.beginPath(); x.moveTo(256, y + g * .9); x.bezierCurveTo(256 + l * w * .55, y + g * .7, 256 + l * w * 1.02, y - g * .7, 256 + l * w, y - g * 2.5); x.bezierCurveTo(256 + l * w * .74, y - g * 1.25, 256 + l * w * .32, y - g * .42, 256, y - g * .28); x.fill(); } } corazon(256, 128, 52);
    x.strokeStyle = x.shadowColor = '#000'; x.lineCap = 'round'; x.lineWidth = 7; x.beginPath(); x.moveTo(256, 466); x.quadraticCurveTo(259, 300, 256, 150); x.stroke(); }
  const t = new T.CanvasTexture(c); t.anisotropy = 8; return t;
}
