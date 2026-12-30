// Ejecutar con:  node --test
const { test } = require('node:test');
const assert = require('node:assert');
const F = require('../js/fisica.js');
const cerca = (v, a, b, m) => assert.ok(v >= a && v <= b, `${m}: ${v} fuera de [${a}, ${b}]`);

test('a potencia nominal la calidad de salida ronda el 14,5 % publicado', () =>
  cerca(F.balance(3200, 48000, 75).x, 0.13, 0.18, 'calidad'));
test('sin perturbación, 200 MW se mantienen estables', () => {
  const r = F.simular({ prueba: false, tAZ5: null, tMax: 30 });
  cerca(r.serie.at(-1).P, 199, 201, 'potencia');
});
test('efecto AZ-5: positivo con xenón, negativo sin él (EPJ-N: +396 / -344 pcm)', () => {
  cerca(F.reactividadBarras(1.2), 330, 460, 'con xenón');
  cerca(F.reactividadBarras(1.4, { xenon: 0 }), -450, -150, 'sin xenón');
});
test('caso histórico: alarma y destrucción cerca de lo registrado', () => {
  const r = F.simular({});
  assert.equal(r.fin, 'destruccion');
  cerca(r.t530 - 36, 1, 4, 'cruce de 530 MW');
  cerca(r.tFin - 36, 6, 10, 'daño');
});
test('ORM 30 o barras nuevas: el AZ-5 apaga el reactor', () => {
  for (const o of [{ orm: 30 }, { disenoNuevo: true }]) {
    const r = F.simular(o); assert.equal(r.fin, 'parado'); assert.ok(r.pico < 530);
  }
});
test('sin AZ-5 el resultado depende del agua de entrada', () => {
  assert.equal(F.simular({ tAZ5: null }).fin, 'tiempo');
  assert.equal(F.simular({ tAZ5: null, calent: 0.6 }).fin, 'destruccion');
});
test('converge al reducir el paso a la mitad', () => {
  const a = F.simular({}), b = F.simular({ fdt: 0.5 });
  assert.ok(Math.abs(a.tFin - b.tFin) < 0.15, `${a.tFin} vs ${b.tFin}`);
  assert.ok(Math.abs(a.pico / b.pico - 1) < 0.1, `${a.pico} vs ${b.pico}`);
});
test('el xenón culmina en la mañana del 25, cuando el ORM fue mínimo', () => {
  const D = require('../js/datos.js'); const x = F.xenon(D.historia, 25.4);
  const m = x.reduce((a, b) => b.rho < a.rho ? b : a); cerca(m.t, 5, 12, 'hora del máximo');
});

// ---- Reactor en tiempo real del juego
const Planta = require('../js/planta.js'), M = require('../js/misiones.js');
const jugar = (p, seg, f) => { let mx = 0; for (let t = 0; t < seg && !p.roto; t += .1) { f(p, t); p.paso(.1); mx = Math.max(mx, p.P); } return mx; };
test('juego: AZ-5 a los 36 s destruye el reactor, como en el modelo histórico', () => {
  const p = new Planta(M.MISIONES[2].planta); jugar(p, 60, (p, t) => { if (t < .05) p.empezarPrueba(); if (t >= 36) p.az5(); });
  assert.ok(p.roto); cerca(p.t - 36, 6, 9, 'segundos hasta el daño');
});
test('juego: con las barras inferiores antes de AZ-5 se puede ganar', () => {
  const p = new Planta(M.MISIONES[2].planta), mx = jugar(p, 70, (p, t) => { if (t < .05) p.empezarPrueba(); if (t > 36.2) p.uspM = 3.5; if (t > 38.2) p.az5(); });
  assert.ok(!p.roto && mx < 530 && p.P < 20, `${p.roto} ${mx} ${p.P}`);
});
test('juego: subir a 200 MW con xenón deja el margen por debajo de 15 barras', () => {
  const p = new Planta(M.MISIONES[1].planta);
  jugar(p, 210, (p, t) => { p.ref = Math.min(200, 30 + t * 3); if (p.ar > .2 * .0048) { const b = [...p.b].reverse().find(b => b.x > .02); if (b && Math.abs(b.m - b.x) < .01) b.m = Math.max(0, b.x - .15); } });
  cerca(p.P, 150, 250, 'potencia'); cerca(p.orm(), 5, 12, 'ORM');
});
