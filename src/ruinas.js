/* Paneles que saltan por los aires, escombros, corio, sarcófago y arco. */
import * as T from 'three';
import { Lote, mat, tapa, panelMuro, panelVidrio, lienzo, azar, lim, suave, mez } from './base.js';
import { Z0, Z1, HE, HO } from './edificio.js';

const o = new T.Object3D(), G = 9.8;
export const T_FIN = 8;                              // s de vuelo que se representan

/* Altura aproximada a la que cae algo en (x, z). */
function piso(x, z) {
  if (z < Z1 && z > HE) {
    if (Math.abs(x) < 9 && Math.abs(z) < 9) return azar(16, 24);
    if (Math.abs(x) < 13) return 35.7;
    if (Math.abs(x) < 26) return azar(42, 46);
    if (x >= 26 && x < 43.4) return 49.6;
    if (x <= -26 && x > -60) return Math.max(-.5, 41 + (x + 26) * 1.28);
  }
  if (x > 43.4 && x < 56 && z > -626 && z < 126) return 38.5;
  if (x >= 56 && x < 109 && z > -626 && z < 126) return 31.9;
  if (z <= HE && z > -68 && Math.abs(x) < 24) return 72.2;
  if (z <= Z0 && z > -137 && x > -37 && x < 43) return 49.7;
  if (x < -37 && x > -62 && z < -16 && z > -62) return 21.8;
  return -.5;
}

