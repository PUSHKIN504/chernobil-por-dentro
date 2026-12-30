/* «A los mandos»: tres misiones sobre el reactor simulado en tiempo real. */
import * as T from 'three';
import Planta from '../js/planta.js';
import M from '../js/misiones.js';
import { lim, mez, suave } from './base.js';
import { crearMundo, calmado } from './mundo.js';

const $ = s => document.querySelector(s), nodo = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x !== undefined) e.textContent = x; return e; };
const num = (v, d = 0) => v.toLocaleString('es-ES', { minimumFractionDigits: d, maximumFractionDigits: d, useGrouping: 'always' }).replace('-', '−');
const guardado = (() => { try { return JSON.parse(localStorage.chMandos || '{}'); } catch { return {}; } })();

// ---------------------------------------------------------------- Mundo 3D
let p = null, mundo;
try { mundo = crearMundo($('#lienzo'), { fuente: () => p ? { P: p.P, flujo: p.phi, alfa: p.a, barras: p.b.map(b => b.x), usp: p.usp, x: 0 } : { P: 200, flujo: DEMO.phi, alfa: DEMO.a, barras: [0, 0, 0, 3.5], usp: 0, x: 0 },
  encuadre(cam, W, H) { cam.fov = W < 820 ? 46 : 38; const jug = document.body.classList.contains('fuera') ? 0 : W < 820 ? .27 : .2; cam.setViewOffset(W, H, 0, H * jug, W, H); }, alMedir: () => mundo.medir() }); } catch (e) { console.error(e); document.body.classList.add('sin3d'); }
const DEMO = new Planta(M.MISIONES[2].planta);
const VISTA = { jugar: [[-7, 27.7, 39], [0, 22.6, 0]], fuera: [[-104, 62, 134], [2, 40, -8]], menu: [[-30, 34, 84], [10, 24, 0]] };
let vista = 'menu'; const pos = new T.Vector3(...VISTA.menu[0]), ojo = new T.Vector3(...VISTA.menu[1]), aux = new T.Vector3();

// ---------------------------------------------------------------- Sonido
const son = (() => {
  let c, zum, zg, gan, on = true, ultAl = 0;
  const ruido = (d, f, v, tipo = 'lowpass') => { const n = c.createBufferSource(), b = c.createBuffer(1, c.sampleRate * d, c.sampleRate), q = b.getChannelData(0); for (let i = 0; i < q.length; i++) q[i] = (Math.random() * 2 - 1) * Math.exp(-i / q.length * 5); n.buffer = b; const k = c.createBiquadFilter(), g = c.createGain(); k.type = tipo; k.frequency.value = f; g.gain.value = v; n.connect(k).connect(g).connect(gan); n.start(); };
  const tono = (f, d, v, tp = 'square') => { const o = c.createOscillator(), g = c.createGain(); o.type = tp; o.frequency.value = f; g.gain.setValueAtTime(v, c.currentTime); g.gain.exponentialRampToValueAtTime(.0008, c.currentTime + d); o.connect(g).connect(gan); o.start(); o.stop(c.currentTime + d); };
  return {
    iniciar() { if (c) return c.resume(); try { c = new AudioContext(); } catch { return; } gan = c.createGain(); gan.gain.value = on ? .5 : 0; gan.connect(c.destination); zum = c.createOscillator(); zum.type = 'sawtooth'; zum.frequency.value = 50; const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 160; zg = c.createGain(); zg.gain.value = 0; zum.connect(f).connect(zg).connect(gan); zum.start(); },
    zumbido(v, f) { if (c) { zg.gain.setTargetAtTime(v, c.currentTime, .2); zum.frequency.setTargetAtTime(f, c.currentTime, .3); } },
    clic() { if (c) ruido(.03, 2600, .25, 'bandpass'); }, papel() { if (c) for (let i = 0; i < 5; i++) setTimeout(() => ruido(.02, 3800, .12, 'highpass'), i * 45); },
    alarma(t) { if (c && t - ultAl > .55) { ultAl = t; tono(740, .28, .09); } }, golpe() { if (c) { ruido(.35, 300, .8); tono(95, .4, .3, 'sine'); } },
    explosion() { if (c) { ruido(4, 170, 3.2); ruido(1.2, 900, 1); setTimeout(() => { ruido(5, 120, 4); ruido(2, 700, 1.2); }, 2600); } },
    alternar() { on = !on; if (c) gan.gain.setTargetAtTime(on ? .5 : 0, c.currentTime, .05); return on; }
  };
})();
$('#sonido').onclick = e => e.target.setAttribute('aria-pressed', son.alternar());

