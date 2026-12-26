/* Dibuja las fotos en un solo lienzo: la bajada de la cámara y la obra pieza por pieza.
   Todo se mide en "unidades de foto": 1400 x 1124, con el 0,0 arriba a la izquierda. */
const VERT = `#version 300 es
void main(){vec2 p=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2));gl_Position=vec4(p*2.-1.,0.,1.);}`;

const COMUN = `#version 300 es
precision highp float;
uniform vec2 u_res;            // tamaño del lienzo en píxeles
uniform vec3 u_vista;          // dónde cae la foto en el lienzo: x, y, escala
uniform sampler2D u_a,u_b,u_ruido;
out vec4 sale;
vec2 pix(){return vec2(gl_FragCoord.x,u_res.y-gl_FragCoord.y);}
vec4 fin(vec3 c,vec2 px){c+=(texture(u_ruido,px/256.).b-.5)*.022;return vec4(c,1.);}
/* el mar se mueve: olas que se aprietan hacia el horizonte (fila h) y destellos de sol */
vec3 mar(vec3 c,vec2 P,float h,float t,float sol){
  float k=P.y-h,m=smoothstep(.06,.18,c.b-c.r)*smoothstep(3.,14.,k)*(1.-smoothstep(150.,230.,k));if(m<=0.)return c;
  vec2 q=vec2((P.x-700.)/(k+26.),150./(k+26.));float l=max(0.,log2(7e4/((k+26.)*(k+26.)*u_vista.z)));
  float o=textureLod(u_ruido,q*vec2(.52,1.25)+vec2(t*.006,t*.021),l).g+textureLod(u_ruido,q*vec2(.83,1.9)+vec2(-t*.009,t*.029)+.37,l).r-1.;
  c*=1.+o*.22*m;return c+vec3(1.,.93,.78)*pow(smoothstep(.1,.7,o),2.)*m*sol*(.12+.3*smoothstep(860.,260.,P.x));
}`;

/* ---- Lo que hace que la foto parezca viva: qué tan cerca está cada cosa y qué plantas mueve la brisa ---- */
const VIVO = `
uniform sampler2D u_h,u_v;     // cercanía y plantas; canales: lote vacío, casa 1, casa 2, casa 3
uniform vec4 u_cual,u_ojo;     // canal de la casa · la cámara: a los lados, arriba, acercamiento, y cuánto de la casa ya está levantado
uniform vec3 u_aire;           // segundos, fuerza de la brisa, cuánto del jardín ya está
const vec2 FOTO=vec2(1400.,1124.);
float cerca(vec2 P){vec4 h=texture(u_h,P/FOTO);return mix(h.r,dot(h,u_cual),u_ojo.w)*1.5;}
vec2 mirada(vec2 P){vec2 d=u_ojo.xy+(P-vec2(693.,163.))*u_ojo.z;return P-d*cerca(P-d*cerca(P));}
float verde(vec2 S,sampler2D f){vec3 c=textureLod(f,S/FOTO,4.).rgb;return smoothstep(.015,.09,c.g-c.b)*smoothstep(-.17,-.05,c.g-c.r);}
vec2 brisa(vec2 S,float g){                                                          // g: si ahí hay hojas
  vec4 w=texture(u_v,S/FOTO);float t=u_aire.x;
  float v=w.r*g+dot(w,u_cual)*u_aire.z,a=texture(u_ruido,S/1100.).r*9.;
  float racha=.6+.4*sin(t*.41-S.x*.0045);
  return u_aire.y*v*racha*vec2(sin(t*1.15-S.x*.009+a)*3.4+sin(t*2.9+S.y*.05+a*2.)*.9,sin(t*1.6-S.x*.02+a)*1.3);}
/* de la pantalla a la foto: la cámara, y las nubes que caminan mientras pasan los días */
vec2 lugar(vec2 P,float dias){vec2 S=mirada(P);S.x+=(9.*dias+8.*sin(u_aire.x*.06)*u_aire.y)*(1.-smoothstep(24.,104.,S.y));return S;}`;

/* ---- La bajada: dos fotos a la vez, cada una acostada en el suelo según su cámara ----
   Entre una y otra cada punto camina de su lugar viejo al nuevo (u_f), así una casa se vuelve la otra en vez de encimarse */
