/* La Unidad 4 intacta.
   Medidas tomadas de las secciones A-A' y B-B' del informe GRS-121 (fig. 1-8), con la escala fijada por las cotas +71,5 y +35,5
   y comprobada con los 21 m de luz de la máquina de recarga. Salas y cotas: IBRAE, fig. 2.10 y 2.16 (rejilla de 6 m; reactor en el eje 47, fila Л).
   Lo que no aparece en esos planos (equipos pequeños, trazado fino de tuberías) es aproximado. */
import * as T from 'three';
import { Lote, mat, tapa, azar, lienzo, corte } from './base.js';
import { salaDeControl } from './mando.js';

export const Z0 = -36, Z1 = 25.5;                       // bloque del reactor 4: este (junta con el auxiliar) y oeste
export const HX = 13.4, HE = -43.2, HO = 15.6;          // sala central 914/2: semiancho, pared este, pared oeste
export const BOMBAS = [-9, -3, 3, 9], SEP = [16.4, 22.4];

/* Recorrido real del agua: separador → bajantes → colector de aspiración → bomba → colector de impulsión → РГК → reactor → separador. */
export const circuito = (s, z) => ({
  bajada: [[s * 16.4, 38.4, z], [s * 17, 32.2, z], [s * 20.5, 31.2, z], [s * 23.7, 30.4, z], [s * 24.2, 20.1, z], [s * 24.3, 8, z], [s * 26.5, 7, z], [s * 32.8, 7, z], [s * 32.8, 8.8, z]],
  impulsion: [[s * 32.8, 9.7, z], [s * 28.5, 9.8, z], [s * 23.6, 9.8, z], [s * 22.8, 13.1, z], [s * 22.6, 18, z], [s * 20, 18.4, z], [s * 14.4, 18.2, z], [s * 13.8, 15.2, z * .9], [s * 6, 14.8, z * .4], [s * 3.6, 15.4, z * .22], [s * 3.6, 18, z * .2]],
  nucleo: [[s * 3.6, 18, z * .2], [s * 3.6, 27, z * .2], [s * 3.6, 31.6, z * .2]],
  subida: [[s * 3.6, 31.6, z * .2], [s * 5, 33, z * .3], [s * 13, 33.2, z * .85], [s * 15.4, 34, z], [s * 15.5, 39.4, z]]
});
export const vapor = (z) => [[16.4, 43.4, z], [22.4, 43.8, z], [30, 44.6, z], [42, 44.6, z], [44.6, 42.6, z], [45, 29.5, z], [47, 23, z], [56.4, 22, z], [57.6, 20, z], [57.8, 8.6, z], [59, 6.2, z], [74, 5.6, z * .5 - 10], [81, 6.4, z * .1 - 19], [82.6, 12.6, z * .1 - 19.5]];