// ---------------------------------------------------------------- Instrumentos
const RELOJES = [
  { k: 'P', n: 'Potencia', u: 'MW', a: 0, b: 4, f: v => Math.log10(Math.max(1, v)), mk: [[0, '1'], [1, '10'], [2, '100'], [3, '1000'], [4, '10⁴']], z: [[3.505, 4, '#c4281c']] },
  { k: 'rho', n: 'Reactividad', u: 'β', a: -1, b: 1, d: 2, mk: [[-1, '−1'], [-.5, ''], [0, '0'], [.5, ''], [1, '1']], z: [[.5, 1, '#c4281c']] },
  { k: 'orm', n: 'Margen (ORM)', u: 'barras', a: 0, b: 40, mk: [[0, '0'], [15, '15'], [30, '30'], [40, '40']], z: [[0, 15, '#c4281c'], [26, 40, '#2c7a4b']] },
  { k: 'xe', n: 'Xenón', u: 'β', a: 0, b: 8, d: 1, mk: [[0, '0'], [2, '2'], [4, '4'], [6, '6'], [8, '8']], z: [] },
  { k: 'v', n: 'Vapor', u: '%', a: 0, b: 100, mk: [[0, '0'], [25, ''], [50, '50'], [75, ''], [100, '100']], z: [[60, 100, '#c4281c']] },
  { k: 'q', n: 'Caudal', u: 'mil m³/h', a: 0, b: 60, mk: [[0, '0'], [15, ''], [30, '30'], [45, ''], [60, '60']], z: [[0, 25, '#c4281c']] }
];
const NS = 'http://www.w3.org/2000/svg', sv = (n, a, t) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); if (t) e.textContent = t; return e; };
for (const r of RELOJES) {
  const c = nodo('div', 'reloj'), s = sv('svg', { viewBox: '0 0 120 76', 'aria-hidden': 'true' }), an = v => (-68 + 136 * lim((v - r.a) / (r.b - r.a))) * Math.PI / 180, P = (v, q) => [60 + Math.sin(an(v)) * q, 72 - Math.cos(an(v)) * q];
  s.append(sv('rect', { x: 1, y: 1, width: 118, height: 74, rx: 5, fill: '#f3f1e2', stroke: '#29332e', 'stroke-width': 2 }));
  for (const [a, b, col] of r.z) { const [x, y] = P(a, 55), [X, Y] = P(b, 55); s.append(sv('path', { d: `M${x} ${y}A55 55 0 0 1 ${X} ${Y}`, stroke: col, 'stroke-width': 5, fill: 'none' })); }
  for (let i = 0; i <= 20; i++) { const v = r.a + (r.b - r.a) * i / 20, [x, y] = P(v, 58), [X, Y] = P(v, 54); s.append(sv('line', { x1: x, y1: y, x2: X, y2: Y, stroke: '#18211d', 'stroke-width': .8 })); }
  for (const [v, t] of r.mk) { const [x, y] = P(v, 58), [X, Y] = P(v, 50), [tx, ty] = P(v, 41); s.append(sv('line', { x1: x, y1: y, x2: X, y2: Y, stroke: '#18211d', 'stroke-width': 1.8 })); if (t) s.append(sv('text', { x: tx, y: ty + 3, 'text-anchor': 'middle', 'font-size': 9.5, 'font-weight': 600, fill: '#18211d', 'font-family': 'inherit' }, t)); }
  r.ag = sv('line', { x1: 60, y1: 72, x2: 60, y2: 19, stroke: '#b3261e', 'stroke-width': 2 }); s.append(r.ag, sv('circle', { cx: 60, cy: 72, r: 6, fill: '#18211d' }));
  r.val = nodo('span'); c.append(s, nodo('b', '', r.n), r.val); $('#relojes').append(c); r.m = r.a;
}
const LAM = { orm: ['Margen bajo 15', 1], ar: ['Regulador agotado'], per: ['Potencia sube rápido', 1], pot: ['Exceso de potencia', 1], vap: ['Mucho vapor'], pru: ['Prueba en curso'] };
for (const k in LAM) { const e = nodo('div', 'lam' + (LAM[k][1] ? ' rojo' : ''), LAM[k][0]); $('#lamparas').append(e); LAM[k].e = e; }

