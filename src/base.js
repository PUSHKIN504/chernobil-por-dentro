/* Utilidades: azar repetible, materiales con plano de corte y constructor de cajas. */
import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// Ejes (1 unidad = 1 m):  X norte(−) → sur(+)   Y cota   Z este(−) → oeste(+).  Centro del reactor en x=0, z=0.
let sem = 1986;
export const azar = (a = 0, b = 1) => { sem = (sem * 16807) % 2147483647; return a + (b - a) * sem / 2147483647; };
export const lim = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const suave = (v) => { v = lim(v); return v * v * (3 - 2 * v); };
export const mez = (a, b, t) => a + (b - a) * t;

export const corte = new T.Plane(new T.Vector3(0, 0, -1), 80);   // conserva z < constante
const planos = [corte];

function lienzo(w, h, f) { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 8; t.colorSpace = T.SRGBColorSpace; return t; }
export { lienzo };
function manchas(g, w, h, n, a) { for (let i = 0; i < n; i++) { const v = azar() < .5 ? 0 : 255, r = azar(4, 60); const q = g.createRadialGradient(0, 0, 0, 0, 0, r); q.addColorStop(0, `rgba(${v},${v},${v},${azar(0, a)})`); q.addColorStop(1, `rgba(${v},${v},${v},0)`); g.save(); g.translate(azar(0, w), azar(0, h)); g.scale(1, azar(.6, 3)); g.fillStyle = q; g.fillRect(-r, -r, 2 * r, 2 * r); g.restore(); } }
const hormigon = lienzo(1024, 1024, (g, w, h) => {
  g.fillStyle = '#b4b5af'; g.fillRect(0, 0, w, h); manchas(g, w, h, 260, .06);
  for (let y = 0; y < 4; y++) for (let x = 0; x < 2; x++) { g.fillStyle = `rgba(${azar() < .5 ? '0,0,0' : '255,250,235'},${azar(0, .07)})`; g.fillRect(x * 512, y * 256, 512, 256); }
  for (let i = 0; i < 16000; i++) { g.fillStyle = `rgba(0,0,0,${azar(0, .14)})`; const q = azar(1, 2.6); g.fillRect(azar(0, w), azar(0, h), q, q); }
  for (let i = 0; i < 190; i++) { const y = Math.floor(azar(0, 4)) * 256, l = azar(30, 200), q = g.createLinearGradient(0, y, 0, y + l), x = azar(0, w); q.addColorStop(0, `rgba(34,28,20,${azar(.05, .26)})`); q.addColorStop(1, 'rgba(34,28,20,0)'); g.fillStyle = q; g.fillRect(x, y, azar(2, 14), l); }
  g.fillStyle = 'rgba(16,18,18,.62)'; for (let y = 0; y < h; y += 256) g.fillRect(0, y, w, 4); for (let x = 0; x < w; x += 512) g.fillRect(x, 0, 4, h);
});
const relieve = lienzo(1024, 1024, (g, w, h) => {
  g.fillStyle = '#a0a0a0'; g.fillRect(0, 0, w, h); manchas(g, w, h, 160, .09); for (let i = 0; i < 9000; i++) { g.fillStyle = `rgba(${azar() < .7 ? '0,0,0' : '255,255,255'},${azar(.05, .3)})`; const q = azar(1, 3.4); g.fillRect(azar(0, w), azar(0, h), q, q); }
  for (let y = 0; y < h; y += 32) { g.fillStyle = `rgba(0,0,0,${azar(.03, .12)})`; g.fillRect(0, y, w, 1.5); }
  g.fillStyle = '#000'; for (let y = 0; y < h; y += 256) g.fillRect(0, y, w, 7); for (let x = 0; x < w; x += 512) g.fillRect(x, 0, 7, h); g.fillStyle = 'rgba(0,0,0,.6)'; for (let y = 64; y < h; y += 128) for (let x = 64; x < w; x += 128) { g.beginPath(); g.arc(x, y, 3.5, 0, 7); g.fill(); }
}); relieve.colorSpace = T.NoColorSpace;
const metal = lienzo(512, 512, (g, w, h) => { g.fillStyle = '#c8c8c8'; g.fillRect(0, 0, w, h); manchas(g, w, h, 90, .12); for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(${azar() < .5 ? '70,42,24' : '20,24,26'},${azar(0, .16)})`; g.fillRect(azar(0, w), azar(0, h), azar(1, 5), azar(3, 40)); } g.fillStyle = 'rgba(0,0,0,.35)'; for (let y = 0; y < h; y += 170) g.fillRect(0, y, w, 3); });

/* Suciedad y hollín calculados en el espacio: rompen la repetición y ennegrecen lo cercano al foso. */
export const hollin = { value: 0 };
function envejecer(m, suc = 1) {
  m.onBeforeCompile = (s) => {
    s.uniforms.uHollin = hollin;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vMu;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvec4 mu=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nmu=instanceMatrix*mu;\n#endif\nvMu=(modelMatrix*mu).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vMu;uniform float uHollin;float hh(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
      float hn(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(hh(i),hh(i+vec3(1,0,0)),f.x),mix(hh(i+vec3(0,1,0)),hh(i+vec3(1,1,0)),f.x),f.y),mix(mix(hh(i+vec3(0,0,1)),hh(i+vec3(1,0,1)),f.x),mix(hh(i+vec3(0,1,1)),hh(i+vec3(1,1,1)),f.x),f.y),f.z);}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
      {float a=hn(vMu*vec3(.11,.045,.11))*.6+hn(vMu*vec3(.6,.13,.6))*.4;float g=smoothstep(.42,.78,a)*.3+smoothstep(4.,-.6,vMu.y)*.18*hn(vMu*.7);diffuseColor.rgb*=1.-g*${suc.toFixed(2)};diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.92,.8,.64),g*.7*${suc.toFixed(2)});
       float d=length((vMu-vec3(-3.,34.,2.))*vec3(1.,.85,1.));float q=uHollin*exp(-d/19.)*1.7*(.45+a);diffuseColor.rgb*=1.-clamp(q,0.,.88);
       float e=exp(-length((vMu-vec3(23.,6.4,-21.3))*vec3(1.,.8,.62))/2.1)*uHollin;diffuseColor.rgb*=1.-clamp(e*(.25+hn(vMu*2.6)*.75),0.,.75);}`);
  };
  return m;
}
const estandar = (o, suc) => envejecer(new T.MeshStandardMaterial({ roughness: .92, metalness: 0, clippingPlanes: planos, clipShadows: true, ...o }), suc);
const hor = { map: hormigon, bumpMap: relieve, bumpScale: 1.6 }, met = { map: metal };
export const mat = {
  hormigon: estandar({ ...hor, color: 0xd3d6d1 }), hormigonOsc: estandar({ ...hor, color: 0x7c8384 }), interior: estandar({ ...hor, color: 0xd6d0bd }, .8),
  ventana: estandar({ ...hor, color: 0xdadcd6 }),
  vidrio: new T.MeshStandardMaterial({ color: 0x0c1418, roughness: .12, metalness: .75, emissive: 0xffffff, emissiveIntensity: 1, clippingPlanes: planos }),
  tejado: estandar({ map: hormigon, bumpMap: relieve, bumpScale: 1, color: 0x34393b }),
  acero: estandar({ ...met, color: 0xa4b0b2, metalness: .7, roughness: .38 }, .7), aceroOsc: estandar({ ...met, color: 0x424c50, metalness: .65, roughness: .5 }, .7),
  verde: estandar({ ...met, color: 0x5fa47b, metalness: .3, roughness: .42 }, .6), ocre: estandar({ ...met, color: 0xe09a30, metalness: .3, roughness: .42 }, .6),
  rojo: estandar({ ...met, color: 0xc63c2c, roughness: .55 }), blanco: estandar({ ...met, color: 0xe6e8e2, roughness: .6 }, .8), grafito: estandar({ color: 0x24282a, roughness: .5, metalness: .25 }, .3),
  aluminio: estandar({ ...met, color: 0xcdd2d2, metalness: .75, roughness: .3 }, .5), naranja: estandar({ ...met, color: 0xe2672a, metalness: .3, roughness: .42 }, .6), azul: estandar({ ...met, color: 0x3f7fa8, metalness: .35, roughness: .42 }, .6),
  arena: estandar({ map: relieve, color: 0xb59a68, roughness: 1 }, .6), linoleo: estandar({ color: 0x8d8a72, roughness: .5 }, .4), pupitre: estandar({ ...met, color: 0xb9c4b4, roughness: .55 }, .5),
  luzFria: new T.MeshBasicMaterial({ color: new T.Color(1.9, 2.2, 2), clippingPlanes: planos }),
  luz: new T.MeshBasicMaterial({ color: new T.Color(2.6, 2.05, 1.3), clippingPlanes: planos }),
  agua: new T.MeshPhysicalMaterial({ color: 0x1f7fa8, transparent: true, opacity: .62, roughness: .06, metalness: .1, clearcoat: 1, clippingPlanes: planos })
};
/* Luz de cada ventana: una de cada varias encendida, con tono propio */
mat.vidrio.onBeforeCompile = (s) => {
  s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vMu;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvec4 mu=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nmu=instanceMatrix*mu;\n#endif\nvMu=(modelMatrix*mu).xyz;');
  s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vMu;').replace('#include <emissivemap_fragment>', 'vec3 cv=floor(vec3(vMu.x/1.3,vMu.y/4.8,vMu.z/1.5));float az=fract(sin(dot(cv,vec3(12.99,78.2,37.7)))*43758.5);float az2=fract(sin(dot(floor(cv/vec3(4.,1.,4.)),vec3(39.3,11.1,83.2)))*9631.2);float on=step(.52,az2)*step(.3,az);totalEmissiveRadiance*=on*mix(vec3(1.,.62,.28),vec3(.72,.9,.82),step(.86,az2))*(.35+az*.8);');
};
const colorCorte = { aluminio: 0x8b9495, naranja: 0x9c4218, azul: 0x23516e, arena: 0x8a7446, linoleo: 0x5c5a48, pupitre: 0x6f786b, hormigon: 0x6e7a7c, hormigonOsc: 0x4a5557, interior: 0x7b7f78, ventana: 0x6e7a7c, vidrio: 0x26302f, tejado: 0x2f3638, acero: 0x5f6b6e, aceroOsc: 0x2b3335, verde: 0x2f5a42, ocre: 0x8a5e1d, rojo: 0x7a271d, blanco: 0x8f9490, grafito: 0x14181a };
export const tapa = { agua: new T.MeshBasicMaterial({ color: 0x1b6d94, transparent: true, opacity: .42, depthWrite: false, side: T.BackSide, clippingPlanes: planos }) };
for (const k in colorCorte) tapa[k] = new T.MeshBasicMaterial({ color: colorCorte[k], side: T.BackSide, clippingPlanes: planos });

