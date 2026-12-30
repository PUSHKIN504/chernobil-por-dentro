/* Datos históricos. Horas contadas desde las 00:00 del 25 de abril de 1986. */
(function (raiz, d) {
  if (typeof module === 'object' && module.exports) module.exports = d; else raiz.Datos = d;
})(typeof self !== 'undefined' ? self : this, {
  historia: [[0, 3200], [1.1, 3100], [4.8, 1600], [8, 1520], [13.08, 1600], [15.17, 1500], [16.83, 1600],
    [23.17, 1600], [24.08, 720], [24.47, 500], [24.5, 30], [24.6, 30], [24.65, 160], [25.05, 200], [25.39, 200]],
  orm: [
    { t: 1.08, v: 31, n: '01:05 · 31 barras' },
    { t: 7.17, v: 13.2, n: '07:10 · 13,2 barras (el cálculo omitió 12 barras automáticas)' },
    { t: 15.17, v: 16.8, n: '15:10 · 16,8 barras' },
    { t: 22.75, v: 26, n: '22:45 · 26 barras' },
    { t: 24, v: 24, n: '24:00 · 24 barras' },
    { t: 25.375, v: 8, n: '01:22:30 · 6–8 barras (calculado después del accidente)' }
  ],
  // tipo: r = registrado, c = calculado después, t = testimonio o diario de operación
  // f = claves de FUENTES
  registro: [
    { h: '00:05', tipo: 't', que: 'Potencia térmica: 720 MW', lee: 'Es el mínimo previsto para la prueba (700–1000 MW). Hasta aquí, todo según el programa.', f: ['cyclo', 'wiki'] },
    { h: '00:28', tipo: 't', que: 'Cambio de regulador automático; la potencia cae', lee: 'Un regulador sale y el otro no entra. La cifra habitual es 30 MW, aunque el autor del análisis del registro operativo dice que la gráfica no la respalda.', f: ['certus', 'cyclo'] },
    { h: '00:39–00:42', tipo: 'r', que: 'DREG no graba: cambio de cinta', lee: 'Un vacío real en los datos, justo durante la recuperación de potencia.', f: ['certus'] },
    { h: '01:03', tipo: 't', que: 'Potencia estabilizada en 200 MW; entra la séptima bomba', lee: 'Para llegar aquí hubo que extraer casi todas las barras y así compensar el xenón.', f: ['cyclo', 'malko'] },
    { h: '01:07', tipo: 't', que: 'Entra la octava bomba', lee: 'Mucho caudal y poca potencia: el agua recorre el núcleo casi a temperatura de ebullición.', f: ['cyclo'] },
    { h: '01:22:30', tipo: 'c', que: 'Margen de reactividad (ORM): 6–8 barras', lee: 'Se guardaron parámetros en cinta, pero este valor se calculó después del accidente. Los operadores no lo vieron.', f: ['certus', 'malko'] },
    { h: '01:23:04', tipo: 'r', que: 'Se cierran las válvulas de la turbina 8', lee: 'Empieza la prueba. Cuatro de las ocho bombas pasan a depender de una turbina que se frena.', f: ['insag', 'certus'] },
    { h: '01:23:04–39', tipo: 'r', que: 'El caudal baja de 56.800 a 51.000 m³/h', lee: 'Un 10 % menos de agua: algo más de vapor y, por tanto, algo más de reactividad.', f: ['karpan'] },
    { h: '01:23:20–33', tipo: 'r', que: 'Los reguladores automáticos se insertan', lee: 'AR-1 llega a su tope inferior a las 01:23:33. El sistema estaba compensando una reactividad que subía.', f: ['certus'] },
    { h: '01:23:40', tipo: 'r', que: 'Señal AZ-5', lee: 'Todas las barras empiezan a bajar. El teletipo marca 01:23:39 y DREG 01:23:40.', f: ['certus', 'nei'] },
    { h: '01:23:43', tipo: 'r', que: 'Alarmas por periodo y por exceso de potencia', lee: 'Han pasado tres segundos y la potencia supera unos 530 MW. Tendría que estar bajando.', f: ['certus', 'wiki'] },
    { h: '01:23:47', tipo: 'r', que: 'Sube bruscamente la presión en los separadores', lee: 'El agua se está convirtiendo en vapor en todo el circuito.', f: ['cyclo'] },
    { h: '01:23:49', tipo: 'r', que: 'Presión en el espacio del reactor; se pierden los 48 V', lee: 'La primera señal indica rotura de canales. Sin 48 V se sueltan los embragues, pero las barras ya no caen.', f: ['certus', 'cyclo'] },
    { h: '01:24', tipo: 't', que: '«Fuertes golpes»: las barras se han detenido', lee: 'Es la última anotación del operador del reactor. No llegaron al tope inferior.', f: ['certus'] }
  ],
  fuentes: {
    insag: { n: 'INSAG-7 (OIEA, 1992), edición rusa', u: 'https://www-pub.iaea.org/MTCD/Publications/PDF/Pub913r_web.pdf', e: 'Solo extractos', d: 'Informe internacional de referencia. Lo hemos consultado en extractos de buscador: el servidor no permitió leer el documento completo.' },
    karpan: { n: 'N. Karpan, «Chernóbil. La venganza del átomo pacífico»', u: 'http://accidont.ru/memo/Karpan_05.html', e: 'Solo extractos', d: 'De aquí salen los caudales del circuito. El sitio está caído, así que usamos los extractos del buscador.' },
    certus: { n: 'Certus, «Chernóbil II. La avería»', u: 'https://certus.livejournal.com/36911.html', e: 'Leída', d: 'Reconstrucción en ruso a partir del diario de operación, DREG y el teletipo. Es una fuente secundaria.' },
    cyclo: { n: 'Циклопедия, cronología según DREG', u: 'https://cyclowiki.org/wiki/Хронология_аварии_на_Чернобыльской_АЭС', e: 'Leída', d: 'Enciclopedia en ruso. Advierte que DREG puede ir un segundo retrasado.' },
    malko: { n: 'M. Malko, «The Chernobyl Reactor: Design Features and Reasons for Accident»', u: 'https://www.rri.kyoto-u.ac.jp/NSRG/reports/kr79/kr79pdf/Malko1.pdf', e: 'Leída en parte', d: 'Academia de Ciencias de Bielorrusia. Geometría de las barras, calidad del vapor y debate entre hipótesis.' },
    nei: { n: 'A. Diátlov, «Why INSAG has still got it wrong»', u: 'https://www.neimagazine.com/analysis/why-insag-has-still-got-it-wrong/', e: 'Leída', d: 'Diátlov dirigía la prueba, y por eso es parte interesada. Aporta coeficientes y critica el informe oficial.' },
    epj: { n: 'Mercier et al., «A simplified analysis of the Chernobyl accident» (EPJ-N, 2021)', u: 'https://www.epj-n.org/articles/epjn/full_html/2021/01/epjn200018/epjn200018.html', e: 'Solo extractos', d: 'Cálculo Monte Carlo del efecto de las barras: +396 pcm con xenón y −344 pcm sin él. Es nuestro punto de calibración.' },
    wna: { n: 'World Nuclear Association, reactores RBMK', u: 'https://world-nuclear.org/information-library/appendices/rbmk-reactors', e: 'Leída', d: 'Geometría del desplazador y cambios hechos después de 1986.' },
    wiki: { n: 'Wikipedia: Chernobyl disaster y RBMK', u: 'https://en.wikipedia.org/wiki/RBMK', e: 'Leída en parte', d: 'Coeficiente de vacío de +4,5 β, velocidad de las barras y número de canales.' }
  }
});
