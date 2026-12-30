/* Reactor en tiempo real para el juego. Misma física que fisica.js, pero manejable paso a paso:
 * bancos de barras independientes, barras inferiores, bombas, y xenón que evoluciona en cada capa. */
(function (raiz, f) {
  if (typeof module === 'object' && module.exports) module.exports = f(require('./fisica.js')); else raiz.Planta = f(raiz.Fisica);
})(typeof self !== 'undefined' ? self : this, function (F) {
  'use strict';
  const C = F.C, X = F.XE, N = C.N, dz = C.H / N, vol = C.area * dz, S = Math.PI / C.H;
  const lim = (v, a, b) => Math.min(b, Math.max(a, v));
  /* Valor relativo de una barra insertada x metros (0–1): curva en S clásica. */
  const valor = x => x / C.H - Math.sin(2 * Math.PI * x / C.H) / (2 * Math.PI);
  const nUSP = 32, kUSP = C.kAbs;                       // barras cortas inferiores: solo absorbente, 3,5 m [A]

  class Planta {
    /* o: { P, bancos:[{n,x}], Q, factorXe, xenon: 'equilibrio' | {amp, sesgo}, ormHist, arMin, arMax, termico } */
    constructor(o) {
      this.o = o; this.t = 0; this.tx = 0; this.ref = o.P; this.auto = true; this.ar = 0; this.arMin = (o.arMin ?? -.5) * C.beta; this.arMax = (o.arMax ?? .5) * C.beta;
      this.b = o.bancos.map(q => ({ n: q.n, x: q.x, m: q.x })); this.usp = 0; this.uspM = 0; this.bombas = o.bombas ?? 8; this.prueba = null; this.scram = null; this.roto = false; this.factorXe = o.factorXe ?? 0;
      this.phi = new Float64Array(N).fill(1); this.h = new Float64Array(N); this.T = new Float64Array(N).fill(C.Tsat); this.a = new Float64Array(N); this.k = new Float64Array(N); this.kB = new Float64Array(N); this.kX = new Float64Array(N); this.I = new Float64Array(N); this.X = new Float64Array(N);
      this.Xref = (X.gI + X.gX) / (X.lX + X.sPhi); this.Qn = this.objetivoQ(); this.Qr = this.Qn; this.sub = this.subObj(o.P); this.barras();
      const n0 = o.P / C.Pnom; let k0 = 0;
      for (let it = 0; it < 160; it++) {
        const G = this.Qn * C.rhoF / 3600; let h = C.hF - this.sub;
        for (let i = N - 1; i >= 0; i--) {
          const q = this.phi[i] * n0; h += q * C.Pnom * 1000 / N / G; this.h[i] = h; this.a[i] = .6 * this.a[i] + .4 * F.fraccionVapor((h - C.hF) / C.hFG);
          this.T[i] = Math.min(C.Tsat, C.Tsat - (C.hF - h) / C.cp) + q * C.Pnom * (1 - C.fDir) / C.UA;
          if (o.xenon && o.xenon.amp) { const u = F.zc[i] / C.H; this.X[i] = o.xenon.amp * Math.sin(Math.PI * u) * (1 + o.xenon.sesgo * (1 - 2 * u)) / -X.rhoNom * this.Xref; this.I[i] = o.xenon.I ?? 0; }
          else { const qx = (o.Pxe ?? o.P) / C.Pnom * this.phi[i]; this.I[i] = X.gI * qx / X.lI; this.X[i] = (X.gI + X.gX) * qx / (X.lX + X.sPhi * qx); }
          this.kX[i] = X.rhoNom * this.X[i] / this.Xref;
          this.k[i] = 1 + this.kB[i] + this.kX[i] + this.aV() * this.a[i] + C.aDop * (this.T[i] - C.Tsat);
        }
        const viejo = Float64Array.from(this.phi); k0 = F.critico(this.k, this.phi); let s = 0; for (const v of this.phi) s += v;
        for (let i = 0; i < N; i++) this.phi[i] = .5 * viejo[i] + .5 * this.phi[i] * N / s;
      }
      this.k0 = k0; this.w = Float64Array.from(this.phi); for (let i = 0; i < N; i++) this.phi[i] *= n0;
      this.c = C.lam.map((l, g) => Float64Array.from(this.phi, f => C.beta * C.bRel[g] * f / l)); this.P = o.P; this.Pa = o.P; this.rho = 0; this.a0 = this.vacio(); this.dg = new Float64Array(N); this.bb = new Float64Array(N); this.nu = new Float64Array(N);
      if (o.caida) this.caida(o.caida);
    }
    vacio() { let s = 0; for (const v of this.a) s += v; return s / N; }
    aV() { if (this.scram !== null && this.aVs) return this.aVs; const v = C.beta * 4.5 + (8 - lim(this.orm(), 0, 45)) * .0002; if (this.scram !== null) this.aVs = v; return v; }
    orm() { let s = 0; for (const q of this.b) s += q.n * valor(q.x); return s + nUSP * valor(this.usp) + lim((this.arMax - this.ar) / (this.arMax - this.arMin), 0, 1) * (this.o.ormAR ?? 0); }
    objetivoQ() { return this.o.Q ?? this.bombas * 7100 + (this.bombas < 8 ? 2400 : 0); }
    subObj(P) { return this.o.sub ?? lim(9 + 66 * P / C.Pnom, 9, 80); }
    barras() {
      for (let i = 0; i < N; i++) {
        let v = 0; for (const q of this.b) v += q.n * F.barra(i, q.x, this.o.nuevo);
        const lo = C.H - this.usp, z0 = i * dz, z1 = z0 + dz; if (this.usp > 0) v += nUSP * kUSP * Math.max(0, z1 - Math.max(z0, lo)) / dz;
        this.kB[i] = v;
      }
    }
    /* Desplome de potencia a P MW: se conserva el xenón y se ajusta la reactividad para quedar crítico. */
    caida(P) { const f = P / this.P; for (let i = 0; i < N; i++) { this.phi[i] *= f; for (const c of this.c) c[i] *= f; } this.P = this.Pa = this.ref = P; this.recritico(); }
    recritico() { // recalcula el estado térmico y k0 a la potencia actual
      const G = this.Qn * C.rhoF / 3600; this.sub = this.subObj(this.P); let h = C.hF - this.sub;
      for (let i = N - 1; i >= 0; i--) { h += this.phi[i] * C.Pnom * 1000 / N / G; this.h[i] = h; this.a[i] = F.fraccionVapor((h - C.hF) / C.hFG); this.T[i] = Math.min(C.Tsat, C.Tsat - (C.hF - h) / C.cp) + this.phi[i] * C.Pnom * (1 - C.fDir) / C.UA; this.k[i] = 1 + this.kB[i] + this.kX[i] + this.aV() * this.a[i] + C.aDop * (this.T[i] - C.Tsat); }
      const f = Float64Array.from(this.phi, v => v + 1e-9); this.k0 = F.critico(this.k, f); let s = 0; for (const v of f) s += v; const P = this.P; for (let i = 0; i < N; i++) { this.phi[i] = f[i] / s * N * P / C.Pnom; } this.c = C.lam.map((l, g) => Float64Array.from(this.phi, q => C.beta * C.bRel[g] * q / l)); this.a0 = this.vacio();
    }
    az5() { if (this.scram === null) this.scram = this.t; }
    empezarPrueba() { if (this.prueba === null) { this.prueba = this.t; this.Qr = this.Qn; } }
    paso(seg) {
      let q = seg; while (q > 1e-9 && !this.roto) { const dt = Math.min(q, this.rapido ? .0005 : .004); this.sub1(dt); q -= dt; }
    }
    sub1(dt) {
      this.t += dt; const { phi, h, T, a, k, kX, c, dg, bb, nu } = this, L = C.Lambda;
      // Barras
      let mov = false; const v = C.vBarra * dt;
      for (const g of this.b) { const m = this.scram !== null ? C.H : g.m; if (Math.abs(m - g.x) > 1e-6) { g.x += lim(m - g.x, -v, v); mov = true; } }
      if (Math.abs(this.uspM - this.usp) > 1e-6) { this.usp += lim(this.uspM - this.usp, -v, v); mov = true; } if (mov) this.barras();
      // Circuito
      const tp = this.prueba === null ? 0 : this.t - this.prueba; let Qo = this.objetivoQ(); if (tp > 0) Qo *= 1 - .102 * Math.min(1.6, tp / 35); this.Qr += (Qo - this.Qr) * Math.min(1, dt * (tp > 0 ? 20 : .15));
      let ex = 0; for (let i = 0; i < N; i++) ex += a[i]; ex = ex / N; if (tp === 0 && this.scram === null) this.a0 += (ex - this.a0) * dt * .2; const G = this.Qr * C.rhoF / 3600 / (1 + C.bloqueo * Math.max(0, ex - this.a0 - .05)); this.Qn = G * 3600 / C.rhoF;
      this.sub += (this.subObj(this.P) - this.sub) * dt / 40; const tl = Math.min(tp, 60), hf = C.hF + C.dhFdP * 6 * tl, hin = C.hF - this.sub + (this.o.calent ?? .45) * tl, aV = this.aV();
      // Neutrones
      for (let i = 0; i < N; i++) { k[i] = 1 + this.k0 + this.kB[i] + kX[i] + aV * a[i] + C.aDop * (T[i] - C.Tsat) + this.ar; let r = 0, s = 0; for (let g = 0; g < 6; g++) { const q = 1 / (1 + C.lam[g] * dt); s += C.lam[g] * c[g][i] * q; r += C.lam[g] * dt * C.beta * C.bRel[g] * q; } dg[i] = L / dt + 1 - k[i] + C.beta - r; bb[i] = L / dt * phi[i] + s + 2e-9; }
      F.tridiag(dg, bb, nu); let s = 0, num = 0, den = 0;
      for (let i = 0; i < N; i++) { phi[i] = Math.max(0, nu[i]); s += phi[i]; for (let g = 0; g < 6; g++) c[g][i] = (c[g][i] + dt * C.beta * C.bRel[g] * phi[i]) / (1 + C.lam[g] * dt); }
      const P = s / N * C.Pnom, tasa = (P - this.Pa) / (P * dt); this.tasa = tasa; this.rapido = Math.abs(tasa) > 1.2;
      // Calor
      let ha = hin; this.Tm = 0; const cf = C.mFuel / N * C.cFuel / 1000, ua = C.UA / N, dx = dt * this.factorXe;
      for (let i = N - 1; i >= 0; i--) {
        const q = phi[i] * C.Pnom / N, Tw = Math.min(C.Tsat, C.Tsat - (hf - h[i]) / C.cp); T[i] = (T[i] + dt * ((1 - C.fDir) * q + ua * Tw) / cf) / (1 + dt * ua / cf);
        const qa = ua * (T[i] - Tw) + C.fDir * q, m = (a[i] * C.rhoG + (1 - a[i]) * C.rhoF) * vol, w = G * dt / m; h[i] = (h[i] + w * ha + qa * 1000 * dt / m) / (1 + w); ha = h[i]; a[i] = F.fraccionVapor((h[i] - hf) / C.hFG); if (T[i] > this.Tm) this.Tm = T[i];
        if (C.cFuel * (C.Tsat + C.picoRadial * (T[i] - C.Tsat)) > C.entalpiaFallo && P > C.Pnom) this.roto = true;
        if (dx) { const f = phi[i]; this.I[i] += dx * (X.gI * f - X.lI * this.I[i]); this.X[i] += dx * (X.gX * f + X.lI * this.I[i] - (X.lX + X.sPhi * f) * this.X[i]); kX[i] = X.rhoNom * this.X[i] / this.Xref; }
      }
      this.tx += dx;
      if (this.auto && this.scram === null) { const e = P / this.ref - 1, u = -(.10 * lim(e, -1, 1.5) + .6 * tasa) * C.beta, l = .12 * C.beta; this.ar = lim(this.ar + dt * lim(u, -l, l), this.arMin, this.arMax); }
      this.arAgotado = this.auto && (this.ar <= this.arMin + 1e-7 || this.ar >= this.arMax - 1e-7);
      this.P = P; this.Pa = P;
    }
    xenonBeta() { let s = 0, n = 0; for (let i = 0; i < N; i++) { s += this.kX[i] * this.w[i] * this.w[i]; n += this.w[i] * this.w[i]; } return s / n / C.beta; }
    /* reactividad aproximada a partir del ritmo de cambio y de los precursores */
    reactividad() { let p = 0, s = 0; for (let i = 0; i < N; i++) { s += this.phi[i]; for (let g = 0; g < 6; g++) p += C.lam[g] * this.c[g][i]; } return (C.beta + C.Lambda * this.tasa - p / s) / C.beta; }
  }
  Planta.valor = valor; return Planta;
});