export function crearEdificio() {
  const chimenea = new Lote(), comun = new Lote(), antes = new Lote(), lejos = new Lote(), H = 'hormigon', I = 'interior', O = 'hormigonOsc', C = comun;
  const curva = (L, m, pts, r, n = 16, k = 5) => L.geo(m, new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p => new T.Vector3(...p)), false, 'catmullrom', .12), n, r, k));
  const aro = (L, m, x, y, z, r, g, eje) => { const q = new T.TorusGeometry(r, g, 6, 28); if (eje === 'y') q.rotateX(Math.PI / 2); if (eje === 'x') q.rotateY(Math.PI / 2); return L.geo(m, q.translate(x, y, z)); };
  const cupula = (L, m, x, y, z, r, h = r) => L.geo(m, new T.SphereGeometry(r, 24, 10, 0, 7, 0, Math.PI / 2).scale(1, h / r, 1).translate(x, y, z));
  const cilX = (L, m, x0, x1, y, z, r, k = 14) => L.geo(m, new T.CylinderGeometry(r, r, x1 - x0, k).rotateZ(Math.PI / 2).translate((x0 + x1) / 2, y, z));
  /* Depósito horizontal con fondos abombados */
  const depZ = (L, m, x, y, z0, z1, r) => { L.cilZ(m, x, y, z0, z1, r, 32); for (const [z, d] of [[z0, -1], [z1, 1]]) L.geo(m, new T.SphereGeometry(r, 28, 8, 0, 7, 0, Math.PI / 2).scale(1, .45, 1).rotateX(d * Math.PI / 2).translate(x, y, z)); };
  const depY = (L, m, x, y0, y1, z, r, k = 24) => { L.cil(m, x, y0, y1, z, r, k); cupula(L, m, x, y1, z, r, r * .5); };
  const baranda = (L, x0, x1, y, z0, z1) => { L.viga('ocre', [x0, y + 1.1, z0], [x1, y + 1.1, z1], .07).viga('ocre', [x0, y + .55, z0], [x1, y + .55, z1], .05); const n = Math.max(2, Math.round(Math.hypot(x1 - x0, z1 - z0) / 2.4)); for (let i = 0; i <= n; i++) { const t = i / n, x = x0 + (x1 - x0) * t, z = z0 + (z1 - z0) * t; L.viga('ocre', [x, y, z], [x, y + 1.1, z], .06); } };
  const valvula = (L, x, y, z, r) => { L.geo('azul', new T.SphereGeometry(r * 1.5, 14, 10).translate(x, y, z)).cil('azul', x, y + r, y + r * 3.4, z, r * .5, 10); aro(L, 'rojo', x, y + r * 3.5, z, r * 1.1, r * .13, 'y'); };
  const motor = (L, m, x, y, z, l, r) => { L.cilZ(m, x, y, z - l / 2, z + l / 2, r, 18).cilZ('aceroOsc', x, y, z - l / 2 - .3, z + l / 2 + .3, r * .55, 12).caja('aceroOsc', x - r, x + r, y - r - .3, y - r * .6, z - l / 2, z + l / 2, false); for (let i = 1; i < 6; i++) aro(L, m, x, y, z - l / 2 + l * i / 6, r * 1.02, r * .06); };
  const luz = (L, x, y, z, a = 1.3) => L.caja('luz', x - a, x + a, y - .14, y, z - .1, z + .1, false);
  const puerta = (L, x, y, z) => L.caja('verde', x - .1, x + .1, y, y + 2.2, z, z + 1.1, false);

  // =========================================================== 1. Bloque del reactor
  C.caja(O, -37, 43.4, -5, -.65, Z0, Z1);
  // Piscina-barboteador (012/7 y 012/15), corredor de distribución de vapor (210/5-7) y losa de +9
  C.caja(I, -36.6, 36.6, 2, 2.4, Z0, Z1).caja(I, -36.6, 36.6, 5.6, 6.1, Z0, Z1).caja(I, -21.6, 21.6, 8.7, 9.2, Z0, Z1);
  for (let x = -36; x <= 36; x += 3) C.caja(I, x - .15, x + .15, -.65, 2, -12, 12, false).caja(I, x - .15, x + .15, 2.4, 5.6, -12, 12, false);
  for (const z of [-12.3, 12.3]) C.caja(I, -36.6, 36.6, -.65, 8.7, z - .3, z + .3);
  C.caja('agua', -36.5, 36.5, -.64, .6, -11.9, 11.9, false).caja('agua', -36.5, 36.5, 2.41, 3.5, -11.9, 11.9, false);
  for (let x = -34.5; x < 36; x += 3) for (const z of [-10, -7.2, -4.4, -1.6, 4, 9]) { if (x > 21 && x < 26) continue; const bajo = Math.round((x + 34.5) / 3 + z) % 2 === 0; C.cil('acero', x, bajo ? .1 : 2.9, 6.7, z, .17, 8); aro(C, 'aceroOsc', x, 6.7, z, .2, .05, 'y'); }
  for (const x of [-7.5, -3.4, 5.6, 9]) for (const z of [-3.2, 3.4]) { C.cil('azul', x, 7.6, 8.7, z, .62, 16).cil('aceroOsc', x, 7.3, 7.6, z, .85, 16); }   // válvulas de descarga de vapor

  for (const s of [-1, 1]) {
    const X = (a, b) => s > 0 ? [a, b] : [-b, -a], L = s > 0 ? C : antes;                      // el ala de bombas norte no sobrevivió
    // Foso 504/2: 21,6 m de lado y paredes de 2 m, con los pasos de tuberías
    for (const [a, b] of [[9.2, 12.8], [17.4, 30.4]]) C.caja(I, ...X(10.8, 13.1), a, b, -13, 13);
    C.caja(I, ...X(11.4, 13.1), 9.2, 34.7, Z0, -13).caja(I, ...X(11.4, 13.1), 9.2, 34.7, 13, 17);
    // 304, 404 (tuberías inferiores) y 617/706 (válvulas y caudalímetros)
    C.caja(I, ...X(20.8, 21.6), 8.7, 30.4, -24, 17).caja(I, ...X(13.1, 21.2), 12.4, 12.9, -24, 17).caja(I, ...X(13.1, 21.2), 19.8, 20.4, -24, 17).caja(I, ...X(13.1, 21.2), 24.9, 25.3, -24, 17).caja(I, ...X(13.1, 21.6), 29.6, 30.4, Z0, Z1);
    C.caja(I, ...X(13.1, 21.2), 9.2, 30, -24.6, -24);
    // 403: pozo de bajantes; 217/2 en su fondo
    C.caja(I, ...X(25.4, 26.6), -.65, 30.4, Z0, 17); (s > 0 ? C : antes).caja(I, ...X(25.4, 26.6), 30.4, 48.6, Z0, 17);
    C.caja(I, ...X(21.6, 24.9), 8.7, 9.2, Z0, -15).caja(I, ...X(21.6, 24.9), 8.7, 9.2, -8.4, -5.4); if (s > 0) for (const z of [-27, -15.2]) C.caja(I, 21.7, 25.3, 6.1, 8.7, z - .2, z + .2);
    // 804: sala de los separadores
    antes.caja(I, ...X(11.4, 12.9), 34.7, 54, -26, 17); C.caja(I, ...X(11.4, 12.9), 34.7, 54, HE, -26);
    C.caja(I, ...X(13.1, 25.4), 30.4, 48.6, -24.6, -23.8);
    // 208 (tanques de las bombas), 402 (motores), 805 y 915 (ventilación)
    C.caja(I, ...X(26.6, 36.6), 11.2, 11.8, Z0, Z1); L.caja(I, ...X(26.6, 36.6), 30, 30.6, Z0, Z1).caja(I, ...X(26.6, 36.6), 34.5, 35, Z0, Z1).caja(I, ...X(26.6, 36.6), 42.4, 42.9, Z0, Z1);
    L.caja(I, ...X(26.6, 36.6), 6.1, 30, -20.4, -19.8);

    // ---- Barabán-separadores: 4 en total, 31 m, 2,6 m de diámetro interior, eje a +39,5
    for (const [k, x] of SEP.entries()) {
      depZ(C, 'aluminio', s * x, 39.5, -15, 15, 1.42);
      for (let z = -14; z <= 14.1; z += 4) { aro(C, 'aceroOsc', s * x, 39.5, z, 1.45, .07); C.caja('aceroOsc', s * x - 1.2, s * x + 1.2, 37.3, 38.1, z - .22, z + .22, false).caja('aceroOsc', s * x - .18, s * x + .18, 30.4, 37.4, z - .18, z + .18, false); }
      C.cilZ('blanco', s * (x + .4), 43.4, -15, 15, .32, 14); for (let i = 0; i < 14; i++) { const z = -13.6 + i * 2.1; curva(C, 'blanco', [[s * x, 40.8, z], [s * x, 42.6, z], [s * (x + .4), 43.4, z]], .13, 8, 6); }   // colector de vapor
      C.cilZ('acero', s * (x - 1.9), 41.2, -15, 15, .2, 10); for (let i = 0; i < 8; i++) cilX(C, 'acero', s * x - (s > 0 ? 1.9 : 0), s * x + (s > 0 ? 0 : 1.9), 41.2 - .3, -12.6 + i * 3.6, .09, 6);          // agua de alimentación
      for (let i = 0; i < 12; i++) { const z = -13.75 + i * 2.5; curva(C, 'acero', k ? [[s * x, 38.2, z], [s * 22.9, 34, z], [s * 23.8, 30, z], [s * 24.4, 20.4, z]] : [[s * x, 38.2, z + .6], [s * 16.9, 32.4, z + .6], [s * 20.5, 31.3, z + .6], [s * 23.1, 30.6, z + .6], [s * 23.6, 28, z + .6], [s * 24, 20.4, z + .6]], .17, 18, 7); }   // 12 bajantes por separador
      baranda(C, s * (x + 1.9), s * (x + 1.9), 36.6, -15, 15);
    }
    for (let i = 0; i < 6; i++) { const z = -12.5 + i * 5; cilX(C, 'aluminio', ...X(17.6, 21.2), 40.2, z, .2, 10); cilX(C, 'aluminio', ...X(17.6, 21.2), 38.7, z, .16, 10); }   // puentes de vapor y de agua
    // ---- ПВК: tubos de agua y vapor (76 mm), en dos filas por separador
    for (let i = 0; i < 176; i++) { const f = i % 4, z = -14.6 + (i >> 2) * .678 + f * .1, q = z / 15 * 6.3, x0 = Math.sqrt(Math.max(2, 46 - q * q)) * azar(.12, 1), h = 31.2 + (i * 7 % 12) * .25, xs = SEP[f >> 1] + (f & 1 ? .95 : -.95); curva(C, i % 5 ? 'acero' : 'blanco', [[s * x0, 31, q], [s * x0, h, q], [s * 11, h, z * .86], [s * xs, h + .1, z], [s * xs, h + 1.4, z], [s * xs, 38.7, z]], .07, 15, 4); }
    // ---- Colectores: aspiración (Ø 1.020), impulsión (Ø 1.040) y 22 РГК (Ø 325) por lado
    depZ(C, 'aluminio', s * 24.2, 20.1, -15, 15, .52); depZ(C, 'aluminio', s * 22.8, 13.1, -15, 15, .52);
    for (let i = 0; i < 22; i++) {
      const z = -13.9 + i * 1.32; curva(C, 'aluminio', [[s * 22.7, 13.5, z], [s * 22.5, 17.8, z], [s * 21.6, 18.4, z], [s * 14, 18.4, z]], .17, 14, 8); if (i % 2 === 0) valvula(C, s * 20.4, 18.4, z, .2);
      for (let k = 0; k < 6; k++) { const x = 14.4 + k * .95, h = 13.7 + (i * 5 + k * 3) % 9 * .32, q = z / 15 * 6, xr = Math.sqrt(Math.max(1, 42 - q * q)) * ((k + azar(.1, .9)) / 6); curva(C, 'acero', [[s * x, 18.3, z], [s * x, h, z], [s * 11, h, z * .86], [s * xr, h + .2, q], [s * xr, 16.6, q]], .055, 13, 4); }
    }
    for (let z = -13; z <= 14; z += 2.7) for (let k = 0; k < 5; k++) { C.cil('azul', s * (14.6 + k * 1.3), 20.4, 21.3, z, .1, 6); aro(C, 'rojo', s * (14.6 + k * 1.3), 21.35, z, .2, .035, 'y'); }        // mandos de los reguladores de caudal
    for (let i = 0; i < 9; i++) { C.caja(i % 3 ? 'blanco' : 'verde', ...X(19.2, 20.2), 25.3, 27.5, -22.5 + i * 2.2, -20.7 + i * 2.2, false); }                                                    // paneles «Tibr» y «Skala», 706

    // ---- Bombas principales ЦВН-8, con válvula de retención y compuerta en la impulsión
    for (const z of BOMBAS) {
      const x = s * 32.8;
      L.geo('aluminio', new T.SphereGeometry(1.35, 26, 16).scale(1, 1.05, 1).translate(x, 9.7, z)).cil('acero', x, 11, 11.9, z, 1.15, 24).cil('aceroOsc', x, 11.8, 12.25, z, 1.75, 28);
      for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8; L.cil('acero', x + Math.cos(a) * 1.52, 12.25, 12.5, z + Math.sin(a) * 1.52, .09, 6); }
      L.cil('ocre', x, 12.25, 14.2, z, 1.25, 26, 1.02).cil('ocre', x, 14.2, 18.9, z, 1.28, 30).cil('aceroOsc', x, 18.9, 19.3, z, 1.45, 28).cil('ocre', x, 19.3, 20.1, z, .8, 20, .6).cil('acero', x, 20.1, 20.7, z, .22, 10);
      for (const y of [14.5, 16.5, 18.5]) { L.cil('ocre', x, y - .32, y + .32, z, 1.58, 30); aro(L, 'aceroOsc', x, y, z, 1.6, .05, 'y'); }
      for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; L.caja('ocre', x + Math.cos(a) * 1.36 - .09, x + Math.cos(a) * 1.36 + .09, 14.2, 18.9, z + Math.sin(a) * 1.36 - .09, z + Math.sin(a) * 1.36 + .09, false); }
      L.caja('aceroOsc', x - s * 2.3 - .35, x - s * 2.3 + .35, 14.4, 15.6, z - .5, z + .5, false); for (const q of [-.6, .6]) curva(L, 'azul', [[x + q, 13.2, z + 1.2], [x + q, 13, z + 2.3], [x + q + s * 2.4, 12.6, z + 2.4]], .07, 8, 6);
      const c = circuito(s, z); curva(L, 'aluminio', c.bajada.slice(4), .43, 26, 14); curva(L, 'aluminio', c.impulsion.slice(0, 4), .42, 24, 14); valvula(L, s * 28.6, 9.8, z, .52); L.cil('acero', s * 30.2, 9.2, 10.4, z, .62, 14); valvula(L, s * 28.4, 7, z, .5);
      L.geo('acero', new T.RingGeometry(1.8, 2.55, 28).rotateX(-Math.PI / 2).translate(x, 15.4, z)); aro(L, 'ocre', x, 16.5, z, 2.55, .045, 'y'); aro(L, 'ocre', x, 15.95, z, 2.55, .035, 'y'); for (let i = 0; i < 10; i++) { const a = i * .628; L.viga('ocre', [x + 2.55 * Math.cos(a), 11.8, z + 2.55 * Math.sin(a)], [x + 2.55 * Math.cos(a), 16.5, z + 2.55 * Math.sin(a)], .06); }
      L.caja('aceroOsc', x - 1.7, x + 1.7, 6.1, 6.6, z - 1.7, z + 1.7, false); for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) L.viga('aceroOsc', [x + a * 1.5, 6.6, z + b * 1.5], [x + a * 1.1, 9.2, z + b * 1.1], .22);
    }
    // grúa de la sala de bombas
    L.caja('ocre', ...X(27.2, 36), 26.2, 27.3, -10.6, -9.9, false).caja('ocre', ...X(27.2, 36), 26.2, 27.3, -8.1, -7.4, false).caja('aceroOsc', ...X(30.2, 33), 27.3, 28.3, -10.4, -7.6, false).cil('acero', s * 31.6, 23.4, 27.3, -9, .05, 6).cil('aceroOsc', s * 31.6, 22.9, 23.4, -9, .24, 10); for (const x of [27, 36.2]) L.caja('aceroOsc', ...X(x - .2, x + .2), 25.4, 26, Z0, Z1, false);
    // ventiladores de 805 y 915
    for (let i = 0; i < 6; i++) { const z = -32 + i * 5.4; L.geo('verde', new T.TorusGeometry(1.15, .55, 10, 22).rotateY(Math.PI / 2).translate(s * 31, 37, z)).caja('verde', s * 31 - .5, s * 31 + .5, 38, 39.6, z - 1.4, z - .2, false); motor(L, 'ocre', s * 33.6, 36.3, z, 1.5, .55); L.caja('acero', ...X(27.2, 30), 39.6, 41.4, z - 1.2, z + .4, false).caja('acero', ...X(28, 35.6), 32.2, 33.8, z - .7, z + .7, false); }
    L.caja('acero', ...X(27.4, 29), 44, 46, Z0 + 1, Z1 - 1, false).caja('acero', ...X(33.6, 35.6), 44, 46.4, Z0 + 1, Z1 - 1, false);
    for (const z of [-32, -24, -16, -8, -1.5, 6, 14, 21]) { for (const [x, y] of [[31.6, 29.9], [31.6, 11.1], [31.6, 34.4], [31.6, 42.3]]) luz(L, s * x, y, z); for (const [x, y] of [[17, 19.7], [17, 29.5], [17, 12.3], [19.4, 48.4], [12.7, 34.6]]) if (z > -24 && z < 17) luz(C, s * x, y, z, 1); }
    for (const y of [11.8, 30.6, 35, 42.9]) baranda(L, s * 27.2, s * 27.2, y, Z0 + 1, Z1 - 1); for (let z = -33; z < 20; z += 7) { puerta(L, s * 26.7, 11.8, z); puerta(C, s * 21.7, 20.4, Math.max(z, -22)); puerta(L, s * 26.7, 35, z); }
    for (const y of [10.7, 29.4]) L.caja('aceroOsc', ...X(35, 35.8), y - .2, y, Z0, Z1, false); curva(L, 'azul', [[s * 27.4, 24, Z0], [s * 27.4, 24, Z1]], .16, 2, 8); curva(L, 'rojo', [[s * 27.4, 23.2, Z0], [s * 27.4, 23.2, Z1]], .1, 2, 8);
  }
  // Pared este y oeste del foso, y salas hacia el oeste (ejes 49-51)
  C.caja(I, -13.1, 13.1, 9.2, 34.7, -15, -12.8).caja(I, -13.1, 13.1, 9.2, 34.7, 12.8, 15);
  for (const y of [13, 17.6, 22, 26.4, 30, 34.4, 39, 43.6]) C.caja(I, -36.6, 36.6, y, y + .4, 17, Z1);
  C.caja(I, -36.6, 36.6, -.65, 48.6, 16.8, 17.3); for (const x of [-26, -13, 0, 13, 26]) C.caja(I, x - .2, x + .2, -.65, 48.6, 17.3, Z1);

  // =========================================================== 2. Sala central 914/2
  const S0 = 34.7, S1 = 35.5;
  for (const s of [-1, 1]) C.caja(I, s > 0 ? 9.2 : -11.4, s > 0 ? 11.4 : -9.2, S0, S1, -12, 9.2);
  C.caja(I, -11.4, 11.4, S0, S1, 9.2, HO).caja(I, -11.4, 11.4, S0, S1, -12.6, -9.2).caja(I, -11.4, 11.4, S0, S1, -26.4, -21).caja(I, -11.4, 11.4, S0, S1, HE, -30.4).caja(I, 3, 11.4, S0, S1, -30.4, -26.4).caja(I, -11.4, -3, S0, S1, -30.4, -26.4);
  // Piscinas de combustible gastado 505/3 (sur) y 505/4 (norte)
  for (const [x0, x1] of [[.7, 10.8], [-10.8, -.7]]) {
    C.caja(I, x0, x1, 17.4, 18.2, -21, -12.8).caja(I, x0 - .5, x0, 17.4, S1, -21, -12.8).caja(I, x1, x1 + .5, 17.4, S1, -21, -12.8).caja(I, x0, x1, 17.4, S1, -21.5, -21).caja('agua', x0, x1, 18.2, 34.3, -20.9, -15.1, false);
    for (let x = x0 + .7; x < x1 - .3; x += .75) for (let z = -20.4; z < -15.2; z += .9) { if (azar() < .16) continue; C.caja('aluminio', x - .11, x + .11, 20, 28.2, z - .11, z + .11, false); C.viga('aceroOsc', [x, 28.2, z], [x, 35, z], .035); }
    for (let z = -20.4; z < -15.2; z += .9) C.caja('acero', x0, x1, 35, 35.16, z - .1, z + .1, false); for (let x = x0 + .4; x < x1; x += 1.7) if (azar() < .6) C.caja('verde', x - .8, x + .8, 35.5, 35.66, -20.9, -15.2, false);
  }
  C.caja(I, -3.4, -3, 11, S0, -30.4, -26.4).caja(I, 3, 3.4, 11, S0, -30.4, -26.4).caja(I, -3.4, 3.4, 9.2, 11, -30.4, -26.4); C.cil('blanco', 0, 11, 16.4, -28.4, 1.25, 26); cupula(C, 'blanco', 0, 16.4, -28.4, 1.25, .5); for (const y of [12, 13.4, 14.8]) aro(C, 'aceroOsc', 0, y, -28.4, 1.3, .1, 'y');   // pozo del contenedor de transporte
  // Resto de plantas bajo la sala (ejes 41-44)
  for (const y of [13, 17.4, 21.8, 26.2, 30.6]) C.caja(I, -11.4, 11.4, y, y + .4, HE + 7, -31).caja(I, -36.6, -13.1, y, y + .4, Z0, -25).caja(I, 13.1, 25.4, y, y + .4, Z0, -25);
  for (let i = 0; i < 7; i++) { motor(C, i % 2 ? 'verde' : 'azul', -9 + i * 3, 10.4, -33.6, 2.2, .7); }
  // Puesto de combustible nuevo, colgado en la pared este (503/2 y pasarelas)
  for (const y of [40, 44.5, 49, 53.5]) { antes.caja('acero', -8, 8, y, y + .2, -42.7, -40.6, false); baranda(antes, -8, 8, y + .2, -40.6, -40.6); }
  for (let i = 0; i < 40; i++) antes.caja(i % 4 ? 'aluminio' : 'acero', -7.6 + i * .39 - .07, -7.6 + i * .39 + .07, 41, 55, -42 + (i % 2) * .5, -41.86 + (i % 2) * .5, false);
  // Rieles, pasarelas y celosías
  for (const s of [-1, 1]) { antes.caja('acero', s * 10.9 - .5, s * 10.9 + .5, 45, 45.7, HE + .4, HO - .2, false).caja('aceroOsc', s * 12.6 - .5, s * 12.6 + .5, 61.6, 62.4, HE + .4, HO - .2, false); for (const y of [41.6, 53.4, 57]) { antes.caja('acero', s * 11 - .7, s * 11 + .4, y - .12, y, HE + .4, HO - .2, false); baranda(antes, s * 10.4, s * 10.4, y, HE + 1, HO - .4); } for (let z = HE + 1; z < HO; z += 6) antes.caja('aceroOsc', s * 12.9 - .3, s * 12.9 + .3, 54, 67.6, z - .3, z + .3, false); }
  for (let z = HE + 1; z < HO; z += 6) { antes.viga('aceroOsc', [-13, 67.6, z], [13, 67.6, z], .36).viga('aceroOsc', [-13, 70.4, z], [13, 70.4, z], .36); for (let i = 0; i < 8; i++) { const a = -13 + i * 3.25; antes.viga('aceroOsc', [a, i % 2 ? 70.4 : 67.6, z], [a + 3.25, i % 2 ? 67.6 : 70.4, z], .2); } }
  for (const x of [-9, -3, 3, 9]) antes.viga('aceroOsc', [x, 67.6, HE], [x, 67.6, HO], .2);
  for (let z = HE + 4; z < HO; z += 6) for (const s of [-1, 1]) { antes.caja('luz', s * 12.3 - .1, s * 12.3 + .1, 59.4, 59.7, z - 1.5, z + 1.5, false).caja('luz', s * 11.2 - .1, s * 11.2 + .1, 44.2, 44.45, z - 1.5, z + 1.5, false); }
  baranda(antes, -10.6, 10.6, 35.5, -12.4, -12.4); baranda(antes, -10.6, 10.6, 35.5, -21.7, -21.7);

  // ---- РЗМ, máquina de recarga: puente de 21 m, carro, contenedor blindado y torre del «skafandr»
  { const L = antes, z = -5.2;
    for (const d of [-3.1, 3.1]) { L.caja('naranja', -10.6, 10.6, 46, 48.2, z + d - .6, z + d + .6); L.caja('acero', -10.6, 10.6, 48.2, 48.35, z + d - .15, z + d + .15, false); baranda(L, -10.6, 10.6, 48.2, z + d * 1.18, z + d * 1.18); }
    for (const s of [-1, 1]) { L.caja('naranja', s * 10.6 - .6, s * 10.6 + .6, 45.9, 47.4, z - 4.6, z + 4.6); for (const d of [-3.8, 3.8]) L.geo('aceroOsc', new T.CylinderGeometry(.45, .45, .3, 18).rotateZ(Math.PI / 2).translate(s * 10.9, 46, z + d)); }
    L.caja('naranja', -3.6, 3.6, 48.6, 50, z - 3.6, z + 3.6); for (const s of [-1, 1]) for (const d of [-3.1, 3.1]) L.geo('aceroOsc', new T.CylinderGeometry(.4, .4, .3, 16).rotateX(Math.PI / 2).translate(s * 2.8, 48.7, z + d));
    L.cil('blanco', 0, 38.4, 48.6, z, 1.55, 34).cil('acero', 0, 37.4, 38.4, z, 1.1, 28, 1.5).cil('aceroOsc', 0, 36.2, 37.4, z, .5, 20); for (const y of [39.4, 42, 44.6, 47]) aro(L, 'aceroOsc', 0, y, z, 1.58, .1, 'y'); L.caja('blanco', 1.5, 2.5, 38.8, 44, z - .5, z + .5, false).cil('acero', -1.9, 39, 48, z + .3, .28, 12);
    for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { L.viga('naranja', [a * 1.9, 50, z + b * 1.9], [a * 1.9, 60.6, z + b * 1.9], .26); for (let y = 50; y < 60; y += 3.5) { const [c, d] = a * b > 0 ? [-a, b] : [a, -b]; L.viga('naranja', [a * 1.9, y, z + b * 1.9], [c * 1.9, y + 3.5, z + d * 1.9], .13); } }
    for (const y of [53.5, 57, 60.5]) { L.caja('acero', -2.7, 2.7, y, y + .15, z - 2.7, z + 2.7, false); for (const s of [-1, 1]) { baranda(L, s * 2.7, s * 2.7, y, z - 2.7, z + 2.7); baranda(L, -2.7, 2.7, y, z + s * 2.7, z + s * 2.7); } }
    L.cil('aluminio', 0, 50, 59.6, z, .75, 24).cil('verde', 0, 60.6, 61.4, z, 1, 20); motor(L, 'verde', 1.7, 61.3, z, 1.7, .5); motor(L, 'azul', -2.6, 50.7, z - 1.8, 1.6, .5); L.caja('verde', 2.2, 3.4, 50, 52.2, z - 3, z - .6, false).caja('blanco', -3.5, -2.3, 50, 51.8, z + .6, z + 3, false);
    // Grúa puente de 50/10 t
    const g = -25; for (const d of [-2.4, 2.4]) L.caja('ocre', -12.4, 12.4, 62.9, 65, g + d - .5, g + d + .5); for (const s of [-1, 1]) L.caja('ocre', s * 12.2 - .5, s * 12.2 + .5, 62.4, 63.4, g - 3.6, g + 3.6); L.caja('aceroOsc', -3, 1.6, 65, 65.7, g - 2.8, g + 2.8).caja('ocre', -2.4, .4, 65.7, 67, g - 1.6, g + 1.4, false); motor(L, 'verde', 1, 66.3, g, 2, .55); for (const d of [-.4, .4]) L.cil('acero', -1 + d, 55, 65, g, .05, 6); L.caja('ocre', -1.7, -.3, 54, 55.4, g - .4, g + .4, false); aro(L, 'aceroOsc', -1, 53.4, g, .5, .13); L.caja('blanco', 8.4, 10.8, 60, 62.6, g - 3.4, g - 1.2, false); }

  // =========================================================== 3. Galería sur y edificio de desaireadores (filas Б-В)
  for (const y of [5.4, 9.6, 15.8, 24.2, 30, 34.5, 42.4]) C.caja(I, 37.2, 43, y - .4, y, Z0, Z1); C.caja(H, 42.8, 43.4, -.65, 48.6, Z0, Z1).caja(I, 36.6, 37.3, -.65, 48.6, Z0, Z1);
  for (let z = -33; z < 24; z += 6) { C.caja('luzFria', 39.8, 40.6, 15.2, 15.3, z - .12, z + .12, false); puerta(C, 42.75, 9.6, z + 2); } C.caja('linoleo', 37.4, 42.7, 9.6, 9.64, Z0, Z1, false).caja('blanco', 37.3, 37.38, 9.6, 11.4, Z0, Z1, false).caja('blanco', 42.7, 42.78, 9.6, 11.4, Z0, Z1, false);
  C.caja(O, 43.4, 55.9, -6.4, -5, -626, 126); for (const y of [.4, 5.4, 9.6, 16.2, 24.2]) C.caja(I, 43.4, 55.9, y - .45, y, -140, 126);
  C.caja(H, 43.4, 43.9, -5, 38, -140, Z0).caja(H, 55.3, 55.9, -5, 38, -140, 126);
  for (let z = -138; z < 126; z += 12) for (const x of [44.2, 55]) C.caja(I, x - .35, x + .35, -5, 38, z - .4, z + .4, false);
  // Г635/3: desaireadores, eje a +27,8, con su columna
  for (const z of [-32, -14.5, 3, 20.5]) { depZ(C, 'aluminio', 49.4, 27.8, z - 6.4, z + 6.4, 1.8); for (const d of [-3.4, 3.4]) { depY(C, 'aluminio', 49.4, 29.2, 33.6, z + d, 1.15, 24); aro(C, 'aceroOsc', 49.4, 31, z + d, 1.18, .07, 'y'); C.caja('aceroOsc', 48, 50.8, 24.2, 26.4, z + d - .3, z + d + .3, false); } curva(C, 'aluminio', [[49.4, 34.1, z - 3.4], [49.4, 35.2, z - 1.6], [49.4, 35.2, z + 1.6], [49.4, 34.1, z + 3.4]], .22, 12, 8); curva(C, 'acero', [[50.6, 26.6, z], [54, 25.4, z], [56.9, 24, z], [57, 1, z], [59, -1.4, z], [64, -1.8, z]], .3, 18, 10); baranda(C, 46.8, 46.8, 28.6, z - 6, z + 6); C.caja('acero', 46.8, 47.8, 28.5, 28.6, z - 6, z + 6, false); }
  for (const s of [0, 1]) for (let z = -40; z < 40; z += 12) C.viga('aceroOsc', [44, s ? 38 : 32, z], [55.4, s ? 32 : 38, z], .28); C.caja('ocre', 44.4, 55, 35.8, 36.6, -9, -8, false);
  // Г553/2: corredor de tuberías
  for (const [x, y, r, m] of [[46, 22.4, .45, 'aluminio'], [47.6, 22.4, .45, 'aluminio'], [49.2, 22.6, .3, 'acero'], [50.3, 22.6, .3, 'azul'], [46.2, 19, .35, 'aluminio'], [51.6, 18.6, .5, 'aluminio']]) { C.cilZ(m, x, y, -110, 90, r, 14); for (const z of [-30, -18, -6, 9, 21]) if (r > .32) valvula(C, x, y, z + x % 3, r); }
  // Г360 a +10: sala de control БЩУ-4, entre los ejes 47 y 52 (plano de la planta +10/+12,5 publicado por C. Willis)
  const mando = salaDeControl(C); for (const y of [0, 5]) C.caja(I, 43.9, 55.3, y ? 15 : 9.55, y ? 15.3 : 9.6, 1.8, 30.8, false);
  for (const z of [1.9, 30.6]) C.caja(I, 43.9, 55.3, 9.6, 15.8, z - .15, z + .15);
  // Г316-Г331 y Г302-Г311: cuadros eléctricos y despachos a los lados de la sala
  for (let i = 0; i < 37; i++) for (const x of [45.4, 47.6, 51.6, 53.8]) C.caja('pupitre', x - .4, x + .4, 9.6, 12, -36 + i, -35.1 + i, false);
  for (let z = 38; z < 124; z += 8) C.caja(I, 46.5, 55.3, 9.6, 15.8, z - .12, z + .12);
  // Г283-Г284, cables; Г101-Г106, ventilación; Г074, barras
  for (let y = 6; y < 9; y += .5) for (const x of [46.4, 48.6, 50.8, 53]) C.caja('aceroOsc', x - .5, x + .5, y, y + .06, -40, 40, false);
  for (let i = 0; i < 6; i++) { C.caja('acero', 45, 48.4, .4, 3.8, -34 + i * 9, -28.6 + i * 9, false); motor(C, 'verde', 50.6, 1.6, -31 + i * 9, 2.4, .8); } for (let i = 0; i < 3; i++) C.cilZ('ocre', 46 + i * 1.6, -1.6, -40, 60, .45, 14);
  // Tuberías principales de vapor y escalera
  for (const z of [-19, -13, -7, -1.5]) curva(C, 'aluminio', vapor(z), .32, 90, 12);
  for (let i = 0; i < 6; i++) { const y = [-5, .4, 5.4, 9.6, 16.2, 24.2][i], y2 = [.4, 5.4, 9.6, 16.2, 24.2, 31][i], z = -26; C.viga('acero', [45, y, z], [53.6, y2, z], .28).viga('ocre', [45, y + 1.1, z + .5], [53.6, y2 + 1.1, z + .5], .07); for (let k = 0; k < 14; k++) { const t = k / 14; C.caja('acero', 45 + 8.6 * t, 45.6 + 8.6 * t, y + (y2 - y) * t, y + (y2 - y) * t + .08, z - .7, z + .5, false); } }
  for (const y of [.2, 5, 9.2, 23.9, 37.4]) for (const z of [-34, -22, -10, -2, 10, 22]) luz(C, 49.6, y - .3, z, 1.5);

  // =========================================================== 4. Sala de turbinas (filas А-Б): 51 m de luz, 750 m de largo
  C.caja(O, 55.9, 109.3, -7, -5, -626, 126);
  for (const [a, b] of [[55.9, 80.4], [90.2, 109.3]]) C.caja(I, a, b, 11.3, 12, -140, 126); for (const [a, b] of [[-140, -62], [2, 26], [90, 126]]) C.caja(I, 80.4, 90.2, 11.3, 12, a, b);
  const turbo = (L, x, z0) => {
    const z = (d) => z0 + d, y = 13.4;
    // Mesa de hormigón, y bajo cada cilindro de baja su condensador
    for (const d of [0, 8, 16, 23, 31, 38.4, 50, 57]) for (const s of [-1, 1]) L.caja(O, x + s * 4 - .9, x + s * 4 + .9, -5, 10.6, z(d) - .7, z(d) + .7, false); L.caja(O, x - 4.9, x + 4.9, 10.6, 12.1, z(-1), z(39)).caja(O, x - 3.6, x + 3.6, 9.8, 12.1, z(39), z(58));
    const baja = (a) => { // ЦНД
      L.geo('verde', new T.CylinderGeometry(3.1, 3.1, 6.4, 34, 1, false, -Math.PI / 2, Math.PI).rotateX(-Math.PI / 2).translate(x, y - .4, z(a) + 3.2)); L.caja('verde', x - 3.3, x + 3.3, 12.1, 13.1, z(a), z(a) + 6.4, false);
      for (const d of [0, 2.1, 4.3, 6.4]) L.geo('verde', new T.TorusGeometry(3.12, .1, 6, 26, Math.PI).translate(x, y - .4, z(a) + d)); for (const s of [-1, 1]) for (let i = 0; i < 9; i++) L.cil('acero', x + s * 3.22, 13.1, 13.4, z(a) + .4 + i * .7, .09, 6);
      L.caja('aceroOsc', x - 3.6, x + 3.6, .8, 7.6, z(a) - .2, z(a) + 6.6).caja('acero', x - 2.6, x + 2.6, 7.6, 10.8, z(a) + .7, z(a) + 5.7, false); for (const s of [-1, 1]) { L.caja('azul', x + s * 4.1 - .5, x + s * 4.1 + .5, 1, 7.4, z(a), z(a) + 6.4, false); for (const d of [1.6, 4.8]) curva(L, 'azul', [[x + s * 4.5, 3, z(a) + d], [x + s * 6, 2.6, z(a) + d], [x + s * 6.4, -4, z(a) + d]], .62, 12, 14); } };
    baja(0); baja(7.6); baja(23.6); baja(31.2);
    // ЦВД en el centro, con sus válvulas de parada y de regulación
    L.cilZ('verde', x, y, z(14.9), z(22.9), 1.75, 30).cilZ('verde', x, y, z(15.6), z(16.2), 1.95, 30).cilZ('verde', x, y, z(21.6), z(22.2), 1.95, 30).cilZ('verde', x, y, z(18.6), z(19.2), 2.05, 30).cilZ('acero', x, y, z(-1), z(58), .42, 16);
    for (const s of [-1, 1]) for (const d of [17.2, 20.6]) { L.cil('acero', x + s * 3.3, 12.1, 14.8, z(d), .55, 18).cil('azul', x + s * 3.3, 14.8, 15.9, z(d), .36, 14); curva(L, 'aluminio', [[x + s * 3.3, 13.6, z(d)], [x + s * 2.4, 14.6, z(d)], [x + s * 1.2, 14.7, z(d)]], .26, 10, 10); }
    // Tubos de trasiego hacia los cilindros de baja
    for (const s of [-1, 1]) { L.cilZ('aluminio', x + s * 2.3, 16.9, z(2), z(36), .62, 18); for (const d of [3.2, 10.8, 26.8, 34.4]) curva(L, 'aluminio', [[x + s * 2.3, 16.9, z(d)], [x + s * 1.7, 16.4, z(d)], [x + s * 1.2, 15.4, z(d)]], .5, 8, 12); }
    // СПП-500: cuatro separadores-recalentadores verticales
    for (const s of [-1, 1]) for (const d of [12, 26]) { const X = x + s * 10.5; depY(L, 'aluminio', X, .6, 8.6, z(d), 2, 30); L.cil('aluminio', X, 9, 10.5, z(d), .75, 18).cil(O, X, -5, .6, z(d), 2.7, 24); for (const h of [2, 5, 8]) aro(L, 'aceroOsc', X, h, z(d), 2.03, .08, 'y'); curva(L, 'aluminio', [[X - s * 1.8, 7.8, z(d)], [x + s * 6.4, 7.8, z(d)], [x + s * 5.4, 9, z(d)], [x + s * 5.2, 14.4, z(d)], [x + s * 4.6, 16.4, z(d)], [x + s * 2.3, 16.9, z(d)]], .55, 26, 14); curva(L, 'acero', [[x + s * 1.2, 12.4, z(18.9)], [x + s * 4, 8.8, z(18.9)], [x + s * 7, 2.6, z(d)], [X - s * 1.9, 2.4, z(d)]], .5, 20, 12); }
    // ТВВ-500: generador y excitatriz
    L.cilZ('azul', x, y, z(40.6), z(51.4), 2.15, 36).caja('azul', x - 2.3, x + 2.3, 12.1, 13.4, z(40.8), z(51.2), false); for (let d = 41.2; d < 51.3; d += 1.4) aro(L, 'azul', x, y, z(d), 2.18, .09); for (const d of [40.2, 51.4]) L.cilZ('aceroOsc', x, y, z(d), z(d) + .5, 1.8, 30); for (const s of [-1, 0, 1]) L.cil('blanco', x + s * 1.1, 8.4, 11.6, z(50), .2, 10);
    L.cilZ('verde', x, y - .1, z(53), z(56.6), 1.25, 26).caja('verde', x - 1.3, x + 1.3, 12.1, 13, z(52.8), z(56.8), false).caja('blanco', x - 5.6, x - 4.8, 12, 14.2, z(42), z(50), false);
    baranda(L, x - 5.2, x - 5.2, 12.1, z(-1), z(58)); baranda(L, x + 5.2, x + 5.2, 12.1, z(-1), z(58)); L.caja('acero', x - 1.2, x + 1.2, 17.7, 17.8, z(1), z(36), false);
    // ПНД: calentadores de baja presión, y bombas de condensado
    for (let i = 0; i < 5; i++) { const Z = z(2 + i * 6.6), X = 60.3; depY(L, 'aluminio', X, .4, 8.4, Z, 1.05, 22); L.cil('aluminio', X, 8.8, 10.4, Z, .55, 14).cil(O, X, -5, .4, Z, 1.6, 18); curva(L, 'acero', [[X + 1, 6.6, Z], [X + 3.4, 6.2, Z], [X + 3.8, 2, Z], [X + 6, 1.4, Z]], .22, 14, 8); }
    for (let i = 0; i < 4; i++) { L.cil('azul', x - 15.6, -5, -2.4, z(4 + i * 9), .8, 16).cil('ocre', x - 15.6, -2.4, .3, z(4 + i * 9), .62, 16); } L.cilZ('aluminio', 64, 7.4, z(-2), z(36), .42, 14).cilZ('azul', x + 7.4, -3.4, z(-4), z(44), .9, 18).cilZ('azul', x - 7.4, -3.4, z(-4), z(44), .9, 18);
  };
  // Baja-baja-alta-baja-baja y el generador al este, como la ТГ-6 en el plano
  for (const zc of [-31, 60]) { const L = new Lote(); turbo(L, 85.3, zc - 29); for (const m in L.p) for (const g of L.p[m]) { const P = g.attributes.position, N = g.attributes.normal; for (let i = 0; i < P.count; i++) { P.setZ(i, 2 * zc - P.getZ(i)); N.setZ(i, -N.getZ(i)); } for (const A of [P, N, g.attributes.uv]) for (let i = 0; i < P.count; i += 3) for (let k = 0; k < A.itemSize; k++) { const t = A.getComponent(i + 1, k); A.setComponent(i + 1, k, A.getComponent(i + 2, k)); A.setComponent(i + 2, k, t); } (C.p[m] ??= []).push(g); } for (const g of L.lineas) C.lineas.push(g.scale(1, 1, -1).translate(0, 0, 2 * zc)); }
  for (let i = 0; i < 5; i++) { const z = -52 + i * 10.5; C.caja(O, 65.2, 68.8, -5, -3.6, z - 4.4, z + 4.4, false); motor(C, 'azul', 67, -2.2, z - 1.8, 3.6, 1.05); C.cilZ('acero', 67, -2.3, z + .6, z + 3.4, .85, 20); curva(C, 'aluminio', [[67, -1.4, z + 2], [67, 2, z + 2], [63, 3.4, z + 2], [57, 3.6, z + 2]], .28, 16, 10); }   // ПЭН: bombas de alimentación
  for (let z = -138; z <= 124; z += 6) {
    for (const x of [56.6, 108.4]) C.caja('aceroOsc', x - .5, x + .5, -5, 28.4, z - .4, z + .4, false); if (z % 12) continue;
    C.viga('aceroOsc', [56, 28.6, z], [109, 28.6, z], .42).viga('aceroOsc', [56, 31.2, z], [109, 31.2, z], .42); for (let i = 0; i < 10; i++) { const x = 56 + i * 5.3; C.viga('aceroOsc', [x, i % 2 ? 31.2 : 28.6, z], [x + 5.3, i % 2 ? 28.6 : 31.2, z], .22); }
    for (const x of [66, 82, 98]) C.caja('luz', x - .8, x + .8, 28.2, 28.45, z + 2, z + 3.4, false);
  }
  for (const x of [60, 71, 83, 95, 106]) C.viga('aceroOsc', [x, 31.2, -140], [x, 31.2, 126], .2); for (const x of [57.4, 107.6]) C.caja('aceroOsc', x - .4, x + .4, 22, 22.9, -140, 126, false);
  for (const z of [-84, -30, 60]) { for (const d of [-2, 2]) C.caja('naranja', 57.4, 107.6, 22.9, 25, z + d - .5, z + d + .5); C.caja('aceroOsc', 78, 82, 25, 26.2, z - 2.6, z + 2.6, false).cil('acero', 80, 18.6, 25, z, .06, 6).caja('ocre', 79.4, 80.6, 17.6, 18.8, z - .3, z + .3, false).caja('blanco', 60, 62.6, 20.4, 22.8, z + 1.6, z + 3.6, false); }

  // =========================================================== 5. Bloque auxiliar (ВСРО), САОР, Unidad 3 y exteriores
  const bloque = (L, m, x0, x1, y0, y1, z0, z1, peto = true) => { L.caja(m, x0, x1, y0, y1, z0, z1); if (peto) L.caja(m, x0, x1, y1, y1 + 1, z1 - .4, z1).caja(m, x0, x0 + .4, y1, y1 + 1, z0, z1).caja(m, x1 - .4, x1, y1, y1 + 1, z0, z1).caja(m, x0, x1, y1, y1 + 1, z0, z0 + .4); };
  const bandaX = (L, x, y0, y1, z0, z1, s) => { L.caja('vidrio', x - .12, x + .12, y0, y1, z0, z1, false); for (let z = z0; z <= z1; z += 3) L.caja('hormigon', x - .3, x + .3, y0 - .3, y1 + .3, z - .22, z + .22, false); };
  const bandaZ = (L, z, y0, y1, x0, x1) => { L.caja('vidrio', x0, x1, y0, y1, z - .12, z + .12, false); for (let x = x0; x <= x1; x += 3) L.caja('hormigon', x - .22, x + .22, y0 - .3, y1 + .3, z - .3, z + .3, false); };
  // Auxiliar, hueco por dentro para poder cortarlo
  for (const y of [-1, 6, 13, 20, 34.4, 41, 48.6]) C.caja(I, -36.6, 43, y - .5, y, -75.4, Z0 - .02); for (const x of [-24, -12, 0, 12, 24]) C.caja(I, x - .25, x + .25, -5, 48.6, -75.4, Z0 - .02); C.caja(I, -37, 43.4, -5, 48.6, -56, -55.4);
  C.caja(H, -37, -36.4, -5, 49.5, -75.4, Z0).caja(H, 42.8, 43.4, 38, 49.5, -75.4, Z0).caja('tejado', -37, 43.4, 48.9, 49.5, -75.4, Z0 - .02);
  for (const x of [-24, 23.5]) C.caja(H, x, x + .5, 49.5, 71.5, -67.4, HE); C.caja(H, -24, 24, 49.5, 71.5, -67.8, -67.3).caja(H, -24, 24, 35.5, 71.5, HE - .5, HE).caja('tejado', -24.4, 24.4, 71.5, 72.2, -68, HE); for (const y of [56, 63]) C.caja(I, -23.5, 23.5, y - .4, y, -67.3, HE - .5);
  for (let i = 0; i < 8; i++) { const x = -21 + i * 6; C.geo('verde', new T.TorusGeometry(1.7, .8, 10, 24).translate(x, 52.4, -47)); motor(C, 'ocre', x, 51.2, -51, 2.6, .9); C.caja('acero', x - 1.3, x + 1.3, 54, 55.4, -48, -46, false).caja('acero', x - 1.4, x + 1.4, 57, 60.4, -50, -46, false); depY(C, i % 2 ? 'aluminio' : 'azul', x, 13, 17, -42, 1.4, 20); C.caja('pupitre', x - 2, x + 2, 34.4, 36.8, -40, -39, false); motor(C, 'azul', x, 7.2, -42, 2.6, .9); depZ(C, 'aluminio', x, 1.6, -52, -40, 1.7); }
  C.caja('ocre', -11, 11, 29, 30.6, -44, -43, false);
  // Bloque de la САОР al norte: 12 hidroacumuladores y sus botellas de nitrógeno
  { const x0 = -62, x1 = -37.4, z0 = -62, z1 = -16, y1 = 21; C.caja(O, x0, x1, -5, -.6, z0, z1).caja(H, x0, x0 + .5, -.6, y1, z0, z1).caja(H, x0, x1, -.6, y1, z0, z0 + .5).caja(H, x0, x1, -.6, y1, z1 - .5, z1).caja('tejado', x0 - .3, x1, y1, y1 + .6, z0 - .3, z1 + .3).caja(I, x0, x1, 10, 10.4, z0, z1);
    for (let i = 0; i < 12; i++) { const x = -58.5 + (i % 2) * 5.2, z = -58 + (i >> 1) * 7.4; depY(C, 'ocre', x, .4, 8, z, 1.35, 24); for (const h of [1.6, 4.4, 7]) aro(C, 'aceroOsc', x, h, z, 1.38, .06, 'y'); curva(C, 'acero', [[x, .4, z], [x + 2.4, -.1, z], [-49.6, .2, z]], .2, 10, 8); for (let k = 0; k < 4; k++) depY(C, 'azul', x - 1.2 + k * .8, 10.4, 16.6, z, .3, 12); } C.cilZ('aluminio', -49.4, .4, -60, -18, .34, 14); for (let i = 0; i < 6; i++) { motor(C, 'azul', -43.6, 1, -56 + i * 7, 2.8, .95); C.cilZ('acero', -43.6, .9, -53.8 + i * 7, -52 + i * 7, .7, 16); }
    bandaX(C, x0 - .05, 12, 14.4, z0 + 2, z1 - 2); bandaZ(C, z1 + .05, 12, 14.4, x0 + 2, x1 - 2); for (const z of [-52, -34]) C.caja('verde', x0 - .15, x0 + .1, -.6, 4.4, z, z + 4.6, false); }
  // Torre de ascensores del ángulo suroeste y anejo bajo
  bloque(C, H, 34.6, 42.8, -5, 55, Z1 + .8, 33.4); for (let y = 4; y < 52; y += 5) C.caja('vidrio', 34.5, 34.7, y, y + 2, 27.6, 31.4, false).caja('vidrio', 36.4, 41, y, y + 2, 33.3, 33.5, false); bloque(C, H, 26, 42.8, -5, 13, 33.6, 52); bandaX(C, 25.95, 6, 8.4, 35, 51);
  // Unidad 3, simétrica respecto al bloque auxiliar
  bloque(C, H, -37, 43.4, -5, 49.5, -137, -75.42); bloque(C, H, -HX, HX, 49.5, 71.5, -127, -68); C.caja('tejado', -HX - .4, HX + .4, 71.5, 72.2, -127.4, -68);
  for (const y of [12, 17, 22, 27, 33, 38, 43]) bandaX(C, -37.05, y, y + 2, -135, -77); for (const y of [40, 44]) bandaX(C, 43.45, y, y + 2.2, -135, 24); for (const y of [57, 62]) for (const x of [-HX - .05, HX + .05]) bandaX(C, x, y, y + 2, -125, -70); bloque(C, H, -58, -37.02, -5, 18, -132, -66); bandaX(C, -58.05, 9, 12, -130, -68);
  for (const y of [14, 22, 30, 40]) bandaX(C, -37.05, y, y + 2, -73, -64);
  // Resto de la sala de turbinas y desaireadores, hasta la Unidad 1
  bloque(lejos, H, 43.4, 55.9, -5, 38, -626, -140.1); bloque(lejos, H, 55.9, 109.3, -5, 31.4, -626, -140.1); for (const y of [13, 20]) bandaX(lejos, 109.35, y, y + 5, -624, -142); for (const y of [32.6]) bandaX(lejos, 55.95, y, y + 3, -624, -142); for (const y of [10, 16, 22, 28]) bandaX(lejos, 43.35, y, y + 2.2, -624, -142);
  for (const z of [-350, -517]) { bloque(lejos, H, -34, 43.4, -5, 31, z - 34, z + 34); bloque(lejos, H, -13, 13, 31, 56, z - 32, z + 26); bloque(lejos, H, -26, -13, 31, 40, z - 28, z + 28); bloque(lejos, H, 13, 26, 31, 40, z - 28, z + 28); for (const y of [10, 15, 20, 25]) bandaX(lejos, -34.05, y, y + 2, z - 32, z + 32); bandaX(lejos, -13.05, 46, 50, z - 30, z + 24); bandaX(lejos, 13.05, 46, 50, z - 30, z + 24); }
  bloque(lejos, H, -20, 43.4, -5, 24, -483, -384);
  { const x = -62, z = -434; for (let i = 0; i < 12; i++) lejos.cil(i % 2 ? 'blanco' : 'rojo', x, i * 12.5, (i + 1) * 12.5, z, 5.4 - i * .16, 24); }
  // Edificios del recinto según el plano de situación (GRS-121, fig. 1-3)
  for (const [x, z, a, b, h] of [[-170, 80, 50, 106, 14], [-326, 128, 38, 48, 22], [-166, -266, 20, 66, 9], [-128, -310, 26, 128, 10], [-300, -240, 44, 72, 16], [-108, -560, 28, 64, 10], [-150, -570, 18, 96, 9], [-290, -470, 24, 72, 9], [-230, -560, 60, 44, 12], [150, -40, 26, 40, 10], [176, 44, 20, 58, 12], [176, -150, 20, 58, 12], [176, -380, 20, 58, 12], [176, -560, 20, 58, 12], [-70, -240, 24, 40, 9]]) { bloque(lejos, H, x - a / 2, x + a / 2, -1, h, z - b / 2, z + b / 2); bandaX(lejos, x - a / 2 - .05, h * .5, h * .5 + 2, z - b / 2 + 2, z + b / 2 - 2); bandaZ(lejos, z + b / 2 + .05, h * .5, h * .5 + 2, x - a / 2 + 2, x + a / 2 - 2); }
  for (let i = 0; i < 6; i++) { const x = -212 + (i % 2) * 26, z = -372 + (i >> 1) * 26; lejos.cil('aluminio', x, -1, 12, z, 10.5, 32); cupula(lejos, 'aluminio', x, 12, z, 10.5, 2.2); }

  // ---- ВТ-2: chimenea de ventilación, con su torre de celosía apoyada en +71,5
  { const cx = 0, cz = -55.4, r = (y) => y < 98 ? 11.6 - (y - 72) / 26 * 5.2 : 6.4;
    chimenea.caja(H, -11, 11, 72.2, 74.5, cz - 11, cz + 11); const N = 15; for (let i = 0; i < N; i++) { const a = 74.5 + i * 75.5 / N, b = 74.5 + (i + 1) * 75.5 / N; chimenea.cil(i > N - 9 && (i - N) % 2 ? 'rojo' : 'blanco', cx, a, b, cz, 4.6, 34); } chimenea.cil('aceroOsc', cx, 149.4, 150.2, cz, 4.9, 34);
    const V = (k, y) => { const a = k * Math.PI / 4 + Math.PI / 8; return [cx + Math.cos(a) * r(y), y, cz + Math.sin(a) * r(y)]; };
    for (let j = 0; j < 9; j++) { const y = 72.2 + j * 8.6, y2 = y + 8.6; for (let k = 0; k < 8; k++) { chimenea.viga('blanco', V(k, y), V(k, y2), .42).viga('blanco', V(k, y2), V(k + 1, y2), .22).viga('blanco', V(k, y), V(k + 1, y2), .17).viga('blanco', V(k + 1, y), V(k, y2), .17); } if (j % 2) { chimenea.geo('aceroOsc', new T.RingGeometry(4.6, r(y2) + .9, 32).rotateX(-Math.PI / 2).translate(cx, y2, cz)); aro(chimenea, 'ocre', cx, y2 + 1.1, cz, r(y2) + .9, .07, 'y'); aro(chimenea, 'ocre', cx, y2 + .55, cz, r(y2) + .9, .05, 'y'); } } }
  // Detalle de cubiertas
  for (let i = 0; i < 26; i++) { const z = azar(-134, -40), x = azar(-34, 40); if (Math.abs(x) < 26) continue; C.caja('acero', x - 1, x + 1, 49.5, 49.5 + azar(1, 2.4), z - 1, z + 1, false).cil('aceroOsc', x + 2.4, 49.5, 52, z, .5, 10); }
  for (const s of [-1, 1]) curva(C, 'acero', [[s * 34, 51, -48], [s * 27, 51, -50], [s * 25.6, 60, -52], [s * 25.4, 73.4, -53], [s * 18, 74.6, -54], [s * 6, 77, cz0()]], 1.3, 40, 16); function cz0() { return -55.4; }
  for (let z = -130; z < 120; z += 18) for (const x of [66, 82.6, 99]) { const q = z > -40 && z < 44; if (!q) C.caja('acero', x - 1.6, x + 1.6, 31.4, 33.2, z - 3, z + 3, false).caja('aceroOsc', x - 1.8, x + 1.8, 33.2, 33.5, z - 3.2, z + 3.2, false); }
  for (const [x, z, y1] of [[-37.4, -70, 49.5], [-37.4, -120, 49.5], [109.8, 70, 31], [109.8, -40, 31]]) { for (const d of [-.4, .4]) C.viga('acero', [x, 0, z + d], [x, y1 + 1, z + d], .1); for (let y = 0; y < y1; y += .8) C.viga('acero', [x, y, z - .4], [x, y, z + .4], .07); }
  // Transformadores de bloque (fila А), línea de 750/330 kV, vía férrea y vehículos
  const E2 = C; for (const z of [96, 66, 38, 0, -28, -58, -92, -124]) { E2.caja('aceroOsc', 116, 123, 0, 5.6, z - 4, z + 4).caja('acero', 114.8, 116, .6, 5, z - 3.6, z + 3.6, false).caja('acero', 123, 124.2, .6, 5, z - 3.6, z + 3.6, false).cilZ('acero', 119.5, 7.6, z - 3, z + 3, .6, 16); for (let i = 0; i < 9; i++) E2.caja('acero', 114.4, 114.8, .8, 4.8, z - 3.4 + i * .8, z - 3 + i * .8, false); for (const d of [-2.4, 0, 2.4]) { E2.cil('blanco', 118, 5.6, 8.8, z + d, .3, 10).viga('acero', [118, 8.7, z + d], [110, 17, z + d], .08); for (let h = 6; h < 8.7; h += .4) aro(E2, 'blanco', 118, h, z + d, .4, .07, 'y'); } E2.caja('hormigonOsc', 113.4, 125.4, -.7, 0, z - 5, z + 5, false); for (const d of [-5.4, 5.4]) E2.caja('hormigon', 114, 124.6, 0, 7, z + d - .2, z + d + .2, false); }
  for (let z = -300; z < 140; z += 40) for (const x of [138, 152]) { for (const d of [-1.6, 1.6]) E2.viga('acero', [x + d, 0, z - 1.6], [x + d * .3, 26, z], .22).viga('acero', [x + d, 0, z + 1.6], [x + d * .3, 26, z], .22); E2.viga('acero', [x - 7, 22, z], [x + 7, 22, z], .3); for (const c of [-6, 0, 6]) for (let k = 0; k < 6; k++) { const a = k / 6, b = (k + 1) / 6, f = q => 21.6 - 10 * q * (1 - q); E2.viga('aceroOsc', [x + c, f(a), z + 40 * a], [x + c, f(b), z + 40 * b], .06); } }
  for (const x of [-116, -110]) E2.caja('aceroOsc', x - .1, x + .1, -.5, -.3, -500, 500, false); for (let z = -160; z < 180; z += 1.6) E2.caja('hormigonOsc', -118, -108, -.68, -.5, z, z + .5, false);
  for (let z = -160; z < 170; z += 6) E2.viga('aceroOsc', [-100, -.6, z], [-100, 2.2, z], .12); for (const y of [.5, 1.2, 2]) E2.viga('aceroOsc', [-100, y, -160], [-100, y, 170], .05);
  for (const [x, z, g] of [[-74, 60, 0], [-80, 24, 1], [-76, -58, 0], [-50, 74, 1], [14, 80, 1]]) { const a = g ? [9, 3] : [3, 9], m = azar() < .5 ? 'verde' : 'ocre'; E2.caja('aceroOsc', x - a[0] / 2, x + a[0] / 2, 0, .9, z - a[1] / 2, z + a[1] / 2, false).caja(m, x - a[0] / 2, x + a[0] / 2 - (g ? 2.6 : 0), .9, 3.4, z - a[1] / 2, z + a[1] / 2 - (g ? 0 : 2.6), false).caja('blanco', x + (g ? a[0] / 2 - 2.3 : -a[0] / 2), x + a[0] / 2, .9, 3, z + (g ? -a[1] / 2 : a[1] / 2 - 2.3), z + a[1] / 2, false); }

  // =========================================================== 6. Reactor РБМК-1000
  const nucleo = new Lote(), anillo = (L, m, a, b, y0, y1, k = 48) => { const s = new T.Shape().absarc(0, 0, b, 0, 7), h = new T.Path().absarc(0, 0, a, 0, 7); s.holes.push(h); L.geo(m, new T.ExtrudeGeometry(s, { depth: y1 - y0, bevelEnabled: false, curveSegments: k }).rotateX(-Math.PI / 2).translate(0, y0, 0)); };
  nucleo.cil('grafito', 0, 18.8, 26.8, 0, 7, 48); anillo(nucleo, 'acero', 7.25, 7.42, 18.4, 27.2);
  for (const y of [19.2, 19.8, 20.4]) aro(nucleo, 'acero', 0, y, 0, 7.5, .16, 'y');
  const fijo = C;                                                                                       // «Л», «Д», arena y apoyos siguen en su sitio tras la explosión
  anillo(fijo, 'azul', 8.3, 8.42, 16.6, 28); anillo(fijo, 'azul', 9.38, 9.5, 16.6, 28); anillo(fijo, 'acero', 8.3, 9.5, 16.45, 16.6); anillo(fijo, 'acero', 8.3, 9.5, 28, 28.15); for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8; fijo.geo('azul', new T.BoxGeometry(1, 11.4, .08).translate(8.9, 22.3, 0).rotateY(a)); }
  anillo(fijo, 'azul', 9.6, 10.5, 28.3, 30.8); anillo(fijo, 'arena', 9.55, 10.75, 17.4, 28.2);
  for (let i = 0; i < 16; i++) { const a = (i + .5) * Math.PI / 8; fijo.cil('aceroOsc', Math.cos(a) * 8.9, 9.2, 16.45, Math.sin(a) * 8.9, .3, 12); nucleo.geo('acero', new T.CylinderGeometry(.2, .2, .8, 12).rotateZ(Math.PI / 2).rotateY(-a).translate(Math.cos(a) * 8.6, 28.35, Math.sin(a) * 8.6)); }
  for (const g of [0, Math.PI / 2]) nucleo.geo('aceroOsc', new T.BoxGeometry(14.4, 6.2, .5).translate(0, 13.4, -.26).rotateY(g)).geo('aceroOsc', new T.BoxGeometry(14.8, .4, 1.8).translate(0, 10.2, -.9).rotateY(g));   // esquema «С»
  const canales = new T.Group();
  const inst = (y0, y1, r, m, ab) => {
    const P = []; for (let x = -6.6; x <= 6.6; x += .6) for (let z = -6.6; z <= 6.6; z += .6) if (x * x + z * z < 45) P.push([x, z]);
    const g = new T.CylinderGeometry(r, r, 1, 6), M = new T.InstancedMesh(g, m, P.length), o = new T.Object3D();
    P.forEach(([x, z], i) => { o.position.set(x, (y0 + y1) / 2, z); o.scale.set(1, y1 - y0, 1); o.rotation.set(0, 0, ab ? x * .03 : 0); o.updateMatrix(); M.setMatrixAt(i, o.matrix); }); M.castShadow = true; canales.add(M);
  };
  inst(30.2, 35.1, .085, mat.acero); inst(14.2, 16.6, .055, mat.acero, true);
  const suelo = new T.Mesh(new T.CylinderGeometry(8.9, 8.9, .35, 60), [new T.MeshStandardMaterial({ color: 0x5c6462, clippingPlanes: [corte] }), new T.MeshStandardMaterial({ map: lienzo(1024, 1024, (g) => { g.fillStyle = '#343a39'; g.fillRect(0, 0, 1024, 1024); const n = 71, d = 1024 / n; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const r = Math.hypot(i - 35, j - 35); if (r > 34.6) continue; const b = r < 24 && (i + 1) % 4 === 0 && (j + 1) % 4 === 0; g.fillStyle = r > 25 ? '#7d8581' : b ? ['#b03a2e', '#2f8b63', '#c99b32', '#b03a2e', '#2d6f9e'][Math.floor(azar(0, 5))] : azar() < .5 ? '#a9aea8' : '#9aa09b'; g.fillRect(i * d + 1, j * d + 1, d - 2, d - 2); g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(i * d + d * .35, j * d + d * .35, d * .3, d * .3); } }), roughness: .5, metalness: .25, clippingPlanes: [corte] }), new T.MeshStandardMaterial({ color: 0x2b3130, clippingPlanes: [corte] })]);
  suelo.position.y = 35.36; suelo.receiveShadow = true;
  const reactor = new T.Group(); reactor.add(nucleo.armar(), canales, suelo);

  // Esquema «Е» (17 m × 3 m) y esquema «ОР» (14,5 m × 2 m)
  const placa = (r, h, m) => { const G = new T.Group(), g = new T.CylinderGeometry(r, r, h, 60); const a = new T.Mesh(g, mat[m]); a.castShadow = true; G.add(a, new T.Mesh(g, tapa[m])); return G; };
  const tapaE = placa(8.5, 3, 'acero'), baseOR = placa(7.25, 2, 'acero');
  const cab = new T.InstancedMesh(new T.CylinderGeometry(.13, .1, 1, 5), mat.aceroOsc, 260), o = new T.Object3D();
  for (let i = 0; i < 260; i++) { const r = 7.4 * Math.sqrt(azar()), a = azar(0, 6.283), l = azar(1, 6.5); o.position.set(r * Math.cos(a), -1.5 - l / 2, r * Math.sin(a)); o.rotation.set(azar(-.3, .3), 0, azar(-.3, .3)); o.scale.set(1, l, 1); o.updateMatrix(); cab.setMatrixAt(i, o.matrix); }
  cab.visible = false; tapaE.add(cab); tapaE.userData.cables = cab;

  // Sección luminosa del núcleo: reparto vertical de potencia calculado por el modelo
  const datos = new Float32Array(70 * 4), tex = new T.DataTexture(datos, 1, 70, T.RGBAFormat, T.FloatType); tex.magFilter = T.LinearFilter; tex.minFilter = T.LinearFilter;
  const seccion = new T.Mesh(new T.PlaneGeometry(14, 8), new T.ShaderMaterial({
    uniforms: { uF: { value: tex }, uBrillo: { value: .5 }, uBarra: { value: new T.Vector4() }, uUsp: { value: 0 }, t: { value: 0 } },
    vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `uniform sampler2D uF;uniform float uBrillo,uUsp,t;uniform vec4 uBarra;varying vec2 v;
      void main(){ float col=v.x*28.; float id=floor(col), f=fract(col); float y=1.-v.y; float zn=clamp((y-.0625)/.875,0.,1.); float act=step(.0625,y)*step(y,.9375);
        vec4 d=texture2D(uF,vec2(.5,zn)); float radial=1.-pow(abs(v.x-.5)*2.,2.)*.75; float canal=smoothstep(.18,.26,f)*(1.-smoothstep(.74,.82,f));
        bool barra=mod(id,4.)==2.; float p=d.r*uBrillo*radial;
        vec3 calor=mix(vec3(.25,.03,.01),vec3(1.,.34,.05),smoothstep(0.,.8,p)); calor=mix(calor,vec3(1.,.9,.7),smoothstep(.9,2.2,p)); calor*=.18+p*1.5;
        float junta=max(step(.94,fract(y*13.3+mod(id,2.)*.5)),step(.95,f)+step(f,.05)); vec3 graf=(vec3(.05,.058,.062)+vec3(1.,.25,.05)*p*.16)*(1.-junta*.6); vec3 c=mix(graf,calor,canal*act);
        c=mix(c,vec3(.45,.75,.95)*(.3+p*.6),canal*act*d.g*.55*step(.5,fract(y*22.+t*2.+id*.37)));
        if(barra){ float nb=mod(floor(id/4.),4.);float X=nb<.5?uBarra.x:nb<1.5?uBarra.y:nb<2.5?uBarra.z:uBarra.w; float ab=step(zn,X), g0=.1786+X, gr=step(g0,zn)*step(zn,g0+.6429); vec3 b=mix(vec3(.12,.34,.5),vec3(.16),gr); b=mix(b,vec3(.86,.89,.86),ab); c=mix(graf,b*(.8+p*.3),canal*act); }
        if(mod(id,8.)==4.){ float ab=step(1.-zn,uUsp); vec3 b=mix(vec3(.10,.26,.38),vec3(.95,.72,.25),ab); c=mix(graf,b*(.8+p*.3),canal*act); }
        gl_FragColor=vec4(c,1.); }` }));
  seccion.position.set(0, 22.8, .02); reactor.add(seccion);

  const cG = comun.armar(); cG.add(lejos.armar({ opLinea: .2 }), mando);
  return { chimenea: chimenea.armar(), comun: cG, antes: antes.armar(), reactor, tapaE, baseOR, seccion, datos, tex };
}
