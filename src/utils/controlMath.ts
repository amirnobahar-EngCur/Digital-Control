export interface Complex {
  re: number;
  im: number;
}

export const c = (re: number, im = 0): Complex => ({ re, im });
export const cAdd = (a: Complex, b: Complex): Complex => ({ re: a.re + b.re, im: a.im + b.im });
export const cSub = (a: Complex, b: Complex): Complex => ({ re: a.re - b.re, im: a.im - b.im });
export const cMul = (a: Complex, b: Complex): Complex => ({
  re: a.re * b.re - a.im * b.im,
  im: a.re * b.im + a.im * b.re,
});
export const cDiv = (a: Complex, b: Complex): Complex => {
  const denom = b.re * b.re + b.im * b.im;
  if (denom < 1e-18) return { re: 1e9, im: 0 };
  return {
    re: (a.re * b.re + a.im * b.im) / denom,
    im: (a.im * b.re - a.re * b.im) / denom,
  };
};
export const cAbs = (a: Complex): number => Math.hypot(a.re, a.im);
export const cArg = (a: Complex): number => Math.atan2(a.im, a.re);
export const cExp = (a: Complex): Complex => {
  const mag = Math.exp(a.re);
  return { re: mag * Math.cos(a.im), im: mag * Math.sin(a.im) };
};

/**
 * Evaluate polynomial coeffs [a_n, a_{n-1}, ..., a_0] at complex z
 */
export function polyEval(coeffs: number[], z: Complex): Complex {
  let acc = c(0, 0);
  for (let i = 0; i < coeffs.length; i++) {
    acc = cAdd(cMul(acc, z), c(coeffs[i], 0));
  }
  return acc;
}

/**
 * Multiply two real polynomials [a_n, ..., a_0] * [b_m, ..., b_0]
 */
export function polyMul(p: number[], q: number[]): number[] {
  const res = new Array(p.length + q.length - 1).fill(0);
  for (let i = 0; i < p.length; i++) {
    for (let j = 0; j < q.length; j++) {
      res[i + j] += p[i] * q[j];
    }
  }
  return res;
}

/**
 * Add two real polynomials aligned by lowest-degree right side
 */
export function polyAdd(p: number[], q: number[]): number[] {
  const len = Math.max(p.length, q.length);
  const res = new Array(len).fill(0);
  for (let i = 0; i < p.length; i++) {
    res[len - p.length + i] += p[i];
  }
  for (let i = 0; i < q.length; i++) {
    res[len - q.length + i] += q[i];
  }
  return res;
}

/**
 * Durand-Kerner complex polynomial root finder for polynomials [a_n, ..., a_0]
 */
export function findPolyRoots(rawCoeffs: number[]): Complex[] {
  // Trim leading zeros
  let start = 0;
  while (start < rawCoeffs.length - 1 && Math.abs(rawCoeffs[start]) < 1e-12) {
    start++;
  }
  const coeffs = rawCoeffs.slice(start);
  const deg = coeffs.length - 1;
  if (deg <= 0) return [];
  if (deg === 1) {
    return [c(-coeffs[1] / coeffs[0], 0)];
  }
  if (deg === 2) {
    const a = coeffs[0];
    const b = coeffs[1];
    const d = coeffs[2];
    const disc = b * b - 4 * a * d;
    if (disc >= 0) {
      return [
        c((-b + Math.sqrt(disc)) / (2 * a), 0),
        c((-b - Math.sqrt(disc)) / (2 * a), 0),
      ];
    }
    return [
      c(-b / (2 * a), Math.sqrt(-disc) / (2 * a)),
      c(-b / (2 * a), -Math.sqrt(-disc) / (2 * a)),
    ];
  }

  const lead = coeffs[0];
  const norm = coeffs.map((v) => v / lead);

  // Initial guesses on a slightly asymmetric circle
  const roots: Complex[] = [];
  const radius = 0.85;
  for (let k = 0; k < deg; k++) {
    const angle = (2 * Math.PI * k) / deg + 0.137;
    roots.push(c(radius * Math.cos(angle), radius * Math.sin(angle)));
  }

  for (let iter = 0; iter < 80; iter++) {
    let maxStep = 0;
    for (let i = 0; i < deg; i++) {
      const pVal = polyEval(norm, roots[i]);
      let denom = c(1, 0);
      for (let j = 0; j < deg; j++) {
        if (i !== j) {
          denom = cMul(denom, cSub(roots[i], roots[j]));
        }
      }
      const delta = cDiv(pVal, denom);
      roots[i] = cSub(roots[i], delta);
      maxStep = Math.max(maxStep, cAbs(delta));
    }
    if (maxStep < 1e-10) break;
  }

  return roots.map((r) => (Math.abs(r.im) < 1e-7 ? c(r.re, 0) : r));
}

