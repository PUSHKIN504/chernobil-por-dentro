/* Motor: escena, luces, estado del edificio y posproceso. Lo comparten el recorrido y el juego. */
import * as T from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { SMAAPass } from 'three/addons/postprocessing/SMAAPass.js';
import { N8AOPass } from 'n8ao';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { mat, hollin, corte, azar, lim, suave, mez, lienzo } from './base.js';
import { crearEdificio, circuito, vapor } from './edificio.js';
import { crearPaneles, crearEscombros, crearCorio, crearSarcofago, crearArco, crearFuego, moverPlacas } from './ruinas.js';


export const calmado = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* opc: { fuente(v) → {P, flujo, alfa, x | barras, usp}, tamano, encuadre, alMedir, farolas } */
export function crearMundo(canvas, opc) {
  const fuente = opc.fuente, r3 = new T.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
  r3.localClippingEnabled = true; r3.shadowMap.enabled = true; r3.shadowMap.type = T.PCFShadowMap; r3.shadowMap.autoUpdate = false; r3.toneMapping = T.ACESFilmicToneMapping; r3.toneMappingExposure = 1.15;
  const esc = new T.Scene(), cam = new T.PerspectiveCamera(38, 1, .3, 2600);
  const pm = new T.PMREMGenerator(r3); esc.environment = pm.fromScene(new RoomEnvironment(), .04).texture; esc.environmentIntensity = .16;
  const NOCHE = new T.Color(0x0a141d), DIA = new T.Color(0x77838a), fondo = new T.Color(); esc.background = fondo; esc.fog = new T.FogExp2(0, .0017);
  const cielo = new T.HemisphereLight(0x5f86a8, 0x141210, .7), luna = new T.DirectionalLight(0xa9c6e6, 1.9); luna.position.set(-170, 190, 150); luna.target.position.set(20, 20, -30); luna.castShadow = true;
  Object.assign(luna.shadow.camera, { left: -165, right: 165, top: 130, bottom: -120, near: 40, far: 620 }); luna.shadow.mapSize.set(3072, 3072); luna.shadow.bias = -.0006; luna.shadow.normalBias = .4;
  const taller = new T.DirectionalLight(0xffe2bd, 0); taller.position.set(-20, 40, 160); const linterna = new T.SpotLight(0xffe7c4, 0, 22, .62, .7, 1.4); linterna.target.position.set(23, 6.8, -21);
  const fulgor = new T.PointLight(0xff6a22, 0, 260, 1.5); fulgor.position.set(0, 42, 0); const nuc = new T.PointLight(0xff5a1c, 0, 60, 1.6); nuc.position.set(0, 21, 5);
  const lampara = new T.PointLight(0xf2f6e6, 0, 26, 1.3); lampara.position.set(47.4, 14, 16.4); esc.add(lampara);
  esc.add(cielo, luna, luna.target, taller, linterna, linterna.target, fulgor, nuc);

  // Entorno: terreno, bosque, canal, ciudad y estrellas
  const suelo = new T.Mesh(new T.CircleGeometry(1500, 64).rotateX(-Math.PI / 2), new T.MeshStandardMaterial({ roughness: 1, map: lienzo(1024, 1024, (g) => { g.fillStyle = '#4b4e48'; g.fillRect(0, 0, 1024, 1024); for (let i = 0; i < 5000; i++) { g.fillStyle = `rgba(${azar() < .5 ? '25,28,24' : '118,116,104'},${azar(0, .16)})`; const q = azar(3, 46); g.fillRect(azar(0, 1024), azar(0, 1024), q, q * azar(.2, 1)); } }) })); suelo.material.map.repeat.set(14, 14); suelo.position.y = -.7; suelo.receiveShadow = true; esc.add(suelo);
  const canal = new T.Mesh(new T.PlaneGeometry(240, 1700).rotateX(-Math.PI / 2), new T.MeshStandardMaterial({ color: 0x0c1a22, roughness: .12, metalness: .6 })); canal.position.set(330, -.55, 0); esc.add(canal);
  const via = new T.MeshStandardMaterial({ color: 0x2b2e2f, roughness: 1 }); for (const [x, z, a, b] of [[-90, 0, 9, 700], [-60, 150, 420, 9], [131, 0, 8, 700]]) { const m = new T.Mesh(new T.BoxGeometry(a, .2, b), via); m.position.set(x, -.6, z); m.receiveShadow = true; esc.add(m); }
  const arbol = mergeGeometries([[1, .62, .19], [.78, .5, .43], [.5, .4, .68]].map(([r, h, y]) => new T.ConeGeometry(r, h, 7).translate(0, y - .5 + .12, 0)));
  const o = new T.Object3D(), arb = new T.InstancedMesh(arbol, new T.MeshStandardMaterial({ color: 0x18241c, roughness: 1 }), 2600); let na = 0;
  while (na < 2600) { const a = azar(0, 6.283), d = azar(190, 900), x = Math.cos(a) * d, z = Math.sin(a) * d; if (x > 190 && x < 460 || x > -372 && x < 460 && z < 190 && z > -720) continue; const h = azar(9, 20); o.position.set(x, h / 2 - .7, z); o.scale.set(h * .24, h, h * .24); o.updateMatrix(); arb.setMatrixAt(na++, o.matrix); } esc.add(arb);
  for (const z of [-55, -320]) { const m = new T.Mesh(new T.PlaneGeometry(52, 232).rotateX(-Math.PI / 2), canal.material); m.position.set(232, -.55, z); esc.add(m); }
  const puntos = (n, f, tam, c, op) => { const a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set(f(), i * 3); const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(a, 3)); const m = new T.Points(g, new T.PointsMaterial({ color: c, size: tam, sizeAttenuation: false, transparent: true, opacity: op, fog: false })); esc.add(m); return m; };
  const estrellas = puntos(1100, () => { const a = azar(0, 6.283), e = azar(.05, 1.4); return [Math.cos(a) * Math.cos(e) * 2200, Math.sin(e) * 2200, Math.sin(a) * Math.cos(e) * 2200]; }, 1.4, 0xbfd4e6, .7);
  const ciudad = puntos(260, () => [azar(-1500, -500), azar(4, 34), azar(-1500, -900)], 1.8, 0xffc98a, .75);

  const cupula = new T.Mesh(new T.SphereGeometry(2400, 32, 20), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fog: false, uniforms: { a: { value: new T.Color() }, dia: { value: 0 } }, vertexShader: 'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec3 d;uniform vec3 a;uniform float dia;void main(){float h=max(d.y,0.);vec3 alto=mix(vec3(.0012,.003,.0065),vec3(.12,.17,.2),dia);vec3 c=mix(a,alto,smoothstep(0.,.42,h));c+=vec3(.10,.045,.014)*(1.-dia)*exp(-h*13.)*smoothstep(-.2,-1.,d.x*.75+d.z*.6);gl_FragColor=vec4(c,1.);}' })); cupula.renderOrder = -10; esc.add(cupula);
  const conos = new T.Group(); esc.add(conos); const haloM = new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, vertexShader: 'varying float y,f;void main(){y=uv.y;vec4 q=modelViewMatrix*vec4(position,1.);f=pow(abs(dot(normalize(normalMatrix*normal),normalize(q.xyz))),1.6);gl_Position=projectionMatrix*q;}', fragmentShader: 'varying float y,f;void main(){gl_FragColor=vec4(vec3(1.,.6,.26)*f*y*y*.16,1.);}' });
  const farolas = [[-62, 11, 58], [8, 11, 66], [-60, 11, -30], [122, 11, 40]].map(p => { const l = new T.PointLight(0xffa04a, 0, 95, 1.5); l.position.set(...p); esc.add(l); const c = new T.Mesh(new T.ConeGeometry(15, 12, 28, 1, true).translate(0, -6, 0), haloM); c.position.set(...p); c.renderOrder = 4; conos.add(c); return l; }), focos = (() => { let i = 0; const L = [[-62, 11, 58], [8, 11, 66], [-60, 11, -30], [122, 11, 40], [-92, 9, 120], [-88, 9, 10], [60, 9, 98], [118, 9, -60], [-10, 9, 98], [-94, 9, -90]]; return puntos(L.length, () => L[i++], 5, 0xffc07a, 1); })();
  // Modelo
  const E = crearEdificio(), P = crearPaneles(), X = crearEscombros(), K = crearCorio(), S = crearSarcofago(), A = crearArco(), H = crearFuego();
  esc.add(E.chimenea, E.comun, E.antes, E.reactor, E.tapaE, E.baseOR, P.grupo, X.grupo, K.grupo, S, A.grupo, H.grupo);
  const balizas = puntos(6, (() => { let i = 0; return () => [i % 2 ? 4.8 : -4.8, 92 + Math.floor(i++ / 2) * 28, -50.4]; })(), 5, 0xff3a2a, 1);

  // Agua y vapor circulando
  const rutas = []; for (const s of [-1, 1]) for (const z of [-3, -9]) { const c = circuito(s, z); rutas.push([c.bajada, 0, 130], [c.impulsion, 0, 130], [c.nucleo, 1, 70], [c.subida, 1, 85]); } for (const z of [-1.5, -13]) rutas.push([vapor(z), 2, 260]);
  const gotas = []; for (const [p, c, n] of rutas) { const v = new T.CatmullRomCurve3(p.map(q => new T.Vector3(...q)), false, 'catmullrom', .15), L = v.getLength(), M = v.getSpacedPoints(80); for (let i = 0; i < n; i++) gotas.push({ M, L, u: i / n, c }); }
  const gp = new Float32Array(gotas.length * 3), gc = new Float32Array(gotas.length * 3), gg = new T.BufferGeometry(); const tono = [[.15, .55, 1], [1, .45, .15], [.85, .92, 1]]; gotas.forEach((q, i) => gc.set(tono[q.c], i * 3)); gg.setAttribute('position', new T.BufferAttribute(gp, 3)); gg.setAttribute('color', new T.BufferAttribute(gc, 3));
  const flujo = new T.Points(gg, new T.PointsMaterial({ size: .62, vertexColors: true, transparent: true, depthWrite: false, depthTest: false, blending: T.AdditiveBlending, map: lienzo(32, 32, g => { const q = g.createRadialGradient(16, 16, 0, 16, 16, 16); q.addColorStop(0, '#fff'); q.addColorStop(1, 'transparent'); g.fillStyle = q; g.fillRect(0, 0, 32, 32); }) })); flujo.frustumCulled = false; esc.add(flujo);

  // ---------------------------------------------------------------- Estado
  const est = { libre: false, planta: false }; const BASE = { corte: 130, te: 0, agua: 0, sim: 0, corio: 0, calor: 0, humo: 0, dia: 0, sarc: 0, arco: 0, linterna: 0, sinChimenea: 0 }, meta = { ...BASE }, v = { ...BASE };
  let sucio = true, destello = 0, teAnt = 0;
  const vis = {};
  function aplicar(t, dt) {
    corte.normal.set(0, est.planta ? -1 : 0, est.planta ? 0 : -1); corte.constant = v.corte; lampara.intensity = v.te < .02 ? 13 : 0; P.poner(v.te); X.poner(v.te); moverPlacas(E.tapaE, E.baseOR, v.te);
    E.antes.visible = v.te < .9; E.reactor.visible = v.te < .12; E.chimenea.visible = balizas.visible = v.sinChimenea < .5; S.visible = v.sarc > .5; A.poner(v.arco);
    if (v.te > .02 && teAnt <= .02) destello = 1; if (v.te > 2.6 && teAnt <= 2.6) destello = 1.25; if (Math.abs(v.te - teAnt) > 4) destello = 0; teAnt = v.te; destello *= Math.exp(-dt * 3.2);
    const q = fuente(v), D = E.datos; let mx = 0; for (const f of q.flujo) mx = Math.max(mx, f);
    const br = .55 * Math.pow(Math.min(1, Math.max(q.P, .5) / 200), .35) + Math.log10(Math.max(1, q.P / 200)) * .8; for (let i = 0; i < 70; i++) { D[i * 4] = q.flujo[i] / mx * br; D[i * 4 + 1] = q.alfa[i]; } E.tex.needsUpdate = true;
    const us = E.seccion.material.uniforms; us.uBrillo.value = 1; us.uBarra.value.set(...(q.barras || [q.x, q.x, q.x, q.x])).divideScalar(7); us.uUsp.value = (q.usp || 0) / 7; us.t.value = t; E.seccion.visible = !est.planta && Math.abs(v.corte) < 4;
    nuc.intensity = !est.planta && Math.abs(v.corte) < 4 && v.te < .12 ? 25 + br * br * 34 : 0;
    K.grupo.visible = v.corio > .001 && (est.planta ? v.corte > 9 : v.corte > -5); K.poner(v.corio, v.calor); for (const m of K.materiales) { m.uniforms.t.value = calmado ? 0 : t; m.uniforms.uLuz.value = mez(.22, .8, Math.max(v.linterna, v.dia)); }
    H.uB.te.value = v.te > .02 && v.te < 7.5 && v.corte > 20 ? v.te : -1; H.u.t.value = calmado ? 20 : t; H.u.uI.value = v.humo; H.u.px.value = r3.domElement.height; H.uH.uI.value = lim((v.te - .3) * 2) * (1 - v.dia) * v.humo * .55; H.grupo.visible = v.humo > .01 && v.te > .02;
    flujo.material.opacity = v.agua * .9; flujo.visible = v.agua > .02 && v.te < .1;
    if (flujo.visible) gotas.forEach((g, i) => { const w = ((g.u + (calmado ? 0 : t * (g.c === 2 ? 15 : 7) / g.L)) % 1) * 80, a = Math.floor(w), A0 = g.M[a], B0 = g.M[Math.min(80, a + 1)], k = w - a; gp[i * 3] = A0.x + (B0.x - A0.x) * k; gp[i * 3 + 1] = A0.y + (B0.y - A0.y) * k; gp[i * 3 + 2] = A0.z + (B0.z - A0.z) * k; }); gg.attributes.position.needsUpdate = true;
    const ab = est.planta ? .8 : lim(1 - v.corte / 14); est.planta ? taller.position.set(-60, 160, 60) : taller.position.set(-20, 40, 160); taller.intensity = ab * mez(1.75, .05, v.linterna) * (v.corio > .02 && v.dia < .2 ? .4 : 1); linterna.intensity = v.linterna * 82; linterna.position.set(cam.position.x - .5, cam.position.y + .4, cam.position.z);
    fulgor.intensity = v.te > .02 ? destello * 26000 + v.humo * (1 - v.dia * .75) * (620 + (calmado ? 0 : 160 * Math.sin(t * 9) * Math.sin(t * 5.3))) * (v.corte < 10 ? .25 : 1) : 0;
    farolas.forEach(l => { l.intensity = v.te < .02 && opc.farolas !== false && !est.libre ? 420 : 0; }); conos.visible = focos.visible = v.dia < .4 && v.te < .02;
    fondo.copy(NOCHE).lerp(DIA, v.dia); if (destello > .02) fondo.lerp(new T.Color(1, .75, .5), Math.min(.75, destello * .6)); esc.fog.color.copy(fondo); cupula.material.uniforms.a.value.copy(fondo); cupula.material.uniforms.dia.value = v.dia; cupula.position.copy(cam.position); estrellas.position.copy(cam.position); esc.fog.density = mez(.0017, .0024, v.dia);
    mat.vidrio.emissiveIntensity = v.te > .02 ? 0 : mez(2.1, .3, v.dia); mat.luz.color.setRGB(2.6, 2.05, 1.3).multiplyScalar(v.te > .02 ? .04 : 1); mat.luzFria.color.setRGB(1.9, 2.2, 2).multiplyScalar(v.te > .02 ? .04 : 1); H.u.uCol.value.setRGB(.05, .055, .06).multiplyScalar(mez(1, 3.4, v.dia));
    grano.uniforms.t.value = calmado ? 0 : t; grano.uniforms.dia.value = v.dia; hollin.value = suave((v.te - .6) / 2.5);
    luna.intensity = mez(1.9, 1.5, v.dia); luna.color.set(0xa9c6e6).lerp(new T.Color(0xfff0dc), v.dia); cielo.intensity = mez(.7, 1.5, v.dia) * (1 - v.linterna * .85); esc.environmentIntensity = mez(.16, .5, v.dia) * (1 - v.linterna * .7); estrellas.material.opacity = .7 * (1 - v.dia); ciudad.material.opacity = .75 * (1 - v.dia); bloom.strength = mez(.5, .22, v.dia) + destello * .5;
    const firma = [v.te, v.corte, !!est.planta, v.sarc > .5, v.sinChimenea > .5].map(x => +(+x).toFixed(2)).join(); if (firma !== vis.f) { vis.f = firma; sucio = true; }
    return q;
  }

  // ---------------------------------------------------------------- Posproceso y tamaño
  const comp = new EffectComposer(r3, new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType })), bloom = new UnrealBloomPass(new T.Vector2(4, 4), .5, .55, .85); 
  const ao = new N8AOPass(esc, cam, 4, 4); Object.assign(ao.configuration, { aoRadius: 5, distanceFalloff: 1.2, intensity: 3.2, halfRes: true, gammaCorrection: false, aoSamples: 12, denoiseSamples: 6, denoiseRadius: 10, color: new T.Color(0x05080b) });
  const grano = new ShaderPass({ uniforms: { tDiffuse: { value: null }, t: { value: 0 }, dia: { value: 0 } }, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,1.,1.);}', fragmentShader: `uniform sampler2D tDiffuse;uniform float t,dia;varying vec2 v;
    float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
    void main(){vec3 c=texture2D(tDiffuse,v).rgb;float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,mix(1.12,.86,dia));c+=mix(vec3(-.004,.004,.014),vec3(.02,.008,-.012),smoothstep(.0,.65,l));c=mix(c,c*c*(3.-2.*c),.32);vec2 d=v-.5;c*=1.-dot(d,d)*.62;c+=(h(v*vec2(1711.,1319.)+fract(t)*61.)-.5)*.024;gl_FragColor=vec4(c,1.);}` });
  comp.addPass(ao); comp.addPass(bloom); comp.addPass(new OutputPass()); comp.addPass(new SMAAPass()); comp.addPass(grano);
  let W, HH, pr = Math.min(devicePixelRatio, 1.6);
  function medir() { [W, HH] = opc.tamano ? opc.tamano() : [innerWidth, innerHeight]; r3.setPixelRatio(pr); r3.setSize(W, HH, false); comp.setPixelRatio(pr); comp.setSize(W, HH); cam.aspect = W / HH; opc.encuadre?.(cam, W, HH, est); cam.updateProjectionMatrix(); }
  let ant = 0, lentos = 0, cuadros = 0;
  function render(dt, real) {
    cam.updateMatrixWorld(); if (sucio) { r3.shadowMap.needsUpdate = true; sucio = false; }
    comp.render(dt);
    if (++cuadros > 20 && !document.hidden) { lentos = real > 38 ? lentos + 1 : Math.max(0, lentos - .5); if (lentos > 22) { lentos = 0; if (ao.enabled && ao.configuration.aoSamples > 6) { ao.setQualityMode('Performance'); ao.configuration.aoSamples = 6; ao.configuration.denoiseSamples = 4; } else if (pr > .7) { pr = Math.max(.7, pr * .78); opc.alMedir ? opc.alMedir() : medir(); } } }
  }
  const tmp = new T.Vector3();
  const proyectar = (p, n) => { tmp.copy(p).project(cam); n.classList.toggle('izq', tmp.x > .62); const ok = tmp.z < 1 && Math.abs(tmp.x) < 1.05 && Math.abs(tmp.y) < 1; n.style.transform = `translate(${((tmp.x + 1) / 2 * W).toFixed(1)}px,${((1 - tmp.y) / 2 * HH).toFixed(1)}px)`; return ok; };
  return { esc, cam, r3, v, meta, BASE, est, E, aplicar, render, medir, proyectar, seguir, get destello() { return destello; }, saltar(te) { v.te = teAnt = te; }, get W() { return W; }, get H() { return HH; }, info: () => ({ cuadros, pr }) };
  function seguir(dt) { const k = 1 - Math.exp(-dt * (calmado ? 30 : 6)); for (const q in v) { const rap = q === 'te' || q === 'sim' ? 1 - Math.exp(-dt * 12) : k; v[q] += (meta[q] - v[q]) * rap; if (Math.abs(meta[q] - v[q]) < .002) v[q] = meta[q]; } }
}