const BAJADA = COMUN + `
uniform mat3 u_ma,u_mb,u_mab;  // de la vista al suelo de cada foto, y de la foto b a la foto a
uniform vec3 u_la,u_lb;        // lo lejano (cielo, mar, isla): escala y corrimiento
uniform vec4 u_ua,u_ub;        // de unidades a coordenadas de la imagen
uniform vec2 u_ga,u_gb;        // en qué fila empieza el suelo
uniform vec4 u_mez;            // mezcla del suelo, mezcla de lo lejano, relleno de orillas, orilla de arriba
uniform vec4 u_nube;           // cantidad, avance, tiempo, qué tan despejado va el centro
uniform vec2 u_mar;            // fila del horizonte y segundos
uniform vec3 u_fl;             // si hay movimiento, cuánto lleva caminado, corrimiento lejano de b a a
uniform highp sampler2D u_f;
vec2 donde(mat3 m,vec2 lejos,vec2 g,vec2 P,out float s){
  vec3 q=m*vec3(P,1.);if(q.z<1e-4){s=0.;return lejos;}
  vec2 r=q.xy/q.z;s=smoothstep(g.x,g.y,r.y);return s>0.?mix(lejos,r,s):lejos;}
vec2 mueve(vec2 q){vec2 d=max(max(-q,q-vec2(1400.,1124.)),0.);return texture(u_f,(q/8.+.5)/vec2(176.,141.)).xy*(1.-smoothstep(0.,140.,max(d.x,d.y)));}   // fuera de la foto, nada camina
float bruma(vec2 p){return texture(u_ruido,p).r*.64+texture(u_ruido,p*2.7+.31).g*.36;}
void main(){
  vec2 px=pix(),P=(px-u_vista.xy)/u_vista.z;float sa,sb,n;
  vec2 A=donde(u_ma,P*u_la.x+u_la.yz,u_ga,P,sa),B=donde(u_mb,P*u_lb.x+u_lb.yz,u_gb,P,sb);
  if(u_fl.x>0.){
    vec2 f=mueve(B),l=vec2(0.,u_fl.z);for(int i=0;i<4;i++)f=mueve(B-f*(1.-u_fl.y));
    vec2 p=B+f*u_fl.y;A+=donde(u_mab,p+l,u_ga,p,n)-donde(u_mab,B+l,u_ga,B,n);B-=f*(1.-u_fl.y);
  }
  vec3 c=texture(u_a,A*u_ua.xy+u_ua.zw).rgb;
  if(u_mez.x+u_mez.y>0.){
    vec2 ub=B*u_ub.xy+u_ub.zw;vec3 b=texture(u_b,ub).rgb;
    vec2 o=smoothstep(vec2(0.),vec2(.12,.14),1.-ub)*smoothstep(vec2(0.),vec2(.12,max(u_mez.w,1e-4)),ub+vec2(0.,u_mez.w>0.?0.:1.));
    c=mix(c,b,mix(u_mez.y,u_mez.x*mix(o.x*o.y,1.,u_mez.z),sb));
  }
  c=mar(c,P,u_mar.x,u_mar.y,1.);
  if(u_nube.x>0.){
    vec2 k=(px-u_res*vec2(.5,.52))/max(u_res.x,u_res.y);float r=length(k*vec2(1.,.9));
    for(int i=0;i<3;i++){
      float f=float(i),z=u_nube.y*(1.+f*.55)-f*.35;vec2 q=k*vec2(.62,1.05)/exp(z)+vec2(.17+f*.37+u_nube.z*(.004+.003*f),.41*f);
      float d=smoothstep(.5,.76,bruma(q)+(r-.4)*.44*u_nube.w),v=u_nube.x*smoothstep(-.6,.1,z)*(1.-smoothstep(.75,1.7,z));
      float luz=clamp(.62+(bruma(q)-bruma(q+vec2(-.018,-.026)))*3.2,0.,1.);
      c=mix(c,mix(vec3(.63,.68,.78),vec3(1.,.955,.88),luz),d*v*.92);
    }
  }
  sale=fin(c,px);
}`;