export interface JuryResult {
  stable: boolean;
  marginal: boolean;
  rows: number[][];
  conditions: {
    label: string;
    passed: boolean;
    detail: string;
  }[];
}

/**
 * Jury Stability Test for P(z) = a_n z^n + a_{n-1} z^{n-1} + ... + a_0 (with a_n > 0)
 */
export function runJuryTest(rawCoeffs: number[]): JuryResult {
  const coeffs = rawCoeffs[0] < 0 ? rawCoeffs.map((v) => -v) : [...rawCoeffs];
  const n = coeffs.length - 1;
  const conditions: JuryResult['conditions'] = [];

  if (n < 1 || Math.abs(coeffs[0]) < 1e-12) {
    return { stable: false, marginal: false, rows: [coeffs], conditions: [] };
  }

  // Condition 1: P(1) > 0
  const p1 = coeffs.reduce((acc, v) => acc + v, 0);
  conditions.push({
    label: 'P(1) > 0',
    passed: p1 > 1e-9,
    detail: `P(1) = ${p1.toFixed(4)}`,
  });

  // Condition 2: (-1)^n P(-1) > 0
  let pMinus1 = 0;
  for (let i = 0; i <= n; i++) {
    const power = n - i;
    pMinus1 += coeffs[i] * Math.pow(-1, power);
  }
  const signedPMinus1 = Math.pow(-1, n) * pMinus1;
  conditions.push({
    label: `(-1)^${n} P(-1) > 0`,
    passed: signedPMinus1 > 1e-9,
    detail: `Value = ${signedPMinus1.toFixed(4)}`,
  });

  // Condition 3: |a_0| < a_n
  const a0 = coeffs[n];
  const an = coeffs[0];
  conditions.push({
    label: `|a₀| < aₙ`,
    passed: Math.abs(a0) < an - 1e-9,
    detail: `|${a0.toFixed(4)}| vs ${an.toFixed(4)}`,
  });

  // Build Jury array (stored in ascending power order [c_0, c_1, ..., c_k] for standard Jury determinant)
  const asc = [...coeffs].reverse();
  const rows: number[][] = [asc];
  let current = asc;
  let tablePassed = true;

  for (let k = n; k >= 3; k--) {
    const rev = [...current].reverse();
    rows.push(rev);

    const next: number[] = [];
    for (let j = 0; j < k; j++) {
      // det [ current[0], current[k-j] ; current[k], current[j] ]
      const det = current[0] * current[j] - current[k] * current[k - j];
      next.push(det);
    }
    rows.push(next);

    const first = Math.abs(next[0]);
    const last = Math.abs(next[next.length - 1]);
    const rowPass = first > last + 1e-9;
    if (!rowPass) tablePassed = false;
    conditions.push({
      label: `Row ${rows.length - 1}: |b₀| > |bₖ|`,
      passed: rowPass,
      detail: `${first.toFixed(4)} vs ${last.toFixed(4)}`,
    });

    current = next;
  }

  const allPassed = conditions.every((cond) => cond.passed) && tablePassed;
  const roots = findPolyRoots(coeffs);
  const maxMag = roots.reduce((m, r) => Math.max(m, cAbs(r)), 0);
  const marginal = !allPassed && Math.abs(maxMag - 1) < 1e-3 && roots.every((r) => cAbs(r) <= 1 + 1e-3);

  return {
    stable: allPassed,
    marginal,
    rows,
    conditions,
  };
}