// Bancos de barras: arrastrar, botones o teclado
const TECLAS = ['qa', 'ws', 'ed', 'rf', 'tg'], BAN = [...'ABCD', '↥'].map((n, i) => {
  const inf = i === 4, c = nodo('div', 'banco'), sube = nodo('button', '', '▲'), baja = nodo('button', '', '▼'), via = nodo('div', 'via' + (inf ? ' inf' : '')), x = nodo('i'), m = nodo('em'), t = nodo('small'), max = inf ? 3.5 : 7; via.append(x, m); sube.type = baja.type = 'button';
  sube.setAttribute('aria-label', inf ? 'Meter barras inferiores' : `Sacar banco ${n}`); baja.setAttribute('aria-label', inf ? 'Sacar barras inferiores' : `Meter banco ${n}`);
  c.append(nodo('b', '', inf ? 'Inf.' : n), sube, via, baja, t); $('#bancos').append(c);
  const o = { x, m, t, max, inf, dir: 0, pon(v) { if (!p || p.scram !== null) return; v = lim(v, 0, max); inf ? p.uspM = v : p.b[i].m = v; }, get meta() { return inf ? p.uspM : p.b[i].m; }, get real() { return inf ? p.usp : p.b[i].x; } };
  for (const [b, d] of [[sube, inf ? 1 : -1], [baja, inf ? -1 : 1]]) { b.addEventListener('pointerdown', () => { son.clic(); o.dir = d; o.pon(o.meta + d * .1); }); for (const e of ['pointerup', 'pointerleave', 'pointercancel']) b.addEventListener(e, () => { o.dir = 0; }); b.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); o.pon(o.meta + d * .2); } }); }
  const dr = e => { const r = via.getBoundingClientRect(), q = lim((e.clientY - r.top) / r.height); o.pon((inf ? 1 - q : q) * max); }; via.addEventListener('pointerdown', e => { via.setPointerCapture(e.pointerId); son.clic(); dr(e); }); via.addEventListener('pointermove', e => { if (via.hasPointerCapture(e.pointerId)) dr(e); });
  return o;
});
addEventListener('keydown', e => { if (!p || fase !== 'juego' || e.ctrlKey || e.metaKey) return; const k = e.key.toLowerCase(); TECLAS.forEach((t, i) => { const j = t.indexOf(k); if (j >= 0) BAN[i].dir = (j ? 1 : -1) * (i === 4 ? -1 : 1); }); });
addEventListener('keyup', e => { const k = e.key.toLowerCase(); TECLAS.forEach((t, i) => { if (t.includes(k)) BAN[i].dir = 0; }); });
const cambiaRef = d => { if (!p) return; const s = p.ref < 100 ? 10 : p.ref < 400 ? 20 : 50; p.ref = lim(Math.round((p.ref + d * s) / 10) * 10, 10, 2000); son.clic(); };
document.querySelectorAll('[data-ref]').forEach(b => { let h; b.addEventListener('pointerdown', () => { h = setInterval(() => cambiaRef(+b.dataset.ref), 170); }); for (const e of ['pointerup', 'pointerleave', 'pointercancel']) b.addEventListener(e, () => clearInterval(h)); b.onclick = () => cambiaRef(+b.dataset.ref); });
const bBom = [6, 7, 8].map(n => { const b = nodo('button', '', n); b.type = 'button'; b.onclick = () => { if (p && !mis.planta.Q) { p.bombas = n; son.clic(); } }; $('#bombas').append(b); return b; });