/* ---- La obra: cada pedacito de la foto nueva tiene su momento de llegar ---- */
const OBRA = COMUN + VIVO + `
uniform vec4 u_uv;
uniform sampler2D u_d;         // la foto de la etapa que sigue: arranca antes de que termine esta
uniform vec2 u_u,u_yc;         // por etapa: avance y fila que separa las dos zonas
uniform float u_p;             // avance total (0 a 5)
uniform sampler2D u_e;         // la casa terminada, al anochecer
uniform float u_n;             // qué tan de noche es
uniform vec2 u_x;              // de dónde a dónde va la casa
uniform vec4 u_z[4],u_c[4];    // por zona (dos de esta etapa y dos de la que sigue): modo, inicio, fin, caída · arriba, abajo, ancho y alto de la pieza
float azar(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float momento(vec2 P,float modo,vec4 c,out float corte){
  float n=texture(u_ruido,P/vec2(900.,620.)).r,m=texture(u_ruido,P/260.+.4).g,W=u_x.y-u_x.x;corte=.2;
  if(modo<1.5){                                        // bloques: hilada por hilada, de abajo hacia arriba
    float r=floor((c.y-P.y)/c.w),R=max(1.,(c.y-c.x)/c.w),x=floor((P.x+mod(r,2.)*c.z*.5)/c.z)*c.z,f=clamp((x-u_x.x)/W,0.,1.);
    if(mod(floor(r/3.),2.)>.5)f=1.-f;
    return clamp((r+f*4.+azar(vec2(x,r))*.9)/(R+4.9),0.,1.);
  }
  if(modo<2.5){                                        // tejas y madera: de izquierda a derecha
    vec2 k=floor(vec2(P.x/c.z,(c.y-P.y)/c.w));float f=clamp((k.x*c.z-u_x.x)/W,0.,1.),y=clamp(k.y*c.w/(c.y-c.x),0.,1.);
    return clamp(f*.7+y*.22+azar(k)*.08,0.,1.);
  }
  float y=clamp((P.y-c.x)/(c.y-c.x),0.,1.),f=clamp((P.x-60.)/1240.,0.,1.);corte=.45;
  if(modo<3.5)return clamp(f*.5+(1.-y)*.12+n*.42+m*.1-.07,0.,1.);                 // tierra y repello: avanza en manchas
  if(modo<4.5){float k=floor(P.x/c.z),b=fract(P.x/c.z);return clamp(y*.72+azar(vec2(k,3.))*.2+m*.08*(1.+b),0.,1.);} // pintura: brochazos que bajan
  return clamp(y*.5+n*.45+m*.12-.05,0.,1.);                                       // jardín: brota desde la casa hacia la acera
}
vec3 etapa(vec3 o,sampler2D ta,sampler2D tb,vec2 P,vec2 uv,float u,float yc,vec4 z0,vec4 z1,vec4 c0,vec4 c1){
  float dif=length(textureLod(ta,uv,4.).rgb-textureLod(tb,uv,4.).rgb)+length(textureLod(ta,uv,2.).rgb-textureLod(tb,uv,2.).rgb)*.5,m=smoothstep(.035,.11,dif);
  bool alta=P.y+(texture(u_ruido,P/300.).g-.5)*26.<yc;vec4 z=alta?z0:z1,c=alta?c0:c1;
  m*=smoothstep(c.x-26.,c.x-4.,P.y);float corte,T=momento(P,z.x,c,corte),w=z.x<2.5?.16:.24;
  float q=clamp((u-z.y)/(z.z-z.y),0.,1.),l=clamp((q*(1.+w)-T)/w,0.,1.),ya=smoothstep(0.,corte,l),e=(1.-l)*(1.-l),cae=e*(1.-l)*z.w*m;
  vec3 b=texture(tb,uv+vec2(0.,cae*u_uv.y)).rgb;
  b+=vec3(1.,.86,.55)*e*(z.x<2.5?.18:.06)*m;                                         // lo recién puesto brilla un momento
  if(z.x<3.5)b=mix(b,vec3(.84,.76,.63),smoothstep(.42,.8,textureLod(u_ruido,P/210.+vec2(u*.35,u*.8),0.).g)*(1.-l)*m*smoothstep(862.,834.,P.y)*.5);   // y levanta polvo
  return mix(o,b,mix(smoothstep(.05,.95,u),ya,m));
}
const vec3 LUZ=vec3(.3,.59,.11);
void main(){
  vec2 px=pix(),P=(px-u_vista.xy)/u_vista.z,S=lugar(P,u_p);float t=u_aire.x;
  S+=brisa(S,verde(S,u_b)*mix(1.,verde(S,u_d),smoothstep(0.,.15,u_u.y)));
  float agua=0.;if(u_cual.a*u_aire.z>0.&&S.y>690.&&S.y<790.&&S.x<620.){                // la piscina
    vec3 c=textureLod(u_b,S*u_uv.xy+u_uv.zw,1.).rgb;agua=smoothstep(.06,.2,c.b-c.r)*u_aire.z;
    S+=agua*u_aire.y*vec2(sin(S.y*.21+t*1.7)+sin(S.x*.09+t*1.1),sin(S.x*.13-t*1.4)*.8)*1.3;}
  vec2 uv=S*u_uv.xy+u_uv.zw;
  vec3 o=etapa(texture(u_a,uv).rgb,u_a,u_b,S,uv,u_u.x,u_yc.x,u_z[0],u_z[1],u_c[0],u_c[1]);
  if(u_u.y>0.)o=etapa(o,u_b,u_d,S,uv,u_u.y,u_yc.y,u_z[2],u_z[3],u_c[2],u_c[3]);
  float dia=smoothstep(0.,.35,u_p)*(1.-smoothstep(4.45,5.,u_p)),som=smoothstep(.46,.66,texture(u_ruido,S*vec2(1.,1.9)/2300.+vec2(-u_p*.42,.1)).r);
  o*=1.-som*dia*.24*smoothstep(170.,330.,S.y);                                         // sombras de nubes que cruzan la obra
  o*=mix(vec3(1.),vec3(1.03,.93,.8),dia*pow(.5+.5*cos(6.2832*u_p),3.)*.75);            // cada etapa es un día: amanece, se trabaja y atardece
  if(u_n>0.){
    vec3 n=texture(u_e,uv).rgb;float g=texture(u_ruido,S/900.+.2).r;
    float lampara=smoothstep(.82,1.12,dot(textureLod(u_e,uv,1.5).rgb,LUZ)/max(dot(textureLod(u_b,uv,1.5).rgb,LUZ),.05))*smoothstep(.02,.12,n.r-n.b)*smoothstep(330.,400.,S.y);
    float cae=smoothstep(0.,1.,clamp(u_n*1.75-S.y/1124.*.45-g*.2,0.,1.)),k=u_n-.42-.42*g,prende=smoothstep(0.,.035,k);
    n=mix(mix(n,min(n,o*vec3(.57,.6,.73)+.01),lampara),n*(1.+lampara*.45*prende*(1.-smoothstep(.03,.16,k))),prende);     // las luces se encienden una por una
    o=mix(o*mix(vec3(1.),vec3(1.1,.88,.7),sin(3.1416*cae)*.7),n,cae);
  }
  o=mar(o,S,163.,t,1.-u_n*.85);
  o+=agua*vec3(.5,.9,.85)*pow(smoothstep(.95,1.5,texture(u_ruido,S/vec2(150.,60.)+vec2(t*.013,-t*.02)).r+texture(u_ruido,S/vec2(110.,50.)-vec2(t*.017,t*.012)).g),2.)*.4;
  sale=fin(o,px);
}`;