export function crearPaneles() {
  const P = { hormigon: [], ventana: [], tejado: [] };
  const pon = (m, x, y, z, a, b, c, roto) => {
    if (roto && m !== 'ventana' && Math.max(a, b, c) > 4) { // los paneles destruidos se parten en trozos desiguales
      const ej = a < 1 ? [0, 2, 3] : c < 1 ? [2, 2, 1] : [2, 1, 3], n = [Math.max(1, ej[0]), ej[1], Math.max(1, ej[2])]; if (a < 1) { n[0] = 1; n[2] = 2; }
      for (let i = 0; i < n[0]; i++) for (let j = 0; j < n[1]; j++) for (let k = 0; k < n[2]; k++) pon2(m, x + ((i + .5) / n[0] - .5) * a, y + ((j + .5) / n[1] - .5) * b, z + ((k + .5) / n[2] - .5) * c, a / n[0], b / n[1], c / n[2], true);
      return;
    }
    pon2(m, x, y, z, a, b, c, roto);
  };
  const pon2 = (m, x, y, z, a, b, c, roto) => {
    const q = { x, y, z, a, b, c, roto };
    if (roto) {
      const dx = x, dz = z - 0, h = Math.hypot(dx, dz) + 4, f = azar(.5, 1.25);
      q.vx = (dx / h * 17 - 5) * f + azar(-3, 3); q.vz = (dz / h * 13 + 3) * f + azar(-3, 3); q.vy = (m === 'tejado' ? 15 : 10) * f * lim(1.6 - h / 60, .35, 1.3);
      q.ret = .12 + h * .009 + azar(0, .12); q.rx = azar(-4, 4); q.rz = azar(-4, 4); q.ry = azar(-2, 2);
      let t = 0, yy = y; do { t += .04; yy = y + q.vy * t - G * t * t / 2; q.suelo = piso(x + q.vx * t, z + q.vz * t); } while (yy > q.suelo && t < T_FIN); q.tl = t;
    }
    P[m].push(q);
  };
  const r = () => azar(-1, 1);
  // Sala central: muros ligeros desde +49,5 y techo a +71,5
  for (let z = HO - 2.95; z > HE; z -= 5.9) for (let y = 52; y < 71; y += 4.9) for (const s of [-1, 1]) pon('hormigon', s * 13.4, y, z, .5, 4.86, 5.86, z > -36);
  for (let x = -10.8; x < 13; x += 5.4) for (let y = 37.5; y < 71; y += 4.9) pon('hormigon', x, y, HO + .3, 5.36, 4.86, .5, y > 46 + r() * 4 || x < 0 && y > 40);
  for (let x = -10.8; x < 13; x += 5.4) for (let z = HO - 2.95; z > HE; z -= 5.9) pon('tejado', x, 71.4, z, 5.35, .5, 5.85, true);
  // Losas de cubierta sobre separadores, bombas y galería sur (+49,5)
  for (let z = 22.4; z > -36; z -= 5.9) {
    for (const s of [-1, 1]) for (const x of [16.2, 22.4]) pon('tejado', s * x, 49.1, z, 6.1, .9, 5.86, z < 17 && z > -25 + r() * 5 && (s < 0 || azar() < .8));
    pon('tejado', -31.6, 49.2, z, 11.6, .6, 5.86, z > -24 + r() * 4 && z < 18); pon('tejado', 31.6, 49.2, z, 11.6, .6, 5.86, z > -20 && z < 14 && azar() < .3); pon('tejado', 40.2, 49.2, z, 6, .6, 5.86, false);
    for (const s of [-1, 1]) if (z > 14) pon('tejado', s * 5, 49.2, z, 9.8, .6, 5.86, false);
  }
  // Fachadas norte (x = −37), oeste (z = 25,8) y sur, sobre los desaireadores
  const V = y => y > 8 && y < 46 && Math.round((y - 1.7) / 4.8) % 2 === 0;
  for (let z = 22.4; z > -36; z -= 5.9) for (let y = 1.7; y < 49.5; y += 4.8) { const q = Math.min(4.75, 2 * (49.5 - y)); pon(V(y) ? 'ventana' : 'hormigon', -37.1, y, z, .5, 4.75, 5.86, z > -22 + r() * 4 && z < 19 && y > 5 + Math.abs(z + 2) * .5 + r() * 3); if (y > 38) pon(V(y) ? 'ventana' : 'hormigon', 43.7, y, z, .5, 4.75, 5.86, false); }
  for (let x = -34.4; x < 43; x += 5.2) for (let y = 1.7; y < 49.5; y += 4.8) pon(V(y) ? 'ventana' : 'hormigon', x, y, Z1 + .3, 5.16, 4.75, .5, x < -22 && y > 18 + (x + 34) * 1.6 + r() * 4 || y > 45 && azar() < .3);
  // Edificio de desaireadores
  for (let z = 123; z > -140; z -= 6) { pon('tejado', 49.6, 38.2, z, 12.6, .5, 5.95, z > -26 && z < 20 && azar() < .55); if (z > 34) for (let y = 1.7; y < 37; y += 4.8) pon(V(y) ? 'ventana' : 'hormigon', 43.1, y, z, .5, 4.75, 5.96, false); }
  for (const y of [1.7, 6.5, 11.3, 16.1, 20.9, 25.7, 30.5, 35.6]) for (const x of [46.4, 52.7]) pon(V(y) ? 'ventana' : 'hormigon', x, y, 126.3, 6.2, 4.75, .5, false);
  // Sala de turbinas
  for (let z = 123; z > -140; z -= 6) {
    for (let x = 60.4; x < 109; x += 8.9) pon('tejado', x, 31.6, z, 8.8, .4, 5.95, z > -44 && z < 40 && x < 88 && azar() < .3);
    for (let y = 1.7; y < 30; y += 4.8) pon(y > 10 && y < 26 ? 'ventana' : 'hormigon', 109.6, y, z, .5, 4.75, 5.96, false);
  }
  for (let x = 58.6; x < 109; x += 5.2) for (let y = 1.7; y < 30; y += 4.8) pon(y > 10 ? 'ventana' : 'hormigon', x, y, 126.3, 5.16, 4.75, .5, false);

  const grupo = new T.Group(), g = new T.BoxGeometry(1, 1, 1), M = [];
  for (const k in P) {
    const gg = k === 'ventana' ? panelMuro : g, a = new T.InstancedMesh(gg, mat[k], P[k].length), b = new T.InstancedMesh(gg, tapa[k], P[k].length); if (k === 'ventana') { const c = new T.InstancedMesh(panelVidrio, mat.vidrio, P[k].length); c.instanceMatrix = a.instanceMatrix; c.frustumCulled = false; const d = new T.InstancedMesh(g, new T.MeshBasicMaterial({ colorWrite: false, depthWrite: false, clippingPlanes: mat.hormigon.clippingPlanes }), P[k].length); d.instanceMatrix = a.instanceMatrix; d.frustumCulled = false; d.castShadow = true; grupo.add(c, d); } a.castShadow = k !== 'ventana'; a.receiveShadow = true; b.instanceMatrix = a.instanceMatrix; a.frustumCulled = b.frustumCulled = false;
    if (k !== 'ventana') P[k].forEach((_, i) => a.setColorAt(i, new T.Color().setScalar(azar(.82, 1.05))));
    grupo.add(a, b); P[k].ventana = k === 'ventana'; M.push([a, P[k]]);
  }
  let ult = -1;
  function poner(te) {
    if (Math.abs(te - ult) < 1e-4) return; const todo = ult < 0; ult = te;
    for (const [m, ps] of M) {
      ps.forEach((q, i) => {
        if (!q.roto && !todo) return;
        o.position.set(q.x, q.y, q.z); o.rotation.set(0, 0, 0);
        const t = q.roto ? lim(te - q.ret, 0, q.tl) : 0;
        if (t > 0) { o.position.set(q.x + q.vx * t, Math.max(q.suelo, q.y + q.vy * t - G * t * t / 2), q.z + q.vz * t); o.rotation.set(q.rx * t, q.ry * t, q.rz * t); }
        if (q.a < 1 && ps.ventana) { o.rotateY(Math.PI / 2); o.scale.set(q.c, q.b, q.a); } else o.scale.set(q.a, q.b, q.c); o.updateMatrix(); m.setMatrixAt(i, o.matrix);
      });
      m.instanceMatrix.needsUpdate = true;
    }
  }
  poner(0);
  return { grupo, poner };
}

