import React from 'react';
import { Complex, cAbs } from '../utils/controlMath';

interface SeriesItem {
  label: string;
  values: number[];
  color: string;
  mode?: 'stem' | 'line' | 'zoh';
}

interface DiscreteStemPlotProps {
  series: SeriesItem[];
  title?: string;
  xLabel?: string;
  yLabel?: string;
  height?: number;
  yMin?: number;
  yMax?: number;
  referenceLine?: number;
}

export const DiscreteStemPlot: React.FC<DiscreteStemPlotProps> = ({
  series,
  title,
  xLabel = 'Sample k',
  yLabel = 'Amplitude',
  height = 280,
  yMin: forcedMin,
  yMax: forcedMax,
  referenceLine,
}) => {
  const width = 640;
  const pad = { top: 28, right: 24, bottom: 42, left: 54 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;

  const maxLen = Math.max(1, ...series.map((s) => s.values.length));
  const allVals = series.flatMap((s) => s.values);
  if (referenceLine !== undefined) allVals.push(referenceLine);
  allVals.push(0);

  let minV = forcedMin ?? Math.min(...allVals);
  let maxV = forcedMax ?? Math.max(...allVals);
  if (Math.abs(maxV - minV) < 1e-6) {
    minV -= 1;
    maxV += 1;
  } else {
    const margin = (maxV - minV) * 0.12;
    if (forcedMin === undefined) minV -= margin;
    if (forcedMax === undefined) maxV += margin;
  }

  const xPos = (k: number) =>
    pad.left + (maxLen <= 1 ? plotW / 2 : (k / (maxLen - 1)) * plotW);
  const yPos = (v: number) =>
    pad.top + plotH - ((v - minV) / (maxV - minV)) * plotH;

  const zeroY = yPos(0);

  // Ticks
  const yTicks = [minV, minV + (maxV - minV) * 0.25, (minV + maxV) / 2, minV + (maxV - minV) * 0.75, maxV];
  const xStep = Math.max(1, Math.ceil((maxLen - 1) / 8));
  const xTicks: number[] = [];
  for (let k = 0; k < maxLen; k += xStep) xTicks.push(k);
  if (xTicks[xTicks.length - 1] !== maxLen - 1) xTicks.push(maxLen - 1);

  return (
    <div className="w-full">
      {title && (
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-semibold text-slate-700">{title}</span>
          <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600">
            {series.map((s) => (
              <span key={s.label} className="inline-flex items-center gap-1.5">
                <span
                  className="inline-block h-2.5 w-2.5 rounded-sm"
                  style={{ backgroundColor: s.color }}
                />
                <span>{s.label}</span>
              </span>
            ))}
          </div>
        </div>
      )}
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-auto select-none bg-white rounded-lg border border-slate-200"
        role="img"
        aria-label={title ?? 'Discrete-time signal plot'}
      >
        {/* Horizontal grid */}
        {yTicks.map((tv, idx) => {
          const yy = yPos(tv);
          return (
            <g key={idx}>
              <line
                x1={pad.left}
                x2={width - pad.right}
                y1={yy}
                y2={yy}
                stroke="#f1f5f9"
                strokeWidth={1}
              />
              <text
                x={pad.left - 8}
                y={yy + 4}
                textAnchor="end"
                className="fill-slate-500 text-[10px] font-mono tabular-nums"
              >
                {Math.abs(tv) < 1e-4 ? '0.00' : tv.toFixed(2)}
              </text>
            </g>
          );
        })}

        {/* Vertical grid */}
        {xTicks.map((k) => {
          const xx = xPos(k);
          return (
            <g key={k}>
              <line
                x1={xx}
                x2={xx}
                y1={pad.top}
                y2={height - pad.bottom}
                stroke="#f8fafc"
                strokeWidth={1}
              />
              <text
                x={xx}
                y={height - pad.bottom + 16}
                textAnchor="middle"
                className="fill-slate-500 text-[10px] font-mono tabular-nums"
              >
                {k}
              </text>
            </g>
          );
        })}

        {/* Zero axis */}
        {minV <= 0 && maxV >= 0 && (
          <line
            x1={pad.left}
            x2={width - pad.right}
            y1={zeroY}
            y2={zeroY}
            stroke="#cbd5e1"
            strokeWidth={1.25}
          />
        )}

        {/* Reference setpoint */}
        {referenceLine !== undefined && (
          <line
            x1={pad.left}
            x2={width - pad.right}
            y1={yPos(referenceLine)}
            y2={yPos(referenceLine)}
            stroke="#64748b"
            strokeWidth={1.2}
            strokeDasharray="4 4"
          />
        )}

        {/* Plot border */}
        <rect
          x={pad.left}
          y={pad.top}
          width={plotW}
          height={plotH}
          fill="none"
          stroke="#e2e8f0"
          strokeWidth={1}
        />

        {/* Series */}
        {series.map((s) => {
          const mode = s.mode ?? 'stem';
          if (mode === 'line') {
            const d = s.values
              .map((v, k) => `${k === 0 ? 'M' : 'L'} ${xPos(k).toFixed(1)} ${yPos(v).toFixed(1)}`)
              .join(' ');
            return (
              <path
                key={s.label}
                d={d}
                fill="none"
                stroke={s.color}
                strokeWidth={2}
                strokeLinejoin="round"
              />
            );
          }

          if (mode === 'zoh') {
            let d = '';
            for (let k = 0; k < s.values.length; k++) {
              const x0 = xPos(k);
              const y0 = yPos(s.values[k]);
              const x1 = k + 1 < s.values.length ? xPos(k + 1) : x0;
              d += k === 0 ? `M ${x0.toFixed(1)} ${y0.toFixed(1)} ` : `L ${x0.toFixed(1)} ${y0.toFixed(1)} `;
              if (k + 1 < s.values.length) {
                d += `L ${x1.toFixed(1)} ${y0.toFixed(1)} `;
              }
            }
            return (
              <g key={s.label}>
                <path d={d} fill="none" stroke={s.color} strokeWidth={2} />
                {s.values.map((v, k) => (
                  <circle
                    key={k}
                    cx={xPos(k)}
                    cy={yPos(v)}
                    r={2.8}
                    fill={s.color}
                  />
                ))}
              </g>
            );
          }

          // Stem mode
          return (
            <g key={s.label}>
              {s.values.map((v, k) => {
                const xx = xPos(k);
                const yy = yPos(v);
                return (
                  <g key={k}>
                    <line
                      x1={xx}
                      x2={xx}
                      y1={zeroY}
                      y2={yy}
                      stroke={s.color}
                      strokeWidth={1.6}
                      strokeOpacity={0.85}
                    />
                    <circle
                      cx={xx}
                      cy={yy}
                      r={maxLen > 45 ? 2.5 : 3.5}
                      fill={s.color}
                    />
                  </g>
                );
              })}
            </g>
          );
        })}

        {/* Axis labels */}
        <text
          x={pad.left + plotW / 2}
          y={height - 8}
          textAnchor="middle"
          className="fill-slate-600 text-[11px] font-medium"
        >
          {xLabel}
        </text>
        <text
          x={14}
          y={pad.top + plotH / 2}
          textAnchor="middle"
          transform={`rotate(-90 14 ${pad.top + plotH / 2})`}
          className="fill-slate-600 text-[11px] font-medium"
        >
          {yLabel}
        </text>
      </svg>
    </div>
  );
};

interface ZPlanePlotProps {
  poles: Complex[];
  zeros?: Complex[];
  locusBranches?: Complex[][];
  extraPoints?: { point: Complex; label: string; color: string }[];
  title?: string;
  range?: number;
  size?: number;
}

export const ZPlanePlot: React.FC<ZPlanePlotProps> = ({
  poles,
  zeros = [],
  locusBranches = [],
  extraPoints = [],
  title = 'z-Plane Pole-Zero Map',
  range = 1.6,
  size = 300,
}) => {
  const pad = 32;
  const plotS = size - 2 * pad;
  const toX = (re: number) => pad + ((re + range) / (2 * range)) * plotS;
  const toY = (im: number) => pad + ((range - im) / (2 * range)) * plotS;
  const cx = toX(0);
  const cy = toY(0);
  const rUnit = (1 / (2 * range)) * plotS;

  const allStable = poles.every((p) => cAbs(p) < 1 - 1e-4);

  return (
    <div className="w-full flex flex-col items-center">
      <div className="w-full mb-2 flex items-center justify-between gap-2">
        <span className="text-xs font-semibold text-slate-700">{title}</span>
        <span
          className={`text-xs font-mono font-medium ${
            allStable ? 'text-emerald-700' : 'text-red-700'
          }`}
        >
          {allStable ? '● STABLE (|z| < 1)' : '▲ UNSTABLE / MARGINAL'}
        </span>
      </div>
      <svg
        viewBox={`0 0 ${size} ${size}`}
        className="w-full max-w-[320px] h-auto bg-white rounded-lg border border-slate-200 select-none"
        role="img"
        aria-label={title}
      >
        {/* Shaded unit disk */}
        <circle
          cx={cx}
          cy={cy}
          r={rUnit}
          fill="#ecfdf5"
          fillOpacity={0.65}
          stroke="#059669"
          strokeWidth={1.25}
          strokeDasharray="4 3"
        />

        {/* Axes */}
        <line x1={pad} x2={size - pad} y1={cy} y2={cy} stroke="#cbd5e1" strokeWidth={1} />
        <line x1={cx} x2={cx} y1={pad} y2={size - pad} stroke="#cbd5e1" strokeWidth={1} />

        {/* Labels */}
        <text x={size - pad + 4} y={cy + 3} className="fill-slate-500 text-[10px] font-mono">
          Re
        </text>
        <text x={cx + 4} y={pad - 6} className="fill-slate-500 text-[10px] font-mono">
          Im
        </text>
        <text x={toX(1) + 4} y={cy - 4} className="fill-emerald-700 text-[9px] font-mono">
          +1
        </text>
        <text x={toX(-1) - 14} y={cy - 4} className="fill-emerald-700 text-[9px] font-mono">
          -1
        </text>

        {/* Root locus branches if provided */}
        {locusBranches.map((branch, bi) => {
          const valid = branch.filter((pt) => Math.abs(pt.re) <= range * 1.4 && Math.abs(pt.im) <= range * 1.4);
          if (valid.length < 2) return null;
          const d = valid
            .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${toX(pt.re).toFixed(1)} ${toY(pt.im).toFixed(1)}`)
            .join(' ');
          return (
            <path
              key={bi}
              d={d}
              fill="none"
              stroke="#0284c7"
              strokeWidth={1.75}
              strokeOpacity={0.7}
            />
          );
        })}

        {/* Zeros */}
        {zeros.map((z, idx) => (
          <circle
            key={`z-${idx}`}
            cx={toX(z.re)}
            cy={toY(z.im)}
            r={5}
            fill="#ffffff"
            stroke="#0284c7"
            strokeWidth={2}
          />
        ))}

        {/* Poles */}
        {poles.map((p, idx) => {
          const x = toX(p.re);
          const y = toY(p.im);
          const stable = cAbs(p) < 1 - 1e-4;
          const stroke = stable ? '#0f172a' : '#dc2626';
          return (
            <g key={`p-${idx}`}>
              <line x1={x - 5} y1={y - 5} x2={x + 5} y2={y + 5} stroke={stroke} strokeWidth={2.2} />
              <line x1={x - 5} y1={y + 5} x2={x + 5} y2={y - 5} stroke={stroke} strokeWidth={2.2} />
            </g>
          );
        })}

        {/* Extra highlighted closed-loop points */}
        {extraPoints.map((ep, idx) => {
          const x = toX(ep.point.re);
          const y = toY(ep.point.im);
          return (
            <g key={`ep-${idx}`}>
              <circle cx={x} cy={y} r={5} fill={ep.color} stroke="#ffffff" strokeWidth={1.5} />
            </g>
          );
        })}
      </svg>
    </div>
  );
};
