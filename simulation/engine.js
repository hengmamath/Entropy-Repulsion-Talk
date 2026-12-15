/* ===== GFF engine =====
 * Conventions: V_N = {1..N-1}^2, zero boundary. Covariance = Green function of SRW killed on exit,
 * so precision Q = I - P, conditional of phi_x given neighbours is N(mean of 4 neighbours, 1),
 * and Var(phi_x) ~ g log N with g = 2/pi in the bulk.
 * Fields are stored padded: (n+2)^2 with n = N-1, stride P = n+2, boundary ring = 0.
 */
const engine = (function () {
  'use strict';

  // ---------- RNG (sfc32) ----------
  function hashSeed(str) {
    let h1 = 1779033703, h2 = 3144134277, h3 = 1013904242, h4 = 2773480762;
    str = String(str);
    for (let i = 0; i < str.length; i++) {
      const k = str.charCodeAt(i);
      h1 = h2 ^ Math.imul(h1 ^ k, 597399067);
      h2 = h3 ^ Math.imul(h2 ^ k, 2869860233);
      h3 = h4 ^ Math.imul(h3 ^ k, 951274213);
      h4 = h1 ^ Math.imul(h4 ^ k, 2716044179);
    }
    h1 = Math.imul(h3 ^ (h1 >>> 18), 597399067);
    h2 = Math.imul(h4 ^ (h2 >>> 22), 2869860233);
    h3 = Math.imul(h1 ^ (h3 >>> 17), 951274213);
    h4 = Math.imul(h2 ^ (h4 >>> 19), 2716044179);
    return [(h1 ^ h2 ^ h3 ^ h4) >>> 0, (h2 ^ h1) >>> 0, (h3 ^ h1) >>> 0, (h4 ^ h1) >>> 0];
  }

  class RNG {
    constructor(seed) { this.seed(seed); }
    seed(seed) {
      const s = hashSeed(seed);
      this.a = s[0]; this.b = s[1]; this.c = s[2]; this.d = s[3];
      this.spare = 0; this.hasSpare = false;
      for (let i = 0; i < 12; i++) this.u();
    }
    // uniform in (0,1)
    u() {
      let a = this.a | 0, b = this.b | 0, c = this.c | 0, d = this.d | 0;
      const t = (((a + b) | 0) + d) | 0;
      d = (d + 1) | 0;
      a = b ^ (b >>> 9);
      b = (c + (c << 3)) | 0;
      c = (c << 21) | (c >>> 11);
      c = (c + t) | 0;
      this.a = a; this.b = b; this.c = c; this.d = d;
      return ((t >>> 0) + 0.5) / 4294967296;
    }
    g() {
      if (this.hasSpare) { this.hasSpare = false; return this.spare; }
      let x, y, s;
      do { x = 2 * this.u() - 1; y = 2 * this.u() - 1; s = x * x + y * y; } while (s >= 1 || s === 0);
      const f = Math.sqrt(-2 * Math.log(s) / s);
      this.spare = y * f; this.hasSpare = true;
      return x * f;
    }
    // standard normal conditioned on Z >= a
    tn(a) {
      if (a <= 0) { let z; do { z = this.g(); } while (z < a); return z; }
      const al = 0.5 * (a + Math.sqrt(a * a + 4));
      for (;;) {
        const z = a - Math.log(this.u()) / al;
        const d = z - al;
        if (this.u() <= Math.exp(-0.5 * d * d)) return z;
      }
    }
  }

  // scaled complementary error function erfcx(x) = exp(x^2) erfc(x), NR erfcc form (rel. err < 1.2e-7)
  function erfcx(x) {
    if (x < 0) return 2 * Math.exp(x * x) - erfcx(-x);
    const t = 1 / (1 + 0.5 * x);
    return t * Math.exp(-1.26551223 + t * (1.00002368 + t * (0.37409196 + t * (0.09678418 +
      t * (-0.18628806 + t * (0.27886807 + t * (-1.13520398 + t * (1.48851587 +
      t * (-0.82215223 + t * 0.17087277)))))))));
  }
  // upper normal tail  P(Z > x)
  function normTail(x) {
    const z = x / Math.SQRT2;
    if (z >= 0) return 0.5 * erfcx(z) * Math.exp(-z * z);
    return 1 - 0.5 * erfcx(-z) * Math.exp(-z * z);
  }
  // Mills ratio  P(Z > x) / density(x)
  function mills(x) { return Math.sqrt(Math.PI / 2) * erfcx(x / Math.SQRT2); }
  // h -> sum_x P(Z > h / sigma_x), with the sigmas grouped into nb bins (bin means; relative error < 1e-6)
  function tailSum(sigmas, nb = 2048) {
    let lo = Infinity, hi = -Infinity;
    for (const s of sigmas) { if (s < lo) lo = s; if (s > hi) hi = s; }
    const cnt = new Float64Array(nb), sum = new Float64Array(nb), w = (hi - lo) / nb || 1, c = [], m = [];
    for (const s of sigmas) { const b = Math.min(nb - 1, Math.floor((s - lo) / w)); cnt[b]++; sum[b] += s; }
    for (let b = 0; b < nb; b++) if (cnt[b]) { c.push(cnt[b]); m.push(sum[b] / cnt[b]); }
    return h => { let t = 0; for (let i = 0; i < c.length; i++) t += c[i] * normTail(h / m[i]); return t; };
  }

  // ---------- radix-2 complex FFT, forward, in place on this.re / this.im (length a power of two) ----------
  class FFT {
    constructor(L) {
      this.L = L;
      let logL = 0; while ((1 << logL) < L) logL++;
      this.cw = new Float64Array(L >> 1); this.sw = new Float64Array(L >> 1);
      for (let k = 0; k < L >> 1; k++) { this.cw[k] = Math.cos(2 * Math.PI * k / L); this.sw[k] = -Math.sin(2 * Math.PI * k / L); }
      this.rev = new Int32Array(L);
      for (let i = 0; i < L; i++) { let r = 0; for (let b = 0; b < logL; b++) if ((i >> b) & 1) r |= 1 << (logL - 1 - b); this.rev[i] = r; }
      this.re = new Float64Array(L); this.im = new Float64Array(L);
    }
    run() {
      const L = this.L, re = this.re, im = this.im, rev = this.rev, cw = this.cw, sw = this.sw;
      for (let i = 0; i < L; i++) {
        const r = rev[i];
        if (r > i) { let t = re[i]; re[i] = re[r]; re[r] = t; t = im[i]; im[i] = im[r]; im[r] = t; }
      }
      for (let len = 2; len <= L; len <<= 1) {
        const half = len >> 1, step = L / len;
        for (let s = 0; s < L; s += len) for (let k = 0; k < half; k++) {
          const wr = cw[k * step], wi = sw[k * step], a = s + k, b = a + half;
          const xr = re[b] * wr - im[b] * wi, xi = re[b] * wi + im[b] * wr;
          re[b] = re[a] - xr; im[b] = im[a] - xi; re[a] += xr; im[a] += xi;
        }
      }
    }
  }
  // two DST-I at once through one complex FFT of length 2N: Dx_k = sum_j x_j sin(pi j k / N), j, k = 1..N-1
  function dst2(fft, N, x, z, Dx, Dz) {
    const L = 2 * N, re = fft.re, im = fft.im;
    re[0] = im[0] = re[N] = im[N] = 0;
    for (let j = 1; j < N; j++) { re[j] = x[j]; im[j] = z[j]; re[L - j] = -x[j]; im[L - j] = -z[j]; }
    fft.run();
    for (let k = 1; k < N; k++) { Dx[k] = -0.5 * im[k]; Dz[k] = 0.5 * re[k]; }
  }

  // ---------- dense matmul C = A B (n x n, row major) ----------
  function matmul(A, B, C, n) {
    C.fill(0);
    for (let i = 0; i < n; i++) {
      const ci = i * n;
      for (let k = 0; k < n; k++) {
        const a = A[ci + k];
        if (a === 0) continue;
        const bk = k * n;
        for (let j = 0; j < n; j++) C[ci + j] += a * B[bk + j];
      }
    }
    return C;
  }

  // ---------- exact spectral sampler ----------
  const specCache = new Map();
  // field = S diag(1/sqrt(lambda)) Z S, S_xk = sqrt(2/N) sin(pi x k / N): FFT if N is a power of two, else dense
  class Spectral {
    constructor(N) {
      this.N = N; const n = this.n = N - 1, P = N + 1;
      const cs = new Float64Array(n);
      for (let j = 1; j <= n; j++) cs[j - 1] = Math.cos(Math.PI * j / N);
      const isq = this.isq = new Float64Array(n * n);
      for (let p = 0; p < n; p++) for (let q = 0; q < n; q++) {
        const lam = 1 - 0.5 * (cs[p] + cs[q]);
        isq[p * n + q] = 1 / Math.sqrt(lam);
      }
      this.fast = N >= 4 && (N & (N - 1)) === 0;
      if (this.fast) {
        this.fft = new FFT(2 * N);
        this.W = new Float64Array(P * P); this.T = new Float64Array(P * P);
        this.a = new Float64Array(P); this.b = new Float64Array(P); this.c = new Float64Array(P); this.d = new Float64Array(P);
      } else {
        const S = this.S = new Float64Array(n * n), c = Math.sqrt(2 / N);
        for (let x = 1; x <= n; x++) for (let j = 1; j <= n; j++) S[(x - 1) * n + (j - 1)] = c * Math.sin(Math.PI * j * x / N);
        this.W = new Float64Array(n * n); this.T = new Float64Array(n * n); this.R = new Float64Array(n * n);
      }
      this._var = null;
    }
    static get(N) { if (!specCache.has(N)) specCache.set(N, new Spectral(N)); return specCache.get(N); }
    // exact sample of the free field, written into padded array out
    sample(rng, out) {
      const N = this.N, n = this.n, P = n + 2, W = this.W, T = this.T, isq = this.isq;
      out = out || new Float64Array(P * P);
      if (!this.fast) {
        for (let i = 0; i < n * n; i++) W[i] = rng.g() * isq[i];
        matmul(this.S, W, T, n);
        matmul(T, this.S, this.R, n);
        out.fill(0);
        for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) out[(i + 1) * P + j + 1] = this.R[i * n + j];
        return out;
      }
      const fft = this.fft, a = this.a, b = this.b, c = this.c, d = this.d, norm = 2 / N;
      for (let k = 1, q = 0; k <= n; k++) for (let l = 1; l <= n; l++, q++) W[k * P + l] = rng.g() * isq[q];
      // rows: T(k, y) = sum_l W(k, l) sin(pi l y / N)
      for (let k = 1; k <= n; k += 2) {
        const k2 = k < n ? k + 1 : k;
        dst2(fft, N, W.subarray(k * P, k * P + P), W.subarray(k2 * P, k2 * P + P), T.subarray(k * P, k * P + P), T.subarray(k2 * P, k2 * P + P));
      }
      // columns: out(x, y) = (2/N) sum_k sin(pi k x / N) T(k, y)
      for (let j = 1; j <= n; j += 2) {
        const j2 = j < n ? j + 1 : j;
        for (let k = 1; k <= n; k++) { a[k] = T[k * P + j]; b[k] = T[k * P + j2]; }
        dst2(fft, N, a, b, c, d);
        for (let i = 1; i <= n; i++) { out[i * P + j] = norm * c[i]; out[i * P + j2] = norm * d[i]; }
      }
      for (let k = 0; k < P; k++) out[k] = out[N * P + k] = out[k * P] = out[k * P + N] = 0;
      return out;
    }
    // pointwise variances G(x,x) = sum_{k,l} S_xk^2 S_yl^2 / lambda_kl, padded
    variances() {
      if (this._var) return this._var;
      const N = this.N, n = this.n, P = n + 2, isq = this.isq, v = new Float64Array(P * P);
      if (!this.fast) {
        const S = this.S, M = new Float64Array(n * n), L = new Float64Array(n * n);
        for (let i = 0; i < n * n; i++) { M[i] = S[i] * S[i]; L[i] = isq[i] * isq[i]; }
        const G = matmul(matmul(M, L, new Float64Array(n * n), n), M, new Float64Array(n * n), n);
        for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) v[(i + 1) * P + j + 1] = G[i * n + j];
        return (this._var = v);
      }
      // S_xk^2 = (1 - cos(2 pi x k / N)) / N, so each factor is a cosine transform: Re of a length-N FFT
      const f = new FFT(N), re = f.re, im = f.im, T = new Float64Array(P * P);
      for (let k = 1; k <= n; k++) {
        re.fill(0); im.fill(0); let s = 0;
        for (let l = 1; l <= n; l++) { const w = isq[(k - 1) * n + l - 1] ** 2; re[l] = w; s += w; }
        f.run();
        for (let y = 1; y <= n; y++) T[k * P + y] = (s - re[y]) / N;
      }
      for (let y = 1; y <= n; y++) {
        re.fill(0); im.fill(0); let s = 0;
        for (let k = 1; k <= n; k++) { re[k] = T[k * P + y]; s += re[k]; }
        f.run();
        for (let x = 1; x <= n; x++) v[x * P + y] = (s - re[x]) / N;
      }
      return (this._var = v);
    }
  }

  // ---------- domains ----------
  // returns padded Uint8Array mask of D_N = N*D  (D given as predicate on (u,v) in (0,1)^2)
  const SHAPES = {
    square: (u, v) => u > 0.1 && u < 0.9 && v > 0.1 && v < 0.9,
    disk: (u, v) => (u - 0.5) ** 2 + (v - 0.5) ** 2 < 0.36 ** 2,
    small: (u, v) => u > 0.3 && u < 0.7 && v > 0.3 && v < 0.7,
    lshape: (u, v) => (u > 0.12 && u < 0.88 && v > 0.12 && v < 0.45) || (u > 0.12 && u < 0.45 && v > 0.12 && v < 0.88),
    annulus: (u, v) => { const r = Math.hypot(u - 0.5, v - 0.5); return r < 0.38 && r > 0.2; },
    twodisks: (u, v) => Math.hypot(u - 0.3, v - 0.5) < 0.17 || Math.hypot(u - 0.7, v - 0.5) < 0.17,
    full: () => true
  };
  function shapeMask(N, shape) {
    const n = N - 1, P = n + 2, m = new Uint8Array(P * P), f = SHAPES[shape] || SHAPES.square;
    for (let i = 1; i <= n; i++) for (let j = 1; j <= n; j++) if (f(i / N, j / N)) m[i * P + j] = 1;
    return m;
  }
  function resampleMask(mask, oldN, newN) {
    const on = oldN - 1, oP = on + 2, n = newN - 1, P = n + 2, m = new Uint8Array(P * P);
    for (let i = 1; i <= n; i++) for (let j = 1; j <= n; j++) {
      const oi = Math.min(on, Math.max(1, Math.round(i * oldN / newN)));
      const oj = Math.min(on, Math.max(1, Math.round(j * oldN / newN)));
      m[i * P + j] = mask[oi * oP + oj];
    }
    return m;
  }
  // erosion of mask by a (2r+1)-box: the "bulk" of D_N used for height measurements
  function coreMask(mask, N, frac) {
    const n = N - 1, P = n + 2;
    const r = Math.max(1, Math.round(frac * N));
    const cs = new Int32Array((P + 1) * (P + 1));
    for (let i = 0; i < P; i++) for (let j = 0; j < P; j++)
      cs[(i + 1) * (P + 1) + j + 1] = mask[i * P + j] + cs[i * (P + 1) + j + 1] + cs[(i + 1) * (P + 1) + j] - cs[i * (P + 1) + j];
    const core = new Uint8Array(P * P);
    let cnt = 0;
    const box = (2 * r + 1) * (2 * r + 1);
    for (let i = 1; i <= n; i++) for (let j = 1; j <= n; j++) {
      if (!mask[i * P + j]) continue;
      const i0 = i - r, i1 = i + r, j0 = j - r, j1 = j + r;
      if (i0 < 1 || j0 < 1 || i1 > n || j1 > n) continue;
      const s = cs[(i1 + 1) * (P + 1) + j1 + 1] - cs[i0 * (P + 1) + j1 + 1] - cs[(i1 + 1) * (P + 1) + j0] + cs[i0 * (P + 1) + j0];
      if (s === box) { core[i * P + j] = 1; cnt++; }
    }
    if (cnt === 0) { for (let k = 0; k < P * P; k++) core[k] = mask[k]; }
    return core;
  }

  // ---------- capacitary potential: f = 1 on D_N, harmonic elsewhere, 0 on boundary ----------
  // CG on the free sites preconditioned by a multigrid V-cycle (plain CG needs O(N) iterations: 5 s at N = 1024)
  function mgLevels(free, N) {
    const levels = [];
    for (;;) {
      const P = N + 1;
      levels.push({ N, P, free, z: new Float64Array(P * P), r: new Float64Array(P * P), res: new Float64Array(P * P) });
      if (N % 2 || N <= 8) return levels;
      const Nc = N / 2, Pc = Nc + 1, fc = new Uint8Array(Pc * Pc);
      for (let i = 1; i < Nc; i++) for (let j = 1; j < Nc; j++) fc[i * Pc + j] = free[2 * i * P + 2 * j];
      N = Nc; free = fc;
    }
  }
  // red-black Gauss-Seidel for z - (1/4) sum_nbrs z = r on free sites (z stays 0 elsewhere), colour `first` first
  function rbgs(L, first) {
    const N = L.N, P = L.P, free = L.free, z = L.z, r = L.r;
    for (let c = 0; c < 2; c++) {
      const col = c ? 1 - first : first;
      for (let i = 1; i < N; i++)
        for (let j = 1 + ((i + col + 1) & 1), k = i * P + j; j < N; j += 2, k += 2)
          if (free[k]) z[k] = r[k] + 0.25 * (z[k - 1] + z[k + 1] + z[k - P] + z[k + P]);
    }
  }
  // z = V-cycle applied to r on level lv; symmetric (post-smoothing reverses the colours, restriction = P^T)
  function vcycle(levels, lv) {
    const L = levels[lv];
    L.z.fill(0);
    if (lv === levels.length - 1) { for (let s = 0; s < 30; s++) rbgs(L, s & 1); return; }
    rbgs(L, 0);
    const N = L.N, P = L.P, free = L.free, z = L.z, r = L.r, res = L.res, C = levels[lv + 1], Pc = C.P, zc = C.z;
    for (let k = 0; k < P * P; k++) res[k] = free[k] ? r[k] - z[k] + 0.25 * (z[k - 1] + z[k + 1] + z[k - P] + z[k + P]) : 0;
    for (let I = 1; I < C.N; I++) for (let J = 1; J < C.N; J++) {
      const kc = I * Pc + J, k = 2 * I * P + 2 * J;
      C.r[kc] = C.free[kc] ? res[k] + 0.5 * (res[k - 1] + res[k + 1] + res[k - P] + res[k + P])
        + 0.25 * (res[k - P - 1] + res[k - P + 1] + res[k + P - 1] + res[k + P + 1]) : 0;
    }
    vcycle(levels, lv + 1);
    for (let i = 1; i < N; i++) {
      const i0 = (i >> 1) * Pc, i1 = ((i + 1) >> 1) * Pc;
      for (let j = 1, k = i * P + 1; j < N; j++, k++) {
        if (!free[k]) continue;
        const j0 = j >> 1, j1 = (j + 1) >> 1;
        z[k] += 0.25 * (zc[i0 + j0] + zc[i0 + j1] + zc[i1 + j0] + zc[i1 + j1]);
      }
    }
    rbgs(L, 1);
  }
  function capacity(mask, N) {
    const n = N - 1, P = n + 2, len = P * P;
    const free = new Uint8Array(len), f = new Float64Array(len);
    let nw = 0;
    for (let i = 1; i <= n; i++) for (let j = 1; j <= n; j++) { const k = i * P + j; if (mask[k]) { f[k] = 1; nw++; } else free[k] = 1; }
    if (nw === 0) return { f, energy: 0 };
    // solve (Q_ff) u = b, b_x = (1/4) #wall nbrs, with u stored in the free entries of f
    const levels = mgLevels(free, N), r = levels[0].r, z = levels[0].z, p = new Float64Array(len), Ap = new Float64Array(len);
    let bb = 0;
    for (let k = 0; k < len; k++) if (free[k]) { r[k] = 0.25 * (mask[k - 1] + mask[k + 1] + mask[k - P] + mask[k + P]); bb += r[k] * r[k]; }
    vcycle(levels, 0);
    let rz = 0;
    for (let k = 0; k < len; k++) { p[k] = z[k]; rz += r[k] * z[k]; }
    for (let it = 0, rr = bb; it < 200 && rr > 1e-20 * bb; it++) {
      let pAp = 0;
      for (let k = 0; k < len; k++) {
        if (!free[k]) continue;
        Ap[k] = p[k] - 0.25 * (p[k - 1] + p[k + 1] + p[k - P] + p[k + P]);
        pAp += p[k] * Ap[k];
      }
      const al = rz / pAp;
      rr = 0;
      for (let k = 0; k < len; k++) if (free[k]) { f[k] += al * p[k]; r[k] -= al * Ap[k]; rr += r[k] * r[k]; }
      vcycle(levels, 0);
      let rz2 = 0;
      for (let k = 0; k < len; k++) rz2 += r[k] * z[k];
      const be = rz2 / rz; rz = rz2;
      for (let k = 0; k < len; k++) if (free[k]) p[k] = z[k] + be * p[k];
    }
    let energy = 0;
    for (let i = 1; i <= n; i++) for (let j = 1; j <= n; j++) {
      const k = i * P + j;
      if (mask[k]) energy += 1 - 0.25 * (f[k - 1] + f[k + 1] + f[k - P] + f[k + P]);
    }
    return { f, energy };
  }

  // ---------- hard-wall chain ----------
  // b = 2 tents cost ~25% of a pass and duplicate the heat bath (N = 256: interior-mean tau_int 0.84 -> 0.82 steps)
  const TENT_BMIN = 4;
  // heat-bath update of the single site idx from its conditional law; returns the neighbour mean
  function heatBath(phi, mask, rng, eps, idx, P) {
    const m = 0.25 * (phi[idx - 1] + phi[idx + 1] + phi[idx - P] + phi[idx + P]);
    if (!mask[idx]) phi[idx] = m + rng.g();
    else if (eps > 0 && rng.u() < eps / (eps + mills(-m))) phi[idx] = 0;
    else phi[idx] = m + rng.tn(-m);
    return m;
  }
  class WallChain {
    constructor(N, mask, seed) {
      this.rng = new RNG(seed);
      this.eps = 0;
      this.setN(N, mask);
    }
    setN(N, mask) {
      this.N = N; this.n = N - 1; this.P = this.n + 2;
      this.phi = new Float64Array(this.P * this.P);
      const P = this.P;
      this.FA = new Int32Array(P); this.FB = new Int32Array(P);
      this.fa = new Float64Array(P); this.fb = new Float64Array(P); this.ib = new Float64Array(P);
      this.setMask(mask);
      this.t = 0; this.pos = 0; this.last = null;
    }
    setMask(mask) { this.mask = mask; }
    reset(init, f, level) {
      this.phi.fill(0); this.t = 0; this.pos = 0; this.last = null;
      if (init === 'high' && f) { const P = this.P; for (let k = 0; k < P * P; k++) this.phi[k] = level * f[k]; }
    }
    // full raster-order sweeps; an unfinished single-site pass is abandoned (still a valid Gibbs chain)
    sweep(k) {
      this.pos = 0;
      for (let s = 0; s < k; s++) { this.sweepRows(1, this.n); this.t++; }
    }
    // heat-bath updates of rows i0..i1 in raster order
    sweepRows(i0, i1) {
      const n = this.n, P = this.P, phi = this.phi, mask = this.mask, rng = this.rng, eps = this.eps;
      // inlined copy of heatBath: calling it here costs ~15% at N = 256
      for (let i = i0; i <= i1; i++) {
        let idx = i * P + 1;
        for (let j = 1; j <= n; j++, idx++) {
          const m = 0.25 * (phi[idx - 1] + phi[idx + 1] + phi[idx - P] + phi[idx + P]);
          if (!mask[idx]) { phi[idx] = m + rng.g(); continue; }
          if (eps > 0) {
            const pin = eps / (eps + mills(-m));
            if (rng.u() < pin) { phi[idx] = 0; continue; }
          }
          phi[idx] = m + rng.tn(-m);
        }
      }
    }
    // k single-site updates continuing the raster order; pos = sites already done in the current sweep
    sites(k) {
      const n = this.n, P = this.P, phi = this.phi;
      let idx = -1, m = 0, old = 0;
      for (let s = 0; s < k; s++) {
        idx = (1 + Math.floor(this.pos / n)) * P + 1 + this.pos % n;
        old = phi[idx]; m = heatBath(phi, this.mask, this.rng, this.eps, idx, P);
        if (++this.pos === n * n) { this.pos = 0; this.t++; }
      }
      if (idx >= 0) this.last = { idx, m, old, val: phi[idx] };
    }
    // exact Gibbs step along psi = FA x FB / den^2, truncated to keep phi >= 0 on D (line_move in codes/hardwall.c)
    lineMove(r0, r1, s0, s1, den) {
      const n = this.n, P = this.P, h = this.phi, mask = this.mask, rng = this.rng;
      const FA = this.FA, FB = this.FB, fa = this.fa, fb = this.fb, ib = this.ib;
      // with pinning, skip moves touching a pinned site: the move preserves "no pinned site in supp psi"
      if (this.eps > 0)
        for (let i = r0; i <= r1; i++) for (let j = s0, k = i * P + s0; j <= s1; j++, k++) if (mask[k] && h[k] === 0) return;
      for (let i = r0; i <= r1; i++) fa[i] = FA[i] / den;
      for (let j = s0; j <= s1; j++) fb[j] = FB[j] / den;
      let A2 = 0, A1 = 0, B2 = 0, B1 = 0;
      for (let i = r0; i <= r1; i++) { A2 += fa[i] * fa[i]; if (i < r1) A1 += fa[i] * fa[i + 1]; }
      for (let j = s0; j <= s1; j++) { B2 += fb[j] * fb[j]; if (j < s1) B1 += fb[j] * fb[j + 1]; }
      const E = A2 * B2 - 0.5 * (A1 * B2 + A2 * B1);
      // Q psi = (1/4)(dA x fb + fa x dB), dA = -Laplacian of fa: nonzero only on the kinks, so this is O(b)
      let S1 = 0;
      for (let i = Math.max(1, r0 - 1), ie = Math.min(n, r1 + 1); i <= ie; i++) {
        const dA = 2 * (i >= r0 && i <= r1 ? FA[i] : 0) - (i > r0 && i - 1 <= r1 ? FA[i - 1] : 0) - (i + 1 >= r0 && i < r1 ? FA[i + 1] : 0);
        if (!dA) continue;
        let s = 0;
        for (let j = s0, k = i * P + s0; j <= s1; j++, k++) s += fb[j] * h[k];
        S1 += dA / den * s;
      }
      for (let j = Math.max(1, s0 - 1), je = Math.min(n, s1 + 1); j <= je; j++) {
        const dB = 2 * (j >= s0 && j <= s1 ? FB[j] : 0) - (j > s0 && j - 1 <= s1 ? FB[j - 1] : 0) - (j + 1 >= s0 && j < s1 ? FB[j + 1] : 0);
        if (!dB) continue;
        let s = 0;
        for (let i = r0, k = r0 * P + j; i <= r1; i++, k += P) s += fa[i] * h[k];
        S1 += dB / den * s;
      }
      S1 *= 0.25;
      const mu = -S1 / E, sd = 1 / Math.sqrt(E);
      let t = mu + sd * rng.g();
      if (t < 0) {   // t >= 0 is always feasible, so the O(b^2) bound is only needed here
        for (let j = s0; j <= s1; j++) ib[j] = 1 / fb[j];
        let mn = Infinity;
        for (let i = r0; i <= r1; i++) {
          let m = Infinity;
          for (let j = s0, k = i * P + s0; j <= s1; j++, k++) if (mask[k]) { const v = h[k] * ib[j]; if (v < m) m = v; }
          m /= fa[i];
          if (m < mn) mn = m;
        }
        if (t < -mn) t = mu + sd * rng.tn((-mn - mu) / sd);
      }
      for (let i = r0; i <= r1; i++) {
        const a = t * fa[i];
        for (let j = s0, k = i * P + s0; j <= s1; j++, k++) h[k] += a * fb[j];
      }
    }
    // tents have energy ~2/3 at every scale, so each scale moves by O(1) per pass (codes/REPORT.md, sec. 2.1)
    tentPass(bmin = TENT_BMIN, bmax = this.N / 2) {
      const n = this.n, rng = this.rng, FA = this.FA, FB = this.FB;
      for (let b = bmin; b <= bmax; b *= 2) {
        let oi = Math.floor(rng.u() * b), oj = Math.floor(rng.u() * b);
        while (oi >= 2) oi -= b;
        while (oj >= 2) oj -= b;
        for (let ci = oi; ci <= n + b - 1; ci += b) {
          const r0 = Math.max(1, ci - b + 1), r1 = Math.min(n, ci + b - 1);
          if (r0 > r1) continue;
          for (let i = r0; i <= r1; i++) FA[i] = b - Math.abs(i - ci);
          for (let cj = oj; cj <= n + b - 1; cj += b) {
            const s0 = Math.max(1, cj - b + 1), s1 = Math.min(n, cj + b - 1);
            if (s0 > s1) continue;
            for (let j = s0; j <= s1; j++) FB[j] = b - Math.abs(j - cj);
            this.lineMove(r0, r1, s0, s1, b);
          }
        }
      }
    }
    step(sweeps, multiscale) {
      if (!multiscale) { this.sweep(sweeps); return; }
      for (let s = 0; s < sweeps; s++) { this.sweep(1); this.tentPass(); }
    }
    // step(1, multiscale) in slices, with the same random stream, so a step at large N can span several frames
    *stepSlices(multiscale, sites = 65536) {
      const n = this.n, rows = Math.max(1, Math.floor(sites / n));
      this.pos = 0;
      for (let i = 1; i <= n; i += rows) { this.sweepRows(i, Math.min(n, i + rows - 1)); yield; }
      this.t++;
      if (multiscale) for (let b = TENT_BMIN; b <= this.N / 2; b *= 2) { this.tentPass(b, b); yield; }
    }
    stats(core) {
      const P = this.P, n = this.n, phi = this.phi, mask = this.mask;
      let sc = 0, cc = 0, mn = Infinity, pin = 0, nw = 0;
      for (let i = 1; i <= n; i++) for (let j = 1, k = i * P + 1; j <= n; j++, k++) {
        if (core[k]) { sc += phi[k]; cc++; }
        if (mask[k]) { nw++; if (phi[k] < mn) mn = phi[k]; if (phi[k] === 0) pin++; }
      }
      return { mean: cc ? sc / cc : 0, min: nw ? mn : 0, pinFrac: nw ? pin / nw : 0 };
    }
  }

  function fieldExtremes(phi, N, mask) {
    const n = N - 1, P = n + 2;
    let mx = -Infinity, mn = Infinity, imx = 0, imn = 0;
    for (let i = 1; i <= n; i++) for (let j = 1, k = i * P + 1; j <= n; j++, k++) {
      if (mask && !mask[k]) continue;
      if (phi[k] > mx) { mx = phi[k]; imx = k; }
      if (phi[k] < mn) { mn = phi[k]; imn = k; }
    }
    return { max: mx, min: mn, imax: imx, imin: imn };
  }

  const API = { RNG, Spectral, WallChain, heatBath, shapeMask, resampleMask, coreMask, capacity, fieldExtremes, normTail, mills, tailSum, SHAPES, G2PI: 2 / Math.PI };
  return API;
})();
export default engine;
