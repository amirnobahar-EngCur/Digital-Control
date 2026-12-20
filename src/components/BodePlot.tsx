import React from 'react';

export interface BodePoint {
  omega: number;
  magDb: number;
  phaseDeg: number;
}

interface BodePlotProps {
  points: BodePoint[];
  nyquistOmega: number;
  gainCrossover?: number | null;
  phaseCrossover?: number | null;
  gainMarginDb?: number | null;
  phaseMarginDeg?: number | null;
  title?: string;
}

export const BodePlot: React.FC<BodePlotProps> = ({
  points,
  nyquistOmega,
  gainCrossover,
  phaseCrossover,
  gainMarginDb,
  phaseMarginDeg,
  title = 'Discrete-Time Frequency Response G(e^{jωT})',
}) => {
  const width = 640;
  const magHeight = 165;
  const phaseHeight = 165;
  const pad = { top: 20, right: 26, bottom: 28, left: 54 };
  const plotW = width - pad.left - pad.right;

  const minW = points[0]?.omega ?? 0.05;
  const maxW = points[points.length - 1]?.omega ?? nyquistOmega;
  const logMin = Math.log10(Math.max(1e-3, minW));
  const logMax = Math.log10(Math.max(minW * 1.1, maxW));

  const xPos = (w: number) =>
    pad.left + ((Math.log10(Math.max(minW, w)) - logMin) / (logMax - logMin)) * plotW;

  const magVals = points.map((p) => p.magDb);
  const magMin = Math.min(-40, Math.floor(Math.min(...magVals) / 10) * 10);
  const magMax = Math.max(20, Math.ceil(Math.max(...magVals) / 10) * 10);
  const yMag = (db: number) =>
    pad.top +
    (magHeight - pad.top - pad.bottom) -
    ((db - magMin) / (magMax - magMin)) * (magHeight - pad.top - pad.bottom);

  const phMin = -270;
  const phMax = 0;
  const yPh = (deg: number) =>
    pad.top +
    (phaseHeight - pad.top - pad.bottom) -
    ((Math.max(phMin, Math.min(phMax, deg)) - phMin) / (phMax - phMin)) *
      (phaseHeight - pad.top - pad.bottom);

  const magPath = points
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${xPos(p.omega).toFixed(1)} ${yMag(p.magDb).toFixed(1)}`)
    .join(' ');

  const phasePath = points
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${xPos(p.omega).toFixed(1)} ${yPh(p.phaseDeg).toFixed(1)}`)
    .join(' ');

  const xTicks = [0.05, 0.1, 0.5, 1, 2, 5, 10, 20, 50].filter(
    (w) => w >= minW * 0.99 && w <= maxW * 1.01
  );

  return (
    <div className="w-full space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-semibold text-slate-700">{title}</span>
        <div className="flex flex-wrap items-center gap-3 text-xs font-mono tabular-nums text-slate-600">
          {gainMarginDb !== undefined && gainMarginDb !== null && (
            <span>GM: {Number.isFinite(gainMarginDb) ? `${gainMarginDb.toFixed(1)} dB` : '∞'}</span>
          )}
          {phaseMarginDeg !== undefined && phaseMarginDeg !== null && (
            <span>PM: {phaseMarginDeg.toFixed(1)}°</span>
          )}
          <span>Nyquist ωs/2: {nyquistOmega.toFixed(1)} rad/s</span>
        </div>
      </div>

      {/* Magnitude Plot */}
      <svg
        viewBox={`0 0 ${width} ${magHeight}`}
        className="w-full h-auto bg-white rounded-lg border border-slate-200 select-none"
        role="img"
        aria-label="Bode Magnitude Plot"
      >
        {[magMin, (magMin + 0) / 2, 0, magMax]
          .filter((v, i, a) => a.indexOf(v) === i && v >= magMin && v <= magMax)
          .map((db) => (
            <g key={db}>
              <line
                x1={pad.left}
                x2={width - pad.right}
                y1={yMag(db)}
                y2={yMag(db)}
                stroke={db === 0 ? '#94a3b8' : '#f1f5f9'}
                strokeDasharray={db === 0 ? '4 3' : undefined}
                strokeWidth={1}
              />
              <text
                x={pad.left - 8}
                y={yMag(db) + 3}
                textAnchor="end"
                className="fill-slate-500 text-[10px] font-mono tabular-nums"
              >
                {db.toFixed(0)} dB
              </text>
            </g>
          ))}

        {/* Nyquist limit line */}
        <line
          x1={xPos(nyquistOmega)}
          x2={xPos(nyquistOmega)}
          y1={pad.top}
          y2={magHeight - pad.bottom}
          stroke="#d97706"
          strokeWidth={1.25}
          strokeDasharray="3 3"
        />
        <text
          x={xPos(nyquistOmega) - 4}
          y={pad.top + 10}
          textAnchor="end"
          className="fill-amber-700 text-[9px] font-mono"
        >
          ωs/2
        </text>

        {gainCrossover && gainCrossover >= minW && gainCrossover <= maxW && (
          <circle
            cx={xPos(gainCrossover)}
            cy={yMag(0)}
            r={4}
            fill="#0284c7"
            stroke="#ffffff"
            strokeWidth={1.5}
          />
        )}

        {phaseCrossover && phaseCrossover >= minW && phaseCrossover <= maxW && gainMarginDb !== null && gainMarginDb !== undefined && Number.isFinite(gainMarginDb) && (
          <line
            x1={xPos(phaseCrossover)}
            x2={xPos(phaseCrossover)}
            y1={yMag(0)}
            y2={yMag(-gainMarginDb)}
            stroke="#059669"
            strokeWidth={2}
          />
        )}

        <path d={magPath} fill="none" stroke="#0284c7" strokeWidth={2.2} />
        <rect
          x={pad.left}
          y={pad.top}
          width={plotW}
          height={magHeight - pad.top - pad.bottom}
          fill="none"
          stroke="#e2e8f0"
        />
        <text x={pad.left + 6} y={pad.top + 12} className="fill-slate-600 text-[10px] font-semibold">
          Magnitude (dB)
        </text>
      </svg>

      {/* Phase Plot */}
      <svg
        viewBox={`0 0 ${width} ${phaseHeight}`}
        className="w-full h-auto bg-white rounded-lg border border-slate-200 select-none"
        role="img"
        aria-label="Bode Phase Plot"
      >
        {[0, -90, -180, -270].map((deg) => (
          <g key={deg}>
            <line
              x1={pad.left}
              x2={width - pad.right}
              y1={yPh(deg)}
              y2={yPh(deg)}
              stroke={deg === -180 ? '#dc2626' : '#f1f5f9'}
              strokeDasharray={deg === -180 ? '4 3' : undefined}
              strokeOpacity={deg === -180 ? 0.55 : 1}
              strokeWidth={1}
            />
            <text
              x={pad.left - 8}
              y={yPh(deg) + 3}
              textAnchor="end"
              className="fill-slate-500 text-[10px] font-mono tabular-nums"
            >
              {deg}°
            </text>
          </g>
        ))}

        {xTicks.map((w) => (
          <text
            key={w}
            x={xPos(w)}
            y={phaseHeight - pad.bottom + 14}
            textAnchor="middle"
            className="fill-slate-500 text-[10px] font-mono tabular-nums"
          >
            {w}
          </text>
        ))}

        {gainCrossover && gainCrossover >= minW && gainCrossover <= maxW && phaseMarginDeg !== null && phaseMarginDeg !== undefined && (
          <line
            x1={xPos(gainCrossover)}
            x2={xPos(gainCrossover)}
            y1={yPh(-180)}
            y2={yPh(-180 + phaseMarginDeg)}
            stroke="#0284c7"
            strokeWidth={2}
          />
        )}

        <path d={phasePath} fill="none" stroke="#0f172a" strokeWidth={2} />
        <rect
          x={pad.left}
          y={pad.top}
          width={plotW}
          height={phaseHeight - pad.top - pad.bottom}
          fill="none"
          stroke="#e2e8f0"
        />
        <text x={pad.left + 6} y={pad.top + 12} className="fill-slate-600 text-[10px] font-semibold">
          Phase (deg)
        </text>
        <text
          x={pad.left + plotW / 2}
          y={phaseHeight - 4}
          textAnchor="middle"
          className="fill-slate-600 text-[10px] font-medium"
        >
          Frequency ω (rad/s, log scale)
        </text>
      </svg>
    </div>
  );
};