/**
 * Simulate discrete-time difference equation:
 * y[k] = (1/a[0]) * ( sum b[i]*u[k-i] - sum_{i>=1} a[i]*y[k-i] )
 * Note: a and b are ordered in descending powers of z^{-1}: b = [b_0, b_1, ...], a = [a_0, a_1, ...]
 */
export function simulateDifferenceEq(
  b: number[],
  a: number[],
  input: number[]
): number[] {
  const N = input.length;
  const y = new Array(N).fill(0);
  const a0 = Math.abs(a[0]) < 1e-12 ? 1 : a[0];

  for (let k = 0; k < N; k++) {
    let sum = 0;
    for (let i = 0; i < b.length; i++) {
      if (k - i >= 0) sum += b[i] * input[k - i];
    }
    for (let i = 1; i < a.length; i++) {
      if (k - i >= 0) sum -= a[i] * y[k - i];
    }
    const val = sum / a0;
    y[k] = Math.max(-1e4, Math.min(1e4, Number.isFinite(val) ? val : 0));
  }
  return y;
}

export interface StepMetrics {
  steadyState: number;
  peak: number;
  overshootPct: number;
  settlingSample: number | null;
  steadyStateError: number;
}

export function computeStepMetrics(y: number[], reference = 1): StepMetrics {
  if (y.length === 0) {
    return { steadyState: 0, peak: 0, overshootPct: 0, settlingSample: null, steadyStateError: reference };
  }
  const steadyState = y[y.length - 1];
  const peak = y.reduce((m, v) => Math.max(m, v), y[0]);
  const overshootPct =
    Math.abs(steadyState) > 1e-6 && peak > steadyState
      ? ((peak - steadyState) / Math.abs(steadyState)) * 100
      : 0;

  let settlingSample: number | null = null;
  const tol = 0.02 * Math.max(Math.abs(steadyState), 1);
  for (let k = y.length - 1; k >= 0; k--) {
    if (Math.abs(y[k] - steadyState) > tol) {
      settlingSample = k + 1 < y.length ? k + 1 : null;
      break;
    }
  }
  if (settlingSample === null && Math.abs(y[0] - steadyState) <= tol) {
    settlingSample = 0;
  }

  return {
    steadyState,
    peak,
    overshootPct: Math.max(0, overshootPct),
    settlingSample,
    steadyStateError: reference - steadyState,
  };
}

/**
 * 2x2 Matrix utilities for continuous/discrete state-space labs
 */
export type Mat2 = [[number, number], [number, number]];
export type Vec2 = [number, number];

export const mat2Mul = (A: Mat2, B: Mat2): Mat2 => [
  [A[0][0] * B[0][0] + A[0][1] * B[1][0], A[0][0] * B[0][1] + A[0][1] * B[1][1]],
  [A[1][0] * B[0][0] + A[1][1] * B[1][0], A[1][0] * B[0][1] + A[1][1] * B[1][1]],
];

export const mat2Vec = (A: Mat2, x: Vec2): Vec2 => [
  A[0][0] * x[0] + A[0][1] * x[1],
  A[1][0] * x[0] + A[1][1] * x[1],
];

export const mat2Det = (A: Mat2): number => A[0][0] * A[1][1] - A[0][1] * A[1][0];
export const mat2Trace = (A: Mat2): number => A[0][0] + A[1][1];

export function mat2Eigenvalues(A: Mat2): [Complex, Complex] {
  const tr = mat2Trace(A);
  const det = mat2Det(A);
  const disc = tr * tr - 4 * det;
  if (disc >= 0) {
    return [c((tr + Math.sqrt(disc)) / 2, 0), c((tr - Math.sqrt(disc)) / 2, 0)];
  }
  return [
    c(tr / 2, Math.sqrt(-disc) / 2),
    c(tr / 2, -Math.sqrt(-disc) / 2),
  ];
}

