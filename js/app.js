(() => {
  'use strict';
  const $ = id => document.getElementById(id), { linea, num } = Graf, F = Fisica, D = Datos;
  const COL = { barras: '#e8692a', vapor: '#4a96ee', doppler: '#25a37f', ar: '#9d7be0', tinta: '#edf1ee' };
  const pintores = [];                                   // se repiten al cambiar el ancho
  const crea = (n, p = {}, ...h) => { const e = Object.assign(document.createElement(n), p); e.append(...h); return e; };

  /* Crea controles deslizantes ligados a un objeto de estado. */
  function controles(caja, defs, est, alCambiar) {
    const sync = [];
    for (const d of defs) {
      if (d.si) {
        const c = crea('input', { type: 'checkbox' });
        c.addEventListener('change', () => { est[d.k] = c.checked; alCambiar(); });
        caja.append(crea('label', { className: 'casilla' }, c, crea('span', {}, d.n)));
        c.parentElement.querySelector('span').style.display = 'block';
        sync.push(() => { c.checked = est[d.k]; }); continue;
      }
      const o = crea('output'), i = crea('input', { type: 'range', min: d.a, max: d.b, step: d.p });
      const l = crea('label', {}, crea('span', {}, d.n, o), i); if (d.nota) l.append(crea('small', {}, d.nota));
      const f = () => { o.textContent = d.f(est[d.k]); };
      i.addEventListener('input', () => { est[d.k] = +i.value; f(); alCambiar(); });
      sync.push(() => { i.value = est[d.k]; f(); }); caja.append(l);
    }
    const s = () => sync.forEach(f => f()); s(); return s;
  }
  function botones(caja, lista, elegir) {
    const bs = lista.map((q, i) => crea('button', { type: 'button', textContent: q.n, onclick: () => { marcar(i); elegir(q); } }));
    const marcar = i => bs.forEach((b, j) => b.setAttribute('aria-pressed', i === j)); caja.append(...bs); marcar(0); return marcar;
  }

  // ---------- 1. Xenón
  const horaDia = t => { const h = ((t % 24) + 24) % 24, m = Math.round((h % 1) * 60); const H = Math.floor(h) + (m === 60 ? 1 : 0); return `${t < 24 ? '25' : '26'} abr, ${String(H).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`; };
  const ejeH = [0, 4, 8, 12, 16, 20, 24].map(h => [h, String(h % 24).padStart(2, '0') + ':00']);
  const xe = F.xenon(D.historia, 25.4);
  pintores.push(() => {
    linea($('g-pot'), { titulo: 'Potencia térmica del 25 al 26 de abril', x: [0, 25.6], y: [0, 3200], yt: [0, 1600, 3200], xt: ejeH, alto: 170, fx: horaDia, ft: v => num(v) + ' MW', series: [{ n: 'Potencia', c: COL.barras, d: D.historia }] });
    linea($('g-xe'), { titulo: 'Reactividad del xenón', x: [0, 25.6], y: [-8, 0], yt: [-8, -4, 0], xt: ejeH, alto: 170, fx: horaDia, ft: v => num(v, 2) + ' β', series: [{ n: 'Xenón', c: COL.vapor, d: xe.map(q => [q.t, q.rho]) }] });
    linea($('g-orm'), { titulo: 'Margen operativo de reactividad', x: [0, 25.6], y: [0, 35], yt: [0, 15, 30], xt: ejeH, alto: 170, fx: horaDia, refs: [[15, 'Límite de parada']], series: [{ n: 'ORM', c: COL.tinta, puntos: true, d: D.orm.map(q => [q.t, q.v, q.n]) }] });
  });

  // ---------- 2. Agua
  const agua = { P: 200, Q: 56800, s: 12 };
  function pintaAgua() {
    const b = F.balance(agua.P, agua.Q, agua.s), b2 = F.balance(agua.P, agua.Q * 0.9, agua.s), pc = v => num(v * 100, 1) + ' %';
    const fila = (t, v, c) => crea('div', {}, crea('span', {}, t), crea('b', {}, v), crea('code', {}, c));
    $('agua-calc').replaceChildren(
      fila('Masa de agua por segundo', num(b.G) + ' kg/s', `G = ${num(agua.Q)} m³/h × 740 kg/m³ ÷ 3600`),
      fila('Energía que recibe cada kilo', num(b.dh, 1) + ' kJ/kg', `Δh = ${num(agua.P)} MW ÷ ${num(b.G)} kg/s`),
      fila('Fracción de la masa que hierve', b.x > 0 ? num(b.x * 100, 2) + ' %' : 'No hierve', `x = (${num(b.dh, 1)} − ${num(agua.s)}) ÷ 1505`),
      fila('Volumen ocupado por vapor a la salida', pc(b.alfa), 'α = 1 ÷ [1 + S·(1−x)/x·ρv/ρa]'),
      fila('Si el caudal baja un 10 %', `${pc(b.alfa)} → ${pc(b2.alfa)}`, b.alfa > 0 ? `el vapor se multiplica por ${num(b2.alfa / b.alfa, 2)}` : 'sigue sin hervir o empieza a hacerlo'));
    const d = []; for (let P = 0; P <= 3200; P += 20) d.push([P, F.balance(P, agua.Q, agua.s).alfa * 100]);
    linea($('g-vac'), { titulo: 'Vapor frente a potencia', x: [0, 3200], y: [0, 100], yt: [0, 25, 50, 75, 100], xt: [0, 800, 1600, 2400, 3200].map(v => [v, num(v)]), alto: 340, marcas: [[agua.P, num(agua.P) + ' MW']], fx: v => num(v) + ' MW', ft: v => num(v, 1) + ' %', series: [{ n: 'Vapor', c: COL.vapor, d }] });
  }
  const syncA = controles($('agua-ctl'), [
    { k: 'P', n: 'Potencia térmica', a: 50, b: 3200, p: 10, f: v => num(v) + ' MW' },
    { k: 'Q', n: 'Caudal del circuito', a: 20000, b: 60000, p: 200, f: v => num(v) + ' m³/h' },
    { k: 's', n: 'Margen hasta hervir, a la entrada', a: 0, b: 100, p: 1, f: v => `${num(v)} kJ/kg (${num(v / F.C.cp, 1)} °C)` }], agua, () => { marcaA(-1); pintaAgua(); });
  const marcaA = botones($('agua-pre'), [{ n: '26 de abril, 01:23', v: { P: 200, Q: 56800, s: 12 } }, { n: 'Plena potencia', v: { P: 3200, Q: 48000, s: 75 } }], q => { Object.assign(agua, q.v); syncA(); pintaAgua(); });
  pintores.push(pintaAgua);

  // ---------- 3. Barra
  const bar = { x: 0, orm: 8, xe: true, nuevo: false };
  function pintaBarra() {
    const h = 400, y = z => 20 + z / 7 * h, x = bar.x, ini = 1.25 + x, fin = bar.nuevo ? 7 : Math.min(7, 5.75 + x);
    const r = (a, b, c) => b > a ? `<rect x="34" width="52" y="${y(a)}" height="${y(b) - y(a)}" fill="${c}"/>` : '';
    const t = (a, b, n) => b - a > .45 ? `<text x="94" y="${y((a + b) / 2) + 4}" class="fuerte">${n}</text>` : '';
    $('canal').innerHTML = `<svg viewBox="0 0 190 450" role="img" aria-label="Canal de una barra de control: absorbente, agua y grafito"><rect x="34" y="${y(0)}" width="52" height="${h}" fill="#2f7f9c"/>${r(0, x, '#e8692a')}${r(ini, fin, '#5b676b')}<rect x="34" y="${y(0)}" width="52" height="${h}" fill="none" stroke="#edf1ee" stroke-width="1.5"/>${t(0, x, 'Absorbente')}${t(x, Math.min(7, ini), 'Agua')}${t(ini, fin, 'Grafito')}${t(fin, 7, 'Agua')}<text x="26" y="${y(0) + 5}" text-anchor="end">0</text><text x="26" y="${y(7) + 4}" text-anchor="end">7 m</text></svg>`;
    const o = { orm: bar.orm, disenoNuevo: bar.nuevo }, ox = bar.xe ? o : { ...o, xenon: 0 };
    const v = F.reactividadBarras(x, ox), seg = x / (bar.nuevo ? 7 / 12 : .4);
    $('barra-calc').replaceChildren(
      crea('div', {}, crea('span', {}, 'Tiempo desde AZ-5'), crea('b', {}, num(seg, 1) + ' s')),
      crea('div', {}, crea('span', {}, Math.abs(v) < .5 ? 'Efecto: ninguno todavía' : v > 0 ? 'Efecto: acelera' : 'Efecto: frena'), crea('b', {}, `${v > 0 ? '+' : ''}${num(v)} pcm (${num(v / 480, 2)} β)`)));
    const c = ops => { const d = []; for (let q = 0; q <= 3.001; q += .1) d.push([q, F.reactividadBarras(q, ops)]); return d; };
    linea($('g-barra'), { titulo: 'Reactividad según la inserción', x: [0, 3], y: [-1200, 600], yt: [-1200, -600, 0, 600], xt: [0, 1, 2, 3].map(q => [q, q + ' m']), alto: 250, fx: q => num(q, 1) + ' m insertados', ft: q => num(q) + ' pcm', marcas: x <= 3 ? [[x, num(x, 1) + ' m']] : undefined,
      series: [{ n: 'Con xenón acumulado', c: COL.barras, d: c(o) }, { n: 'Sin xenón', c: COL.doppler, d: c({ ...o, xenon: 0 }) }] });
  }
  controles($('barra-ctl'), [
    { k: 'x', n: 'Bajar las barras', a: 0, b: 7, p: .1, f: v => num(v, 1) + ' m' },
    { k: 'orm', n: 'Margen operativo (ORM)', a: 4, b: 40, p: 1, f: v => v + ' barras' },
    { k: 'xe', si: 1, n: 'Xenón acumulado, como aquella noche' }, { k: 'nuevo', si: 1, n: 'Barras rediseñadas después de 1986' }], bar, () => pintaBarra());
  pintores.push(pintaBarra);

  // ---------- 4. Simulador
  const BASE = { P0: 200, orm: 8, xenon: .035, alfaVacioBeta: 4.5, subenf: 12, calent: .45, tAZ5: 36, az5: true, disenoNuevo: false, prueba: true };
  const ESC = [
    { n: 'Como ocurrió', v: {}, e: 'La prueba empieza a las 01:23:04 y AZ-5 se pulsa 36 segundos después. Los parámetros están calibrados para parecerse a los registros.' },
    { n: 'Sin pulsar AZ-5', v: { az5: false }, e: 'Con los mismos supuestos, los reguladores automáticos aguantan. No lo tomes como veredicto: compáralo con el siguiente escenario.' },
    { n: 'Sin AZ-5, agua más caliente', v: { az5: false, calent: .6 }, e: 'Solo cambia un dato incierto: el agua de entrada se calienta algo más deprisa. Los reguladores se agotan y la potencia se dispara sola.' },
    { n: 'AZ-5 al empezar la prueba', v: { tAZ5: 0 }, e: 'Pulsar el botón en cuanto se cierra la turbina, cuando aún hay menos vapor en el núcleo.' },
    { n: 'Con 30 barras de margen', v: { orm: 30 }, e: 'Cumpliendo el margen normal de 26–30 barras, muchas ya están a media altura y frenan en cuanto se mueven.' },
    { n: 'Barras posteriores a 1986', v: { disenoNuevo: true }, e: 'Sin columna de agua bajo el grafito y con inserción en 12 segundos. Todo lo demás queda igual.' }
  ];
  const est = { ...BASE }; let sim, gP, gR, idx = 0, anim = 0, cerca = true;
  const reloj = t => { const s = 4 + t; return `01:${String(23 + Math.floor(s / 60)).padStart(2, '0')}:${String(Math.floor(s % 60)).padStart(2, '0')}`; };
  function correr() {
    parar(); sim = F.simular({ ...est, tAZ5: est.az5 ? est.tAZ5 : null });
    pintaSim(); poner(sim.serie.length - 1);
    const v = $('veredicto'), pico = num(sim.pico), c = sim.t530 !== null && est.P0 < 530;
    v.className = 'veredicto' + (sim.fin === 'destruccion' ? ' mal' : '');
    v.textContent = sim.fin === 'destruccion' ? `El combustible se daña a las ${reloj(sim.tFin)}. Pico: ${pico} MW, ${num(sim.pico / 3200, 1)} veces la potencia nominal.`
      : sim.fin === 'parado' ? `El reactor se apaga. Pico: ${pico} MW${c ? ', suficiente para disparar la alarma de 530 MW' : ''}.` : `Sin daños al acabar la simulación (${reloj(sim.tFin)}). Pico: ${pico} MW.`;
  }
  function pintaSim() {
    if (!sim) return;
    const zoom = cerca && est.az5 && est.tAZ5 < sim.tFin, ini = zoom ? Math.max(0, est.tAZ5 - 3) : 0;
    const s = sim.serie.filter(q => q.t >= ini), T = zoom ? Math.min(sim.tFin, est.tAZ5 + 15) : sim.tFin, paso = zoom ? (T - ini > 12 ? 3 : 2) : 10, xt = [];
    for (let t = zoom ? est.tAZ5 % paso : 6; t <= T; t += paso) if (t >= ini) xt.push([t, reloj(t)]);
    $('sim-zoom').hidden = !est.az5;
    const marcas = []; if (est.az5) marcas.push([est.tAZ5, 'AZ-5']);
    const com = { x: [ini, T], xt, marcas, cursor: true, fx: reloj, alPulsar: t => { parar(); poner(sim.serie.reduce((a, q, i) => Math.abs(q.t - t) < Math.abs(sim.serie[a].t - t) ? i : a, 0)); } };
    gP = linea($('g-simP'), { ...com, titulo: 'Potencia simulada', log: true, y: [10, 100000], yt: [10, 100, 1000, 10000, 100000], alto: 230, refs: [[3200, 'Potencia nominal, 3200 MW']], ft: v => num(v) + ' MW', series: [{ n: 'Potencia', c: COL.tinta, d: s.map(q => [q.t, q.P]) }] });
    gR = linea($('g-simR'), { ...com, titulo: 'Componentes de la reactividad', y: [-4, 4], yt: [-4, -2, 0, 1, 2, 4], alto: 270, ft: v => num(v, 2) + ' β', series: [
      { n: 'Barras', c: COL.barras, d: s.map(q => [q.t, q.rBarras]) }, { n: 'Vapor', c: COL.vapor, d: s.map(q => [q.t, q.rVacio]) },
      { n: 'Combustible caliente (Doppler)', c: COL.doppler, d: s.map(q => [q.t, q.rDoppler]) }, { n: 'Reguladores automáticos', c: COL.ar, d: s.map(q => [q.t, q.rAR]) },
      { n: 'Total', c: COL.tinta, w: 3, d: s.map(q => [q.t, q.rho]) }] });
    if (sim.serie[idx]) poner(idx);
  }
  function poner(i) {
    idx = Math.min(i, sim.serie.length - 1); const q = sim.serie[idx];
    $('reloj').textContent = reloj(q.t); $('tiempo').value = q.t / sim.tFin * 1000; gP.poner(q.t); gR.poner(q.t);
    const L = [['Potencia', num(q.P) + ' MW'], ['Reactividad total', num(q.rho, 2) + ' β'], ['Vapor medio', num(q.vacio * 100) + ' %'], ['Caudal', num(q.Q) + ' m³/h'], ['Combustible (capa más caliente)', num(q.Tmax) + ' °C'], ['Barras insertadas', num(q.x, 1) + ' m']];
    $('lecturas').replaceChildren(...L.map(([a, b]) => crea('div', {}, crea('dt', {}, a), crea('dd', {}, b))));
    const c = $('nucleo'), g = c.getContext('2d'), n = F.C.N, dy = c.height / n; let mx = 0; for (const v of q.flujo) mx = Math.max(mx, v);
    g.fillStyle = '#0a1117'; g.fillRect(0, 0, 300, 300);
    for (let k = 0; k < n; k++) {
      g.fillStyle = '#e8692a'; g.fillRect(48, k * dy, q.flujo[k] / mx * 118, dy + .5);
      g.fillStyle = '#4a96ee'; g.fillRect(180, k * dy, q.alfa[k] * 118, dy + .5);
    }
    g.fillStyle = '#2a3840'; g.fillRect(8, 0, 28, 300); g.fillStyle = '#edf1ee'; g.fillRect(8, 0, 28, q.x / 7 * 300);
  }
  const parar = () => { cancelAnimationFrame(anim); anim = 0; $('play').textContent = 'Reproducir'; };
  $('play').onclick = () => {
    if (anim) return parar();
    let t = idx >= sim.serie.length - 1 ? (est.az5 ? Math.max(0, est.tAZ5 - 4) : 0) : sim.serie[idx].t, ant = performance.now(), i = 0;
    $('play').textContent = 'Pausar';
    const paso = a => { t += Math.min(.1, (a - ant) / 1000); ant = a; while (i < sim.serie.length - 1 && sim.serie[i].t < t) i++; poner(i); if (i < sim.serie.length - 1) anim = requestAnimationFrame(paso); else parar(); };
    anim = requestAnimationFrame(paso);
  };
  $('tiempo').addEventListener('input', e => { parar(); const t = e.target.value / 1000 * sim.tFin; let i = 0; while (i < sim.serie.length - 1 && sim.serie[i].t < t) i++; poner(i); });
  botones($('sim-zoom'), [{ n: 'Segundos tras AZ-5', v: true }, { n: 'Prueba completa', v: false }], q => { cerca = q.v; pintaSim(); });
  let espera;
  const syncS = controles($('sim-ctl'), [
    { k: 'az5', si: 1, n: 'Pulsar AZ-5' }, { k: 'disenoNuevo', si: 1, n: 'Barras rediseñadas' },
    { k: 'tAZ5', n: 'Momento de AZ-5', a: 0, b: 60, p: 1, f: reloj },
    { k: 'orm', n: 'Margen operativo (ORM)', a: 4, b: 40, p: 1, f: v => v + ' barras', nota: 'Aquella noche: 6–8' },
    { k: 'alfaVacioBeta', n: 'Coeficiente de vacío', a: 0, b: 6, p: .1, f: v => '+' + num(v, 1) + ' β', nota: 'Antes: +4,5. Tras la reforma: +0,7' },
    { k: 'xenon', n: 'Xenón en el centro y arriba', a: 0, b: .04, p: .001, f: v => num(v * 1e5) + ' pcm', nota: 'Supuesto: desplaza la potencia hacia abajo' },
    { k: 'subenf', n: 'Margen hasta hervir, a la entrada', a: 2, b: 40, p: 1, f: v => num(v / F.C.cp, 1) + ' °C', nota: 'Supuesto, coherente con las fuentes' },
    { k: 'calent', n: 'Calentamiento del agua de entrada', a: 0, b: .8, p: .01, f: v => num(v, 2) + ' kJ/kg·s', nota: 'Supuesto: es el dato que más pesa sin AZ-5' }], est,
    () => { marcaS(-1); $('sim-exp').textContent = 'Escenario propio, con las condiciones que has elegido.'; clearTimeout(espera); espera = setTimeout(correr, 150); });
  const marcaS = botones($('sim-pre'), ESC, q => { clearTimeout(espera); Object.assign(est, BASE, q.v); syncS(); $('sim-exp').textContent = q.e; correr(); });
  $('sim-exp').textContent = ESC[0].e; pintores.push(pintaSim);

  // ---------- 5. Registros
  const TIPO = { r: 'Registrado', c: 'Calculado después', t: 'Diario o testimonio' };
  const enlace = k => crea('a', { href: D.fuentes[k].u, target: '_blank', rel: 'noopener', textContent: { insag: 'INSAG-7', karpan: 'Karpan', certus: 'Certus', cyclo: 'Циклопедия', malko: 'Malko', nei: 'Diátlov', wiki: 'Wikipedia' }[k] });
  const tabla = t => $('reg').replaceChildren(...D.registro.filter(q => !t || q.tipo === t).map(q => crea('tr', {}, crea('td', {}, q.h), crea('td', {}, q.que), crea('td', {}, q.lee),
    crea('td', {}, crea('span', { className: 'tipo' }, TIPO[q.tipo]), crea('span', { className: 'origen' }, ...q.f.flatMap((k, i) => i ? [', ', enlace(k)] : [enlace(k)]))))));
  botones($('reg-fil'), [{ n: 'Todo' }, ...Object.entries(TIPO).map(([t, n]) => ({ t, n }))], q => tabla(q.t)); tabla();

  // ---------- 6. Parámetros y fuentes
  $('params').append(...[
    ['Altura del núcleo', '7 m', 'Publicado (WNA)'], ['Desplazador y columnas de agua', '4,5 m y 1,25 m', 'Publicado (WNA, Malko)'], ['Velocidad de las barras', '0,4 m/s', 'Publicado (Wikipedia)'],
    ['Coeficiente de vacío', '+4,5 β', 'Publicado (Wikipedia). Diátlov cree que pudo superar +5 β'], ['Caudal', '56.800 → 51.000 m³/h', 'Publicado (Karpan)'], ['Subida de presión', '6 kPa/s', 'Publicado (INSAG-7)'],
    ['Fracción de neutrones retardados, β', '0,0048', 'Supuesto típico para combustible gastado'], ['Tiempo de generación de neutrones', '0,8 ms', 'Supuesto. Hay fuentes que usan hasta 10 ms'], ['Coeficiente del combustible', '−1,2·10⁻⁵ por °C', 'Supuesto típico'],
    ['Valor de las barras y del grafito', '−38 y +12 pcm locales por barra', 'Calibrado'], ['Área de migración', '220 cm²', 'Calibrado'], ['Perfil del xenón', '3500 pcm, desplazado hacia arriba', 'Calibrado para acercarse a +396 pcm (EPJ-N)'],
    ['Calentamiento del agua de entrada', '0,45 kJ/kg·s', 'Calibrado'], ['Freno del vapor al caudal', 'factor 4', 'Calibrado'], ['Daño del combustible', '840 kJ/kg en el canal más caliente', 'Orden de magnitud de ensayos; el factor de canal, 2,2, es supuesto']
  ].map(f => crea('tr', {}, ...f.map(c => crea('td', {}, c)))));
  $('fuentes').append(...Object.values(D.fuentes).map(f => crea('li', {}, crea('a', { href: f.u, target: '_blank', rel: 'noopener', textContent: f.n }), crea('span', {}, `${f.e}. ${f.d}`))));

  // ---------- Arranque
  pintores.slice(0, 3).forEach(f => f()); correr();
  let ancho = innerWidth, tR; addEventListener('resize', () => { if (innerWidth === ancho) return; ancho = innerWidth; clearTimeout(tR); tR = setTimeout(() => pintores.forEach(f => f()), 150); });
})();