export function crearEscombros() {
  const L = []; const pon = (x, y, z, e, c = azar(.1, .34)) => L.push([x, y, z, e, c]);
  for (let i = 0; i < 3600; i++) { const x = azar(-60, -24), z = azar(-28, 28), s = Math.max(0, 42 + (x + 26) * 1.3) * lim(1.25 - Math.abs(z - 1) / 30, .12, 1); pon(x, azar(.74, 1) * s + azar(-1, .6) - .5, z, Math.pow(azar(), 2) * 3 + .5); }
  for (let i = 0; i < 1500; i++) { const x = azar(-26, 26), z = azar(-30, 15); if (Math.hypot(x, z) < 9.8 || z < -12 && Math.abs(x) < 11) continue; const h = lim(1.5 - Math.hypot(x, z) / 30); pon(x, Math.abs(x) < 12.6 ? 35.7 + azar(0, 4.4) * h : 36 + azar(4, 8.4) * h, z, Math.pow(azar(), 1.6) * 2.2 + .35); }
  for (let i = 0; i < 700; i++) { const a = azar(0, 6.283), r = 8 * Math.sqrt(azar()); pon(r * Math.cos(a), 14.9 + azar(0, 1.8) + r * .12, r * Math.sin(a), azar(.4, 1.8), azar() < .6 ? .03 : azar(.1, .25)); }
  for (let i = 0; i < 460; i++) pon(azar(-100, 20), -.4, azar(28, 84), azar(.3, 2.2) * azar(.4, 1));
  for (let i = 0; i < 320; i++) pon(azar(58, 94), 32, azar(-46, 44), azar(.3, 1.3), azar() < .6 ? .025 : .2);
  for (let i = 0; i < 200; i++) pon(azar(-23, 23), 72.4, azar(-67, -44), azar(.3, 1), .025);
  for (let i = 0; i < 160; i++) pon(azar(-36, 42), 49.8, azar(-74, -37), azar(.3, 1.2), azar() < .5 ? .025 : .2);
  const roca = (() => { const g = new T.IcosahedronGeometry(.6, 1), p = g.attributes.position, K = {}; for (let i = 0; i < p.count; i++) { const k = [p.getX(i), p.getY(i), p.getZ(i)].map(q => q.toFixed(3)).join(), f = K[k] ??= azar(.5, 1.25); p.setXYZ(i, p.getX(i) * f, p.getY(i) * f, p.getZ(i) * f); } g.computeVertexNormals(); return g; })();
  const mt = new T.MeshStandardMaterial({ roughness: 1, clippingPlanes: mat.hormigon.clippingPlanes, flatShading: true }), mL = new T.MeshStandardMaterial({ map: mat.hormigon.map, roughness: .95, clippingPlanes: mat.hormigon.clippingPlanes });
  const RO = L.filter((_, i) => i % 5 > 1), LO = L.filter((_, i) => i % 5 <= 1), pares = [[new T.InstancedMesh(roca, mt, RO.length), RO], [new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), mL, LO.length), LO]], c = new T.Color();
  for (const [m, R] of pares) { R.forEach((q, i) => { q[5] = azar(0, 6); q[6] = m.geometry === roca ? [azar(.8, 1.5), azar(.4, 1), azar(.7, 1.3)] : [azar(.7, 2.4), azar(.16, .4), azar(.6, 1.7)]; const v = q[4] * (m.geometry === roca ? 1 : 1.9); m.setColorAt(i, c.setRGB(v * 1.03, v * .98, v * .9)); }); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; }
  // Hierros retorcidos
  const h = new Lote(); for (let i = 0; i < 190; i++) { const s = i < 120 ? -1 : 1, x = s < 0 ? azar(-48, -8) : azar(8, 25), z = azar(-26, 24), y = Math.abs(x) < 12 ? 36.5 : Math.max(1, Math.min(43, 43 + (x + 26) * 1.28)); h.tubo(azar() < .4 ? 'acero' : 'aceroOsc', [[x, y - 2, z], [x + azar(-3, 3), y + azar(1, 4), z + azar(-3, 3)], [x + azar(-8, 8), y + azar(0, 7), z + azar(-7, 7)]], azar(.08, .34), 10); }
  const hierros = h.armar(), grupo = new T.Group(); grupo.add(...pares.map(q => q[0]), hierros); let ult = -1;
  return { grupo, poner(te) {
    const v = lim((te - 1.2) / 3); if (v === ult) return; ult = v; grupo.visible = v > 0; hierros.visible = v > .4; hierros.position.y = (v - 1) * 9;
    for (const [m, R] of pares) { R.forEach((q, i) => { const e = suave(v * 1.6 - (i % 7) * .09); o.position.set(q[0], q[1] - (1 - e) * 3, q[2]); o.rotation.set(m.geometry === roca ? q[5] : Math.sin(q[5]) * .7, q[5] * 1.7, Math.cos(q[5] * 3) * .6); o.scale.set(...q[6]).multiplyScalar(Math.max(.001, e * q[3])); o.updateMatrix(); m.setMatrixAt(i, o.matrix); }); m.instanceMatrix.needsUpdate = true; }
  } };
}