// ---------------------------------------------------------------- Partida
let mis = null, fase = 'menu', est = null; const TIEMPO_ORM = 5;
const dice = (t, mal) => { const q = nodo('p', mal ? 'mal' : '', t), c = $('#teletipo'); c.append(q); while (c.children.length > 3) c.firstChild.remove(); son.papel(); };
function una(k, t, mal) { if (!est.dicho[k]) { est.dicho[k] = 1; dice(t, mal); } }
function empezar(m) {
  son.iniciar(); mis = m; p = new Planta(m.planta); fase = 'juego'; vista = 'jugar'; est = { orm: p.orm(), edad: 0, calc: 0, min: p.orm(), pico: p.P, banda: 0, ok: {}, dicho: {}, traza: [], tt: 0, fin: 0, alto: 0 };
  document.body.classList.remove('fuera'); $('#velo').hidden = true; $('#teletipo').replaceChildren(); $('#az5').classList.remove('pul'); $('#lamparas').hidden = false; mundo.saltar(0); Object.assign(mundo.meta, mundo.BASE, { corte: 0, agua: 1 }); mundo.medir();
  $('#metas').replaceChildren(...m.metas.map(([k, t]) => { const l = nodo('li', '', t); l.dataset.k = k; return l; }));
  bBom.forEach(b => { b.disabled = !!m.planta.Q; });
  dice({ turno: 'Baja la potencia pedida poco a poco, hasta unos 800 MW. El regulador hará el resto.', pozo: 'Sube la potencia pedida. Cuando se agote el regulador, saca barras. Y vigila el margen.', final: 'El reactor está en 200 MW. Cuando quieras, inicia la prueba.' }[m.id]);
}
$('#skala').onclick = () => { if (p && fase === 'juego' && !est.calc) { est.calc = .001; dice('SKALA calculando. En 1986 tardaba varios minutos.'); } };
$('#prueba').onclick = () => { if (p && !$('#prueba').disabled) { p.empezarPrueba(); son.golpe(); dice('Vapor a la turbina cerrado. Cuatro bombas pierden fuerza: 36 segundos.'); } };
$('#az5').onclick = () => { if (!p || p.scram !== null || fase !== 'juego') return; p.az5(); est.ormAZ = p.orm(); est.pAZ = p.P; son.golpe(); $('#az5').classList.add('pul'); dice('AZ-5. Todas las barras superiores bajan.', true); };
const cumple = k => { if (!est.ok[k]) { est.ok[k] = 1; $(`#metas [data-k=${k}]`)?.classList.add('ok'); son.clic(); } };

