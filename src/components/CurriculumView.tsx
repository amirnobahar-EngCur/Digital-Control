import React, { useState } from 'react';
import { ArrowRight, CheckCircle2, Cpu } from 'lucide-react';
import { CourseModule, CourseProgress, ModulePart } from '../types/course';

interface CurriculumViewProps {
  modules: CourseModule[];
  progress: CourseProgress;
  onSelectModule: (moduleId: number, tab: 'theory' | 'lab' | 'practice') => void;
}

const PART_ORDER: ModulePart[] = [
  'Foundations & Transforms',
  'Transfer Functions & Stability',
  'Frequency & Root Locus Design',
  'State-Space & Observers',
];

export const CurriculumView: React.FC<CurriculumViewProps> = ({
  modules,
  progress,
  onSelectModule,
}) => {
  const [partFilter, setPartFilter] = useState<'all' | ModulePart>('all');
  const [imgFailed, setImgFailed] = useState(false);

  const completedCount = progress.completedModules.length;
  const masteryPct = Math.round((completedCount / modules.length) * 100);
  const totalAnswered = Object.values(progress.quizScores).reduce(
    (sum, modMap) => sum + Object.keys(modMap).length,
    0
  );

  const visibleParts =
    partFilter === 'all' ? PART_ORDER : PART_ORDER.filter((p) => p === partFilter);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-12">
      {/* Hero Split */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        <div className="lg:col-span-7 flex flex-col justify-between bg-white border border-slate-200 rounded-xl p-6 sm:p-8">
          <div className="space-y-4">
            <div className="text-xs font-medium text-sky-700 tracking-wide">
              Undergraduate & Graduate Engineering Curriculum · 12 Modules
            </div>
            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 [text-wrap:balance] leading-[1.15]">
              Digital Control Systems: Theory, Simulation & Design
            </h1>
            <p className="text-base text-slate-600 leading-relaxed max-w-2xl">
              Digital Control bridges the gap between theoretical control concepts and their
              real-world implementation using microcontrollers, digital signal processors, and
              embedded systems. While classical and modern control theories establish the
              mathematical foundations in continuous time, this course translates those principles
              into discrete-time algorithms capable of running on actual hardware. Students will
              learn how to sample continuous signals, design discrete controllers, and address
              practical hardware constraints such as quantization, sampling rates, and
              computational delays. Essential for aspiring control engineers, this course equips you
              with the hands-on skills needed to deploy reliable, high-performance control systems
              across modern industrial, robotic, and automotive applications.
            </p>
          </div>

          <div className="pt-6 mt-6 border-t border-slate-100 flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={() => onSelectModule(1, 'theory')}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-lg bg-sky-600 text-white hover:bg-sky-700 transition-colors whitespace-nowrap shrink-0"
            >
              <span>Begin Module 01</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => onSelectModule(7, 'lab')}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-lg bg-white border border-slate-300 text-slate-800 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
            >
              <span>Open Root Locus Lab</span>
            </button>
          </div>
        </div>

        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl overflow-hidden min-h-[260px]">
          {!imgFailed ? (
            <img
              src="/src/assets/images/hero_digital_control_lab_1797001674109.jpg"
              alt="Digital control engineering workbench showing rotary servo motor, microcontroller ADC/ZOH DAC board, and discrete step response oscilloscope"
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className="w-full h-full lg:h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center p-6 bg-slate-100 text-slate-600 text-center gap-3">
              <Cpu className="w-10 h-10 text-sky-600" />
              <div className="text-sm font-semibold text-slate-800">
                Sampled-Data Control Workbench
              </div>
              <div className="text-xs font-mono text-slate-500">
                ADC → D(z) → ZOH → Gp(s) → Encoder
              </div>
            </div>
          )}
        </div>
      </section>

      {/* 4-Column Course Metrics Strip */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-lg p-4">
          <div className="text-xs text-slate-500">Course Modules</div>
          <div className="mt-1 text-2xl font-bold font-mono tabular-nums text-slate-900">
            {modules.length}
          </div>
          <div className="mt-1 text-xs text-slate-600">Signals to Observer Design</div>
        </div>
        <div className="bg-white border border-slate-200 rounded-lg p-4">
          <div className="text-xs text-slate-500">Interactive Sandboxes</div>
          <div className="mt-1 text-2xl font-bold font-mono tabular-nums text-slate-900">12</div>
          <div className="mt-1 text-xs text-slate-600">Real-time Z-plane & Matrix Solvers</div>
        </div>
        <div className="bg-white border border-slate-200 rounded-lg p-4">
          <div className="text-xs text-slate-500">Practice Problems</div>
          <div className="mt-1 text-2xl font-bold font-mono tabular-nums text-slate-900">
            {totalAnswered} / 36
          </div>
          <div className="mt-1 text-xs text-slate-600">Worked Step-by-Step Solutions</div>
        </div>
        <div className="bg-white border border-slate-200 rounded-lg p-4">
          <div className="text-xs text-slate-500">Course Completion</div>
          <div className="mt-1 text-2xl font-bold font-mono tabular-nums text-sky-700">
            {masteryPct}%
          </div>
          <div className="mt-1 text-xs text-slate-600">
            {completedCount} of {modules.length} modules completed
          </div>
        </div>
      </section>

      {/* Syllabus Section */}
      <section className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-200 pb-4">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-slate-900">
              Complete 12-Module Syllabus
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Select any topic to study derivations, run interactive simulations, or solve practice problems.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg">
            <button
              type="button"
              onClick={() => setPartFilter('all')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                partFilter === 'all'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              All Parts
            </button>
            {PART_ORDER.map((part) => (
              <button
                key={part}
                type="button"
                onClick={() => setPartFilter(part)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  partFilter === part
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {part}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-10">
          {visibleParts.map((partName) => {
            const partModules = modules.filter((m) => m.part === partName);
            return (
              <div key={partName} className="space-y-4">
                <h3 className="text-sm font-semibold text-slate-700">{partName}</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {partModules.map((mod) => {
                    const isDone = progress.completedModules.includes(mod.id);
                    const answeredInMod = Object.keys(progress.quizScores[mod.id] ?? {}).length;

                    return (
                      <div
                        key={mod.id}
                        className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between gap-4 hover:border-slate-300 transition-colors"
                      >
                        <div className="space-y-2.5">
                          <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                            <span className="font-mono tabular-nums font-medium text-slate-700">
                              Module {String(mod.id).padStart(2, '0')}
                            </span>
                            {isDone ? (
                              <span className="inline-flex items-center gap-1 font-medium text-emerald-700">
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                Completed
                              </span>
                            ) : (
                              <span>
                                {answeredInMod}/{mod.practice.length} practice solved
                              </span>
                            )}
                          </div>

                          <h4 className="text-base font-semibold text-slate-900 leading-snug">
                            {mod.title}
                          </h4>

                          <p className="text-sm text-slate-600 leading-relaxed line-clamp-3">
                            {mod.summary}
                          </p>
                        </div>

                        <div className="pt-3 border-t border-slate-100 flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => onSelectModule(mod.id, 'theory')}
                            className="px-3 py-1.5 text-xs font-medium rounded-md bg-slate-900 text-white hover:bg-slate-800 transition-colors whitespace-nowrap"
                          >
                            Theory
                          </button>
                          <button
                            type="button"
                            onClick={() => onSelectModule(mod.id, 'lab')}
                            className="px-3 py-1.5 text-xs font-medium rounded-md bg-sky-50 text-sky-800 border border-sky-200 hover:bg-sky-100 transition-colors whitespace-nowrap"
                          >
                            Simulator
                          </button>
                          <button
                            type="button"
                            onClick={() => onSelectModule(mod.id, 'practice')}
                            className="px-3 py-1.5 text-xs font-medium rounded-md bg-white text-slate-700 border border-slate-200 hover:bg-slate-50 transition-colors whitespace-nowrap"
                          >
                            Practice
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
