/* БЩУ-4, sala Г360. Planta, tamaño y arco de los pupitres, según el plano +10/+12,5 publicado por Carl Willis; reactor al este (izquierda), turbinas al oeste (derecha).
   El dibujo de los instrumentos es una recreación a partir de fotos. */
import * as T from 'three';
import { azar, lienzo, corte } from './base.js';

const CX = 35.3, CZ = 16.4, Y = 9.6, G = Math.PI / 180;
/* Dibuja los paneles de izquierda (reactor) a derecha (turbinas). */
function instrumentos(g, w, h, alto) {
  g.fillStyle = '#b9c2b2'; g.fillRect(0, 0, w, h); const N = 26, d = w / N;
  for (let i = 0; i < N; i++) {
    g.fillStyle = i % 2 ? 'rgba(255,255,255,.05)' : 'rgba(0,0,0,.04)'; g.fillRect(i * d, 0, d, h); g.fillStyle = 'rgba(20,28,24,.7)'; g.fillRect(i * d, 0, 3, h); const x = i * d;
    if (alto) {
      if (i >= 2 && i < 5 || i >= 6 && i < 9) continue;                                    // hueco para los dos mapas del núcleo
      g.fillStyle = '#22302b'; g.fillRect(x + 12, 14, d - 24, h * .2); for (let a = 0; a < 6; a++) for (let b = 0; b < 4; b++) { g.fillStyle = azar() < .1 ? ['#ffb53c', '#ff5b3a', '#f3efcf'][Math.floor(azar(0, 3))] : '#3d4d45'; g.fillRect(x + 16 + a * (d - 32) / 6, 18 + b * h * .047, (d - 32) / 6 - 3, h * .04); }
      for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) { const X = x + d * (.2 + a * .3), Yy = h * (.36 + b * .2), r = d * .12; if (i > 9 && i < 16 && b === 1) continue; g.fillStyle = '#1d2522'; g.fillRect(X - r - 2, Yy - r - 2, 2 * r + 4, 2 * r + 4); g.fillStyle = '#efeedd'; g.fillRect(X - r, Yy - r, 2 * r, 2 * r); g.strokeStyle = '#b3261e'; g.lineWidth = 2; g.beginPath(); g.moveTo(X, Yy + r * .7); const q = azar(-1, 1); g.lineTo(X + Math.sin(q) * r * 1.3, Yy + r * .7 - Math.cos(q) * r * 1.3); g.stroke(); }
      if (i > 9 && i < 16) { g.strokeStyle = ['#2f7fb5', '#c0392b', '#2f8b57'][i % 3]; g.lineWidth = 5; g.beginPath(); g.moveTo(x, h * .56); g.lineTo(x + d * .5, h * .56); g.lineTo(x + d * .5, h * (i % 2 ? .48 : .64)); g.lineTo(x + d, h * (i % 2 ? .48 : .64)); g.stroke(); }
    } else { for (let a = 0; a < 9; a++) for (let b = 0; b < 5; b++) { const X = x + d * (.1 + a * .1), Yy = h * (.16 + b * .17), q = azar(); if (q < .25) continue; g.fillStyle = q < .5 ? '#20282a' : q < .62 ? '#c23a2a' : q < .74 ? '#2f8b57' : q < .84 ? '#e0a63a' : '#eceadb'; if (q < .5) { g.beginPath(); g.arc(X, Yy, d * .032, 0, 7); g.fill(); } else g.fillRect(X - d * .03, Yy - d * .03, d * .06, d * .06); } }
  }
  if (alto) for (const [c, tipo] of [[3.5, 0], [7.5, 1]]) { // cartograma de canales y posición de las barras
    const X = c * d, Yy = h * .53, R = h * .42; g.fillStyle = '#d6d5bf'; g.fillRect(X - R * 1.12, Yy - R * 1.08, R * 2.24, R * 2.16); g.fillStyle = '#1e2c27'; g.beginPath(); g.arc(X, Yy, R, 0, 7); g.fill(); const n = tipo ? 15 : 45, p = 2 * R / n;
    for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) { const u = a - (n - 1) / 2, v = b - (n - 1) / 2; if (Math.hypot(u, v) > n / 2 - .5) continue; if (tipo) { g.fillStyle = '#e8e6d2'; g.beginPath(); g.arc(X + u * p, Yy + v * p, p * .38, 0, 7); g.fill(); g.strokeStyle = '#b3261e'; g.lineWidth = 2; const k = azar() < .85 ? -2.2 : azar(-2, 2); g.beginPath(); g.moveTo(X + u * p, Yy + v * p); g.lineTo(X + u * p + Math.sin(k) * p * .32, Yy + v * p - Math.cos(k) * p * .32); g.stroke(); } else { g.fillStyle = azar() < .05 ? '#ffcf5a' : azar() < .03 ? '#ff5a36' : (a + b) % 4 ? '#4f7363' : '#7fb098'; g.fillRect(X + u * p - p * .38, Yy + v * p - p * .38, p * .76, p * .76); } }
  }
}
export function salaDeControl(C) {
  const planos = [corte], G3 = new T.Group();
  const arco = (r1, r0, y0, y1, a, tex, lado, ext) => {
    const g = new T.CylinderGeometry(r1, r0, y1 - y0, 60, 1, true, Math.PI / 2 - a * G, 2 * a * G); if (tex) { tex.repeat.set(-1, 1); tex.offset.set(1, 0); }
    const m = new T.Mesh(g, new T.MeshStandardMaterial({ color: tex ? 0xffffff : 0xa9b3a4, map: tex, emissiveMap: tex, emissive: tex ? 0xffffff : 0, emissiveIntensity: tex ? .1 : 0, roughness: .5, side: lado, clippingPlanes: planos, ...ext })); m.position.set(CX, (y0 + y1) / 2, CZ); m.receiveShadow = true; G3.add(m); return m;
  };
  // Paneles verticales y pupitres en arco
  arco(18.1, 17.9, Y + .5, Y + 4.4, 41, lienzo(4096, 640, (g, w, h) => instrumentos(g, w, h, true)), T.DoubleSide); arco(17.9, 17.9, Y, Y + .5, 41, null, T.DoubleSide);
  arco(16.3, 15.1, Y + .82, Y + 1.22, 39, lienzo(4096, 320, (g, w, h) => instrumentos(g, w, h, false)), T.DoubleSide); arco(15.1, 15.35, Y, Y + .82, 39, null, T.DoubleSide); arco(16.3, 16.3, Y, Y + 1.22, 39, null, T.DoubleSide);
  const en = (a, r) => [CX + Math.cos(a * G) * r, CZ + Math.sin(a * G) * r];
  // Uniones entre pupitres, АЗ-5, teléfonos y sillas
  for (let a = -39; a <= 39; a += 6) { const [x, z] = en(a, 15.7); C.geo('aceroOsc', new T.BoxGeometry(1.22, .07, .03).rotateZ(.3).rotateY(-a * G).translate(x, Y + 1.05, z)); }
  { const [x, z] = en(-22, 15.55); C.cil('blanco', x, Y + .98, Y + 1.05, z, .11, 18).cil('rojo', x, Y + 1.05, Y + 1.12, z, .07, 18); }
  for (const a of [-30, -8, 12, 31]) { const [x, z] = en(a, 15.5); C.geo('aceroOsc', new T.BoxGeometry(.2, .07, .26).rotateY(-a * G).translate(x, Y + 1.0, z)).geo('blanco', new T.BoxGeometry(.32, .012, .24).rotateZ(.3).rotateY(-a * G).translate(x + .25, Y + 1.08, z + .5)); }
  for (const a of [-25, -4, 24]) { const [x, z] = en(a, 14); C.geo('naranja', new T.BoxGeometry(.5, .09, .5).rotateY(-a * G).translate(x, Y + .5, z)); const [u, v] = en(a, 13.75); C.geo('naranja', new T.BoxGeometry(.08, .55, .48).rotateY(-a * G).translate(u, Y + .85, v)); C.cil('aceroOsc', x, Y, Y + .46, z, .05, 8).cil('aceroOsc', x, Y, Y + .06, z, .3, 14); }
  // Mesa del jefe de turno, armarios traseros, luminarias y suelo
  C.caja('ocre', 44.9, 46, Y + .7, Y + .78, 13.4, 16.2, false).caja('aceroOsc', 45, 45.9, Y, Y + .7, 13.5, 14, false).caja('aceroOsc', 45, 45.9, Y, Y + .7, 15.6, 16.1, false);
  for (let i = 0; i < 9; i++) { C.caja('pupitre', 44, 44.6, Y, Y + 2.3, 2.6 + i * .95, 3.5 + i * .95, false); if (i < 6) C.caja('pupitre', 44, 44.6, Y, Y + 2.3, 24.4 + i * .95, 25.3 + i * .95, false); }
  for (const x of [45.6, 48.4, 51.2]) for (let z = 4.4; z < 30; z += 3) C.caja('luzFria', x - .16, x + .16, 14.86, 14.94, z - .85, z + .85, false);
  const suelo = new T.Mesh(new T.PlaneGeometry(11.3, 28.6).rotateX(-Math.PI / 2), new T.MeshStandardMaterial({ roughness: .35, clippingPlanes: planos, map: lienzo(512, 1280, (g, w, h) => { for (let x = 0; x < 11; x++) for (let y = 0; y < 28; y++) { g.fillStyle = (x + y) % 2 ? '#8f8c76' : '#a29e86'; g.fillRect(x * w / 11, y * h / 28, w / 11 - 1, h / 28 - 1); } }) })); suelo.position.set(49.6, Y + .015, 16.2); suelo.receiveShadow = true; G3.add(suelo);
  return G3;
}