function reglas(dt) {
  const orm = p.orm(), P = p.P; if (p.scram === null) est.min = Math.min(est.min, orm); est.pico = Math.max(est.pico, P); est.edad += dt;
  if (mis.id === 'turno') { if (est.edad > TIEMPO_ORM) { est.orm = orm; est.edad = 0; } }
  if (est.calc) { est.calc += dt; if (est.calc > TIEMPO_ORM) { est.orm = orm; est.edad = 0; est.calc = 0; dice(`SKALA: margen de ${num(orm, 1)} barras.${orm < 15 ? ' Por debajo del límite.' : ''}`, orm < 15); } }
  const probado = p.prueba !== null && p.t - p.prueba >= 36; if (probado && !est.ok.prueba) { cumple('prueba'); if (p.scram === null) dice('Prueba terminada. Ahora, apaga el reactor.'); }
  if (mis.id === 'turno') {
    if (!est.ok.banda) { est.banda = P >= 700 && P <= 1000 ? est.banda + dt : 0; if (est.banda > 1) una('b', 'Dentro del rango. Mantenlo ahí.'); if (est.banda >= 20) { cumple('banda'); dice('Potencia estable. Ya puedes iniciar la prueba.'); } }
    if (p.arAgotado && p.ar > 0) una('x', 'El xenón frena el reactor y el regulador no da más. Saca un poco el banco D o el C.');
    if (P < 250 && p.scram === null) return acabar('perdida');
  }
  if (mis.id === 'pozo' && p.scram === null) {
    if (p.arAgotado && p.ar > 0) una('s', 'Regulador agotado. Saca barras si quieres seguir subiendo.');
    if (p.t > 45) una('c', 'El margen que ves es antiguo. Pide un cálculo nuevo a SKALA.');
    est.alto = P >= 690 && orm >= 15 ? est.alto + dt : 0; if (est.alto > 6) { cumple('decide'); return acabar('subio'); }
    if (P < 3) return acabar('muerto'); if (p.t > 240) return acabar('tarde');
  }
  if (mis.id === 'final') { if (p.prueba !== null && p.t - p.prueba > 12) una('h', 'Todo parece tranquilo. En 1986, AZ-5 se pulsó 24 segundos después de este punto.'); if (probado && p.t - p.prueba > 100 && p.scram === null) una('m', 'Sigues sin apagar. El regulador se está agotando.'); }
  if (p.roto) return acabar('roto');
  if (p.scram !== null && p.t - p.scram > 8 && P < 25) { if (mis.id === 'pozo') cumple('decide'); else cumple('apagado'); return acabar('apagado'); }
}
function acabar(como) {
  est.como = como; fase = 'fin'; est.fin = 0; BAN.forEach(b => { b.dir = 0; });
  if (como === 'roto') { document.body.classList.add('fuera'); vista = 'fuera'; mundo.saltar(0); Object.assign(mundo.meta, mundo.BASE, { corte: 130, humo: 1 }); mundo.v.corte = 130; mundo.medir(); son.explosion(); son.zumbido(0, 50); }
}
function resultado() {
  const f = est.como, id = mis.id; let t, x, n = 0, mal = false;
  if (f === 'roto') { mal = true; t = 'Has perdido el reactor'; x = p.scram !== null ? `Pulsaste AZ-5 con ${num(est.ormAZ, 1)} barras de margen. Al bajar todas a la vez, el grafito echó el agua del fondo justo donde estaba la potencia. En ${num(p.t - p.scram, 1)} segundos no quedaba nada que apagar.` : 'El vapor aumentó la potencia, y la potencia, el vapor. El reactor se disparó sin que nadie tocara AZ-5.'; if (id === 'final') x += ' Pista: hay barras que entran por abajo.'; }
  else if (id === 'turno') { if (f === 'perdida') { mal = true; t = 'Se te ha apagado'; x = 'La potencia cayó demasiado y el xenón la hundió. Algo así ocurrió a las 00:28. Baja más despacio y saca barras antes de que se agote el regulador.'; } else if (!est.ok.prueba) { n = 1; t = 'Apagado, sin prueba'; x = 'El reactor está a salvo, pero la prueba queda pendiente. Es justo lo que nadie quiso aquella noche.'; } else { n = est.min >= 15 ? 3 : 2; t = 'Turno superado'; x = est.min >= 15 ? 'Con margen de sobra, AZ-5 hace lo que debe: apagar. Así tenía que haber sido la noche del 25 de abril.' : 'Lo has logrado, aunque en algún momento bajaste de 15 barras de margen.'; } }
  else if (id === 'pozo') {
    if (f === 'apagado') { n = est.ormAZ >= 15 ? 3 : 1; t = n === 3 ? 'La decisión correcta' : 'Por los pelos'; x = n === 3 ? 'Apagaste cuando aún había margen. La prueba se retrasa y no pasa nada más. En 1986 siguieron adelante.' : `Apagaste con ${num(est.ormAZ, 1)} barras, por debajo del límite. Esta vez aguantó.`; }
    else if (f === 'subio') { n = 3; t = 'Contra pronóstico'; x = 'Has llegado a 700 MW sin bajar de 15 barras. Subir deprisa quema el xenón antes de que se acumule. Aquella noche no lo consiguieron.'; }
    else if (f === 'muerto') { n = 2; t = 'El reactor se apaga solo'; x = 'El xenón ha ganado. Habría que esperar alrededor de un día para arrancar de nuevo. Era una derrota aceptable.'; }
    else { mal = est.min < 15; n = 0; t = mal ? 'Has caído en la trampa' : 'Se acabó el tiempo'; x = mal ? `Mantienes ${num(p.P)} MW, pero te quedan ${num(p.orm(), 1)} barras de margen. En 1986 llegaron a la prueba con unos 200 MW y entre 6 y 8 barras. La misión siguiente empieza ahí.` : 'Han pasado cuatro horas y no has llegado a 700 MW ni has apagado.'; }
  } else { const lim530 = est.pico < 530; n = est.ok.prueba ? (lim530 ? 3 : 2) : 1; t = n === 3 ? 'Has cambiado la historia' : 'Sigue en pie'; x = n === 3 ? `Prueba hecha y reactor apagado sin sobresaltos. ${p.usp > .3 ? 'La clave: meter absorbente por abajo, justo donde estaba la potencia.' : 'La clave: no bajar todos los bancos a la vez mientras la potencia era alta.'}` : est.ok.prueba ? `Sobrevive, pero la potencia llegó a ${num(est.pico)} MW. Muy cerca del desastre.` : 'El reactor se salva, pero la prueba no está completa.'; }
  if (n > (guardado[id] || 0)) { guardado[id] = n; try { localStorage.chMandos = JSON.stringify(guardado); } catch { /* sin almacenamiento */ } }
  const c = $('#carta'), h = nodo('h1', mal ? 'mal' : '', t), d = nodo('div', 'datos'), ac = nodo('div', 'acciones'); for (const [a, b] of [['Pico de potencia', num(est.pico) + ' MW'], ['Margen mínimo', num(est.min, 1) + ' barras']]) { const q = nodo('div'); q.append(nodo('b', '', b), a); d.append(q); }
  const i = M.MISIONES.indexOf(mis), sig = M.MISIONES[i + 1], b1 = nodo('button', n && sig ? 'otra' : 'accion', 'Repetir'), b3 = nodo('button', 'otra', 'Misiones'); b1.onclick = () => empezar(mis); b3.onclick = menu; ac.append(b1); if (sig) { const b2 = nodo('button', n ? 'accion' : 'otra', 'Siguiente: ' + sig.n); b2.onclick = () => empezar(sig); n ? ac.prepend(b2) : ac.append(b2); } ac.append(b3);
  c.replaceChildren(h, luces(n), nodo('p', '', x), d, ac); c.querySelector('.luces').style.marginBottom = '16px'; $('#velo').hidden = false; $('#teletipo').replaceChildren(); fase = 'carta'; ac.firstChild.focus({ preventScroll: true });
}
const luces = n => { const l = nodo('span', 'luces'); l.setAttribute('role', 'img'); l.setAttribute('aria-label', `${n} de 3`); for (let i = 0; i < 3; i++) l.append(nodo('i', i < n ? 'on' : '')); return l; };
function menu() {
  fase = 'menu'; p = null; vista = 'menu'; document.body.classList.add('fuera'); mundo?.saltar(0); if (mundo) { Object.assign(mundo.meta, mundo.BASE, { corte: 0, agua: 1 }); mundo.medir(); } son.zumbido(0, 50); $('#teletipo').replaceChildren(); $('#metas').replaceChildren(); $('#hora').textContent = '';
  const c = $('#carta'); c.replaceChildren(nodo('h1', '', 'A los mandos'), nodo('p', '', 'Tres turnos en la sala de control de la Unidad 4. El reactor responde con las mismas ecuaciones que el laboratorio: nada está decidido de antemano.'));
  for (const m of M.MISIONES) { const b = nodo('button', 'mision'); b.type = 'button'; b.append(nodo('b', '', m.n), luces(guardado[m.id] || 0), nodo('small', '', `${m.hora}. ${m.brief}`)); b.onclick = () => empezar(m); c.append(b); }
  const k = nodo('p', 'teclas'); k.append('Mueve las barras arrastrando, con los botones o con el teclado: '); [['Q', 'A'], ['W', 'S'], ['E', 'D'], ['R', 'F'], ['T', 'G']].forEach(([a, b], i) => k.append(nodo('kbd', '', a), ' ', nodo('kbd', '', b), i < 4 ? ', ' : '. ')); k.append('En las dos primeras misiones el xenón va 60 veces más rápido: un segundo equivale a un minuto.'); c.append(k); $('#velo').hidden = false;
}

