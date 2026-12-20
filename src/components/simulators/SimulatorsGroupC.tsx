import React, { useMemo, useState } from 'react';
import { DiscreteStemPlot, ZPlanePlot } from '../ScientificPlots';
import {
  ackermann2,
  c,
  cAbs,
  discretizeZOH2,
  Mat2,
  mat2Eigenvalues,
  mat2Vec,
  placeObserver2,
  Vec2,
} from '../../utils/controlMath';

/* ============================================================================
 * 9. State-Space Representation of DT Systems (Phase Portrait & Eigenmodes)
 * ============================================================================ */
export const DTStateSpaceSim: React.FC = () => {
  const [a11, setA11] = useState(0.8);
  const [a12, setA12] = useState(0.35);
  const [a21, setA21] = useState(-0.3);
  const [a22, setA22] = useState(0.75);
  const [x1Init, setX1Init] = useState(1.2);
  const [x2Init, setX2Init] = useState(0.4);

  const { x1Seq, x2Seq, eig } = useMemo(() => {
    const A: Mat2 = [
      [a11, a12],
      [a21, a22],
    ];
    const eigVals = mat2Eigenvalues(A);
    const x1: number[] = [x1Init];
    const x2: number[] = [x2Init];
    let cur: Vec2 = [x1Init, x2Init];
    for (let k = 1; k < 28; k++) {
      cur = mat2Vec(A, cur);
      x1.push(Math.max(-10, Math.min(10, cur[0])));
      x2.push(Math.max(-10, Math.min(10, cur[1])));
    }
    return { x1Seq: x1, x2Seq: x2, eig: eigVals };
  }, [a11, a12, a21, a22, x1Init, x2Init]);

  const stable = cAbs(eig[0]) < 1 - 1e-4 && cAbs(eig[1]) < 1 - 1e-4;

  // Phase portrait projection
  const size = 260;
  const pad = 28;
  const maxAbs = Math.max(1.5, ...x1Seq.map(Math.abs), ...x2Seq.map(Math.abs));
  const toX = (v: number) => pad + ((v + maxAbs) / (2 * maxAbs)) * (size - 2 * pad);
  const toY = (v: number) => pad + ((maxAbs - v) / (2 * maxAbs)) * (size - 2 * pad);
  const polyPts = x1Seq.map((v, k) => `${toX(v).toFixed(1)},${toY(x2Seq[k]).toFixed(1)}`).join(' ');

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-8 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
          <div>
            <div className="mb-2 flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-700">Phase Portrait (x₁[k] vs x₂[k])</span>
              <span className={`text-xs font-mono font-semibold ${stable ? 'text-emerald-700' : 'text-red-700'}`}>
                {stable ? '● ASYMPTOTIC SINK' : '▲ DIVERGENT / MARGINAL'}
              </span>
            </div>
            <svg
              viewBox={`0 0 ${size} ${size}`}
              className="w-full max-w-[280px] h-auto bg-white rounded-lg border border-slate-200 select-none"
            >
              <line x1={pad} x2={size - pad} y1={toY(0)} y2={toY(0)} stroke="#cbd5e1" />
              <line x1={toX(0)} x2={toX(0)} y1={pad} y2={size - pad} stroke="#cbd5e1" />
              <polyline fill="none" stroke="#0284c7" strokeWidth={1.6} points={polyPts} />
              {x1Seq.map((v, k) => (
                <circle
                  key={k}
                  cx={toX(v)}
                  cy={toY(x2Seq[k])}
                  r={k === 0 ? 4.5 : 2.5}
                  fill={k === 0 ? '#059669' : '#0284c7'}
                />
              ))}
              <text x={size - pad} y={toY(0) - 5} textAnchor="end" className="fill-slate-500 text-[10px] font-mono">
                x₁
              </text>
              <text x={toX(0) + 5} y={pad + 10} className="fill-slate-500 text-[10px] font-mono">
                x₂
              </text>
            </svg>
          </div>

          <ZPlanePlot title="Eigenvalues of Transition Matrix A" poles={eig} size={250} />
        </div>

        <DiscreteStemPlot
          title="Autonomous State Trajectories x[k] = A^k x[0]"
          series={[
            { label: 'State x₁[k]', values: x1Seq, color: '#0284c7', mode: 'stem' },
            { label: 'State x₂[k]', values: x2Seq, color: '#d97706', mode: 'stem' },
          ]}
          height={200}
        />
      </div>

      <div className="lg:col-span-4 bg-slate-50 border border-slate-200 rounded-lg p-4 space-y-3.5">
        <div className="flex flex-wrap gap-1.5">
          {[
            { label: 'Spiral Sink', vals: [0.8, 0.35, -0.3, 0.75] },
            { label: 'Saddle', vals: [1.1, 0.1, 0.0, 0.5] },
            { label: 'Oscillator', vals: [0.86, 0.5, -0.5, 0.86] },
          ].map((preset) => (
            <button
              key={preset.label}
              type="button"
              onClick={() => {
                setA11(preset.vals[0]);
                setA12(preset.vals[1]);
                setA21(preset.vals[2]);
                setA22(preset.vals[3]);
              }}
              className="px-2.5 py-1 text-xs font-medium rounded bg-white border border-slate-200 hover:bg-slate-100 text-slate-700"
            >
              {preset.label}
            </button>
          ))}
        </div>

        {[
          { label: 'Matrix entry a₁₁', val: a11, set: setA11 },
          { label: 'Matrix entry a₁₂', val: a12, set: setA12 },
          { label: 'Matrix entry a₂₁', val: a21, set: setA21 },
          { label: 'Matrix entry a₂₂', val: a22, set: setA22 },
        ].map((ctrl) => (
          <label key={ctrl.label} className="block space-y-1">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-slate-700">{ctrl.label}</span>
              <span className="font-mono tabular-nums">{ctrl.val.toFixed(2)}</span>
            </div>
            <input
              type="range"
              min={-1.15}
              max={1.15}
              step={0.05}
              value={ctrl.val}
              onChange={(e) => ctrl.set(parseFloat(e.target.value))}
              className="w-full lab-slider"
            />
          </label>
        ))}

        <div className="pt-2 border-t border-slate-200 grid grid-cols-2 gap-3">
          <label className="block space-y-1">
            <div className="flex justify-between text-xs">
              <span className="text-slate-600">x₁[0]</span>
              <span className="font-mono tabular-nums">{x1Init.toFixed(1)}</span>
            </div>
            <input
              type="range"
              min={-1.5}
              max={1.5}
              step={0.1}
              value={x1Init}
              onChange={(e) => setX1Init(parseFloat(e.target.value))}
              className="w-full lab-slider"
            />
          </label>
          <label className="block space-y-1">
            <div className="flex justify-between text-xs">
              <span className="text-slate-600">x₂[0]</span>
              <span className="font-mono tabular-nums">{x2Init.toFixed(1)}</span>
            </div>
            <input
              type="range"
              min={-1.5}
              max={1.5}
              step={0.1}
              value={x2Init}
              onChange={(e) => setX2Init(parseFloat(e.target.value))}
              className="w-full lab-slider"
            />
          </label>
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
 * 10. CT State-Space Solution, Exact ZOH Discretization & Asymptotic/BIBO
 * ============================================================================ */
export const CTDiscretizationSim: React.FC = () => {
  const [zeta, setZeta] = useState(0.35);
  const [wn, setWn] = useState(2.2);
  const [T, setT] = useState(0.25);

  const { Phi, Gamma, zohY, eulerY, eigZOH, eigEuler } = useMemo(() => {
    // Continuous 2nd-order system: dx1/dt = x2, dx2/dt = -wn^2 x1 - 2*zeta*wn x2 + wn^2 u
    const A: Mat2 = [
      [0, 1],
      [-wn * wn, -2 * zeta * wn],
    ];
    const B: Vec2 = [0, wn * wn];

    const { Phi: pMat, Gamma: gVec } = discretizeZOH2(A, B, T);
    const eZOH = mat2Eigenvalues(pMat);

    // Forward Euler: Phi_e = I + A*T, Gamma_e = B*T
    const PhiE: Mat2 = [
      [1 + A[0][0] * T, A[0][1] * T],
      [A[1][0] * T, 1 + A[1][1] * T],
    ];
    const GammaE: Vec2 = [B[0] * T, B[1] * T];
    const eEuler = mat2Eigenvalues(PhiE);

    const N = 32;
    const yZ: number[] = [];
    const yE: number[] = [];
    let xz: Vec2 = [0, 0];
    let xe: Vec2 = [0, 0];

    for (let k = 0; k < N; k++) {
      yZ.push(xz[0]);
      yE.push(Math.max(-5, Math.min(5, xe[0])));
      const nz = mat2Vec(pMat, xz);
      xz = [nz[0] + gVec[0], nz[1] + gVec[1]];
      const ne = mat2Vec(PhiE, xe);
      xe = [ne[0] + GammaE[0], ne[1] + GammaE[1]];
    }

    return {
      Phi: pMat,
      Gamma: gVec,
      zohY: yZ,
      eulerY: yE,
      eigZOH: eZOH,
      eigEuler: eEuler,
    };
  }, [zeta, wn, T]);

  const zohStable = eigZOH.every((r) => cAbs(r) < 1 - 1e-4);
  const eulerStable = eigEuler.every((r) => cAbs(r) < 1 - 1e-4);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-8 space-y-4">
        <DiscreteStemPlot
          title="Unit Step Response: Exact ZOH (Φ = e^{AT}) vs Forward Euler (I + AT)"
          series={[
            { label: 'Exact ZOH y[k]', values: zohY, color: '#0284c7', mode: 'stem' },
            { label: 'Forward Euler y_e[k]', values: eulerY, color: '#dc2626', mode: 'line' },
          ]}
          referenceLine={1}
          height={235}
        />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center bg-slate-50 border border-slate-200 rounded-lg p-4">
          <ZPlanePlot
            title="Eigenvalues: ZOH (black ×) vs Euler (orange dot)"
            poles={eigZOH}
            extraPoints={eigEuler.map((p) => ({ point: p, label: 'Euler', color: '#d97706' }))}
            size={235}
          />
          <div className="space-y-2.5 text-xs">
            <div className="font-semibold text-slate-800">Exact Discretized Matrices (Φ, Γ)</div>
            <div className="bg-white border border-slate-200 rounded p-2.5 font-mono text-[11px] tabular-nums space-y-1">
              <div>
                Φ = [{Phi[0][0].toFixed(3)}, {Phi[0][1].toFixed(3)} ; {Phi[1][0].toFixed(3)}, {Phi[1][1].toFixed(3)}]
              </div>
              <div>
                Γ = [{Gamma[0].toFixed(4)} ; {Gamma[1].toFixed(4)}]ᵀ
              </div>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-600">ZOH Asymptotic Stability</span>
              <span className={`font-mono font-semibold ${zohStable ? 'text-emerald-700' : 'text-red-700'}`}>
                {zohStable ? '● STABLE' : '▲ UNSTABLE'}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-600">Forward Euler Stability</span>
              <span className={`font-mono font-semibold ${eulerStable ? 'text-emerald-700' : 'text-red-700'}`}>
                {eulerStable ? '● STABLE' : '▲ EULER UNSTABLE'}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="lg:col-span-4 bg-slate-50 border border-slate-200 rounded-lg p-4 space-y-4">
        <label className="block space-y-1">
          <div className="flex justify-between text-xs">
            <span className="font-medium text-slate-700">Continuous Damping ζ</span>
            <span className="font-mono tabular-nums">{zeta.toFixed(2)}</span>
          </div>
          <input
            type="range"
            min={0.05}
            max={1.2}
            step={0.05}
            value={zeta}
            onChange={(e) => setZeta(parseFloat(e.target.value))}
            className="w-full lab-slider"
          />
        </label>

        <label className="block space-y-1">
          <div className="flex justify-between text-xs">
            <span className="font-medium text-slate-700">Natural Frequency ωₙ (rad/s)</span>
            <span className="font-mono tabular-nums">{wn.toFixed(1)} rad/s</span>
          </div>
          <input
            type="range"
            min={0.5}
            max={4.5}
            step={0.1}
            value={wn}
            onChange={(e) => setWn(parseFloat(e.target.value))}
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
            max={0.7}
            step={0.05}
            value={T}
            onChange={(e) => setT(parseFloat(e.target.value))}
            className="w-full lab-slider"
          />
        </label>

        <div className="pt-2 border-t border-slate-200 text-xs text-slate-600 leading-relaxed">
          Increase <span className="font-mono">T</span> or <span className="font-mono">ωₙ</span>: exact ZOH preserves continuous stability for all <span className="font-mono">T &gt; 0</span>, whereas Forward Euler goes unstable once <span className="font-mono">|1 + λT| &gt; 1</span>.
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
 * 11. Reachability, Controllability & Ackermann Pole Placement
 * ============================================================================ */
export const PolePlacementSim: React.FC = () => {
  const [poleRadius, setPoleRadius] = useState(0.55);
  const [poleAngleDeg, setPoleAngleDeg] = useState(25);
  const [x1Init, setX1Init] = useState(0);
  const [refStep, setRefStep] = useState(1.0);

  const { K, Nr, detC, clPoles, ySeq, uSeq } = useMemo(() => {
    // Discretized double-integrator servo with T = 0.2s:
    // Phi = [[1, 0.2], [0, 1]], Gamma = [0.02, 0.2], C = [1, 0]
    const Phi: Mat2 = [
      [1, 0.2],
      [0, 1],
    ];
    const Gamma: Vec2 = [0.02, 0.2];
    const rad = (poleAngleDeg * Math.PI) / 180;
    const p1 = c(poleRadius * Math.cos(rad), poleRadius * Math.sin(rad));
    const p2 = c(poleRadius * Math.cos(rad), -poleRadius * Math.sin(rad));

    const ack = ackermann2(Phi, Gamma, p1, p2);

    // Closed-loop Phi_cl = Phi - Gamma * K
    const PhiCL: Mat2 = [
      [Phi[0][0] - Gamma[0] * ack.K[0], Phi[0][1] - Gamma[0] * ack.K[1]],
      [Phi[1][0] - Gamma[1] * ack.K[0], Phi[1][1] - Gamma[1] * ack.K[1]],
    ];

    // DC gain: C (I - PhiCL)^-1 Gamma where C = [1, 0]
    const IminusP: Mat2 = [
      [1 - PhiCL[0][0], -PhiCL[0][1]],
      [-PhiCL[1][0], 1 - PhiCL[1][1]],
    ];
    const det = IminusP[0][0] * IminusP[1][1] - IminusP[0][1] * IminusP[1][0];
    const invRow0: Vec2 = [IminusP[1][1] / det, -IminusP[0][1] / det];
    const dcGain = invRow0[0] * Gamma[0] + invRow0[1] * Gamma[1];
    const nrVal = Math.abs(dcGain) > 1e-8 ? 1 / dcGain : 1;

    const N = 26;
    const ys: number[] = [];
    const us: number[] = [];
    let x: Vec2 = [x1Init, 0];
    for (let k = 0; k < N; k++) {
      const uk = -(ack.K[0] * x[0] + ack.K[1] * x[1]) + nrVal * refStep;
      ys.push(x[0]);
      us.push(uk);
      const nx = mat2Vec(Phi, x);
      x = [nx[0] + Gamma[0] * uk, nx[1] + Gamma[1] * uk];
    }

    return {
      K: ack.K,
      Nr: nrVal,
      detC: ack.detC,
      clPoles: [p1, p2],
      ySeq: ys,
      uSeq: us,
    };
  }, [poleRadius, poleAngleDeg, x1Init, refStep]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-8 space-y-4">
        <DiscreteStemPlot
          title="State-Feedback Output y[k] = x₁[k] (u[k] = −Kx[k] + Nᵣ r)"
          series={[{ label: 'Position y[k]', values: ySeq, color: '#0284c7', mode: 'stem' }]}
          referenceLine={refStep}
          height={215}
        />

        <DiscreteStemPlot
          title="Actuator Control Effort u[k]"
          series={[{ label: 'Control u[k]', values: uSeq, color: '#d97706', mode: 'stem' }]}
          referenceLine={0}
          height={165}
        />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center bg-slate-50 border border-slate-200 rounded-lg p-4">
          <ZPlanePlot title="Assigned Closed-Loop Poles" poles={clPoles} size={220} />
          <div className="space-y-2 text-xs">
            <div className="flex justify-between">
              <span className="text-slate-600">Kalman Reachability</span>
              <span className="font-mono font-semibold text-emerald-700">
                ● RANK 2 (det C = {detC.toFixed(4)})
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-600">Feedback Gain K</span>
              <span className="font-mono tabular-nums font-semibold">
                [{K[0].toFixed(2)}, {K[1].toFixed(2)}]
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-600">Feedforward Gain Nᵣ</span>
              <span className="font-mono tabular-nums font-semibold">{Nr.toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-600">Peak Effort max|u[k]|</span>
              <span className="font-mono tabular-nums font-semibold">
                {Math.max(...uSeq.map(Math.abs)).toFixed(2)}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="lg:col-span-4 bg-slate-50 border border-slate-200 rounded-lg p-4 space-y-4">
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => {
              setPoleRadius(0.0);
              setPoleAngleDeg(0);
            }}
            className="flex-1 px-2.5 py-1.5 text-xs font-medium rounded bg-white border border-slate-200 hover:bg-slate-100 text-slate-800"
          >
            Deadbeat (r = 0)
          </button>
          <button
            type="button"
            onClick={() => {
              setPoleRadius(0.6);
              setPoleAngleDeg(25);
            }}
            className="flex-1 px-2.5 py-1.5 text-xs font-medium rounded bg-white border border-slate-200 hover:bg-slate-100 text-slate-800"
          >
            Damped Preset
          </button>
        </div>

        <label className="block space-y-1">
          <div className="flex justify-between text-xs">
            <span className="font-medium text-slate-700">Desired Pole Radius |z_cl|</span>
            <span className="font-mono tabular-nums">{poleRadius.toFixed(2)}</span>
          </div>
          <input
            type="range"
            min={0}
            max={0.92}
            step={0.02}
            value={poleRadius}
            onChange={(e) => setPoleRadius(parseFloat(e.target.value))}
            className="w-full lab-slider"
          />
        </label>

        <label className="block space-y-1">
          <div className="flex justify-between text-xs">
            <span className="font-medium text-slate-700">Desired Pole Angle θ (deg)</span>
            <span className="font-mono tabular-nums">{poleAngleDeg}°</span>
          </div>
          <input
            type="range"
            min={0}
            max={75}
            step={5}
            value={poleAngleDeg}
            onChange={(e) => setPoleAngleDeg(parseFloat(e.target.value))}
            className="w-full lab-slider"
          />
        </label>

        <label className="block space-y-1">
          <div className="flex justify-between text-xs">
            <span className="font-medium text-slate-700">Step Reference r</span>
            <span className="font-mono tabular-nums">{refStep.toFixed(1)}</span>
          </div>
          <input
            type="range"
            min={0}
            max={2.0}
            step={0.2}
            value={refStep}
            onChange={(e) => setRefStep(parseFloat(e.target.value))}
            className="w-full lab-slider"
          />
        </label>

        <label className="block space-y-1">
          <div className="flex justify-between text-xs">
            <span className="font-medium text-slate-700">Initial Position x₁[0]</span>
            <span className="font-mono tabular-nums">{x1Init.toFixed(1)}</span>
          </div>
          <input
            type="range"
            min={-1.5}
            max={1.5}
            step={0.3}
            value={x1Init}
            onChange={(e) => setX1Init(parseFloat(e.target.value))}
            className="w-full lab-slider"
          />
        </label>
      </div>
    </div>
  );
};

/* ============================================================================
 * 12. Discrete-Time Observer & Closed-Loop Observer-State-Feedback
 * ============================================================================ */
export const ObserverFeedbackSim: React.FC = () => {
  const [ctrlRadius, setCtrlRadius] = useState(0.65);
  const [obsRadius, setObsRadius] = useState(0.25);
  const [initErr, setInitErr] = useState(1.2);
  const [noiseLevel, setNoiseLevel] = useState(0.02);

  const { K, L, xTrue, xHat, errSeq, ctrlPoles, obsPoles } = useMemo(() => {
    const Phi: Mat2 = [
      [1, 0.2],
      [0, 1],
    ];
    const Gamma: Vec2 = [0.02, 0.2];
    const C: Vec2 = [1, 0];

    const pc1 = c(ctrlRadius * Math.cos(0.35), ctrlRadius * Math.sin(0.35));
    const pc2 = c(ctrlRadius * Math.cos(0.35), -ctrlRadius * Math.sin(0.35));
    const ack = ackermann2(Phi, Gamma, pc1, pc2);

    const po1 = c(obsRadius, 0.08);
    const po2 = c(obsRadius, -0.08);
    const obs = placeObserver2(Phi, C, po1, po2);

    // Reference tracking gain Nr
    const PhiCL: Mat2 = [
      [Phi[0][0] - Gamma[0] * ack.K[0], Phi[0][1] - Gamma[0] * ack.K[1]],
      [Phi[1][0] - Gamma[1] * ack.K[0], Phi[1][1] - Gamma[1] * ack.K[1]],
    ];
    const IminusP: Mat2 = [
      [1 - PhiCL[0][0], -PhiCL[0][1]],
      [-PhiCL[1][0], 1 - PhiCL[1][1]],
    ];
    const det = IminusP[0][0] * IminusP[1][1] - IminusP[0][1] * IminusP[1][0];
    const invRow0: Vec2 = [IminusP[1][1] / det, -IminusP[0][1] / det];
    const nrVal = 1 / (invRow0[0] * Gamma[0] + invRow0[1] * Gamma[1]);

    const N = 32;
    const xT: number[] = [];
    const xH: number[] = [];
    const eS: number[] = [];

    let x: Vec2 = [0, 0];
    let xh: Vec2 = [-initErr, 0.3];

    for (let k = 0; k < N; k++) {
      // Deterministic pseudo-noise waveform for reproducible visual inspection
      const noise =
        noiseLevel * (Math.sin(k * 2.7) * 0.6 + Math.cos(k * 5.3) * 0.4);
      const yMeas = x[0] + noise;
      const yHat = xh[0];
      const uk = -(ack.K[0] * xh[0] + ack.K[1] * xh[1]) + nrVal * 1.0;

      xT.push(x[0]);
      xH.push(xh[0]);
      eS.push(x[0] - xh[0]);

      const nx = mat2Vec(Phi, x);
      x = [nx[0] + Gamma[0] * uk, nx[1] + Gamma[1] * uk];

      const nxh = mat2Vec(Phi, xh);
      const innov = yMeas - yHat;
      xh = [
        nxh[0] + Gamma[0] * uk + obs.L[0] * innov,
        nxh[1] + Gamma[1] * uk + obs.L[1] * innov,
      ];
    }

    return {
      K: ack.K,
      L: obs.L,
      xTrue: xT,
      xHat: xH,
      errSeq: eS,
      ctrlPoles: [pc1, pc2],
      obsPoles: [po1, po2],
    };
  }, [ctrlRadius, obsRadius, initErr, noiseLevel]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-8 space-y-4">
        <DiscreteStemPlot
          title="True Plant Position x₁[k] vs Luenberger Observer Estimate x̂₁[k]"
          series={[
            { label: 'True State x₁[k]', values: xTrue, color: '#0284c7', mode: 'stem' },
            { label: 'Estimated x̂₁[k]', values: xHat, color: '#d97706', mode: 'line' },
          ]}
          referenceLine={1}
          height={225}
        />

        <DiscreteStemPlot
          title="Estimation Error e₁[k] = x₁[k] − x̂₁[k]"
          series={[{ label: 'Estimation Error e₁[k]', values: errSeq, color: '#059669', mode: 'stem' }]}
          referenceLine={0}
          height={170}
        />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center bg-slate-50 border border-slate-200 rounded-lg p-4">
          <ZPlanePlot
            title="Separation Principle: Controller (×) & Observer (amber)"
            poles={ctrlPoles}
            extraPoints={obsPoles.map((p) => ({ point: p, label: 'Obs', color: '#d97706' }))}
            size={225}
          />
          <div className="space-y-2 text-xs">
            <div className="flex justify-between">
              <span className="text-slate-600">Controller Gain K</span>
              <span className="font-mono tabular-nums font-semibold">
                [{K[0].toFixed(2)}, {K[1].toFixed(2)}]
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-600">Observer Gain L</span>
              <span className="font-mono tabular-nums font-semibold">
                [{L[0].toFixed(2)}, {L[1].toFixed(2)}]ᵀ
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-600">Observer Speed Ratio</span>
              <span className="font-mono tabular-nums font-semibold">
                {(ctrlRadius / Math.max(0.05, obsRadius)).toFixed(1)}× faster radius
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-600">RMS Steady Error</span>
              <span className="font-mono tabular-nums font-semibold">
                {Math.sqrt(
                  errSeq.slice(18).reduce((s, v) => s + v * v, 0) / 14
                ).toFixed(4)}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="lg:col-span-4 bg-slate-50 border border-slate-200 rounded-lg p-4 space-y-4">
        <label className="block space-y-1">
          <div className="flex justify-between text-xs">
            <span className="font-medium text-slate-700">Controller Pole Radius |z_c|</span>
            <span className="font-mono tabular-nums">{ctrlRadius.toFixed(2)}</span>
          </div>
          <input
            type="range"
            min={0.25}
            max={0.85}
            step={0.05}
            value={ctrlRadius}
            onChange={(e) => setCtrlRadius(parseFloat(e.target.value))}
            className="w-full lab-slider"
          />
        </label>

        <label className="block space-y-1">
          <div className="flex justify-between text-xs">
            <span className="font-medium text-slate-700">Observer Pole Radius |z_obs|</span>
            <span className="font-mono tabular-nums">{obsRadius.toFixed(2)}</span>
          </div>
          <input
            type="range"
            min={0.05}
            max={0.85}
            step={0.05}
            value={obsRadius}
            onChange={(e) => setObsRadius(parseFloat(e.target.value))}
            className="w-full lab-slider"
          />
        </label>

        <label className="block space-y-1">
          <div className="flex justify-between text-xs">
            <span className="font-medium text-slate-700">Initial Estimation Mismatch</span>
            <span className="font-mono tabular-nums">{initErr.toFixed(1)}</span>
          </div>
          <input
            type="range"
            min={0}
            max={2.0}
            step={0.2}
            value={initErr}
            onChange={(e) => setInitErr(parseFloat(e.target.value))}
            className="w-full lab-slider"
          />
        </label>

        <label className="block space-y-1">
          <div className="flex justify-between text-xs">
            <span className="font-medium text-slate-700">Sensor Noise Amplitude σ</span>
            <span className="font-mono tabular-nums">{noiseLevel.toFixed(3)}</span>
          </div>
          <input
            type="range"
            min={0}
            max={0.12}
            step={0.01}
            value={noiseLevel}
            onChange={(e) => setNoiseLevel(parseFloat(e.target.value))}
            className="w-full lab-slider"
          />
        </label>

        <div className="pt-2 border-t border-slate-200 text-xs text-slate-600 leading-relaxed">
          Increase <span className="font-mono">σ</span> and lower <span className="font-mono">|z_obs|</span> near 0.05 to observe how an aggressive observer amplifies measurement noise into the state estimate.
        </div>
      </div>
    </div>
  );
};