/* La tapa «E» sube, gira y queda encajada a unos 15° de la vertical; la base «OR» desciende. */
export function moverPlacas(E, OR, te) {
  E.userData.cables.visible = te > .1;
  const t = lim(te, 0, 4.6), sube = 28.7 + 21 * t - 4.9 * t * t, fin = 33.5;
  const y = te <= 0 ? 28.7 : t < 4 ? Math.max(sube, t > 2 ? fin : 0) : fin;
  const giro = Math.PI * 75 / 180, k = suave(te / 3.9);
  E.position.set(mez(0, 1.2, k), y, mez(0, -1.5, k)); E.rotation.set(0, te > 0 ? k * .35 : 0, k * (giro + Math.PI * 2 * 0) + Math.sin(k * Math.PI) * 1.4);
  OR.position.y = 17.6 - 3.85 * suave(te / 1.4); OR.rotation.z = -.07 * suave(te / 1.4);
}

// ------------------------------------------------------------------ Corio
const RUIDO = `float h3(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fb(vec3 p){return n3(p)*.55+n3(p*2.1)*.28+n3(p*4.3)*.17;}`;
export const lava = (esc = 1) => new T.ShaderMaterial({
  uniforms: { uCalor: { value: 1 }, t: { value: 0 }, uLuz: { value: .5 }, esc: { value: esc } },
  vertexShader: 'varying vec3 w,n;void main(){vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;n=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*q;}',
  fragmentShader: `varying vec3 w,n;uniform float uCalor,t,uLuz,esc;${RUIDO}
    void main(){ vec3 p=w*esc; vec3 q=p*1.1+vec3(0.,-t*.12*uCalor,t*.05*uCalor); float a=fb(q), g=1.-abs(a*2.-1.); g=pow(g,mix(9.,3.,uCalor)); float b=fb(p*.5-t*.04*uCalor);
      vec3 N=normalize(n+vec3(n3(p*6.)-.5,n3(p*6.+9.)-.5,n3(p*6.+20.)-.5)*.9); vec3 V=normalize(cameraPosition-w); vec3 Lz=normalize(vec3(-.35,.75,.65));
      float dif=max(dot(N,Lz),0.)*.75+.18, esp=pow(max(dot(reflect(-Lz,N),V),0.),22.)*.5;
      vec3 roca=mix(vec3(.012,.011,.011),vec3(.105,.082,.062),b*b*1.3)*dif*uLuz*2.2+esp*uLuz*vec3(.34,.33,.31);
      float cal=clamp(uCalor*(.1+b*.62)+g*uCalor*.75,0.,1.35)*step(.02,uCalor); vec3 em=mix(vec3(.55,.03,0.),vec3(1.,.36,.04),smoothstep(.2,.8,cal)); em=mix(em,vec3(1.,.85,.5),smoothstep(.9,1.5,cal));
      gl_FragColor=vec4(roca*(1.-uCalor*.6)+em*cal*cal*.8*smoothstep(0.,.35,uCalor)+vec3(.8,.12,.01)*g*uCalor*.35,1.); }`
});
function monton(x, y, z, rx, h, rz) {
  const g = new T.SphereGeometry(1, 48, 20, 0, 6.2832, 0, Math.PI / 2), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const X = p.getX(i), Y = p.getY(i), Z = p.getZ(i), a = Math.atan2(Z, X), k = 1 + .13 * Math.sin(a * 3 + x) + .08 * Math.sin(a * 7 + z) + .05 * Math.sin(a * 13); p.setXYZ(i, X * k, Math.pow(Y, 1.5) * (1 + .16 * Math.sin(X * 7 + Z * 5)), Z * k); }
  g.computeVertexNormals(); const m = new T.Mesh(g, null); m.position.set(x, y + .02, z); m.userData.e = [rx, h, rz]; return m;
}
/* cada pieza: [inicio, fin] dentro del avance 0–1 */
export function crearCorio() {
  const grupo = new T.Group(), M = lava(), piezas = [];
  const charco = (a, b, ...q) => { const m = monton(...q); m.material = M; grupo.add(m); piezas.push(v => { const k = suave((v - a) / (b - a)); m.visible = k > 0; m.scale.set(m.userData.e[0] * Math.sqrt(k), m.userData.e[1] * Math.max(.02, k), m.userData.e[2] * Math.sqrt(k)); }); return m; };
  const rio = (a, b, pts, r) => { const g = new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p => new T.Vector3(...p)), false, 'catmullrom', .3), 60, r, 10), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setX(i, p.getX(i) + Math.sin(p.getY(i) * 3 + i) * r * .12); g.computeVertexNormals(); const m = new T.Mesh(g, M), n = g.index.count; grupo.add(m); piezas.push(v => { const k = lim((v - a) / (b - a)); m.visible = k > 0; g.setDrawRange(0, Math.floor(k * n / 60) * 60); }); };
  charco(0, .3, 4.6, 9.2, -5.6, 6.4, 1.7, 5.2); charco(.05, .3, -3, 9.2, -5, 4, .8, 4);
  rio(.05, .22, [[3, 14.4, -3], [3.4, 12, -3.4], [3.6, 9.8, -4]], .42); rio(.08, .26, [[6.4, 14, -5], [6.8, 12, -5.2], [6.4, 9.8, -5]], .3);
  // 1. Gran flujo vertical → 210/7 → piscinas
  rio(.28, .4, [[5.6, 9.3, -3.4], [5.6, 8, -3.2], [5.4, 6.2, -3]], .5); charco(.38, .55, 4.6, 6.1, -4, 3.1, 1.05, 3.4);
  rio(.52, .64, [[4.4, 6.2, -2.6], [4.3, 4.6, -2.4], [4.2, 2.5, -2.4]], .36); charco(.62, .76, 3.7, 2.4, -3.2, 2.8, 1.15, 2.6);
  rio(.74, .84, [[3, 2.5, -2], [2.9, 1, -1.9], [2.9, -.5, -1.9]], .24); charco(.82, .94, 3.1, -.65, -2.8, 2.1, .7, 2);
  // 2. Pequeño flujo vertical → 210/6
  rio(.3, .42, [[-3.4, 9.3, -3], [-3.4, 8, -2.9], [-3.3, 6.2, -2.8]], .3); charco(.4, .56, -3.4, 6.1, -3.6, 2.4, .7, 2.6);
  // 3. Gran flujo horizontal → 304/3 → 301/5 → 217/2
  rio(.34, .5, [[9.8, 9.7, -6], [11.6, 9.8, -6.4], [13.4, 9.6, -6.6], [16, 9.5, -6.8]], .55); charco(.46, .62, 16.6, 9.2, -6.8, 3.2, .75, 3);
  rio(.58, .7, [[18.6, 9.5, -6.8], [20.1, 9.5, -11], [20.6, 9.5, -17], [22.9, 9.4, -21.2]], .32); charco(.68, .78, 22.8, 9.2, -21.2, 1.3, .35, 1.5);
  rio(.76, .86, [[23, 9.3, -21.2], [22.9, 8.2, -21.15], [23.06, 7.5, -21], [23, 6.8, -21]], .085);
  // Huecos quemados
  const hueco = new T.MeshBasicMaterial({ color: 0x090605 });
  const c = (x, y, z, r, eje) => { const m = new T.Mesh(new T.CylinderGeometry(r, r * 1.1, eje === 'x' ? 2.1 : .62, 14), hueco); if (eje === 'x') m.rotation.z = Math.PI / 2; m.position.set(x, y, z); grupo.add(m); };
  c(5.6, 8.95, -3.3, .8); c(-3.4, 8.95, -3, .5); c(11.8, 9.8, -6.4, .95, 'x'); c(4.3, 5.85, -2.4, .55); c(2.9, 2.2, -1.9, .4); c(23, 8.95, -21.1, .35);
  // Pata de Elefante
  const g = new T.IcosahedronGeometry(1, 40), p = g.attributes.position, v = new T.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i); const a = Math.atan2(v.z, v.x), y = v.y * .5 + .5;
    const perfil = 1.12 - .62 * Math.pow(y, .8) + .16 * Math.sin(y * 7 + 1), pl = .09 * Math.sin(a * 5 + y * 3) + .06 * Math.sin(a * 11 + 2 + y * 6) + .028 * Math.sin(a * 23 - y * 9) + .05 * Math.sin(y * 17 + a * 2);
    const r = Math.hypot(v.x, v.z) * (perfil + pl) * 1.05; p.setXYZ(i, Math.cos(a) * r * 1.12, y * 1.02 + .035 * Math.sin(a * 6 + y * 11), Math.sin(a) * r);
  }
  g.computeVertexNormals(); const ME = lava(3.2), pata = new T.Mesh(g, ME); pata.position.set(23, 6.08, -21); grupo.add(pata);
  piezas.push(q => { const k = suave((q - .84) / .16); pata.visible = k > 0; pata.scale.set(.4 + .6 * k, Math.max(.02, k), .4 + .6 * k); });
  const pas = new Lote(); pas.tubo('aceroOsc', [[21.5, 8.2, -12], [21.5, 8.2, -.5]], .16, 6).tubo('acero', [[21.45, 7.75, -12], [21.45, 7.75, -.5]], .1, 6).tubo('aceroOsc', [[24.3, 6.3, -11.6], [24.3, 7.6, -11], [24.3, 7.7, -1]], .12, 14);
  for (let i = 0; i < 260; i++) { const x = azar(21.4, 24.4), z = azar(-11, -2.4), q = azar(.015, .075) * (azar() < .1 ? 2 : 1); if (Math.hypot(x - 23, z + 6.2) < 1.1) continue; pas.geo(azar() < .5 ? 'grafito' : 'hormigonOsc', new T.IcosahedronGeometry(q, 0).translate(x, 6.12 + q * .3, z)); }
  const gp = pas.armar(); gp.position.z = -14.8; grupo.add(gp);
  const luz = [new T.PointLight(0xff5a14, 0, 26, 1.8), new T.PointLight(0xff5a14, 0, 18, 1.8), new T.PointLight(0xff5a14, 0, 18, 1.8)];
  luz[0].position.set(4, 12.4, -1); luz[1].position.set(4, 7.8, -.6); luz[2].position.set(17.5, 11.4, -3); grupo.add(...luz);
  return { grupo, pata, materiales: [M, ME], poner(v, calor) { piezas.forEach(f => f(v)); M.uniforms.uCalor.value = calor; ME.uniforms.uCalor.value = calor; luz[0].intensity = 42 * calor * lim(v * 4); luz[1].intensity = 20 * calor * lim((v - .35) * 5); luz[2].intensity = 24 * calor * lim((v - .45) * 5); } };
}