// ---------------------------------------------------------------- Registrador de papel
const pap = $('#papel').getContext('2d');
function registrar(dt) {
  est.tt += dt; if (est.tt < .25) return; est.tt = 0; est.traza.push([p.P, est.orm]); if (est.traza.length > 210) est.traza.shift();
  const g = pap, W = 440, H = 230, y = v => H - 18 - (Math.log10(Math.max(1, v))) / 4.7 * (H - 30); g.fillStyle = '#efecdc'; g.fillRect(0, 0, W, H); g.lineWidth = 1; g.font = '600 13px "Segoe UI",sans-serif';
  for (const [v, t] of [[10, '10'], [100, '100'], [1000, '1000'], [10000, '10.000']]) { g.strokeStyle = '#a9b8ab'; g.beginPath(); g.moveTo(0, y(v)); g.lineTo(W, y(v)); g.stroke(); g.fillStyle = '#4b5a52'; g.fillText(t + ' MW', 5, y(v) - 4); }
  const n = est.traza.length, x = i => W - 8 - (n - 1 - i) * 2; g.lineWidth = 2.4; g.lineJoin = 'round'; g.strokeStyle = '#1f5fae'; g.beginPath(); est.traza.forEach((q, i) => g.lineTo(x(i), H - 18 - lim(q[1] / 45) * (H - 30))); g.stroke(); g.strokeStyle = '#c4281c'; g.beginPath(); est.traza.forEach((q, i) => g.lineTo(x(i), y(q[0]))); g.stroke();
  g.fillStyle = '#c4281c'; g.fillText('Potencia', 292, 18); g.fillStyle = '#1f5fae'; g.fillText('Margen', 370, 18);
}