/**
 * Compute ZOH discretization (Phi, Gamma) of 2x2 continuous system:
 * dx/dt = A x + B u
 * Uses 24-term Taylor expansion of exp(AT) and integral_0^T exp(A tau) d tau * B
 */
export function discretizeZOH2(
  A: Mat2,
  B: Vec2,
  T: number
): { Phi: Mat2; Gamma: Vec2 } {
  const Phi: Mat2 = [
    [1, 0],
    [0, 1],
  ];
  const Psi: Mat2 = [
    [T, 0],
    [0, T],
  ];

  let Apow: Mat2 = [
    [1, 0],
    [0, 1],
  ];
  let Tpow = 1;
  let fact = 1;

  for (let k = 1; k <= 24; k++) {
    Apow = mat2Mul(Apow, A);
    Tpow *= T;
    fact *= k;
    const cPhi = Tpow / fact;
    const cPsi = (Tpow * T) / (fact * (k + 1));

    Phi[0][0] += cPhi * Apow[0][0];
    Phi[0][1] += cPhi * Apow[0][1];
    Phi[1][0] += cPhi * Apow[1][0];
    Phi[1][1] += cPhi * Apow[1][1];

    Psi[0][0] += cPsi * Apow[0][0];
    Psi[0][1] += cPsi * Apow[0][1];
    Psi[1][0] += cPsi * Apow[1][0];
    Psi[1][1] += cPsi * Apow[1][1];
  }

  return {
    Phi,
    Gamma: mat2Vec(Psi, B),
  };
}

/**
 * Ackermann's formula for 2x2 controllable pair (A, B)
 * Desired characteristic polynomial: z^2 + alpha1 * z + alpha0
 */
export function ackermann2(A: Mat2, B: Vec2, p1: Complex, p2: Complex): { K: Vec2; rank: number; detC: number } {
  const AB = mat2Vec(A, B);
  const C: Mat2 = [
    [B[0], AB[0]],
    [B[1], AB[1]],
  ];
  const detC = mat2Det(C);
  if (Math.abs(detC) < 1e-8) {
    return { K: [0, 0], rank: Math.abs(B[0]) + Math.abs(B[1]) > 1e-8 ? 1 : 0, detC };
  }

  // alpha(z) = (z - p1)(z - p2) = z^2 + a1 z + a0
  const a1 = -(p1.re + p2.re);
  const a0 = p1.re * p2.re - p1.im * p2.im;

  const A2 = mat2Mul(A, A);
  const alphaA: Mat2 = [
    [A2[0][0] + a1 * A[0][0] + a0, A2[0][1] + a1 * A[0][1]],
    [A2[1][0] + a1 * A[1][0], A2[1][1] + a1 * A[1][1] + a0],
  ];

  // inv(C)
  const invC: Mat2 = [
    [C[1][1] / detC, -C[0][1] / detC],
    [-C[1][0] / detC, C[0][0] / detC],
  ];

  // [0, 1] * invC * alphaA
  const row: Vec2 = [invC[1][0], invC[1][1]];
  const K: Vec2 = [
    row[0] * alphaA[0][0] + row[1] * alphaA[1][0],
    row[0] * alphaA[0][1] + row[1] * alphaA[1][1],
  ];

  return { K, rank: 2, detC };
}

/**
 * Observer gain L via duality (A^T, C^T) using Ackermann's formula
 */
export function placeObserver2(A: Mat2, C: Vec2, o1: Complex, o2: Complex): { L: Vec2; detO: number } {
  const AT: Mat2 = [
    [A[0][0], A[1][0]],
    [A[0][1], A[1][1]],
  ];
  const res = ackermann2(AT, C, o1, o2);
  return { L: res.K, detO: res.detC };
}
