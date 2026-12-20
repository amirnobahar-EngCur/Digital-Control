import React, { useMemo, useState } from 'react';
import { BodePlot, BodePoint } from '../BodePlot';
import { DiscreteStemPlot, ZPlanePlot } from '../ScientificPlots';
import {
  c,
  cAbs,
  cAdd,
  cArg,
  cDiv,
  cExp,
  cMul,
  Complex,
  computeStepMetrics,
  findPolyRoots,
  runJuryTest,
  simulateDifferenceEq,
} from '../../utils/controlMath';

/* ============================================================================
 * 5. s-to-z Transformations & Jury Stability Criterion
 * ============================================================================ */
export const StoZAndJurySim: React.FC = () => {
  const [a2, setA2] = useState(-1.2);
  const [a1, setA1] = useState(0.55);
  const [a0, setA0] = useState(-0.12);
  const [sRe, setSRe] = useState(-1.5);
  const [sIm, setSIm] = useState(2.5);
  const [T, setT] = useState(0.3);

  const { jury, roots, impulseY, mappedPoles } = useMemo(() => {
    const coeffs = [1, a2, a1, a0];
    const jRes = runJuryTest(coeffs);
    const rts = findPolyRoots(coeffs);
    const imp = new Array(28).fill(0);
    imp[0] = 1;
    const h = simulateDifferenceEq([1, 0, 0, 0], coeffs, imp);

    const s = c(sRe, sIm);
    const zExact = cExp(c(s.re * T, s.im * T));
    const zFwd = c(1 + s.re * T, s.im * T);
    const zBwd = cDiv(c(1, 0), c(1 - s.re * T, -s.im * T));
    const zTustin = cDiv(c(1 + (s.re * T) / 2, (s.im * T) / 2), c(1 - (s.re * T) / 2, -(s.im * T) / 2));

    return {
      jury: jRes,
      roots: rts,
      impulseY: h,
      mappedPoles: [
        { name: 'Exact (e^sT)', z: zExact, color: '#059669' },
        { name: 'Fwd Euler', z: zFwd, color: '#dc2626' },
        { name: 'Bwd Euler', z: zBwd, color: '#d97706' },
        { name: 'Tustin', z: zTustin, color: '#0284c7' },
      ],
    };
  }, [a2, a1, a0, sRe, sIm, T]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-8 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
          <ZPlanePlot
            title="Roots of P(z) = z³ + a₂z² + a₁z + a₀"
            poles={roots}
            size={260}
          />
          <div className="bg-slate-50 border border-slate-200 rounded-lg p-3.5 space-y-2.5 text-xs">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-slate-800">Jury Stability Verdict</span>
              <span
                className={`font-mono font-semibold ${
                  jury.stable ? 'text-emerald-700' : 'text-red-700'
                }`}
              >
                {jury.stable ? '● ALL ROOTS |z| < 1' : '▲ UNSTABLE / MARGINAL'}
              </span>
            </div>
            <div className="space-y-1.5">
              {jury.conditions.map((cond, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between bg-white border border-slate-200 rounded px-2.5 py-1.5"
                >
                  <span className="font-mono text-slate-700">{cond.label}</span>
                  <span
                    className={`font-mono tabular-nums font-semibold ${
                      cond.passed ? 'text-emerald-700' : 'text-red-700'
                    }`}
                  >
                    {cond.passed ? '✓ PASS' : '✕ FAIL'} ({cond.detail})
                  </span>
                </div>
              ))}
            </div>
            <div className="pt-1">
              <div className="text-[11px] font-semibold text-slate-600 mb-1">Jury Array Rows</div>
              <div className="bg-white border border-slate-200 rounded p-2 font-mono text-[10px] space-y-1 overflow-x-auto tabular-nums">
                {jury.rows.map((row, idx) => (
                  <div key={idx} className="text-slate-700">
                    r{idx + 1}: [{row.map((v) => v.toFixed(3)).join('  ')}]
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        <DiscreteStemPlot
          title="Characteristic Impulse Response h[k] of 1 / P(z)"
          series={[{ label: 'h[k]', values: impulseY, color: jury.stable ? '#059669' : '#dc2626', mode: 'stem' }]}
          height={180}
        />

        <div className="bg-slate-50 border border-slate-200 rounded-lg p-3.5">
          <div className="text-xs font-semibold text-slate-800 mb-2">
            s-to-z Mapping Comparison for s = {sRe.toFixed(1)} + j{sIm.toFixed(1)} at T = {T.toFixed(2)} s
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
            {mappedPoles.map((m) => {
              const mag = cAbs(m.z);
              return (
                <div key={m.name} className="bg-white border border-slate-200 rounded p-2">
                  <div className="font-semibold text-slate-700">{m.name}</div>
                  <div className="font-mono text-[11px] tabular-nums text-slate-800 mt-0.5">
                    {m.z.re.toFixed(2)} {m.z.im >= 0 ? '+' : '−'} j{Math.abs(m.z.im).toFixed(2)}
                  </div>
                  <div className={`font-mono text-[11px] tabular-nums mt-0.5 ${mag < 1 ? 'text-emerald-700' : 'text-red-700'}`}>
                    |z| = {mag.toFixed(3)} {mag < 1 ? '✓' : '▲ >1'}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="lg:col-span-4 bg-slate-50 border border-slate-200 rounded-lg p-4 space-y-4">
        <div className="text-xs font-semibold text-slate-800">Characteristic Polynomial P(z)</div>
        <label className="block space-y-1">
          <div className="flex justify-between text-xs">
            <span className="font-medium text-slate-700">Coefficient a₂ (z²)</span>
            <span className="font-mono tabular-nums">{a2.toFixed(2)}</span>
          </div>
          <input
            type="range"
            min={-2.5}
            max={2.5}
            step={0.05}
            value={a2}
            onChange={(e) => setA2(parseFloat(e.target.value))}
            className="w-full lab-slider"
          />
        </label>

        <label className="block space-y-1">
          <div className="flex justify-between text-xs">
            <span className="font-medium text-slate-700">Coefficient a₁ (z¹)</span>
            <span className="font-mono tabular-nums">{a1.toFixed(2)}</span>
          </div>
          <input
            type="range"
            min={-1.5}
            max={1.5}
            step={0.05}
            value={a1}
            onChange={(e) => setA1(parseFloat(e.target.value))}
            className="w-full lab-slider"
          />
        </label>

        <label className="block space-y-1">
          <div className="flex justify-between text-xs">
            <span className="font-medium text-slate-700">Coefficient a₀ (z⁰)</span>
            <span className="font-mono tabular-nums">{a0.toFixed(2)}</span>
          </div>
          <input
            type="range"
            min={-0.95}
            max={0.95}
            step={0.05}
            value={a0}
            onChange={(e) => setA0(parseFloat(e.target.value))}
            className="w-full lab-slider"
          />
        </label>

        <div className="pt-3 border-t border-slate-200 space-y-3">
          <div className="text-xs font-semibold text-slate-800">s-Plane Pole Mapping</div>
          <label className="block space-y-1">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-slate-700">Real Part σ = Re(s)</span>
              <span className="font-mono tabular-nums">{sRe.toFixed(1)}</span>
            </div>
            <input
              type="range"
              min={-5.0}
              max={0.5}
              step={0.25}
              value={sRe}
              onChange={(e) => setSRe(parseFloat(e.target.value))}
              className="w-full lab-slider"
            />
          </label>
          <label className="block space-y-1">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-slate-700">Imag Part ωd (rad/s)</span>
              <span className="font-mono tabular-nums">{sIm.toFixed(1)}</span>
            </div>
            <input
              type="range"
              min={0}
              max={6.0}
              step={0.25}
              value={sIm}
              onChange={(e) => setSIm(parseFloat(e.target.value))}
              className="w-full lab-slider"
            />
          </label>
          <label className="block space-y-1">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-slate-700">Sampling Period T (s)</span>
              <span className="font-mono tabular-nums">{T.toFixed(2)} s</span>
            </div>
            <input
              type="range"
              min={0.05}
              max={0.8}
              step={0.05}
              value={T}
              onChange={(e) => setT(parseFloat(e.target.value))}
              className="w-full lab-slider"
            />
          </label>
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
 * 6. Steady-State Response & Disturbance Rejection
 * ============================================================================ */
export const SteadyStateDisturbanceSim: React.FC = () => {
  const [refType, setRefType] = useState<'step' | 'ramp'>('step');
  const [kp, setKp] = useState(1.2);
  const [ki, setKi] = useState(0.45);
  const [distMag, setDistMag] = useState(0.5);

  const { rSeq, ySeq, eSeq, sysType, ess, kvVal, kpVal } = useMemo(() => {
    const N = 50;
    const T = 0.1;
    // Plant G(z) = 0.25 / (z - 0.75) (DC gain = 1, Type 0 plant)
    // PI controller u[k] = kp*e[k] + ki*T*sum(e)
    const r: number[] = [];
    const y: number[] = [];
    const err: number[] = [];
    let yPrev = 0;
    let intAcc = 0;
    let uPrev = 0;

    for (let k = 0; k < N; k++) {
      const rk = refType === 'step' ? 1 : k * T;
      const yk = 0.75 * yPrev + 0.25 * uPrev;
      const ek = rk - yk;
      intAcc += ek * T;
      const dk = k >= 25 ? distMag : 0;
      const uk = kp * ek + ki * intAcc - dk;

      r.push(rk);
      y.push(yk);
      err.push(ek);
      yPrev = yk;
      uPrev = uk;
    }

    const type = ki > 1e-4 ? 1 : 0;
    const kpStat = type === 1 ? Infinity : kp * 1.0;
    const kvStat = type === 1 ? ki * 1.0 : 0;

    return {
      rSeq: r,
      ySeq: y,
      eSeq: err,
      sysType: type,
      ess: err[err.length - 1],
      kpVal: kpStat,
      kvVal: kvStat,
    };
  }, [refType, kp, ki, distMag]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-8 space-y-4">
        <DiscreteStemPlot
          title="Reference Tracking & Load Disturbance Rejection (Disturbance injected at k = 25)"
          series={[
            { label: 'Reference r[k]', values: rSeq, color: '#94a3b8', mode: 'line' },
            { label: 'Plant Output y[k]', values: ySeq, color: '#0284c7', mode: 'stem' },
          ]}
          xLabel="Sample k (T = 0.1 s)"
          yLabel="Output"
          height={240}
        />

        <DiscreteStemPlot
          title="Tracking Error e[k] = r[k] − y[k]"
          series={[{ label: 'Error e[k]', values: eSeq, color: '#dc2626', mode: 'stem' }]}
          referenceLine={0}
          height={175}
        />

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-slate-50 border border-slate-200 rounded-lg p-3 text-xs">
          <div>
            <div className="text-slate-500">System Type</div>
            <div className="mt-0.5 font-mono font-semibold text-slate-900">Type {sysType}</div>
          </div>
          <div>
            <div className="text-slate-500">Static Kₚ</div>
            <div className="mt-0.5 font-mono font-semibold tabular-nums text-slate-900">
              {Number.isFinite(kpVal) ? kpVal.toFixed(2) : '∞'}
            </div>
          </div>
          <div>
            <div className="text-slate-500">Velocity Kᵥ</div>
            <div className="mt-0.5 font-mono font-semibold tabular-nums text-slate-900">
              {kvVal.toFixed(2)} s⁻¹
            </div>
          </div>
          <div>
            <div className="text-slate-500">Final Error e[49]</div>
            <div className={`mt-0.5 font-mono font-semibold tabular-nums ${Math.abs(ess) < 0.03 ? 'text-emerald-700' : 'text-amber-700'}`}>
              {ess.toFixed(4)}
            </div>
          </div>
        </div>
      </div>

      <div className="lg:col-span-4 bg-slate-50 border border-slate-200 rounded-lg p-4 space-y-4">
        <div>
          <span className="block text-xs font-semibold text-slate-700 mb-2">Reference Input r[k]</span>
          <div className="grid grid-cols-2 gap-1.5">
            {(['step', 'ramp'] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setRefType(t)}
                className={`px-3 py-1.5 text-xs font-medium rounded border transition-colors ${
                  refType === t
                    ? 'bg-sky-600 text-white border-sky-600'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                {t === 'step' ? 'Unit Step u[k]' : 'Unit Ramp kT'}
              </button>
            ))}
          </div>
        </div>

        <label className="block space-y-1">
          <div className="flex justify-between text-xs">
            <span className="font-medium text-slate-700">Proportional Gain Kₚ</span>
            <span className="font-mono tabular-nums">{kp.toFixed(2)}</span>
          </div>
          <input
            type="range"
            min={0.2}
            max={3.0}
            step={0.1}
            value={kp}
            onChange={(e) => setKp(parseFloat(e.target.value))}
            className="w-full lab-slider"
          />
        </label>

        <label className="block space-y-1">
          <div className="flex justify-between text-xs">
            <span className="font-medium text-slate-700">Integral Gain Kᵢ (0 = Type 0)</span>
            <span className="font-mono tabular-nums">{ki.toFixed(2)}</span>
          </div>
          <input
            type="range"
            min={0}
            max={3.0}
            step={0.1}
            value={ki}
            onChange={(e) => setKi(parseFloat(e.target.value))}
            className="w-full lab-slider"
          />
        </label>

        <label className="block space-y-1">
          <div className="flex justify-between text-xs">
            <span className="font-medium text-slate-700">Load Disturbance d₀ (at k=25)</span>
            <span className="font-mono tabular-nums">{distMag.toFixed(2)}</span>
          </div>
          <input
            type="range"
            min={0}
            max={1.0}
            step={0.1}
            value={distMag}
            onChange={(e) => setDistMag(parseFloat(e.target.value))}
            className="w-full lab-slider"
          />
        </label>

        <div className="pt-2 border-t border-slate-200 text-xs text-slate-600 leading-relaxed">
          Set <span className="font-mono">Kᵢ = 0</span> to observe nonzero steady-state offset to both step tracking and the load disturbance at <span className="font-mono">k = 25</span>. Adding integral action drives both steady-state step and disturbance errors to zero.
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
 * 7. Discrete-Time Root Locus
 * ============================================================================ */
export const RootLocusSim: React.FC = () => {
  const [K, setK] = useState(0.25);
  const [p2, setP2] = useState(0.5);
  const [useZero, setUseZero] = useState(false);
  const [z0, setZ0] = useState(0.2);

  const { branches, clPoles, stepY, kMax, metrics } = useMemo(() => {
    // Open-loop L(z) = (z - z0) / ((z - 1)(z - p2)) or 1 / ((z - 1)(z - p2))
    // Den = z^2 - (1 + p2)z + p2
    const den = [1, -(1 + p2), p2];
    const num = useZero ? [0, 1, -z0] : [0, 0, 1];

    const branch0: Complex[] = [];
    const branch1: Complex[] = [];
    let criticalK: number | null = null;

    for (let i = 0; i <= 140; i++) {
      const kVal = (i / 140) * 2.5;
      const charPoly = den.map((v, idx) => v + kVal * num[idx]);
      const rts = findPolyRoots(charPoly);
      rts.sort((r1, r2) => r2.im - r1.im || r1.re - r2.re);
      if (rts[0]) branch0.push(rts[0]);
      if (rts[1]) branch1.push(rts[1]);
      if (criticalK === null && i > 0 && rts.some((r) => cAbs(r) >= 1)) {
        criticalK = kVal;
      }
    }

    const currentDen = den.map((v, idx) => v + K * num[idx]);
    const currentNum = num.map((v) => K * v);
    const currentRoots = findPolyRoots(currentDen);
    const step = new Array(32).fill(1);
    const y = simulateDifferenceEq(currentNum, currentDen, step);

    return {
      branches: [branch0, branch1],
      clPoles: currentRoots,
      stepY: y,
      kMax: criticalK,
      metrics: computeStepMetrics(y, 1),
    };
  }, [K, p2, useZero, z0]);

  const stable = clPoles.every((p) => cAbs(p) < 1 - 1e-4);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-8 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
          <ZPlanePlot
            title="z-Plane Root Locus (Blue curves, black × at current K)"
            poles={clPoles}
            zeros={useZero ? [c(z0, 0)] : []}
            locusBranches={branches}
            extraPoints={[
              { point: c(1, 0), label: 'OL1', color: '#94a3b8' },
              { point: c(p2, 0), label: 'OL2', color: '#94a3b8' },
            ]}
            size={280}
          />
          <div className="space-y-3 bg-slate-50 border border-slate-200 rounded-lg p-3.5 text-xs">
            <div className="flex justify-between">
              <span className="text-slate-600">Stability Status</span>
              <span className={`font-mono font-semibold ${stable ? 'text-emerald-700' : 'text-red-700'}`}>
                {stable ? '● STABLE' : '▲ UNSTABLE'}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-600">Critical Gain K_max</span>
              <span className="font-mono tabular-nums font-semibold">
                {kMax !== null ? kMax.toFixed(2) : '> 2.50'}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-600">Pole Radius |z_cl|</span>
              <span className="font-mono tabular-nums font-semibold">
                {Math.max(...clPoles.map(cAbs)).toFixed(3)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-600">Step Overshoot</span>
              <span className="font-mono tabular-nums font-semibold">{metrics.overshootPct.toFixed(1)}%</span>
            </div>
            <div className="pt-2 border-t border-slate-200 font-mono text-[11px] text-slate-700 space-y-1">
              <div>Closed-loop poles:</div>
              {clPoles.map((p, idx) => (
                <div key={idx} className="tabular-nums">
                  z_{idx + 1} = {p.re.toFixed(3)} {p.im >= 0 ? '+' : '−'} j{Math.abs(p.im).toFixed(3)}
                </div>
              ))}
            </div>
          </div>
        </div>

        <DiscreteStemPlot
          title="Closed-Loop Step Response at Current Gain K"
          series={[{ label: 'y[k]', values: stepY, color: stable ? '#0284c7' : '#dc2626', mode: 'stem' }]}
          referenceLine={1}
          height={200}
        />
      </div>

      <div className="lg:col-span-4 bg-slate-50 border border-slate-200 rounded-lg p-4 space-y-4">
        <label className="block space-y-1">
          <div className="flex justify-between text-xs">
            <span className="font-medium text-slate-700">Loop Gain K</span>
            <span className="font-mono tabular-nums">{K.toFixed(2)}</span>
          </div>
          <input
            type="range"
            min={0.02}
            max={1.8}
            step={0.02}
            value={K}
            onChange={(e) => setK(parseFloat(e.target.value))}
            className="w-full lab-slider"
          />
        </label>

        <label className="block space-y-1">
          <div className="flex justify-between text-xs">
            <span className="font-medium text-slate-700">Open-Loop Pole p₂</span>
            <span className="font-mono tabular-nums">{p2.toFixed(2)}</span>
          </div>
          <input
            type="range"
            min={-0.4}
            max={0.85}
            step={0.05}
            value={p2}
            onChange={(e) => setP2(parseFloat(e.target.value))}
            className="w-full lab-slider"
          />
        </label>

        <div className="pt-2 border-t border-slate-200 space-y-3">
          <label className="flex items-center gap-2 text-xs font-medium text-slate-800 cursor-pointer">
            <input
              type="checkbox"
              checked={useZero}
              onChange={(e) => setUseZero(e.target.checked)}
              className="rounded border-slate-300 text-sky-600 focus:ring-sky-500"
            />
            <span>Add Lead Compensator Zero (z − z₀)</span>
          </label>
          {useZero && (
            <label className="block space-y-1">
              <div className="flex justify-between text-xs">
                <span className="font-medium text-slate-700">Lead Zero z₀</span>
                <span className="font-mono tabular-nums">{z0.toFixed(2)}</span>
              </div>
              <input
                type="range"
                min={-0.6}
                max={0.8}
                step={0.05}
                value={z0}
                onChange={(e) => setZ0(parseFloat(e.target.value))}
                className="w-full lab-slider"
              />
            </label>
          )}
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
 * 8. Discrete Frequency Response, Gain Margin & Phase Margin
 * ============================================================================ */
export const FrequencyMarginsSim: React.FC = () => {
  const [K, setK] = useState(1.4);
  const [T, setT] = useState(0.2);
  const [leadZero, setLeadZero] = useState(0.0);

  const { bodePts, nyq, gc, pc, gmDb, pmDeg, stepY, stable } = useMemo(() => {
    const nyquist = Math.PI / T;
    // Plant Gp(s) = 1 / (s(s + 1)) discretized with ZOH:
    const e = Math.exp(-T);
    const b1 = T - 1 + e;
    const b0 = 1 - e - T * e;
    const den = [1, -(1 + e), e];
    // Optional lead (z - leadZero) / (z + 0.2) normalized DC gain 1
    const leadEnabled = Math.abs(leadZero) > 0.01;
    const cGain = leadEnabled ? (1 + 0.2) / (1 - leadZero) : 1;

    const pts: BodePoint[] = [];
    const M = 140;
    const minW = 0.08;
    let gainCross: number | null = null;
    let phaseCross: number | null = null;
    let pm: number | null = null;
    let gm: number | null = null;
    let prevMagDb = 100;
    let prevPh = 0;

    for (let i = 0; i <= M; i++) {
      const w = minW * Math.pow(nyquist / minW, i / M);
      const z = c(Math.cos(w * T), Math.sin(w * T));

      // G(z) = (b1*z + b0) / (z^2 + a1*z + a0)
      const numVal = cAdd(cMul(c(b1, 0), z), c(b0, 0));
      const denVal = cAdd(cAdd(cMul(z, z), cMul(c(den[1], 0), z)), c(den[2], 0));
      let L = cDiv(numVal, denVal);

      if (leadEnabled) {
        const comp = cMul(
          c(cGain, 0),
          cDiv(cAdd(z, c(-leadZero, 0)), cAdd(z, c(0.2, 0)))
        );
        L = cMul(L, comp);
      }

      L = cMul(L, c(K, 0));
      const mag = Math.max(1e-5, cAbs(L));
      const magDb = 20 * Math.log10(mag);
      let phDeg = (cArg(L) * 180) / Math.PI;
      if (phDeg > 0) phDeg -= 360;
      if (i > 0 && phDeg - prevPh > 180) phDeg -= 360;
      if (i > 0 && phDeg - prevPh < -180) phDeg += 360;

      if (i > 0 && prevMagDb >= 0 && magDb < 0 && gainCross === null) {
        gainCross = w;
        pm = 180 + phDeg;
      }
      if (i > 0 && prevPh > -180 && phDeg <= -180 && phaseCross === null) {
        phaseCross = w;
        gm = -magDb;
      }

      pts.push({ omega: w, magDb, phaseDeg: phDeg });
      prevMagDb = magDb;
      prevPh = phDeg;
    }

    // Closed-loop step response
    let clNum = [0, K * b1, K * b0];
    let clDen = [den[0], den[1] + K * b1, den[2] + K * b0];
    if (leadEnabled) {
      // L_num = K * cGain * (b1 z + b0)(z - leadZero)
      // L_den = (z^2 + den[1] z + den[2])(z + 0.2)
      const n2 = K * cGain * b1;
      const n1 = K * cGain * (b0 - b1 * leadZero);
      const n0 = K * cGain * (-b0 * leadZero);
      const d3 = 1;
      const d2 = den[1] + 0.2;
      const d1 = den[2] + 0.2 * den[1];
      const d0 = 0.2 * den[2];
      clNum = [0, n2, n1, n0];
      clDen = [d3, d2, d1 + n1, d0 + n0];
      clDen[1] += n2;
    }
    const y = simulateDifferenceEq(clNum, clDen, new Array(36).fill(1));
    const roots = findPolyRoots(clDen);
    const isStab = roots.every((r) => cAbs(r) < 1 - 1e-4);

    return {
      bodePts: pts,
      nyq: nyquist,
      gc: gainCross,
      pc: phaseCross,
      gmDb: gm,
      pmDeg: pm,
      stepY: y,
      stable: isStab,
    };
  }, [K, T, leadZero]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-8 space-y-4">
        <BodePlot
          points={bodePts}
          nyquistOmega={nyq}
          gainCrossover={gc}
          phaseCrossover={pc}
          gainMarginDb={gmDb}
          phaseMarginDeg={pmDeg}
        />

        <DiscreteStemPlot
          title="Resulting Closed-Loop Step Response"
          series={[{ label: 'y[k]', values: stepY, color: stable ? '#0284c7' : '#dc2626', mode: 'stem' }]}
          referenceLine={1}
          height={180}
        />
      </div>

      <div className="lg:col-span-4 bg-slate-50 border border-slate-200 rounded-lg p-4 space-y-4">
        <label className="block space-y-1">
          <div className="flex justify-between text-xs">
            <span className="font-medium text-slate-700">Loop Gain K</span>
            <span className="font-mono tabular-nums">{K.toFixed(2)}</span>
          </div>
          <input
            type="range"
            min={0.2}
            max={6.0}
            step={0.1}
            value={K}
            onChange={(e) => setK(parseFloat(e.target.value))}
            className="w-full lab-slider"
          />
        </label>

        <label className="block space-y-1">
          <div className="flex justify-between text-xs">
            <span className="font-medium text-slate-700">Sampling Period T (s)</span>
            <span className="font-mono tabular-nums">{T.toFixed(2)} s</span>
          </div>
          <input
            type="range"
            min={0.05}
            max={0.6}
            step={0.05}
            value={T}
            onChange={(e) => setT(parseFloat(e.target.value))}
            className="w-full lab-slider"
          />
        </label>

        <label className="block space-y-1">
          <div className="flex justify-between text-xs">
            <span className="font-medium text-slate-700">Lead Zero z₀ (0 = Off)</span>
            <span className="font-mono tabular-nums">{leadZero.toFixed(2)}</span>
          </div>
          <input
            type="range"
            min={0}
            max={0.85}
            step={0.05}
            value={leadZero}
            onChange={(e) => setLeadZero(parseFloat(e.target.value))}
            className="w-full lab-slider"
          />
        </label>

        <div className="pt-3 border-t border-slate-200 space-y-2 text-xs">
          <div className="flex justify-between">
            <span className="text-slate-600">Closed-Loop Stability</span>
            <span className={`font-mono font-semibold ${stable ? 'text-emerald-700' : 'text-red-700'}`}>
              {stable ? '● STABLE' : '▲ UNSTABLE'}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-600">Phase Margin (PM)</span>
            <span className="font-mono tabular-nums font-semibold">
              {pmDeg !== null ? `${pmDeg.toFixed(1)}°` : 'N/A'}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-600">Gain Margin (GM)</span>
            <span className="font-mono tabular-nums font-semibold">
              {gmDb !== null ? `${gmDb.toFixed(1)} dB` : '∞'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