// ---------------------------------------------------------------- Bucle
function pintar(t) {
  const V = { P: p.P, rho: lim(p.reactividad(), -9, 9), orm: est.orm, xe: -p.xenonBeta(), v: p.vacio() * 100, q: p.Qn / 1000 };
  for (const r of RELOJES) { const q = r.f ? r.f(V[r.k]) : V[r.k]; r.m += (lim(q, r.a, r.b) - r.m) * .18; r.ag.setAttribute('transform', `rotate(${-68 + 136 * lim((r.m - r.a) / (r.b - r.a))} 60 72)`); r.val.textContent = num(V[r.k], r.d || 0) + ' ' + r.u; }
  const L = { orm: est.orm < 15, ar: p.arAgotado && p.scram === null, per: p.tasa > .05, pot: p.P > (mis.id === 'final' ? 530 : 1760), vap: V.v > 45, pru: p.prueba !== null && !est.ok.prueba }; let al = false; for (const k in LAM) { const pa = LAM[k][1] && !calmado ? Math.sin(t * 9) > -.35 : true; LAM[k].e.classList.toggle('on', L[k] && pa); if (L[k] && (k === 'per' || k === 'pot')) al = true; } if (al) son.alarma(t);
  for (const b of BAN) { const a = b.real / b.max * 100, m = b.meta / b.max * 100; b.x.style.height = a + '%'; b.m.style.top = (b.inf ? 100 - m : p.scram !== null ? 100 : m) + '%'; b.t.textContent = num(b.real, 1) + ' m'; }
  $('#ref').textContent = num(p.ref) + ' MW'; bBom.forEach((b, i) => b.setAttribute('aria-pressed', p.bombas === i + 6)); $('#prueba').disabled = p.prueba !== null || p.scram !== null || mis.id === 'pozo' || mis.id === 'turno' && !est.ok.banda; $('#skala').disabled = !!est.calc || mis.id === 'turno'; $('#skala').textContent = est.calc ? 'Calculando…' : 'Calcular margen';
  const [h, m, s] = mis.reloj, T0 = h * 3600 + m * 60 + s + p.t * mis.ritmo, q = v => String(Math.floor(v)).padStart(2, '0'); $('#hora').textContent = p.prueba !== null && !est.ok.prueba ? `Prueba: ${num(Math.max(0, 36 - (p.t - p.prueba)))} s` : `${q(T0 / 3600 % 24)}:${q(T0 / 60 % 60)}${mis.ritmo === 1 ? ':' + q(T0 % 60) : ''}`;
  son.zumbido(.05 + lim(p.Qr / 60000) * .1, 44 + lim(Math.log10(Math.max(1, p.P)) / 4.5) * 34);
}
let ant = performance.now();
function cuadro(ah) {
  const real = ah - ant, dt = Math.min(.06, real / 1000), t = ah / 1000; ant = ah;
  if (fase === 'juego') { for (const b of BAN) if (b.dir) b.pon(b.meta + b.dir * dt * .55); p.paso(dt); registrar(dt); pintar(t); reglas(dt); }
  else if (fase === 'fin') { est.fin += dt; if (est.como === 'roto') { mundo.meta.te = mundo.v.te = Math.min(8, est.fin * .9); if (est.fin > 8.6) resultado(); } else { if (p) { p.paso(dt); pintar(t); } if (est.fin > 1.6) resultado(); } }
  mundo.seguir(dt); if (vista === 'fuera') mundo.v.corte = 130;
  const [a, b] = VISTA[vista], k = 1 - Math.exp(-dt * (vista === 'fuera' ? 1.9 : 2.6)), f = innerWidth < 820 ? (vista === 'jugar' ? 1.12 : 1.35) : 1; aux.set(...a).sub(new T.Vector3(...b)).multiplyScalar(f).add(new T.Vector3(...b)); if (!calmado) { aux.x += Math.sin(t * .17) * (vista === 'jugar' ? 1.6 : 7); aux.y += Math.sin(t * .13) * .7; } pos.lerp(aux, k); ojo.lerp(aux.set(...b), k); mundo.cam.position.copy(pos); const te = mundo.destello; if (!calmado && te > .03) mundo.cam.position.x += Math.sin(t * 73) * te * .8; mundo.cam.lookAt(ojo);
  if (fase === 'juego' && !calmado && p.P > 1500 && mis.id === 'final') { mundo.cam.position.x += Math.sin(t * 61) * Math.min(.3, p.P / 60000); }
  mundo.aplicar(t, dt); mundo.render(dt, real); requestAnimationFrame(cuadro);
}
if (mundo) { menu(); addEventListener('resize', () => mundo.medir()); mundo.medir(); Object.assign(mundo.v, mundo.meta); requestAnimationFrame(cuadro); if (location.hostname === 'localhost') window.__j = { get p() { return p; }, get est() { return est; }, get fase() { return fase; }, empezar, M, info: mundo.info, BAN }; }