// ------------------------------------------------------------------ Sarcófago y arco
export function crearSarcofago() {
  const s = new Lote(), H = 'hormigonOsc';
  [[-37.6, -45, 49], [-45, -52, 37], [-52, -59, 25], [-59, -66, 12]].forEach(([b, a, h], i) => s.caja(H, a, b, -.65, h, -34, 33 - i * 2));      // muro en cascada, norte
  s.caja(H, -40, 34, -.65, 51, 26.6, 32); for (let x = -36; x <= 33; x += 7.6) s.geo('acero', new T.BoxGeometry(1.5, 53, 3).translate(x, 25.8, 33.2)); // contrafuerte oeste
  s.caja('acero', -14.5, 14.5, 48, 62, 22.6, 26.6);
  for (let z = -40; z < 26; z += 2.4) s.geo('acero', new T.CylinderGeometry(1.15, 1.15, 33, 14).rotateZ(Math.PI / 2).translate(0, 62.4, z));       // tubos del techo
  const plano = (x0, y0, x1, y1, z0, z1, m = 'acero') => { const l = Math.hypot(x1 - x0, y1 - y0); s.geo(m, new T.BoxGeometry(l, .7, z1 - z0).rotateZ(Math.atan2(y1 - y0, x1 - x0)).translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2)); };
  for (let z = -42; z < 24; z += 7.6) { plano(-16.5, 63.4, -32, 56.6, z, z + 7.5); plano(-32, 56.6, -45, 49.4, z, z + 7.5); plano(16.5, 63.4, 43.4, 54, z, z + 7.5); plano(43.4, 54, 57, 40, z, z + 7.5); plano(57, 40, 59, 32, z, z + 7.5); }
  { const f = new T.Shape([[-45, 48.6], [-32, 56.3], [-16.5, 63], [16.5, 63], [43.4, 53.6], [43.4, 48.6]].map(p => new T.Vector2(...p))); s.geo('acero', new T.ExtrudeGeometry(f, { depth: 1, bevelEnabled: false }).translate(0, 0, 24.4)); }   // hastial oeste
  s.caja('acero', 31, 33.4, 50, 54, -40, 24);                                                                                                       // viga «Mamut»
  plano(-16.8, 64.2, 0, 66, -42, 26); plano(0, 66, 16.8, 64.2, -42, 26);
  return s.armar();
}
export function crearArco() {
  const G = new T.Group(), a = 128.5, b = 108, cx = 24, f = (q) => [cx + a * Math.cos(q), b * Math.pow(Math.sin(q), .82)];
  const N = 64, pos = [], idx = []; for (let i = 0; i <= N; i++) for (const z of [-66, 99]) { const [x, y] = f(Math.PI * i / N); pos.push(x, y, z); }
  for (let i = 0; i < N; i++) idx.push(2 * i, 2 * i + 1, 2 * i + 2, 2 * i + 1, 2 * i + 3, 2 * i + 2);
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  const piel = new T.Mesh(g, new T.MeshStandardMaterial({ color: 0xaebfc4, metalness: .5, roughness: .35, transparent: true, opacity: .3, side: T.DoubleSide, depthWrite: false })); G.add(piel);
  const m = new T.MeshStandardMaterial({ color: 0xc7d3d6, metalness: .4, roughness: .5, transparent: true }), v = new Lote();
  const K = 22; for (let j = 0; j <= 12; j++) { const z = -66 + j * 13.75; for (let i = 0; i < K; i++) { const p = f(Math.PI * i / K), q = f(Math.PI * (i + 1) / K), e = .9; const P = [cx + (p[0] - cx) * e, p[1] * e], Q = [cx + (q[0] - cx) * e, q[1] * e]; v.viga('acero', [...p, z], [...q, z], .8).viga('acero', [...P, z], [...Q, z], .7).viga('acero', [...p, z], [...Q, z], .4); if (j < 12 && i % 2 === 0) v.viga('acero', [...P, z], [...P, z + 13.75], .4); } }
  const est = v.armar({ sombra: false }); est.traverse(c => { if (c.isMesh) { if (c.material.side === T.BackSide) c.visible = false; else c.material = m; } }); G.add(est);
  return { grupo: G, poner(k) { G.visible = k > .01; m.opacity = k; piel.material.opacity = .3 * k; G.position.z = 220 * (1 - suave(k)); } };
}

