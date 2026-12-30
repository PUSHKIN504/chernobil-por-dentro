/* Recorrido guiado y exploración libre. */
import * as T from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import F from '../js/fisica.js';
import { lim, suave, mez } from './base.js';
import { crearMundo, calmado } from './mundo.js';
import { ESCENAS, FOTOS } from './guion.js';
import { LUGARES, GRUPOS } from './equipos.js';

const $ = (s) => document.querySelector(s), nodo = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x !== undefined) e.textContent = x; return e; };
const num = (v, d = 0) => v.toLocaleString('es-ES', { minimumFractionDigits: d, maximumFractionDigits: d, useGrouping: 'always' }).replace('-', '−');
const foto = (k, w) => 'https://commons.wikimedia.org/wiki/Special:FilePath/' + encodeURIComponent(FOTOS[k].a) + '?width=' + w;

// ---------------------------------------------------------------- Textos y fotos
function figura(k) {
  const f = FOTOS[k], b = nodo('button', 'foto' + (f.alto ? ' alta' : '')), i = nodo('img'); b.type = 'button'; i.loading = 'lazy'; i.alt = f.t; i.src = foto(k, 500); i.onerror = () => b.remove();
  b.append(i, nodo('span', '', f.t)); b.onclick = () => abrirFoto(k); return b;
}
function abrirFoto(k) { const f = FOTOS[k], d = $('#visor'); d.querySelector('img').src = foto(k, 1280); d.querySelector('img').alt = f.t; const p = d.querySelector('p'), a = nodo('a', '', 'Wikimedia Commons'); a.href = 'https://commons.wikimedia.org/wiki/File:' + encodeURIComponent(f.a); a.target = '_blank'; a.rel = 'noopener'; p.replaceChildren(`${f.t}. Foto: ${f.c}, ${f.l}, vía `, a); d.showModal(); }
$('#visor').addEventListener('click', e => { if (e.target.tagName !== 'A') $('#visor').close(); });
for (const e of ESCENAS) {
  let s = document.getElementById(e.id);
  if (!s) { s = nodo('section', 'escena'); s.id = e.id; const c = nodo('div', 'texto'); c.append(nodo('h2', '', e.h), nodo('p', '', e.p)); if (e.foto) c.append(figura(e.foto)); s.append(c); $('#final').before(s); }
  s.style.height = e.alto + 'vh'; e.nodo = s;
}

// ---------------------------------------------------------------- Escena
try { arrancar(); } catch (e) { console.error(e); document.body.classList.add('sin3d'); }

