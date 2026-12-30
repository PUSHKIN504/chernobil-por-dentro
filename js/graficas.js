/* Gráfica de líneas en SVG, con cursor y lectura de valores. Sin dependencias. */
const Graf = (() => {
  const NS = 'http://www.w3.org/2000/svg';
  const el = (n, a, t) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); if (t !== undefined) e.textContent = t; return e; };
  const num = (v, d = 0) => v.toLocaleString('es-ES', { minimumFractionDigits: d, maximumFractionDigits: d, useGrouping: 'always' }).replace('-', '−');

  /* o: { x:[min,max], y:[min,max], log, xt:[[v,txt]], yt:[v], series:[{n,c,d:[[x,y]],w,puntos}], marcas:[[x,txt]], refs:[[y,txt]],
         alto, fx, fy, cursor, alPulsar } */
  function linea(caja, o) {
    caja.classList.add('graf');
    const W = Math.max(280, caja.clientWidth || 600), H = o.alto || 220, m = { i: 54, d: 14, a: o.marcas ? 24 : 10, b: 26 };
    const X = v => m.i + (v - o.x[0]) / (o.x[1] - o.x[0]) * (W - m.i - m.d);
    const f = o.log ? Math.log10 : v => v;
    const Y = v => { const u = (f(Math.max(v, o.log ? o.y[0] : -1e9)) - f(o.y[0])) / (f(o.y[1]) - f(o.y[0])); return H - m.b - Math.min(1.02, Math.max(-.02, u)) * (H - m.a - m.b); };
    const s = el('svg', { viewBox: `0 0 ${W} ${H}`, height: H, role: 'img', 'aria-label': o.titulo || 'Gráfica' });
    for (const v of o.yt) {
      s.append(el('line', { x1: m.i, x2: W - m.d, y1: Y(v), y2: Y(v), stroke: v === 0 ? '#6b7b80' : '#2a3840', 'stroke-width': 1 }));
      s.append(el('text', { x: m.i - 8, y: Y(v) + 4, 'text-anchor': 'end' }, o.fy ? o.fy(v) : num(v)));
    }
    let ult = -99;
    for (const [v, t] of o.xt) { if (X(v) - ult < 58) continue; ult = X(v); s.append(el('text', { x: X(v), y: H - 6, 'text-anchor': 'middle' }, t)); }
    for (const [v, t] of o.refs || []) {
      s.append(el('line', { x1: m.i, x2: W - m.d, y1: Y(v), y2: Y(v), stroke: '#ff6a4a', 'stroke-width': 1.5 }));
      s.append(el('text', { x: m.i + 6, y: Y(v) - 6, class: 'fuerte' }, t));
    }
    let ocup = -99;
    for (const [v, t] of o.marcas || []) {
      s.append(el('line', { x1: X(v), x2: X(v), y1: m.a - 6, y2: H - m.b, stroke: '#edf1ee', 'stroke-width': 1 }));
      const an = t.length * 6.6, x0 = Math.min(X(v), W - an);
      if (x0 > ocup) { s.append(el('text', { x: x0, y: 11, class: 'fuerte' }, t)); ocup = x0 + an + 6; }
    }
    for (const q of o.series) {
      if (q.puntos) { for (const p of q.d) s.append(el('circle', { cx: X(p[0]), cy: Y(p[1]), r: 5, fill: q.c, stroke: '#0a1117', 'stroke-width': 2 })); continue; }
      const paso = Math.max(1, Math.floor(q.d.length / 900));
      let d = ''; q.d.forEach((p, i) => { if (i % paso === 0 || i === q.d.length - 1) d += (d ? 'L' : 'M') + X(p[0]).toFixed(1) + ' ' + Y(p[1]).toFixed(1); });
      s.append(el('path', { d, fill: 'none', stroke: q.c, 'stroke-width': q.w || 2, 'stroke-linejoin': 'round' }));
    }
    const cur = el('line', { y1: m.a, y2: H - m.b, stroke: '#ff6a4a', 'stroke-width': 1.5, visibility: 'hidden' }); s.append(cur);
    const tip = document.createElement('div'); tip.className = 'tip'; tip.hidden = true;
    caja.replaceChildren(s, tip);
    if (o.series.length > 1) {
      const l = document.createElement('div'); l.className = 'leyenda';
      for (const q of o.series) { const e = document.createElement('span'), i = document.createElement('i'); i.style.background = q.c; e.append(i, q.n); l.append(e); }
      caja.append(l);
    }
    const poner = v => { cur.setAttribute('x1', X(v)); cur.setAttribute('x2', X(v)); cur.setAttribute('visibility', v < o.x[0] || v > o.x[1] ? 'hidden' : 'visible'); };
    const cercano = (d, v) => { let a = 0, b = d.length - 1; while (b - a > 1) { const c = (a + b) >> 1; d[c][0] < v ? a = c : b = c; } return Math.abs(d[a][0] - v) < Math.abs(d[b][0] - v) ? d[a] : d[b]; };
    s.addEventListener('pointermove', e => {
      const r = s.getBoundingClientRect(), v = Math.min(o.x[1], Math.max(o.x[0], o.x[0] + ((e.clientX - r.left) * W / r.width - m.i) / (W - m.i - m.d) * (o.x[1] - o.x[0])));
      tip.replaceChildren();
      const cab = document.createElement('div'); cab.textContent = o.fx ? o.fx(v) : num(v, 1); tip.append(cab);
      for (const q of o.series) {
        const p = cercano(q.d, v), fila = document.createElement('div'), i = document.createElement('i'); i.style.background = q.c;
        fila.append(i, p[2] || `${q.n}: ${o.ft ? o.ft(p[1]) : num(p[1], 1)}`); tip.append(fila);
      }
      tip.hidden = false; if (!o.cursor) poner(v);
      const x = e.clientX - r.left; tip.style.left = Math.max(0, x > r.width / 2 ? x - tip.offsetWidth - 14 : x + 14) + 'px';
    });
    s.addEventListener('pointerleave', () => { tip.hidden = true; if (!o.cursor) cur.setAttribute('visibility', 'hidden'); });
    if (o.alPulsar) s.addEventListener('click', e => { const r = s.getBoundingClientRect(); o.alPulsar(o.x[0] + ((e.clientX - r.left) * W / r.width - m.i) / (W - m.i - m.d) * (o.x[1] - o.x[0])); });
    return { poner };
  }
  return { linea, num };
})();