// ------------------------------------------------------------------ Humo, chispas, haz azul
export function crearFuego() {
  const n = 420, g = new T.BufferGeometry(), s = new Float32Array(n * 3); for (let i = 0; i < n * 3; i++) s[i] = azar(); g.setAttribute('position', new T.BufferAttribute(s, 3));
  const u = { uCol: { value: new T.Color(.05, .055, .06) }, t: { value: 0 }, uI: { value: 0 }, px: { value: 600 }, uTam: { value: 1 } };
  const vs = (cuerpo) => `varying float vA,vV,vG;uniform float t,uI,px,uTam;void main(){vec3 s=position;vec3 p;float tam;${cuerpo} vec4 q=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*q;gl_PointSize=min(tam*px/max(1.,-q.z),px*1.1);}`;
  u.tex = { value: lienzo(256, 256, (q) => { q.clearRect(0, 0, 256, 256); for (let i = 0; i < 150; i++) { const a = azar(0, 6.283), d = 78 * Math.sqrt(azar()), r = azar(14, 46) * (1.25 - d / 110), x = 128 + Math.cos(a) * d, y = 128 + Math.sin(a) * d, w = Math.floor(mez(90, 255, lim(.5 + (128 - y) / 170 + azar(-.2, .2)))), k = q.createRadialGradient(x, y, 0, x, y, r); k.addColorStop(0, `rgba(${w},${w},${w},.2)`); k.addColorStop(1, `rgba(${w},${w},${w},0)`); q.fillStyle = k; q.fillRect(0, 0, 256, 256); } }) };
  const GIRO = 'vec2 rot(vec2 p,float a){p-=.5;float c=cos(a),s=sin(a);return clamp(mat2(c,-s,s,c)*p+.5,0.,1.);}';
  const humo = new T.Points(g, new T.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false,
    vertexShader: vs(`float v=fract(s.x+t*(.018+.012*s.y));vV=v;float r=(2.+v*42.)*sqrt(s.z);float a=s.y*6.283+v*3.;p=vec3(cos(a)*r-v*v*150.,34.+v*190.,sin(a)*r+v*v*40.);tam=(9.+v*64.);vG=s.x*40.+v*2.5*(s.z-.5);vA=uI*smoothstep(0.,.05,v)*(1.-v)*.62;`),
    fragmentShader: `varying float vA,vV,vG;uniform sampler2D tex;uniform vec3 uCol;${GIRO}void main(){vec4 q=texture2D(tex,rot(gl_PointCoord,vG));vec3 c=uCol*(.25+q.r*1.1);c+=vec3(1.5,.42,.08)*(1.-smoothstep(0.,.17,vV))*q.r;gl_FragColor=vec4(c,q.a*q.a*vA);}` }));
  const chis = new T.Points(g, new T.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, blending: T.AdditiveBlending,
    vertexShader: vs(`float v=fract(s.y+t*(.12+.2*s.z));vV=v;float a=s.x*6.283+v*4.;float r=7.*sqrt(s.z)+v*13.;p=vec3(cos(a)*r-v*v*14.,30.+v*48.,sin(a)*r);tam=.35+s.x*.5;vA=uI*(1.-v);`),
    fragmentShader: `varying float vA,vV;void main(){float a=smoothstep(.5,.1,length(gl_PointCoord-.5));gl_FragColor=vec4(vec3(1.,.42,.1)*2.4,a*vA);}` }));
  const uH = { uI: { value: 0 }, t: u.t }, haz = new T.Mesh(new T.CylinderGeometry(9, 6.5, 260, 40, 1, true).translate(0, 158, 0), new T.ShaderMaterial({ uniforms: uH, transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending,
    vertexShader: 'varying vec2 v;varying float f;void main(){v=uv;vec3 n=normalize(normalMatrix*normal);vec4 q=modelViewMatrix*vec4(position,1.);f=pow(abs(dot(n,normalize(q.xyz))),2.5);gl_Position=projectionMatrix*q;}',
    fragmentShader: 'varying vec2 v;varying float f;uniform float uI,t;void main(){gl_FragColor=vec4(vec3(.05,.2,.55)*f*pow(1.-v.y,2.6)*uI*.55*(.9+.1*sin(t*9.+v.y*30.)),1.);}' }));
  const uB = { te: { value: -1 }, px: u.px, tex: u.tex }, bola = new T.Points(g, new T.ShaderMaterial({ uniforms: uB, transparent: true, depthWrite: false,
    vertexShader: `varying float vE,vA,vG;uniform float te,px;void main(){vec3 s=position;bool dos=s.x>.45;float t=te-(dos?2.6:0.);float a=s.y*6.283,c=pow(s.z,.6);vec3 d=vec3(cos(a)*(1.-c)*.9,c,sin(a)*(1.-c)*.9);float v=(dos?58.:34.)*(.35+fract(s.x*91.)*.8);float r=v*(1.-exp(-max(t,0.)*1.5))/1.5*1.6;vec3 p=vec3(0.,34.,0.)+d*r+vec3(-2.*t,3.*t,0.);vG=s.x*50.+t*(s.z-.5);vE=clamp(t/(1.5+fract(s.y*37.)*1.6),0.,1.);vA=t>0.?(1.-smoothstep(.65,1.,vE)):0.;vec4 q=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*q;gl_PointSize=min((8.+max(t,0.)*19.)*px/max(1.,-q.z),px*.7);}`,
    fragmentShader: `varying float vE,vA,vG;uniform sampler2D tex;${GIRO}void main(){if(vA<=0.)discard;vec4 q=texture2D(tex,rot(gl_PointCoord,vG));float a=q.a;float fr=smoothstep(.12,.62,vE+(1.-q.r)*.32);vec3 c=mix(vec3(3.4,2.1,.9),vec3(1.7,.42,.05),smoothstep(0.,.35,vE+(1.-q.r)*.2));c=mix(c,vec3(.075,.065,.06)*(.4+q.r*1.4),fr);gl_FragColor=vec4(c,a*vA*.8);}` }));
  // Metralla incandescente y anillo de polvo a ras de suelo
  const n2 = 900, g2 = new T.BufferGeometry(), s2 = new Float32Array(n2 * 6), q2 = new Float32Array(n2 * 2); for (let i = 0; i < n2; i++) { const a = [azar(), azar(), azar()]; s2.set([...a, ...a], i * 6); q2.set([0, 1], i * 2); } g2.setAttribute('position', new T.BufferAttribute(s2, 3)); g2.setAttribute('cola', new T.BufferAttribute(q2, 1));
  const metralla = new T.LineSegments(g2, new T.ShaderMaterial({ uniforms: uB, transparent: true, depthWrite: false, blending: T.AdditiveBlending, vertexShader: 'attribute float cola;varying float vA;uniform float te;void main(){vec3 s=position;float ini=s.x>.4?2.6:0.;float t=max(0.,te-ini-cola*.13);float a=s.y*6.283;float e=mix(18.,62.,s.z);float el=.35+fract(s.x*71.)*1.1;vec3 v=vec3(cos(a)*cos(el),sin(el),sin(a)*cos(el))*e;vec3 p=vec3(0.,36.,0.)+v*t-vec3(0.,4.9*t*t,0.);p.y=max(p.y,-.3);vA=te>ini?(1.-cola)*exp(-(te-ini)*.42)*step(-.2,p.y):0.;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}', fragmentShader: 'varying float vA;void main(){gl_FragColor=vec4(vec3(3.2,1.1,.25)*vA,vA);}' }));
  const polvo = new T.Points(g, new T.ShaderMaterial({ uniforms: uB, transparent: true, depthWrite: false, vertexShader: `varying float vA,vG;uniform float te,px;void main(){vec3 s=position;float t=max(0.,te-.9);float a=s.x*6.283;float r=30.+62.*(1.-exp(-t*.55))*(.55+s.y*.6);vec3 p=vec3(cos(a)*r-6.,2.+s.z*(5.+t*2.6),sin(a)*r*.9+4.);vG=s.y*30.+t*.12;vA=t>0.?smoothstep(0.,.7,t)*(1.-smoothstep(3.2,6.4,t))*.34:0.;vec4 q=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*q;gl_PointSize=min((14.+t*7.)*px/max(1.,-q.z),px*.8);}`, fragmentShader: `varying float vA,vG;uniform sampler2D tex;${GIRO}void main(){if(vA<=0.)discard;vec4 q=texture2D(tex,rot(gl_PointCoord,vG));gl_FragColor=vec4(vec3(.2,.175,.155)*(.35+q.r),q.a*q.a*vA);}` }));
  for (const m of [humo, chis, haz, bola, metralla, polvo]) { m.frustumCulled = false; m.renderOrder = 5; }
  const grupo = new T.Group(); grupo.add(polvo, humo, chis, haz, bola, metralla); return { grupo, u, uB, uH, humo, chis };
}