function arrancar() {
  // Simulación física del caso histórico
  const serie = F.simular({}).serie; const enT = t => { let a = 0, b = serie.length - 1; while (b - a > 1) { const c = (a + b) >> 1; serie[c].t < t ? a = c : b = c; } return serie[b]; };
  const mundo = crearMundo($('#lienzo'), { fuente: v => enT(v.sim), alMedir: () => medir(), encuadre(cam, W, H, est) { const p = W < 820; if (est.libre) { if (p) cam.setViewOffset(W, H, 0, H * .19, W, H); else cam.clearViewOffset(); } else if (p) cam.setViewOffset(W, H, 0, H * .2, W, H); else cam.setViewOffset(W, H, -W * .15, 0, W, H); cam.fov = p ? 50 : 38; } });
  const { cam, r3, v, meta, BASE, est, aplicar, proyectar } = mundo; let W, HH;
  function medir() { mundo.medir(); W = innerWidth; HH = innerHeight; for (const e of ESCENAS) { e.y0 = e.nodo.offsetTop; e.y1 = e.y0 + e.nodo.offsetHeight; } }
  addEventListener('resize', medir);

  // ---------------------------------------------------------------- Rótulos
  const capa = $('#rotulos'), rot = []; for (const e of ESCENAS) for (const l of e.r || []) { const n = nodo('div', 'rotulo'); n.append(nodo('b', '', l.t)); if (l.d) n.append(nodo('span', '', l.d)); capa.append(n); rot.push({ e, l, n, p: new T.Vector3(...l.p) }); }
  const libres = LUGARES.map(l => { const n = nodo('button', 'punto'); n.type = 'button'; n.append(nodo('span', '', l.n)); n.onclick = () => visitar(l); capa.append(n); return { l, n, p: new T.Vector3(...l.p) }; });

  // ---------------------------------------------------------------- Recorrido
  const pos = new T.Vector3(...ESCENAS[0].cam), ojo = new T.Vector3(...ESCENAS[0].ve), pM = pos.clone(), oM = ojo.clone(), aux = new T.Vector3(); let act = 0, qa = 0;
  const val = (a, q) => Array.isArray(a) ? mez(a[0], a[1], q) : a;
  function recorrido() {
    const y = scrollY + HH * .5; act = 0; for (let i = 0; i < ESCENAS.length; i++) if (y >= ESCENAS[i].y0) act = i;
    const e = ESCENAS[act], g = ESCENAS[Math.min(act + 1, ESCENAS.length - 1)]; const q = lim((y - e.y0) / (e.y1 - e.y0)); const u = lim((q - .06) / .74); qa = u;
    for (const k in BASE) meta[k] = e.est[k] === undefined ? BASE[k] : val(e.est[k], u);
    const tr = suave((q - .8) / .2) * .5, an = ESCENAS[Math.max(0, act - 1)], en = act ? .5 + .5 * suave(q / Math.min(.2, 34 / e.alto)) : 1; const lejos = W < 820 ? 1.5 : 1;
    const lee = (s, w) => w.set(...s.cam).sub(aux.set(...s.ve)).multiplyScalar(s.id === 'pata' ? 1 : lejos).add(aux);
    const a = lee(e, new T.Vector3()), b = lee(g, new T.Vector3()), c = lee(an, new T.Vector3()); pM.copy(a); oM.set(...e.ve);
    if (tr > 0) { pM.lerp(b, tr); oM.lerp(aux.set(...g.ve), tr); } else if (en < 1) { pM.lerpVectors(c, a, en); oM.lerpVectors(aux.set(...an.ve), new T.Vector3(...e.ve), en); }
    if (!calmado && e.id !== 'pata') { const w = (q - .5) * .16; pM.sub(oM).applyAxisAngle(new T.Vector3(0, 1, 0), w).add(oM); }
  }

  // ---------------------------------------------------------------- Modo libre
  let vuelo = null; const orb = new OrbitControls(cam, r3.domElement); orb.enabled = false; r3.domElement.addEventListener('pointerdown', () => { vuelo = null; }); r3.domElement.addEventListener('wheel', () => { vuelo = null; }, { passive: true }); orb.enableDamping = true; orb.maxPolarAngle = 1.62; orb.minDistance = 3; orb.maxDistance = 460; let estado = 0, sel = null, deDia = false, grupo = null;
  const ESTADOS = [{ n: 'Intacta', s: {} }, { n: 'Ruinas', s: { te: 8, corio: 1, calor: .5, humo: .25, dia: .35 } }, { n: 'Sarcófago', s: { te: 8, corio: 1, calor: .12, sarc: 1, dia: .8 } }, { n: 'Hoy', s: { te: 8, corio: 1, calor: .06, sarc: 1, arco: 1, dia: 1, sinChimenea: 1 } }];
  const bE = ESTADOS.map((s, i) => { const b = nodo('button', '', s.n); b.type = 'button'; b.onclick = () => { grupo = null; cerrarFicha(); if (est.planta) return ponEstado(i); ponEstado(i); volar(...(i === 3 ? [[-190, 96, 262], [22, 42, 0]] : [[-14, 46, 138], [22, 30, 0]])); }; $('#estados').append(b); return b; });
  const cS = $('#corteS'); cS.oninput = () => { meta.corte = +cS.value; if (estado === 0) meta.agua = !est.planta && Math.abs(meta.corte) < 12 && (!sel || sel.agua) ? 1 : 0; };
  function ponEstado(i) { estado = i; anim = 0; const c = +cS.value; Object.assign(meta, BASE, ESTADOS[i].s, { corte: c, agua: i === 0 && !est.planta && Math.abs(c) < 12 && (!sel || sel.agua) ? 1 : 0 }); if (i === 0 && deDia) meta.dia = .9; lista(); bE.forEach((b, j) => b.setAttribute('aria-pressed', i === j)); if (i === 0) v.te = 0; else if (v.te < 7) mundo.saltar(8); }
  const volar = (p, o2) => { vuelo = { p: new T.Vector3(...p), o: new T.Vector3(...o2) }; };
  /* Corte horizontal: el edificio visto desde arriba, como en un plano */
  function enPlanta(si, h) {
    est.planta = si; $('#planta').setAttribute('aria-pressed', si); $('#corteT').textContent = si ? 'Altura' : 'Corte'; cS.min = si ? 1 : -66; cS.max = si ? 76 : 130; cS.value = h; v.corte = meta.corte = +cS.value; ponEstado(estado); orb.maxPolarAngle = si ? 1.25 : 1.62;
  }
  function verPlanta(l) { const h = Math.round((l ? l.p[1] : 12) * 2) / 2 + 2.2; enPlanta(true, h); volar(l ? [l.p[0] * .7 + 8, h + 74, l.p[2] * .5 + 34] : [30, 128, 60], l ? [l.p[0] * .7 + 8, h, l.p[2] * .5 - 2] : [30, h, 8]); }
  $('#planta').onclick = () => { if (est.planta) { enPlanta(false, 0); volar([-14, 46, 138], [22, 30, 0]); } else { grupo = null; const l = sel; if (!l) cerrarFicha(); verPlanta(l); } };
  function cerrarFicha() { sel = null; $('#ficha').hidden = true; lista(); }
  function visitar(l) {
    sel = l; if (est.planta) enPlanta(false, l.c ?? 0); cS.value = l.c ?? 0; ponEstado(l.e.includes(estado) ? estado : l.e[0]); volar(l.cam, l.ve || l.p); const f = $('#ficha'), ru = nodo('p', 'ru', l.ru); ru.lang = 'ru'; f.replaceChildren(nodo('p', 'sala', l.s), nodo('h3', '', l.n), ru, nodo('p', '', l.d)); f.scrollTop = 0; if (innerWidth < 820) $('#equipos').open = false;
    if (l.x) { const t = nodo('dl'); for (const [a, b] of l.x) t.append(nodo('dt', '', a), nodo('dd', '', b)); f.append(t); }
    if (l.foto) f.append(figura(l.foto)); const x = nodo('button', 'cerrar', 'Cerrar'); x.type = 'button'; x.onclick = cerrarFicha; if (l.g !== 'ext') { const q = nodo('button', 'cerrar', 'Ver en planta'); q.type = 'button'; q.onclick = () => verPlanta(l); f.append(q, ' '); } f.append(x); f.hidden = false; }
  // Lista de equipos: agrupada, según el momento que se esté viendo
  function lista() {
    const c = $('#listaEq'); if (!c) return; const ab = new Set(sel ? [sel.g] : grupo ? [grupo] : []), sc = c.scrollTop; c.replaceChildren(); let n = 0;
    for (const g in GRUPOS) { const L = LUGARES.filter(l => l.g === g && l.e.includes(estado)); if (!L.length) continue; n += L.length; const d = nodo('details'), s = nodo('summary', '', GRUPOS[g]); s.append(nodo('i', '', L.length)); d.dataset.g = g; d.open = ab.has(g); d.append(s); d.ontoggle = () => { grupo = d.open ? g : grupo === g ? null : grupo; };
      for (const l of L) { const b = nodo('button', '', l.n); b.type = 'button'; b.append(nodo('small', '', l.s)); if (l === sel) b.setAttribute('aria-current', 'true'); b.onclick = () => visitar(l); d.append(b); } c.append(d); }
    $('#nEq').textContent = n; c.scrollTop = sc; c.querySelector('[aria-current]')?.scrollIntoView({ block: 'nearest' });
  }
  const bDia = $('#dia'); bDia.onclick = () => { deDia = !deDia; bDia.setAttribute('aria-pressed', deDia); ponEstado(estado); };
  let volver = 0;
  $('#verExplosion').onclick = () => { cerrarFicha(); if (est.planta) enPlanta(false, 130); cS.value = 130; ponEstado(1); mundo.saltar(0); meta.te = 0; anim = .001; Object.assign(meta, { dia: 0, humo: 1 }); volar([-112, 66, 132], [4, 42, -8]); }; let anim = 0;
  function entrar() { volver = scrollY; est.libre = true; document.body.classList.add('libre'); orb.enabled = true; orb.target.copy(ojo); cS.value = 0; ponEstado(0); medir(); volar([-14, 46, 138], [22, 30, 0]); $('#equipos').open = innerWidth >= 820; rot.forEach(q => q.n.classList.remove('ve')); }
  function salir() { if (est.planta) enPlanta(false, 0); est.libre = false; orb.enabled = false; anim = 0; document.body.classList.remove('libre'); cerrarFicha(); libres.forEach(q => q.n.classList.remove('ve')); medir(); scrollTo(0, volver); }
  document.querySelectorAll('[data-explorar]').forEach(b => { b.onclick = e => { e.preventDefault(); if (!est.libre) entrar(); }; }); $('#salir').onclick = salir; document.querySelector('.marco a[aria-current]').onclick = e => { if (est.libre) { e.preventDefault(); salir(); } }; addEventListener('keydown', e => { if (e.key === 'Escape' && est.libre && !$('#visor').open) salir(); });

  // ---------------------------------------------------------------- Bucle
  const med = $('#medidores'), mP = $('#mP'), mR = $('#mR'), mB = $('#mB'), cota = $('#cota'), aguja = $('#aguja'), rel = $('#reloj'); let ant = performance.now();
  medir(); recorrido(); pos.copy(pM); ojo.copy(oM); Object.assign(v, meta);
  function cuadro(ah) {
    const dt = Math.min(.1, (ah - ant) / 1000), t = ah / 1000, real = ah - ant; ant = ah;
    if (est.libre) { if (anim) { anim += dt; meta.te = v.te = Math.min(8, anim * .85); if (anim > 14) { anim = 0; Object.assign(meta, ESTADOS[1].s); } } } else recorrido();
    mundo.seguir(dt);
    if (!est.libre && ESCENAS[act].id === 'explosion' && v.te > .01) v.corte = 130;
    if (est.libre) { const ce = v.corte < 20 && !est.planta; orb.maxAzimuthAngle = ce ? 1.3 : Infinity; orb.minAzimuthAngle = ce ? -1.3 : -Infinity; if (vuelo) { const m = 1 - Math.exp(-dt * 2.6); cam.position.lerp(vuelo.p, m); orb.target.lerp(vuelo.o, m); if (cam.position.distanceTo(vuelo.p) < .15) vuelo = null; } orb.update(); if (cam.position.y < 1) cam.position.y = 1; ojo.copy(orb.target); pos.copy(cam.position); }
    else { const m = 1 - Math.exp(-dt * (calmado ? 30 : 4.2)); pos.lerp(pM, m); ojo.lerp(oM, m); cam.position.copy(pos); if (!calmado && mundo.destello > .03) cam.position.add(aux.set(Math.sin(t * 71), Math.sin(t * 83), 0).multiplyScalar(mundo.destello * .7)); cam.lookAt(ojo); }
    const q = aplicar(t, dt); 
    mundo.render(dt, real);
    const e = ESCENAS[act]; for (const w of rot) { const ve = !est.libre && w.e === e && qa >= (w.l.q ?? .04) && qa < .995; w.n.classList.toggle('ve', proyectar(w.p, w.n) && ve); }
    if (est.libre) for (const w of libres) w.n.classList.toggle('ve', !!(proyectar(w.p, w.n) && w.l.e.includes(estado) && !est.planta && w.l !== sel && (grupo ? w.l.g === grupo : w.l.m && !sel) && w.p.z < v.corte + 2 && (w.l.g === 'ext' ? v.corte > 90 : v.corte < 100 && (grupo || Math.abs(v.corte - (w.l.c ?? 0)) < 12)) && !vuelo && !anim || proyectar(w.p, w.n) && est.planta && w.l.g !== 'ext' && w.l.e.includes(estado) && w.p.y < v.corte + .6 && w.p.y > v.corte - 5.4)), w.n.classList.toggle('sel', w.l === sel);
    med.classList.toggle('ve', !est.libre && !!e.medidores); if (e.medidores) { mP.textContent = num(q.P); mR.textContent = num(q.rho, 2); mB.textContent = num(q.x, 1); med.classList.toggle('alarma', q.P > 530); }
    rel.textContent = est.libre ? ESTADOS[estado].n : typeof e.reloj === 'function' ? e.reloj(qa) : e.reloj; const y = lim(ojo.y, -.7, 72); cota.textContent = (y >= 0 ? '+' : '−') + num(Math.abs(y), 1); aguja.style.bottom = (y + .7) / 72.7 * 100 + '%';
    requestAnimationFrame(cuadro);
  }
  requestAnimationFrame(t => { document.body.classList.add('listo'); cuadro(t); if (location.hash === '#explorar') entrar(); });
  if (location.hostname === 'localhost') window.__c = { cam, orb, corta: Object.assign, v, meta, r3, ESCENAS, info: mundo.info, entrar, ponEstado, visitar, LUGARES, cS };
}
