import React from 'react';
import { CourseModule } from '../types/course';

interface BlockDiagramProps {
  type: CourseModule['diagramType'];
}

export const ModuleBlockDiagram: React.FC<BlockDiagramProps> = ({ type }) => {
  return (
    <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 overflow-x-auto">
      <svg
        viewBox="0 0 680 130"
        className="w-full min-w-[520px] h-auto select-none"
        role="img"
        aria-label={`Control system architecture diagram for ${type}`}
      >
        <defs>
          <marker
            id="arrow-slate"
            viewBox="0 0 10 10"
            refX="8"
            refY="5"
            markerWidth="6"
            markerHeight="6"
            orient="auto-start-reverse"
          >
            <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="#475569" />
          </marker>
        </defs>

        {type === 'sampling-loop' || type === 'closed-loop-pulse' || type === 's-z-mapping' ? (
          <g className="text-[11px] font-mono">
            {/* Input r(t) */}
            <text x="16" y="56" className="fill-slate-700 font-semibold">r(t)</text>
            <line x1="42" y1="60" x2="80" y2="60" stroke="#475569" strokeWidth="1.6" markerEnd="url(#arrow-slate)" />
            {/* Summing junction */}
            <circle cx="92" cy="60" r="12" fill="#ffffff" stroke="#0f172a" strokeWidth="1.5" />
            <text x="88" y="64" className="fill-slate-900 font-bold">+</text>
            <text x="95" y="84" className="fill-slate-900 font-bold">-</text>
            {/* Sampler e(t) -> e*(t) */}
            <line x1="104" y1="60" x2="145" y2="60" stroke="#475569" strokeWidth="1.6" />
            <line x1="145" y1="60" x2="165" y2="44" stroke="#0284c7" strokeWidth="2" />
            <text x="142" y="36" className="fill-sky-700 font-semibold">T</text>
            <line x1="168" y1="60" x2="205" y2="60" stroke="#475569" strokeWidth="1.6" markerEnd="url(#arrow-slate)" />
            {/* Digital Controller D(z) */}
            <rect x="208" y="38" width="105" height="44" rx="6" fill="#eff6ff" stroke="#0284c7" strokeWidth="1.5" />
            <text x="260" y="64" textAnchor="middle" className="fill-sky-900 font-semibold">D(z)</text>
            <line x1="313" y1="60" x2="352" y2="60" stroke="#475569" strokeWidth="1.6" markerEnd="url(#arrow-slate)" />
            {/* ZOH */}
            <rect x="355" y="38" width="105" height="44" rx="6" fill="#ffffff" stroke="#475569" strokeWidth="1.5" />
            <text x="407" y="57" textAnchor="middle" className="fill-slate-800 font-semibold">ZOH</text>
            <text x="407" y="72" textAnchor="middle" className="fill-slate-500 text-[9px]">(1-e^-sT)/s</text>
            <line x1="460" y1="60" x2="498" y2="60" stroke="#475569" strokeWidth="1.6" markerEnd="url(#arrow-slate)" />
            {/* Continuous Plant Gp(s) */}
            <rect x="501" y="38" width="105" height="44" rx="6" fill="#ffffff" stroke="#0f172a" strokeWidth="1.5" />
            <text x="553" y="64" textAnchor="middle" className="fill-slate-900 font-semibold">Gp(s)</text>
            <line x1="606" y1="60" x2="650" y2="60" stroke="#475569" strokeWidth="1.6" markerEnd="url(#arrow-slate)" />
            <text x="655" y="64" className="fill-slate-700 font-semibold">y(t)</text>
            {/* Feedback path */}
            <polyline points="628,60 628,108 92,108 92,75" fill="none" stroke="#475569" strokeWidth="1.5" markerEnd="url(#arrow-slate)" />
            <text x="360" y="102" textAnchor="middle" className="fill-slate-500 text-[10px]">Unity Sensor Feedback H(s) = 1</text>
          </g>
        ) : type === 'zoh-hold' || type === 'direct-form-ii' ? (
          <g className="text-[11px] font-mono">
            <text x="20" y="54" className="fill-slate-700 font-semibold">u[k]</text>
            <line x1="50" y1="50" x2="105" y2="50" stroke="#475569" strokeWidth="1.6" markerEnd="url(#arrow-slate)" />
            <circle cx="118" cy="50" r="11" fill="#ffffff" stroke="#0f172a" strokeWidth="1.5" />
            <text x="114" y="54" className="fill-slate-900 font-bold">+</text>
            <line x1="129" y1="50" x2="210" y2="50" stroke="#475569" strokeWidth="1.6" markerEnd="url(#arrow-slate)" />
            <text x="170" y="42" textAnchor="middle" className="fill-sky-700">w[k]</text>
            {/* Delay z^-1 */}
            <rect x="215" y="64" width="66" height="36" rx="5" fill="#eff6ff" stroke="#0284c7" strokeWidth="1.5" />
            <text x="248" y="86" textAnchor="middle" className="fill-sky-900 font-semibold">z^-1</text>
            <polyline points="248,50 248,64" fill="none" stroke="#475569" strokeWidth="1.5" />
            {/* Feedback a1 */}
            <polyline points="248,100 248,116 118,116 118,64" fill="none" stroke="#475569" strokeWidth="1.5" markerEnd="url(#arrow-slate)" />
            <text x="183" y="111" textAnchor="middle" className="fill-slate-600">-a₁</text>
            {/* Forward b0 & b1 */}
            <line x1="210" y1="50" x2="430" y2="50" stroke="#475569" strokeWidth="1.6" markerEnd="url(#arrow-slate)" />
            <text x="340" y="42" textAnchor="middle" className="fill-slate-700">b₀</text>
            <polyline points="281,82 444,82 444,64" fill="none" stroke="#475569" strokeWidth="1.5" markerEnd="url(#arrow-slate)" />
            <text x="360" y="77" textAnchor="middle" className="fill-slate-600">b₁</text>
            <circle cx="444" cy="50" r="11" fill="#ffffff" stroke="#0f172a" strokeWidth="1.5" />
            <text x="440" y="54" className="fill-slate-900 font-bold">+</text>
            <line x1="455" y1="50" x2="530" y2="50" stroke="#475569" strokeWidth="1.6" markerEnd="url(#arrow-slate)" />
            <text x="540" y="54" className="fill-slate-700 font-semibold">y[k]</text>
            <text x="580" y="76" className="fill-slate-500 text-[10px]">Canonical Direct-II</text>
          </g>
        ) : type === 'disturbance-loop' || type === 'root-locus-loop' || type === 'bode-margins' ? (
          <g className="text-[11px] font-mono">
            <text x="16" y="64" className="fill-slate-700 font-semibold">R(z)</text>
            <line x1="48" y1="60" x2="88" y2="60" stroke="#475569" strokeWidth="1.6" markerEnd="url(#arrow-slate)" />
            <circle cx="100" cy="60" r="11" fill="#ffffff" stroke="#0f172a" strokeWidth="1.5" />
            <line x1="111" y1="60" x2="165" y2="60" stroke="#475569" strokeWidth="1.6" markerEnd="url(#arrow-slate)" />
            <rect x="168" y="40" width="110" height="40" rx="6" fill="#eff6ff" stroke="#0284c7" strokeWidth="1.5" />
            <text x="223" y="64" textAnchor="middle" className="fill-sky-900 font-semibold">K · C(z)</text>
            <line x1="278" y1="60" x2="340" y2="60" stroke="#475569" strokeWidth="1.6" markerEnd="url(#arrow-slate)" />
            {/* Disturbance input */}
            <circle cx="352" cy="60" r="11" fill="#ffffff" stroke="#dc2626" strokeWidth="1.5" />
            <line x1="352" y1="14" x2="352" y2="46" stroke="#dc2626" strokeWidth="1.6" markerEnd="url(#arrow-slate)" />
            <text x="364" y="26" className="fill-red-700 font-semibold">D(z)</text>
            <line x1="363" y1="60" x2="418" y2="60" stroke="#475569" strokeWidth="1.6" markerEnd="url(#arrow-slate)" />
            <rect x="421" y="40" width="120" height="40" rx="6" fill="#ffffff" stroke="#0f172a" strokeWidth="1.5" />
            <text x="481" y="64" textAnchor="middle" className="fill-slate-900 font-semibold">G_zoh(z)</text>
            <line x1="541" y1="60" x2="625" y2="60" stroke="#475569" strokeWidth="1.6" markerEnd="url(#arrow-slate)" />
            <text x="632" y="64" className="fill-slate-700 font-semibold">Y(z)</text>
            <polyline points="585,60 585,108 100,108 100,74" fill="none" stroke="#475569" strokeWidth="1.5" markerEnd="url(#arrow-slate)" />
          </g>
        ) : (
          <g className="text-[11px] font-mono">
            {/* State-Space / Observer Loop */}
            <text x="18" y="44" className="fill-slate-700 font-semibold">r[k]</text>
            <line x1="48" y1="40" x2="88" y2="40" stroke="#475569" strokeWidth="1.6" markerEnd="url(#arrow-slate)" />
            <circle cx="100" cy="40" r="11" fill="#ffffff" stroke="#0f172a" strokeWidth="1.5" />
            <line x1="111" y1="40" x2="195" y2="40" stroke="#475569" strokeWidth="1.6" markerEnd="url(#arrow-slate)" />
            <text x="152" y="32" textAnchor="middle" className="fill-sky-700">u[k] = -Kx̂ + Nᵣr</text>
            {/* Plant */}
            <rect x="198" y="20" width="175" height="40" rx="6" fill="#ffffff" stroke="#0f172a" strokeWidth="1.5" />
            <text x="285" y="44" textAnchor="middle" className="fill-slate-900 font-semibold">x[k+1] = Φx[k] + Γu[k]</text>
            <line x1="373" y1="40" x2="465" y2="40" stroke="#475569" strokeWidth="1.6" markerEnd="url(#arrow-slate)" />
            <text x="474" y="44" className="fill-slate-700 font-semibold">y[k] = Cx[k]</text>
            {/* Observer block */}
            <rect x="198" y="76" width="235" height="40" rx="6" fill="#eff6ff" stroke="#0284c7" strokeWidth="1.5" />
            <text x="315" y="100" textAnchor="middle" className="fill-sky-900 font-semibold">Observer: x̂[k+1] = Φx̂ + Γu + L(y - Cx̂)</text>
            <polyline points="425,40 425,76" fill="none" stroke="#475569" strokeWidth="1.5" markerEnd="url(#arrow-slate)" />
            <polyline points="198,96 100,96 100,54" fill="none" stroke="#0284c7" strokeWidth="1.5" markerEnd="url(#arrow-slate)" />
            <text x="148" y="112" textAnchor="middle" className="fill-sky-700">-K</text>
          </g>
        )}
      </svg>
    </div>
  );
};
