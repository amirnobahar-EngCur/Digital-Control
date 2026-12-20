import React, { useEffect, useMemo, useState } from 'react';
import { Play, Pause, RotateCcw, StepForward } from 'lucide-react';
import { DiscreteStemPlot, ZPlanePlot } from '../ScientificPlots';
import {
  c,
  cAbs,
  computeStepMetrics,
  findPolyRoots,
  simulateDifferenceEq,
} from '../../utils/controlMath';

/* ============================================================================
 * 1. Discrete-Time Signals & First-Order Dynamical Systems
 * ============================================================================ */
export const SignalsSystemsSim: React.FC = () => {
  const [inputType, setInputType] = useState<'impulse' | 'step' | 'exp' | 'cos'>('step');
  const [a, setA] = useState(0.75);
  const [b, setB] = useState(1.0);
  const [omega, setOmega] = useState(0.45);
  const [yInit, setYInit] = useState(0);
  const [visibleN, setVisibleN] = useState(28);
  const [playing, setPlaying] = useState(false);
  const totalSamples = 28;

  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => {
      setVisibleN((prev) => {
        if (prev >= totalSamples) {
          setPlaying(false);
          return totalSamples;
        }
        return prev + 1;
      });
    }, 120);
    return () => window.clearInterval(id);
  }, [playing]);

  const { xFull, yFull, absSum } = useMemo(() => {
    const x: number[] = [];
    const y: number[] = [];
    let prevY = yInit;
    let sumH = 0;
    let h = b;
    for (let k = 0; k < totalSamples; k++) {
      let xk = 0;
      if (inputType === 'impulse') xk = k === 0 ? 1 : 0;
      else if (inputType === 'step') xk = 1;
      else if (inputType === 'exp') xk = Math.pow(0.85, k);
      else xk = Math.cos(omega * k);

      const yk = Math.max(-25, Math.min(25, a * prevY + b * xk));
      x.push(xk);
      y.push(yk);
      prevY = yk;
      if (k === 0) sumH += Math.abs(b);
      else {
        h *= a;
        sumH += Math.abs(h);
      }
    }
    return { xFull: x, yFull: y, absSum: sumH };
  }, [inputType, a, b, omega, yInit]);

  const isStable = Math.abs(a) < 1;
  const xShown = xFull.slice(0, visibleN);
  const yShown = yFull.slice(0, visibleN);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-8 space-y-4">
        <DiscreteStemPlot
          title="System Response: y[k] = a·y[k−1] + b·x[k]"
          series={[
            { label: 'Input x[k]', values: xShown, color: '#94a3b8', mode: 'stem' },
            { label: 'Output y[k]', values: yShown, color: '#0284c7', mode: 'stem' },
          ]}
          xLabel="Sample index k"
          yLabel="Amplitude"
          height={290}
        />

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-slate-50 border border-slate-200 rounded-lg p-3 text-xs">
          <div>
            <div className="text-slate-500">BIBO Status</div>
            <div className={`mt-0.5 font-mono font-semibold ${isStable ? 'text-emerald-700' : 'text-red-700'}`}>
              {isStable ? '● STABLE' : '▲ UNSTABLE'}
            </div>
          </div>
          <div>
            <div className="text-slate-500">Pole Location</div>
            <div className="mt-0.5 font-mono font-semibold tabular-nums text-slate-900">
              z = {a.toFixed(2)}
            </div>
          </div>
          <div>
            <div className="text-slate-500">∑ |h[k]| (28 steps)</div>
            <div className="mt-0.5 font-mono font-semibold tabular-nums text-slate-900">
              {absSum.toFixed(3)}
            </div>
          </div>
          <div>
            <div className="text-slate-500">Last Sample y[{visibleN - 1}]</div>
            <div className="mt-0.5 font-mono font-semibold tabular-nums text-slate-900">
              {(yShown[yShown.length - 1] ?? 0).toFixed(3)}
            </div>
          </div>
        </div>
      </div>

      <div className="lg:col-span-4 bg-slate-50 border border-slate-200 rounded-lg p-4 space-y-4">
        <div>
          <span className="block text-xs font-semibold text-slate-700 mb-2">Excitation Signal x[k]</span>
          <div className="grid grid-cols-2 gap-1.5">
            {(
              [
                { id: 'impulse', label: 'Impulse δ[k]' },
                { id: 'step', label: 'Step u[k]' },
                { id: 'exp', label: 'Decay 0.85^k' },
                { id: 'cos', label: 'Cosine cos(Ωk)' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setInputType(opt.id)}
                className={`px-2.5 py-1.5 text-xs font-medium rounded border transition-colors whitespace-nowrap ${
                  inputType === opt.id
                    ? 'bg-sky-600 text-white border-sky-600'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <label className="block space-y-1">
          <div className="flex justify-between text-xs">
            <span className="font-medium text-slate-700">Feedback Pole a</span>
            <span className="font-mono tabular-nums text-slate-900">{a.toFixed(2)}</span>
          </div>
          <input
            type="range"
            min={-1.15}
            max={1.15}
            step={0.05}
            value={a}
            onChange={(e) => setA(parseFloat(e.target.value))}
            className="w-full lab-slider"
          />
        </label>

        <label className="block space-y-1">
          <div className="flex justify-between text-xs">
            <span className="font-medium text-slate-700">Input Gain b</span>
            <span className="font-mono tabular-nums text-slate-900">{b.toFixed(2)}</span>
          </div>
          <input
            type="range"
            min={0.2}
            max={2.0}
            step={0.1}
            value={b}
            onChange={(e) => setB(parseFloat(e.target.value))}
            className="w-full lab-slider"
          />
        </label>

        <label className="block space-y-1">
          <div className="flex justify-between text-xs">
            <span className="font-medium text-slate-700">Initial Memory y[−1]</span>
            <span className="font-mono tabular-nums text-slate-900">{yInit.toFixed(1)}</span>
          </div>
          <input
            type="range"
            min={-2}
            max={2}
            step={0.5}
            value={yInit}
            onChange={(e) => setYInit(parseFloat(e.target.value))}
            className="w-full lab-slider"
          />
        </label>

        {inputType === 'cos' && (
          <label className="block space-y-1">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-slate-700">Digital Frequency Ω (rad/sample)</span>
              <span className="font-mono tabular-nums text-slate-900">{omega.toFixed(2)}</span>
            </div>
            <input
              type="range"
              min={0.1}
              max={3.14}
              step={0.05}
              value={omega}
              onChange={(e) => setOmega(parseFloat(e.target.value))}
              className="w-full lab-slider"
            />
          </label>
        )}

        <div className="pt-2 border-t border-slate-200 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => {
              if (visibleN >= totalSamples) setVisibleN(1);
              setPlaying((p) => !p);
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded bg-slate-900 text-white hover:bg-slate-800"
          >
            {playing ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            {playing ? 'Pause' : 'Play'}
          </button>
          <button
            type="button"
            onClick={() => {
              setPlaying(false);
              setVisibleN((n) => (n < totalSamples ? n + 1 : 1));
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded bg-white border border-slate-200 text-slate-700 hover:bg-slate-100"
          >
            <StepForward className="w-3.5 h-3.5" />
            Step
          </button>
          <button
            type="button"
            onClick={() => {
              setPlaying(false);
              setA(0.75);
              setB(1.0);
              setYInit(0);
              setVisibleN(totalSamples);
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded bg-white border border-slate-200 text-slate-700 hover:bg-slate-100"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset
          </button>
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
 * 2. Sampling, Aliasing & Z-Transform ROC
 * ============================================================================ */
export const SamplingZTransformSim: React.FC = () => {
  const [f0, setF0] = useState(3.0);
  const [fs, setFs] = useState(12.0);
  const [poleA, setPoleA] = useState(0.7);

  const nyquistSatisfied = fs > 2 * f0;
  const fAlias = Math.abs(f0 - Math.round(f0 / fs) * fs);

  const { timeGrid, analogWave, aliasWave, samplePts } = useMemo(() => {
    const duration = 1.0;
    const fineN = 200;
    const tGrid: number[] = [];
    const aWave: number[] = [];
    const alWave: number[] = [];
    for (let i = 0; i <= fineN; i++) {
      const t = (i / fineN) * duration;
      tGrid.push(t);
      aWave.push(Math.cos(2 * Math.PI * f0 * t));
      // Signed alias phase alignment
      const diff = f0 - Math.round(f0 / fs) * fs;
      alWave.push(Math.cos(2 * Math.PI * diff * t));
    }

    const pts: { t: number; y: number }[] = [];
    const Ts = 1 / fs;
    for (let k = 0; k * Ts <= duration + 1e-6; k++) {
      const t = k * Ts;
      pts.push({ t, y: Math.cos(2 * Math.PI * f0 * t) });
    }
    return { timeGrid: tGrid, analogWave: aWave, aliasWave: alWave, samplePts: pts };
  }, [f0, fs]);

  const width = 620;
  const height = 220;
  const pad = { top: 22, right: 20, bottom: 34, left: 46 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;
  const toX = (t: number) => pad.left + t * plotW;
  const toY = (v: number) => pad.top + ((1.2 - v) / 2.4) * plotH;

  const analogPath = timeGrid
    .map((t, i) => `${i === 0 ? 'M' : 'L'} ${toX(t).toFixed(1)} ${toY(analogWave[i]).toFixed(1)}`)
    .join(' ');
  const aliasPath = timeGrid
    .map((t, i) => `${i === 0 ? 'M' : 'L'} ${toX(t).toFixed(1)} ${toY(aliasWave[i]).toFixed(1)}`)
    .join(' ');

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-8 space-y-4">
        <div>
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-semibold text-slate-700">
              Continuous Signal x(t) = cos(2π·{f0.toFixed(1)}t) vs Sampled & Reconstructed Alias
            </span>
            <span className={`text-xs font-mono font-semibold ${nyquistSatisfied ? 'text-emerald-700' : 'text-red-700'}`}>
              {nyquistSatisfied ? '● NYQUIST OK (fₛ > 2f₀)' : `▲ ALIASING TO ${fAlias.toFixed(2)} Hz`}
            </span>
          </div>
          <svg
            viewBox={`0 0 ${width} ${height}`}
            className="w-full h-auto bg-white rounded-lg border border-slate-200 select-none"
          >
            <line x1={pad.left} x2={width - pad.right} y1={toY(0)} y2={toY(0)} stroke="#cbd5e1" />
            <path d={analogPath} fill="none" stroke="#94a3b8" strokeWidth={1.6} strokeDasharray="4 3" />
            {!nyquistSatisfied && (
              <path d={aliasPath} fill="none" stroke="#dc2626" strokeWidth={2} />
            )}
            {samplePts.map((pt, idx) => (
              <g key={idx}>
                <line x1={toX(pt.t)} x2={toX(pt.t)} y1={toY(0)} y2={toY(pt.y)} stroke="#0284c7" strokeWidth={1.5} />
                <circle cx={toX(pt.t)} cy={toY(pt.y)} r={3.6} fill="#0284c7" />
              </g>
            ))}
            <rect x={pad.left} y={pad.top} width={plotW} height={plotH} fill="none" stroke="#e2e8f0" />
            <text x={pad.left + plotW / 2} y={height - 8} textAnchor="middle" className="fill-slate-600 text-[11px]">
              Time t (0 to 1.0 s)
            </text>
          </svg>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center bg-slate-50 border border-slate-200 rounded-lg p-4">
          <ZPlanePlot
            title={`Causal Pole X(z) = z / (z − ${poleA.toFixed(2)})`}
            poles={[c(poleA, 0)]}
            zeros={[c(0, 0)]}
            size={230}
          />
          <div className="space-y-2 text-xs">
            <div className="font-semibold text-slate-800">Transform & Sampling Metrics</div>
            <div className="flex justify-between border-b border-slate-200 pb-1">
              <span className="text-slate-600">Nyquist Frequency (fₛ/2)</span>
              <span className="font-mono tabular-nums font-medium">{(fs / 2).toFixed(1)} Hz</span>
            </div>
            <div className="flex justify-between border-b border-slate-200 pb-1">
              <span className="text-slate-600">Apparent Frequency</span>
              <span className="font-mono tabular-nums font-medium">{fAlias.toFixed(2)} Hz</span>
            </div>
            <div className="flex justify-between border-b border-slate-200 pb-1">
              <span className="text-slate-600">Digital Radian Freq Ω</span>
              <span className="font-mono tabular-nums font-medium">
                {((2 * Math.PI * f0) / fs).toFixed(2)} rad/sample
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-600">Causal ROC</span>
              <span className="font-mono tabular-nums font-medium">|z| &gt; {Math.abs(poleA).toFixed(2)}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="lg:col-span-4 bg-slate-50 border border-slate-200 rounded-lg p-4 space-y-4">
        <label className="block space-y-1">
          <div className="flex justify-between text-xs">
            <span className="font-medium text-slate-700">Analog Signal Freq f₀ (Hz)</span>
            <span className="font-mono tabular-nums">{f0.toFixed(1)} Hz</span>
          </div>
          <input
            type="range"
            min={1}
            max={16}
            step={0.5}
            value={f0}
            onChange={(e) => setF0(parseFloat(e.target.value))}
            className="w-full lab-slider"
          />
        </label>

        <label className="block space-y-1">
          <div className="flex justify-between text-xs">
            <span className="font-medium text-slate-700">Sampling Rate fₛ (Hz)</span>
            <span className="font-mono tabular-nums">{fs.toFixed(1)} Hz</span>
          </div>
          <input
            type="range"
            min={4}
            max={35}
            step={0.5}
            value={fs}
            onChange={(e) => setFs(parseFloat(e.target.value))}
            className="w-full lab-slider"
          />
        </label>

        <label className="block space-y-1">
          <div className="flex justify-between text-xs">
            <span className="font-medium text-slate-700">Z-Transform Pole a (a^k u[k])</span>
            <span className="font-mono tabular-nums">{poleA.toFixed(2)}</span>
          </div>
          <input
            type="range"
            min={-1.15}
            max={1.15}
            step={0.05}
            value={poleA}
            onChange={(e) => setPoleA(parseFloat(e.target.value))}
            className="w-full lab-slider"
          />
        </label>

        <div className="pt-2 border-t border-slate-200 text-xs text-slate-600 leading-relaxed">
          Dashed gray shows the true continuous signal; solid red appears whenever{' '}
          <span className="font-mono">f₀ ≥ fₛ/2</span>, showing the exact aliased waveform passing through the identical blue sample points.
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
 * 3. Realization (Direct Form II) & Zero-Order Hold (ZOH)
 * ============================================================================ */
export const RealizationZOHSim: React.FC = () => {
  const [T, setT] = useState(0.2);
  const [signalFreq, setSignalFreq] = useState(2.0);
  const [a1, setA1] = useState(-0.7);
  const [b1, setB1] = useState(0.4);

  const { samples, analog, zohLagDeg, zohSinc, wState, yOut } = useMemo(() => {
    const N = 24;
    const u: number[] = [];
    const cont: number[] = [];
    for (let k = 0; k < N; k++) {
      const t = k * T;
      u.push(Math.sin(signalFreq * t));
      cont.push(Math.sin(signalFreq * t));
    }
    // Direct Form II state w[k] = u[k] - a1*w[k-1], y[k] = 0.5*w[k] + b1*w[k-1]
    const w: number[] = [];
    const y: number[] = [];
    let wPrev = 0;
    for (let k = 0; k < N; k++) {
      const wk = u[k] - a1 * wPrev;
      const yk = 0.5 * wk + b1 * wPrev;
      w.push(wk);
      y.push(yk);
      wPrev = wk;
    }

    const arg = (signalFreq * T) / 2;
    const sincVal = arg < 1e-6 ? 1 : Math.sin(arg) / arg;
    const lagDeg = -(signalFreq * T * 180) / (2 * Math.PI);
    return { samples: u, analog: cont, zohLagDeg: lagDeg, zohSinc: sincVal, wState: w, yOut: y };
  }, [T, signalFreq, a1, b1]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-8 space-y-4">
        <DiscreteStemPlot
          title="Zero-Order Hold Staircase Reconstruction vs Ideal Samples"
          series={[
            { label: 'Ideal Signal u(kT)', values: analog, color: '#94a3b8', mode: 'line' },
            { label: 'ZOH DAC Output u_h(t)', values: samples, color: '#0284c7', mode: 'zoh' },
          ]}
          xLabel="Sample k (t = kT)"
          yLabel="DAC Voltage"
          height={230}
        />

        <DiscreteStemPlot
          title="Canonical Direct-Form II Internal Delay State w[k] & Filtered Output y[k]"
          series={[
            { label: 'Internal State w[k]', values: wState, color: '#d97706', mode: 'stem' },
            { label: 'Filter Output y[k]', values: yOut, color: '#059669', mode: 'stem' },
          ]}
          xLabel="Sample k"
          yLabel="Amplitude"
          height={210}
        />
      </div>

      <div className="lg:col-span-4 bg-slate-50 border border-slate-200 rounded-lg p-4 space-y-4">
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
            <span className="font-medium text-slate-700">Input Frequency ω (rad/s)</span>
            <span className="font-mono tabular-nums">{signalFreq.toFixed(1)} rad/s</span>
          </div>
          <input
            type="range"
            min={0.5}
            max={6.0}
            step={0.25}
            value={signalFreq}
            onChange={(e) => setSignalFreq(parseFloat(e.target.value))}
            className="w-full lab-slider"
          />
        </label>

        <label className="block space-y-1">
          <div className="flex justify-between text-xs">
            <span className="font-medium text-slate-700">Direct-II Feedback a₁</span>
            <span className="font-mono tabular-nums">{a1.toFixed(2)}</span>
          </div>
          <input
            type="range"
            min={-0.9}
            max={0.9}
            step={0.05}
            value={a1}
            onChange={(e) => setA1(parseFloat(e.target.value))}
            className="w-full lab-slider"
          />
        </label>

        <label className="block space-y-1">
          <div className="flex justify-between text-xs">
            <span className="font-medium text-slate-700">Direct-II Feedforward b₁</span>
            <span className="font-mono tabular-nums">{b1.toFixed(2)}</span>
          </div>
          <input
            type="range"
            min={-1.0}
            max={1.0}
            step={0.1}
            value={b1}
            onChange={(e) => setB1(parseFloat(e.target.value))}
            className="w-full lab-slider"
          />
        </label>

        <div className="pt-3 border-t border-slate-200 space-y-2 text-xs">
          <div className="flex justify-between">
            <span className="text-slate-600">ZOH Sinc Attenuation</span>
            <span className="font-mono tabular-nums font-semibold">{zohSinc.toFixed(3)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-600">ZOH Phase Lag (−ωT/2)</span>
            <span className="font-mono tabular-nums font-semibold text-amber-700">
              {zohLagDeg.toFixed(1)}°
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-600">Effective Time Delay (T/2)</span>
            <span className="font-mono tabular-nums font-semibold">{(T / 2).toFixed(3)} s</span>
          </div>
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
 * 4. Pulse Transfer Functions (ZOH Plant Discretization & Closed Loop)
 * ============================================================================ */
export const PulseTransferSim: React.FC = () => {
  const [plantType, setPlantType] = useState<'first' | 'integrator' | 'second'>('first');
  const [T, setT] = useState(0.25);
  const [gainK, setGainK] = useState(1.2);

  const { b, a, clStep, olStep, clPoles, olPoles, zeros, metrics } = useMemo(() => {
    let num: number[] = [];
    let den: number[] = [];

    if (plantType === 'first') {
      // Gp(s) = 1 / (s + 1) -> G(z) = (1 - e^-T) / (z - e^-T)
      const p = Math.exp(-T);
      num = [0, 1 - p];
      den = [1, -p];
    } else if (plantType === 'integrator') {
      // Gp(s) = 1 / (s(s + 1))
      const e = Math.exp(-T);
      const b1 = T - 1 + e;
      const b0 = 1 - e - T * e;
      num = [0, b1, b0];
      den = [1, -(1 + e), e];
    } else {
      // Gp(s) = 2 / (s^2 + 2s + 2) => poles -1 +- j
      const e = Math.exp(-T);
      const cT = Math.cos(T);
      const sT = Math.sin(T);
      const b1 = 1 - e * (cT + sT);
      const b0 = e * e + e * (sT - cT);
      num = [0, b1, b0];
      den = [1, -2 * e * cT, e * e];
    }

    // Unity feedback: T(z) = K*N(z) / (D(z) + K*N(z))
    const clNum = num.map((v) => gainK * v);
    const clDen = den.map((v, i) => v + clNum[i]);

    const N = 32;
    const step = new Array(N).fill(1);
    const clY = simulateDifferenceEq(clNum, clDen, step);
    const olY = simulateDifferenceEq(num, den, step);

    const clRoots = findPolyRoots(clDen);
    const olRoots = findPolyRoots(den);
    // Zeros of G(z)
    const nz = num.length === 3 && Math.abs(num[1]) > 1e-9 ? [c(-num[2] / num[1], 0)] : [];

    return {
      b: num,
      a: den,
      clStep: clY,
      olStep: olY,
      clPoles: clRoots,
      olPoles: olRoots,
      zeros: nz,
      metrics: computeStepMetrics(clY, 1),
    };
  }, [plantType, T, gainK]);

  const stable = clPoles.every((p) => cAbs(p) < 1 - 1e-4);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-8 space-y-4">
        <DiscreteStemPlot
          title="Open-Loop G(z) vs Unity-Feedback Closed-Loop Step Response"
          series={[
            { label: 'Open-Loop G(z)', values: olStep, color: '#94a3b8', mode: 'line' },
            { label: 'Closed-Loop T(z)', values: clStep, color: '#0284c7', mode: 'stem' },
          ]}
          referenceLine={1}
          xLabel="Sample k"
          yLabel="Plant Output y[k]"
          height={250}
        />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center bg-slate-50 border border-slate-200 rounded-lg p-4">
          <ZPlanePlot
            title="Closed-Loop Poles in z-Plane"
            poles={clPoles}
            zeros={zeros}
            extraPoints={olPoles.map((p) => ({ point: p, label: 'OL', color: '#94a3b8' }))}
            size={235}
          />
          <div className="space-y-2 text-xs">
            <div className="font-semibold text-slate-800">Computed ZOH Pulse Transfer G(z)</div>
            <div className="p-2.5 bg-white border border-slate-200 rounded font-mono text-[11px] text-slate-800 overflow-x-auto">
              <div>Num: [{b.slice(1).map((v) => v.toFixed(4)).join(', ')}]</div>
              <div>Den: [{a.map((v) => v.toFixed(4)).join(', ')}]</div>
            </div>
            <div className="flex justify-between border-b border-slate-200 pb-1">
              <span className="text-slate-600">Closed-Loop Status</span>
              <span className={`font-mono font-semibold ${stable ? 'text-emerald-700' : 'text-red-700'}`}>
                {stable ? '● STABLE' : '▲ UNSTABLE'}
              </span>
            </div>
            <div className="flex justify-between border-b border-slate-200 pb-1">
              <span className="text-slate-600">Steady-State y_ss</span>
              <span className="font-mono tabular-nums font-medium">{metrics.steadyState.toFixed(3)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-600">Overshoot</span>
              <span className="font-mono tabular-nums font-medium">{metrics.overshootPct.toFixed(1)}%</span>
            </div>
          </div>
        </div>
      </div>

      <div className="lg:col-span-4 bg-slate-50 border border-slate-200 rounded-lg p-4 space-y-4">
        <div>
          <span className="block text-xs font-semibold text-slate-700 mb-2">Continuous Plant Gₚ(s)</span>
          <div className="space-y-1.5">
            {(
              [
                { id: 'first', label: '1st Order: 1 / (s + 1)' },
                { id: 'integrator', label: 'Servo: 1 / [s(s + 1)]' },
                { id: 'second', label: 'Underdamped: 2 / (s² + 2s + 2)' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setPlantType(opt.id)}
                className={`w-full text-left px-3 py-2 text-xs font-medium rounded border transition-colors ${
                  plantType === opt.id
                    ? 'bg-sky-600 text-white border-sky-600'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <label className="block space-y-1">
          <div className="flex justify-between text-xs">
            <span className="font-medium text-slate-700">Sampling Period T (s)</span>
            <span className="font-mono tabular-nums">{T.toFixed(2)} s</span>
          </div>
          <input
            type="range"
            min={0.05}
            max={1.0}
            step={0.05}
            value={T}
            onChange={(e) => setT(parseFloat(e.target.value))}
            className="w-full lab-slider"
          />
        </label>

        <label className="block space-y-1">
          <div className="flex justify-between text-xs">
            <span className="font-medium text-slate-700">Proportional Gain K</span>
            <span className="font-mono tabular-nums">{gainK.toFixed(2)}</span>
          </div>
          <input
            type="range"
            min={0.2}
            max={5.0}
            step={0.1}
            value={gainK}
            onChange={(e) => setGainK(parseFloat(e.target.value))}
            className="w-full lab-slider"
          />
        </label>
      </div>
    </div>
  );
};
