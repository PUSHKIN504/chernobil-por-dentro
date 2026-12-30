/* Modelo físico simplificado del RBMK-1000 (Unidad 4).
 *
 * Cinética neutrónica 1D axial, un grupo de energía, 6 grupos de neutrones retardados,
 * acoplada a: temperatura del combustible, entalpía y vapor del refrigerante,
 * movimiento de barras (con desplazador de grafito) y un perfil de xenón fijo.
 *
 * Es un modelo DIDÁCTICO: cada parámetro indica si es un dato publicado [F: fuente],
 * una propiedad física conocida [P] o un valor ajustado/supuesto por nosotros [A].
 * z se mide desde ARRIBA del núcleo hacia abajo, en metros.
 */
(function (raiz, fabrica) {
  if (typeof module === 'object' && module.exports) module.exports = fabrica();
  else raiz.Fisica = fabrica();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const C = {
    H: 7.0,              // altura del núcleo, m [F: WNA / Wikipedia RBMK]
    N: 70,               // nodos axiales
    Pnom: 3200,          // potencia térmica nominal, MW [F]
    beta: 0.0048,        // fracción efectiva de retardados con combustible quemado [A: típico RBMK]
    Lambda: 0.8e-3,      // tiempo de generación de neutrones, s [A: las fuentes difieren]
    M2: 0.022,           // área de migración, m² [A: calibrado con el efecto AZ-5 publicado]
    dExt: 0.5,           // longitud de extrapolación en los extremos, m [A]
    // Fracciones relativas y constantes de decaimiento (U-235, térmico) [P: Keepin]
    bRel: [0.033, 0.219, 0.196, 0.395, 0.115, 0.042],
    lam: [0.0124, 0.0305, 0.111, 0.301, 1.14, 3.01],
    // Agua y vapor a 7 MPa [P: tablas de vapor]
    rhoF: 740, rhoG: 36.5, hF: 1267.5, hFG: 1505, cp: 5.4, Tsat: 285.8,
    dhFdP: 0.0496,       // kJ/kg por kPa [P]
    slip: 1.5,           // deslizamiento vapor/agua [A]
    area: 3.75,          // área de paso total, m² [A: ~1661 canales de ~22,5 cm²]
    mFuel: 215e3,        // kg de UO2 [A]
    cFuel: 0.30,         // kJ/kg·K [P]
    UA: 6.4,             // MW/K combustible→refrigerante [A: ~500 °C de salto a plena potencia]
    fDir: 0.025,         // fracción del calor depositada directamente en el agua [A]
    aDop: -1.2e-5,       // 1/K, coeficiente de temperatura del combustible [A: típico RBMK]
    bloqueo: 4,          // pérdida de caudal al expandirse el vapor [A: da la caída de 35-40 % registrada]
    // Barras
    nBarras: 167,        // barras de control de inserción superior [F]
    vBarra: 0.4,         // m/s [F]
    Ldesp: 4.5,          // desplazador de grafito, m [F: WNA]
    Lagua: 1.25,         // columnas de agua, m [F: WNA]
    kAbs: -0.00038,      // Δk local por barra: absorbente respecto a agua [A: calibrado]
    kGra: 0.00012,       // Δk local por barra: grafito respecto a agua [A: calibrado]
    picoRadial: 2.2,     // canal más caliente respecto a la media [A]
    entalpiaFallo: 840   // kJ/kg (~200 cal/g): daño del combustible en ensayos de reactividad [P: orden de magnitud]
  };
  const dz = C.H / C.N;

  const DEFECTO = {
    P0: 200,             // MW
    orm: 8,              // barras equivalentes
    xenon: 0.035,        // amplitud Δk del xenón [A]
    sesgo: 0.3,          // xenón más concentrado arriba (0 = simétrico) [A]
    alfaVacioBeta: 4.5,  // coef. de vacío total, en β, con ORM = 8 [F: +4,5 β]
    Q0: 56800, Q1: 51000,// m³/h al inicio y a los 35 s [F: Karpan]
    subenf: 12,          // kJ/kg por debajo de saturación a la entrada [A: ~2 °C]
    calent: 0.45,        // kJ/kg·s: el agua de entrada se calienta [A]
    dPdt: 6,             // kPa/s, subida de presión en los separadores [F: INSAG-7]
    prueba: true,        // se cierra el vapor a la turbina y decaen las bombas
    tAZ5: 36,            // s tras 01:23:04; null = no se pulsa
    disenoNuevo: false,  // barras posteriores a 1986
    tMax: 70,
    fdt: 1               // factor del paso de tiempo (para comprobar convergencia)
  };

  const zc = Array.from({ length: C.N }, (_, i) => (i + 0.5) * dz);
  const solape = (i, a, b) => Math.max(0, Math.min((i + 1) * dz, b) - Math.max(i * dz, a)) / dz;

  /* Δk local de UNA barra cuyo absorbente ha entrado x metros. */
  function barra(i, x, nuevo) {
    const abs = solape(i, 0, x);
    // Diseño nuevo: no queda columna de agua bajo el desplazador
    const ini = C.Lagua + x, fin = nuevo ? C.H : Math.min(C.H, C.Lagua + C.Ldesp + x);
    return C.kAbs * abs + C.kGra * (fin > ini ? solape(i, ini, fin) : 0);
  }

  function fraccionVapor(x) {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    return 1 / (1 + C.slip * ((1 - x) / x) * (C.rhoG / C.rhoF));
  }

  /* Balance estacionario de calor del circuito: calidad y vacío a la salida. */
  function balance(P, Qm3h, subenf) {
    const G = Qm3h * C.rhoF / 3600;
    const dh = P * 1000 / G;
    const x = (dh - subenf) / C.hFG;
    return { G, dh, x, alfa: fraccionVapor(x), dT: dh / C.cp, zEbull: dh > subenf ? C.H * (1 - subenf / dh) : 0 };
  }

  /* Resuelve (diag)·φ - M²∇²φ = b  (tridiagonal, Thomas) */
  let r = C.M2 / (dz * dz);
  const fant = 1 - dz / (C.dExt + dz / 2);
  function tridiag(diag, b, out) {
    const n = C.N, c = tridiag.c, d = tridiag.d;
    for (let i = 0; i < n; i++) {
      let D = diag[i] + 2 * r;
      if (i === 0 || i === n - 1) D -= r * fant;
      const m = i ? D + r * c[i - 1] : D;
      c[i] = -r / m;
      d[i] = (b[i] + (i ? r * d[i - 1] : 0)) / m;
    }
    out[n - 1] = d[n - 1];
    for (let i = n - 2; i >= 0; i--) out[i] = d[i] - c[i] * out[i + 1];
  }
  tridiag.c = new Float64Array(C.N); tridiag.d = new Float64Array(C.N);

  /* Autovalor: desplazamiento s de k que hace crítico al reactor. */
  function critico(k, phi) {
    r = C.M2 / (dz * dz);
    const n = C.N, sig = 0.08, diag = new Float64Array(n), out = new Float64Array(n);
    let mu = 0;
    for (let i = 0; i < n; i++) diag[i] = 1 - k[i] + sig;
    for (let it = 0; it < 400; it++) {
      tridiag(diag, phi, out);
      let a = 0, b = 0;
      for (let i = 0; i < n; i++) { a += phi[i]; b += out[i]; }
      const nuevo = a / b;
      for (let i = 0; i < n; i++) phi[i] = out[i] * nuevo;
      if (Math.abs(nuevo - mu) < 1e-11) { mu = nuevo; break; }
      mu = nuevo;
    }
    return mu - sig;
  }

  function simular(opciones) {
    const p = Object.assign({}, DEFECTO, opciones), n = C.N;
    const vol = C.area * dz;                       // m³ de agua por nodo
    const nReg = Math.min(C.nBarras, p.orm * 2);   // barras a media altura: cada una vale ~0,5
    const nFuera = C.nBarras - nReg;
    const aV = p.alfaVacioBeta * C.beta + (8 - p.orm) * 0.0002; // 25 barras ≈ 0,5 % [F: Laletin/Dyatlov]
    const v = p.disenoNuevo ? C.H / 12 : C.vBarra; // 12 s tras la reforma [F: WNA]

    const kBarras = new Float64Array(n), kXe = new Float64Array(n), kB0 = new Float64Array(n);
    const ponerBarras = (x, dst) => {
      const xr = Math.min(C.H, 3.5 + x);
      for (let i = 0; i < n; i++)
        dst[i] = nFuera * barra(i, x, p.disenoNuevo) + nReg * barra(i, xr, p.disenoNuevo);
    };
    ponerBarras(0, kB0); kBarras.set(kB0);
    for (let i = 0; i < n; i++) {
      const u = zc[i] / C.H;
      kXe[i] = -p.xenon * Math.sin(Math.PI * u) * (1 + p.sesgo * (1 - 2 * u));
    }

    // --- Estado inicial: iterar flujo ↔ vapor ↔ criticidad
    const phi = new Float64Array(n).fill(1), h = new Float64Array(n), T = new Float64Array(n),
      alfa = new Float64Array(n), k = new Float64Array(n);
    const n0 = p.P0 / C.Pnom;
    let G = p.Q0 * C.rhoF / 3600, k0 = 1;
    for (let it = 0; it < 80; it++) {
      let hz = C.hF - p.subenf;
      for (let i = n - 1; i >= 0; i--) {           // el agua sube
        hz += phi[i] * n0 * C.Pnom * 1000 / n / G;
        h[i] = hz;
        alfa[i] = 0.5 * alfa[i] + 0.5 * fraccionVapor((hz - C.hF) / C.hFG);
        const Tw = Math.min(C.Tsat, C.Tsat - (C.hF - hz) / C.cp);
        T[i] = Tw + phi[i] * n0 * C.Pnom * (1 - C.fDir) / C.UA;
        k[i] = 1 + kBarras[i] + kXe[i] + aV * alfa[i] + C.aDop * (T[i] - C.Tsat);
      }
      k0 = critico(k, phi);
      let s = 0; for (let i = 0; i < n; i++) s += phi[i];
      for (let i = 0; i < n; i++) phi[i] *= n / s;
    }
    const phi0 = Float64Array.from(phi), alfa0 = Float64Array.from(alfa), T0 = Float64Array.from(T);
    for (let i = 0; i < n; i++) phi[i] *= n0;
    const prec = C.lam.map((l, g) => Float64Array.from(phi, f => C.beta * C.bRel[g] * f / l));

    // --- Transitorio
    const diag = new Float64Array(n), b = new Float64Array(n), nuevo = new Float64Array(n);
    const serie = []; let t = 0, ar = 0, Pant = p.P0, x = 0, energia = 0, fin = 'tiempo', prox = 0;
    let t530 = null, pico = 0;
    const arMin = -0.5 * C.beta, arMax = 0.1 * C.beta;   // margen de los reguladores automáticos [A]
    let dt = 0.002 * p.fdt;

    const guardar = (P) => {
      let w = 0, rb = 0, rv = 0, rd = 0, am = 0, tm = 0, hm = 0;
      for (let i = 0; i < n; i++) {
        const q = phi0[i] * phi[i]; w += q;
        rb += q * (kBarras[i] - kB0[i]); rv += q * aV * (alfa[i] - alfa0[i]); rd += q * C.aDop * (T[i] - T0[i]);
        am += alfa[i] / n; tm += T[i] / n; hm = Math.max(hm, T[i]);
      }
      const f = 1 / (w * C.beta);
      serie.push({
        t, P, Q: G * 3600 / C.rhoF, x, vacio: am, Tmed: tm, Tmax: hm,
        rBarras: rb * f, rVacio: rv * f, rDoppler: rd * f, rAR: ar / C.beta,
        rho: (rb + rv + rd) * f + ar / C.beta,
        flujo: Float32Array.from(phi), alfa: Float32Array.from(alfa)
      });
    };
    guardar(p.P0);

    while (t < p.tMax) {
      t += dt;
      const tp = p.prueba ? t : 0;
      const Q = tp > 0 ? Math.max(0.6 * p.Q0, p.Q0 + (p.Q1 - p.Q0) * tp / 35) : p.Q0;
      let exceso = 0;
      for (let i = 0; i < n; i++) exceso += (alfa[i] - alfa0[i]) / n;
      G = Q * C.rhoF / 3600 / (1 + C.bloqueo * Math.max(0, exceso - 0.05));
      const hf = C.hF + C.dhFdP * p.dPdt * Math.min(tp, 60);
      const hin = C.hF - p.subenf + p.calent * Math.min(tp, 60);

      const scram = p.tAZ5 !== null && t >= p.tAZ5;
      if (scram) { x = Math.min(C.H, (t - p.tAZ5) * v); ponerBarras(x, kBarras); }

      for (let i = 0; i < n; i++) {
        k[i] = 1 + k0 + kBarras[i] + kXe[i] + aV * alfa[i] + C.aDop * (T[i] - C.Tsat) + ar;
        let ret = 0, src = 0;
        for (let g = 0; g < 6; g++) {
          const q = 1 / (1 + C.lam[g] * dt);
          src += C.lam[g] * prec[g][i] * q;
          ret += C.lam[g] * dt * C.beta * C.bRel[g] * q;
        }
        diag[i] = C.Lambda / dt + 1 - k[i] + C.beta - ret;
        b[i] = C.Lambda / dt * phi[i] + src;
      }
      tridiag(diag, b, nuevo);
      let s = 0;
      for (let i = 0; i < n; i++) {
        phi[i] = Math.max(0, nuevo[i]); s += phi[i];
        for (let g = 0; g < 6; g++)
          prec[g][i] = (prec[g][i] + dt * C.beta * C.bRel[g] * phi[i]) / (1 + C.lam[g] * dt);
      }
      const P = s / n * C.Pnom;
      energia += P * dt; pico = Math.max(pico, P);

      // Calor: combustible → agua, con el agua avanzando de abajo a arriba
      let hAnt = hin, roto = false;
      for (let i = n - 1; i >= 0; i--) {
        const q = phi[i] * C.Pnom / n;                          // MW en el nodo
        const Tw = Math.min(C.Tsat, C.Tsat - (hf - h[i]) / C.cp);
        const cf = C.mFuel / n * C.cFuel / 1000;                // MJ/K
        const ua = C.UA / n;
        T[i] = (T[i] + dt * ((1 - C.fDir) * q + ua * Tw) / cf) / (1 + dt * ua / cf);
        const qa = ua * (T[i] - Tw) + C.fDir * q;
        const rho = alfa[i] * C.rhoG + (1 - alfa[i]) * C.rhoF, m = rho * vol, c = G * dt / m;
        h[i] = (h[i] + c * hAnt + qa * 1000 * dt / m) / (1 + c);
        hAnt = h[i];
        alfa[i] = fraccionVapor((h[i] - hf) / C.hFG);
        if (C.cFuel * (C.Tsat + C.picoRadial * (T[i] - C.Tsat)) > C.entalpiaFallo) roto = true;
      }

      // Reguladores automáticos (AR): actúan hasta agotar su recorrido o hasta el AZ-5
      if (!scram) {
        const u = -(0.10 * (P / p.P0 - 1) + 0.6 * (P - Pant) / (dt * P)) * C.beta;
        const lim = 0.12 * C.beta;
        ar = Math.min(arMax, Math.max(arMin, ar + dt * Math.max(-lim, Math.min(lim, u))));
      }
      const tasa = Math.abs(P - Pant) / (P * dt);
      Pant = P;
      if (t530 === null && P > 530) t530 = t;
      const alto = tasa > 1.5;
      dt = (alto ? 0.0005 : 0.002) * p.fdt;
      if (t >= prox || (alto && t - serie[serie.length - 1].t > 0.005)) { guardar(P); prox = t + 0.05; }
      if (roto) { guardar(P); fin = 'destruccion'; break; }
      if (scram && x >= C.H && P < 0.05 * p.P0) { guardar(P); fin = 'parado'; break; }
    }
    return { p, serie, fin, tFin: t, t530, pico, energia, flujo0: phi0, nReg, nFuera, aVbeta: aV / C.beta };
  }

  /* Efecto estático de insertar las barras x metros, sin realimentación. pcm */
  function reactividadBarras(x, opciones) {
    const p = Object.assign({}, DEFECTO, opciones), n = C.N;
    const nReg = Math.min(C.nBarras, p.orm * 2), nF = C.nBarras - nReg;
    const k = (xx) => Float64Array.from({ length: n }, (_, i) => {
      const u = zc[i] / C.H;
      return 1 + nF * barra(i, xx, p.disenoNuevo) + nReg * barra(i, Math.min(C.H, 3.5 + xx), p.disenoNuevo)
        - p.xenon * Math.sin(Math.PI * u) * (1 + p.sesgo * (1 - 2 * u));
    });
    const a = critico(k(0), new Float64Array(n).fill(1)), b = critico(k(x), new Float64Array(n).fill(1));
    return (a - b) * 1e5;
  }

  // --- Xenón (cinética puntual) -------------------------------------------------
  const XE = { gI: 0.0639, gX: 0.0024, lI: 2.87e-5, lX: 2.09e-5, sPhi: 6.0e-5, rhoNom: -0.027 };
  /* historia: [[horas, MW], ...] lineal a tramos. Devuelve reactividad del xenón en β. */
  function xenon(historia, tFin, paso = 60) {
    const f = (th) => {
      for (let i = 1; i < historia.length; i++)
        if (th <= historia[i][0]) {
          const [a, A] = historia[i - 1], [b, B] = historia[i];
          return (b === a ? B : A + (B - A) * (th - a) / (b - a)) / C.Pnom;
        }
      return historia[historia.length - 1][1] / C.Pnom;
    };
    const eq = (q) => ({ I: XE.gI * q / XE.lI, X: (XE.gI + XE.gX) * q / (XE.lX + XE.sPhi * q) });
    const ref = eq(1).X, ini = eq(historia[0][1] / C.Pnom);
    let I = ini.I, X = ini.X; const out = [];
    for (let t = historia[0][0] * 3600, j = 0; t <= tFin * 3600; t += paso, j++) {
      const q = f(t / 3600);
      if (j % 5 === 0) out.push({ t: t / 3600, P: q * C.Pnom, rho: XE.rhoNom * X / ref / C.beta });
      I += paso * (XE.gI * q - XE.lI * I);
      X += paso * (XE.gX * q + XE.lI * I - (XE.lX + XE.sPhi * q) * X);
    }
    return out;
  }

  return { C, DEFECTO, XE, zc, critico, tridiag, simular, balance, reactividadBarras, fraccionVapor, xenon, barra };
});