/* UV en metros para que la textura no se estire. */
export function uvMundo(g, esc = 12) {
  const p = g.attributes.position, n = g.attributes.normal, uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) {
    const x = Math.abs(n.getX(i)), y = Math.abs(n.getY(i));
    uv[2 * i] = (x > .7 ? p.getZ(i) : p.getX(i)) / esc; uv[2 * i + 1] = (y > .7 ? p.getZ(i) : p.getY(i)) / esc;
  }
  g.setAttribute('uv', new T.BufferAttribute(uv, 2)); return g;
}

/* Acumula piezas por material y las une en pocas mallas. */
export class Lote {
  constructor() { this.p = {}; this.lineas = []; }
  geo(m, g) { g = g.index ? g.toNonIndexed() : g; for (const k in g.attributes) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k); (this.p[m] ??= []).push(uvMundo(g)); return this; }
  caja(m, x0, x1, y0, y1, z0, z1, borde = true) {
    const g = new T.BoxGeometry(x1 - x0, y1 - y0, z1 - z0).translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
    if (borde) this.lineas.push(new T.EdgesGeometry(g)); return this.geo(m, g);
  }
  cil(m, x, y0, y1, z, r, seg = 24, r2 = r) { return this.geo(m, new T.CylinderGeometry(r2, r, y1 - y0, seg).translate(x, (y0 + y1) / 2, z)); }
  cilZ(m, x, y, z0, z1, r, seg = 24) { return this.geo(m, new T.CylinderGeometry(r, r, z1 - z0, seg).rotateX(Math.PI / 2).translate(x, y, (z0 + z1) / 2)); }
  tubo(m, pts, r, seg = 40) { return this.geo(m, new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p => new T.Vector3(...p)), false, 'catmullrom', .15), seg, r, 8)); }
  viga(m, a, b, r = .25) { const A = new T.Vector3(...a), B = new T.Vector3(...b), d = B.clone().sub(A); const g = new T.BoxGeometry(r, d.length(), r); g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize())); return this.geo(m, g.translate(...A.add(B).multiplyScalar(.5).toArray())); }
  armar({ sombra = true, opLinea = .35 } = {}) {
    const G = new T.Group();
    for (const k in this.p) {
      const g = mergeGeometries(this.p[k]), m = new T.Mesh(g, mat[k]); m.castShadow = m.receiveShadow = sombra && !['agua', 'luz', 'luzFria', 'vidrio'].includes(k); G.add(m);
      if (tapa[k]) G.add(new T.Mesh(g, tapa[k]));
    }
    if (this.lineas.length) G.add(new T.LineSegments(mergeGeometries(this.lineas), new T.LineBasicMaterial({ color: 0x0b1012, transparent: true, opacity: opLinea, clippingPlanes: planos })));
    return G;
  }
}

/* Panel de fachada con ventana rehundida, montantes y pilares. Unidad 1×1×1, orientado en X. */
const cj = (x0, x1, y0, y1, z0, z1) => new T.BoxGeometry(x1 - x0, y1 - y0, z1 - z0).translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
export const panelMuro = mergeGeometries([cj(-.5, .5, -.5, -.17, -.5, .5), cj(-.5, .5, .24, .5, -.5, .5), cj(-.5, .5, -.19, -.15, -.72, .72), cj(-.5, -.44, -.17, .24, -.5, .5), cj(.44, .5, -.17, .24, -.5, .5), ...[-2, -1, 0, 1, 2].map(i => cj(i * .176 - .011, i * .176 + .011, -.17, .24, -.4, .4)), cj(-.44, .44, .1, .118, -.36, .36)]);
export const panelVidrio = cj(-.45, .45, -.17, .24, -.18, .18);