/* ---- El barrido: la casa se va de lado a lado, con algo de polvo, y queda el lote limpio ---- */
const BARRIDO = COMUN + VIVO + `
uniform vec4 u_uv;
uniform float u_u;
void main(){
  vec2 P=lugar((pix()-u_vista.xy)/u_vista.z,0.);P+=brisa(P,verde(P,u_a));float n=texture(u_ruido,P/vec2(1100.,760.)).r,g=texture(u_ruido,P/310.+u_u*.12).g;
  float T=clamp(P.x/1400.*1.02-.08+(n-.5)*.46+(g-.5)*.14,0.,1.),w=.5,l=clamp((u_u*(1.+w*.72)-T)/w,0.,1.);
  vec3 c=mix(mar(texture(u_a,P*u_uv.xy+u_uv.zw).rgb,P,163.,u_aire.x,1.),vec3(.86,.78,.65),(1.-smoothstep(.25,1.,l))*(.3+g*.5)*smoothstep(250.,420.,P.y));
  sale=vec4(c,smoothstep(0.,.62,l));
}`;

/* Ruido que se repite sin costura: nubes, manchas y grano */
function ruido(n = 256) {
  let s = 7; const azar = () => (s = (s * 16807) % 2147483647) / 2147483647, d = new Uint8Array(n * n * 4), fbm = () => {
    const o = new Float32Array(n * n); let k = .5;
    for (let c = 4; c <= 128; c *= 2, k *= .52) {
      const g = Float32Array.from({ length: c * c }, azar), e = n / c;
      for (let y = 0; y < n; y++) { const v = y / e, j = v | 0, fy = v - j, sy = fy * fy * (3 - 2 * fy), j2 = (j + 1) % c; for (let x = 0; x < n; x++) { const u = x / e, i = u | 0, fx = u - i, sx = fx * fx * (3 - 2 * fx), i2 = (i + 1) % c, a = g[j * c + i], b = g[j2 * c + i]; o[y * n + x] += k * ((a + (g[j * c + i2] - a) * sx) * (1 - sy) + (b + (g[j2 * c + i2] - b) * sx) * sy); } }
    }
    let mi = 9, ma = 0; for (const v of o) { if (v < mi) mi = v; if (v > ma) ma = v; } return o.map((v) => (v - mi) / (ma - mi));
  }, r = fbm(), g = fbm();
  for (let i = 0; i < n * n; i++) { d[i * 4] = r[i] * 255; d[i * 4 + 1] = g[i] * 255; d[i * 4 + 2] = azar() * 255; d[i * 4 + 3] = 255; }
  return d;
}

