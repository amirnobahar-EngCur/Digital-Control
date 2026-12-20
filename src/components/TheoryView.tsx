import React from 'react';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { CourseModule } from '../types/course';
import { MathFormula, RichMathText } from './MathText';
import { ModuleBlockDiagram } from './BlockDiagram';

interface TheoryViewProps {
  module: CourseModule;
  onOpenLab: () => void;
  onOpenPractice: () => void;
}

export const TheoryView: React.FC<TheoryViewProps> = ({
  module,
  onOpenLab,
  onOpenPractice,
}) => {
  return (
    <div className="space-y-8">
      {/* Learning Objectives */}
      <section className="bg-slate-50 border border-slate-200 rounded-xl p-5 space-y-3">
        <h3 className="text-sm font-semibold text-slate-900">Module Learning Objectives</h3>
        <ul className="space-y-2">
          {module.learningObjectives.map((obj, idx) => (
            <li key={idx} className="flex items-start gap-2.5 text-sm text-slate-700 leading-relaxed">
              <CheckCircle2 className="w-4 h-4 text-sky-600 shrink-0 mt-0.5" />
              <span>{obj}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* Architectural Diagram */}
      <section className="space-y-2">
        <h3 className="text-sm font-semibold text-slate-800">Control System Architecture</h3>
        <ModuleBlockDiagram type={module.diagramType} />
      </section>

      {/* Theoretical Sections */}
      <div className="space-y-8">
        {module.theory.map((sec, idx) => (
          <article key={idx} className="space-y-4 pb-6 border-b border-slate-200 last:border-b-0">
            <h3 className="text-lg font-bold text-slate-900">
              {idx + 1}. {sec.heading}
            </h3>
            <p className="text-[15px] text-slate-700 leading-[1.7] max-w-[75ch]">
              <RichMathText content={sec.body} />
            </p>

            {sec.equations && sec.equations.length > 0 && (
              <div className="space-y-3">
                {sec.equations.map((eq, eIdx) => (
                  <div
                    key={eIdx}
                    className="bg-white border border-slate-200 rounded-lg px-5 py-4 space-y-1.5"
                  >
                    <div className="text-xs font-medium text-slate-500">{eq.label}</div>
                    <MathFormula tex={eq.tex} displayMode className="text-slate-900" />
                  </div>
                ))}
              </div>
            )}

            {sec.keyTakeaway && (
              <div className="bg-sky-50/70 border border-sky-200 rounded-lg p-4 text-sm text-slate-800 leading-relaxed">
                <span className="font-semibold text-sky-900">Engineering Insight: </span>
                <RichMathText content={sec.keyTakeaway} />
              </div>
            )}
          </article>
        ))}
      </div>

      {/* Next Actions */}
      <div className="pt-2 flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={onOpenLab}
          className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-lg bg-sky-600 text-white hover:bg-sky-700 transition-colors"
        >
          <span>Launch Interactive Simulation</span>
          <ArrowRight className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={onOpenPractice}
          className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-lg bg-white border border-slate-300 text-slate-800 hover:bg-slate-50 transition-colors"
        >
          <span>Solve Practice Problems ({module.practice.length})</span>
        </button>
      </div>
    </div>
  );
};
