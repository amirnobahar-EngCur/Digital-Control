import React from 'react';
import { CheckCircle2, RotateCcw, XCircle } from 'lucide-react';
import { CourseModule } from '../types/course';

interface PracticeViewProps {
  module: CourseModule;
  savedAnswers: Record<string, number>;
  isCompleted: boolean;
  onSelectAnswer: (questionId: string, optionIndex: number) => void;
  onResetModuleQuiz: () => void;
  onToggleComplete: () => void;
}

export const PracticeView: React.FC<PracticeViewProps> = ({
  module,
  savedAnswers,
  isCompleted,
  onSelectAnswer,
  onResetModuleQuiz,
  onToggleComplete,
}) => {
  const answeredCount = Object.keys(savedAnswers).length;
  const correctCount = module.practice.filter(
    (q) => savedAnswers[q.id] === q.correctIndex
  ).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 bg-slate-50 border border-slate-200 rounded-xl p-4">
        <div className="space-y-0.5">
          <div className="text-sm font-semibold text-slate-900">
            Module {String(module.id).padStart(2, '0')} Practice Assessment
          </div>
          <div className="text-xs text-slate-600 font-mono tabular-nums">
            Score: {correctCount} / {module.practice.length} correct · {answeredCount} answered
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {answeredCount > 0 && (
            <button
              type="button"
              onClick={onResetModuleQuiz}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-white border border-slate-200 text-slate-700 hover:bg-slate-100"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Retry Questions</span>
            </button>
          )}
          <button
            type="button"
            onClick={onToggleComplete}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-lg border transition-colors ${
              isCompleted
                ? 'bg-emerald-600 text-white border-emerald-600 hover:bg-emerald-700'
                : 'bg-white text-slate-800 border-slate-300 hover:bg-slate-100'
            }`}
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>{isCompleted ? 'Module Completed' : 'Mark Module Complete'}</span>
          </button>
        </div>
      </div>

      <div className="space-y-5">
        {module.practice.map((q, qIdx) => {
          const selected = savedAnswers[q.id];
          const hasAnswered = selected !== undefined;
          const isCorrect = selected === q.correctIndex;

          return (
            <div
              key={q.id}
              className="bg-white border border-slate-200 rounded-xl p-5 space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                <span className="font-mono font-semibold text-slate-700">
                  Problem {qIdx + 1} · {q.difficulty}
                </span>
                {hasAnswered && (
                  <span
                    className={`inline-flex items-center gap-1 font-semibold ${
                      isCorrect ? 'text-emerald-700' : 'text-red-700'
                    }`}
                  >
                    {isCorrect ? (
                      <>
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Correct</span>
                      </>
                    ) : (
                      <>
                        <XCircle className="w-3.5 h-3.5" />
                        <span>Incorrect — Review Solution</span>
                      </>
                    )}
                  </span>
                )}
              </div>

              <p className="text-[15px] font-medium text-slate-900 leading-relaxed">
                {q.prompt}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {q.options.map((opt, oIdx) => {
                  const isThisSelected = selected === oIdx;
                  const isThisCorrect = q.correctIndex === oIdx;

                  let btnStyle =
                    'bg-slate-50 border-slate-200 text-slate-800 hover:bg-slate-100';
                  if (hasAnswered) {
                    if (isThisCorrect) {
                      btnStyle = 'bg-emerald-50 border-emerald-400 text-emerald-950 font-semibold';
                    } else if (isThisSelected && !isThisCorrect) {
                      btnStyle = 'bg-red-50 border-red-400 text-red-950';
                    } else {
                      btnStyle = 'bg-white border-slate-200 text-slate-500';
                    }
                  }

                  return (
                    <button
                      key={oIdx}
                      type="button"
                      onClick={() => onSelectAnswer(q.id, oIdx)}
                      className={`text-left px-3.5 py-2.5 text-sm rounded-lg border transition-colors flex items-start gap-2.5 ${btnStyle}`}
                    >
                      <span className="font-mono text-xs text-slate-500 mt-0.5 shrink-0">
                        {String.fromCharCode(65 + oIdx)}.
                      </span>
                      <span>{opt}</span>
                    </button>
                  );
                })}
              </div>

              {hasAnswered && (
                <div className="bg-slate-50 border border-slate-200 rounded-lg p-3.5 text-sm text-slate-700 leading-relaxed">
                  <span className="font-semibold text-slate-900">Worked Solution: </span>
                  {q.explanation}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