export function motor(lienzo) {
  const gl = lienzo.getContext('webgl2', { alpha: false, antialias: false, depth: false, stencil: false }); if (!gl) return null;
  const arma = (fs) => { const p = gl.createProgram(); for (const [t, f] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, fs]]) { const s = gl.createShader(t); gl.shaderSource(s, f); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost()) throw Error(gl.getShaderInfoLog(s)); gl.attachShader(p, s); } gl.linkProgram(p); const u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) || 0; for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(p, i); u[a.name.replace('[0]', '')] = gl.getUniformLocation(p, a.name); } gl.useProgram(p); gl.uniform1i(u.u_a, 0); gl.uniform1i(u.u_b, 1); gl.uniform1i(u.u_ruido, 2); gl.uniform1i(u.u_f, 4); gl.uniform1i(u.u_d, 5); gl.uniform1i(u.u_e, 6); gl.uniform1i(u.u_h, 7); gl.uniform1i(u.u_v, 8); return { p, u }; };
  const A = arma(BAJADA), B = arma(OBRA), C = arma(BARRIDO), fino = gl.getExtension('EXT_texture_filter_anisotropic'), fotos = {}, pasos = {};
  gl.bindVertexArray(gl.createVertexArray()); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
  gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, 256, 256, 0, gl.RGBA, gl.UNSIGNED_BYTE, ruido()); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  const pon = (n, u) => { gl.activeTexture(gl.TEXTURE0 + u); gl.bindTexture(gl.TEXTURE_2D, fotos[n]); };
  /* lo que comparten la obra y el barrido: { cual, ojo, aire } */
  const viva = (u, q) => { gl.uniform4f(u.u_cual, ...q.cual); gl.uniform4f(u.u_ojo, ...q.ojo); gl.uniform3f(u.u_aire, ...q.aire); };
  const suave = () => { for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); };
  const fila = (m) => { const k = m[2][0] * 700 + m[2][1] * 800 + m[2][2]; return m.flat().map((v) => v / k); };
  const base = (g, v) => { gl.useProgram(g.p); gl.viewport(0, 0, lienzo.width, lienzo.height); gl.uniform2f(g.u.u_res, lienzo.width, lienzo.height); gl.uniform3f(g.u.u_vista, ...v); };
  return {
    gl, tiene: (n) => !!fotos[n],
    /* solo se dibuja lo que el panel no tapa: desde la columna x y hasta la fila y */
    ventana(x, y) { const h = lienzo.height, a = Math.max(0, Math.floor(x) - 3), b = Math.min(h, Math.ceil(y) + 3); gl.enable(gl.SCISSOR_TEST); gl.scissor(a, h - b, lienzo.width - a, b); },
    sube(n, im) {
      const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, im); gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.MIRRORED_REPEAT); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      if (fino) gl.texParameterf(gl.TEXTURE_2D, fino.TEXTURE_MAX_ANISOTROPY_EXT, 4); fotos[n] = t;
    },
    suelta(n) { if (fotos[n]) { gl.deleteTexture(fotos[n]); delete fotos[n]; } },
    /* Hacia dónde camina cada punto entre una foto y la siguiente: malla de 176 x 141, un dato cada 8 unidades */
    camina(n, d) {
      const t = pasos[n] = gl.createTexture(), f = new Float32Array(176 * 141 * 2); for (let c = 0, k = 0; c < 2; c++) for (let y = 0; y < 141; y++) for (let x = 0, q = 0; x < 176; x++) f[(y * 176 + x) * 2 + c] = (q += d[k++]) / 32;
      gl.activeTexture(gl.TEXTURE4); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RG16F, 176, 141, 0, gl.RG, gl.FLOAT, f); suave();
    },
    /* mapas de cercanía y de plantas: 176 x 141, un canal por casa */
    mapa(unidad, d) { gl.activeTexture(gl.TEXTURE0 + unidad); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, 176, 141, 0, gl.RGBA, gl.UNSIGNED_BYTE, d); suave(); },
    sabe: (n) => !!pasos[n],
    /* a y b: { n, m, l, u, g } · mez: [suelo, lejos, relleno, orilla de arriba] · nube: [cantidad, avance, tiempo, centro] · va: { w, m, dy } si los puntos caminan */
    bajada(vista, a, b, mez, nube, va, mar) {
      base(A, vista); const { u } = A; b ||= a;
      pon(a.n, 0); pon(b.n, 1); for (const [k, c] of [['a', a], ['b', b]]) { gl.uniformMatrix3fv(u['u_m' + k], true, fila(c.m)); gl.uniform3f(u['u_l' + k], ...c.l); gl.uniform4f(u['u_u' + k], ...c.u); gl.uniform2f(u['u_g' + k], ...c.g); }
      gl.uniform3f(u.u_fl, va ? 1 : 0, va ? va.w : 0, va ? va.dy : 0); if (va) { gl.activeTexture(gl.TEXTURE4); gl.bindTexture(gl.TEXTURE_2D, pasos[b.n]); gl.uniformMatrix3fv(u.u_mab, true, fila(va.m)); }
      gl.uniform2f(u.u_mar, ...mar); gl.uniform4f(u.u_mez, ...mez); gl.uniform4f(u.u_nube, ...nube); gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    /* f: foto anterior, la de esta etapa y la que sigue · e y s: sus etapas · u: avance de cada una · q: cámara y brisa · noche: [foto, cuánto] */
    obra(vista, f, e, s, u1, u2, total, q, noche) {
      base(B, vista); const { u } = B; pon(f[0], 0); pon(f[1], 1); pon(f[2], 5); viva(u, q); gl.uniform1f(u.u_n, noche[1]); pon(noche[1] > 0 ? noche[0] : f[1], 6);
      gl.uniform4f(u.u_uv, 1 / 1400, 1 / 1124, 0, 0); gl.uniform2f(u.u_u, u1, u2); gl.uniform1f(u.u_p, total); gl.uniform2f(u.u_yc, e.yc, s.yc); gl.uniform2f(u.u_x, ...e.x);
      gl.uniform4fv(u.u_z, [...e.z, ...s.z].flat()); gl.uniform4fv(u.u_c, [...e.c, ...s.c].flat()); gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    /* encima de lo ya dibujado */
    barre(vista, n, avance, q) {
      base(C, vista); const { u } = C; pon(n, 0); viva(u, q); gl.uniform4f(u.u_uv, 1 / 1400, 1 / 1124, 0, 0); gl.uniform1f(u.u_u, avance);
      gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.disable(gl.BLEND);
    },
  };
}
