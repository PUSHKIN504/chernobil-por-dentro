/* Misiones del juego. */
(function (r, d) { if (typeof module === 'object' && module.exports) module.exports = d; else r.Misiones = d; })(typeof self !== 'undefined' ? self : this, {
  MISIONES: [
    { id: 'turno', n: 'Un turno normal', hora: '25 abr · 23:10', reloj: [23, 10, 0], ritmo: 60,
      brief: 'Tienes 1.600 MW y un margen cómodo. Baja a una potencia entre 700 y 1.000 MW, haz la prueba de la turbina y apaga.',
      metas: [['banda', 'Mantén 700–1.000 MW durante 20 s'], ['prueba', 'Haz la prueba de 36 s'], ['apagado', 'Apaga con AZ-5']],
      planta: { P: 1600, bombas: 6, bancos: [{ n: 42, x: 0 }, { n: 42, x: 0 }, { n: 42, x: 1.5 }, { n: 41, x: 4.2 }], factorXe: 60 } },
    { id: 'pozo', n: 'El pozo de xenón', hora: '26 abr · 00:28', reloj: [0, 28, 0], ritmo: 60,
      brief: 'La potencia se ha desplomado a 30 MW y el xenón crece cada minuto. Te piden 700 MW para hacer la prueba. El reglamento prohíbe operar con menos de 15 barras de margen. Tú decides.',
      metas: [['decide', 'Sube a 700 MW, o apaga, sin bajar de 15 barras']],
      planta: { P: 30, Pxe: 1600, bombas: 6, bancos: [{ n: 42, x: 0 }, { n: 42, x: 0 }, { n: 42, x: 0 }, { n: 41, x: 3.7 }], factorXe: 60, arMin: -.3, arMax: .3 } },
    { id: 'final', n: '36 segundos', hora: '26 abr · 01:23', reloj: [1, 23, 0], ritmo: 1,
      brief: 'Heredas el reactor tal como estaba: 200 MW y solo 8 barras de margen. Haz la prueba y apágalo sin destruirlo. AZ-5 a secas ya sabes cómo acaba.',
      metas: [['prueba', 'Haz la prueba de 36 s'], ['apagado', 'Apaga sin romper el reactor']],
      planta: { P: 200, Q: 56800, sub: 12, bancos: [{ n: 50, x: 0 }, { n: 50, x: 0 }, { n: 51, x: 0 }, { n: 16, x: 3.5 }], xenon: { amp: .035, sesgo: .3 }, arMin: -.5, arMax: .1 } }
  ]
});
