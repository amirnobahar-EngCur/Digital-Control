import React, { useEffect, useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Sliders,
  ClipboardCheck,
} from 'lucide-react';
import { COURSE_MODULES } from './data/courseModules';
import { CourseProgress } from './types/course';
import { CurriculumView } from './components/CurriculumView';
import { TheoryView } from './components/TheoryView';
import { PracticeView } from './components/PracticeView';
import { SimulatorHost } from './components/simulators/SimulatorHost';

type TopView = 'curriculum' | 'theory' | 'lab' | 'practice';

const STORAGE_KEY = 'controllab_digital_control_progress_v1';

const DEFAULT_PROGRESS: CourseProgress = {
  completedModules: [],
  quizScores: {},
};

export default function App() {
  const [view, setView] = useState<TopView>('curriculum');
  const [activeModuleId, setActiveModuleId] = useState<number>(1);
  const [progress, setProgress] = useState<CourseProgress>(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as CourseProgress;
        return {
          completedModules: Array.isArray(parsed.completedModules) ? parsed.completedModules : [],
          quizScores: parsed.quizScores ?? {},
        };
      }
    } catch {
      // Fallback safely to default
    }
    return DEFAULT_PROGRESS;
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // Ignore storage quota errors
    }
  }, [progress]);

  const activeModule =
    COURSE_MODULES.find((m) => m.id === activeModuleId) ?? COURSE_MODULES[0];

  const handleSelectModule = (moduleId: number, tab: 'theory' | 'lab' | 'practice') => {
    setActiveModuleId(moduleId);
    setView(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectAnswer = (questionId: string, optionIndex: number) => {
    setProgress((prev) => {
      const modAnswers = { ...(prev.quizScores[activeModuleId] ?? {}), [questionId]: optionIndex };
      return {
        ...prev,
        quizScores: {
          ...prev.quizScores,
          [activeModuleId]: modAnswers,
        },
      };
    });
  };

  const handleResetModuleQuiz = () => {
    setProgress((prev) => {
      const nextScores = { ...prev.quizScores };
      delete nextScores[activeModuleId];
      return { ...prev, quizScores: nextScores };
    });
  };

  const handleToggleComplete = (moduleId: number) => {
    setProgress((prev) => {
      const exists = prev.completedModules.includes(moduleId);
      const completedModules = exists
        ? prev.completedModules.filter((id) => id !== moduleId)
        : [...prev.completedModules, moduleId];
      return { ...prev, completedModules };
    });
  };

  const isCompleted = progress.completedModules.includes(activeModule.id);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      {/* Strict 3-Zone Top Navigation Bar */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single text element Brand wordmark */}
          <button
            type="button"
            onClick={() => setView('curriculum')}
            className="text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 cursor-pointer"
          >
            ENCUR (Engineering Curriculum)
          </button>

          {/* Zone 2: 4 concise single-line text links */}
          <nav className="flex items-center gap-6 text-sm font-medium overflow-x-auto">
            {(
              [
                { id: 'curriculum', label: 'Curriculum' },
                { id: 'theory', label: 'Theory' },
                { id: 'lab', label: 'Interactive Lab' },
                { id: 'practice', label: 'Practice' },
              ] as const
            ).map((item) => {
              const active = view === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setView(item.id)}
                  className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'border-sky-600 text-slate-900 font-semibold'
                      : 'border-transparent text-slate-600 hover:text-slate-900 hover:border-slate-300'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 primary CTA */}
          <div className="hidden sm:flex items-center shrink-0">
            <button
              type="button"
              onClick={() => {
                if (view === 'curriculum') setView('lab');
                else setView('curriculum');
              }}
              className="px-4 py-2 text-xs font-semibold rounded-lg bg-slate-900 text-white hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
            >
              {view === 'curriculum' ? 'Open Simulator' : 'All 12 Modules'}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1">
        {view === 'curriculum' ? (
          <CurriculumView
            modules={COURSE_MODULES}
            progress={progress}
            onSelectModule={handleSelectModule}
          />
        ) : (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Left Module Directory Sidebar */}
              <aside className="lg:col-span-3 bg-white border border-slate-200 rounded-xl p-3 lg:sticky lg:top-22">
                <div className="px-2 pb-2 mb-2 border-b border-slate-100 flex items-center justify-between text-xs text-slate-500">
                  <span className="font-semibold text-slate-800">Course Modules</span>
                  <span className="font-mono tabular-nums">
                    {progress.completedModules.length}/12 done
                  </span>
                </div>

                {/* Mobile dropdown selector */}
                <div className="lg:hidden mb-1">
                  <select
                    aria-label="Select course module"
                    value={activeModuleId}
                    onChange={(e) => setActiveModuleId(Number(e.target.value))}
                    className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg text-slate-900"
                  >
                    {COURSE_MODULES.map((m) => (
                      <option key={m.id} value={m.id}>
                        {String(m.id).padStart(2, '0')}. {m.shortTitle}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Desktop module list */}
                <div className="hidden lg:flex flex-col gap-0.5 max-h-[calc(100vh-12rem)] overflow-y-auto">
                  {COURSE_MODULES.map((m) => {
                    const isActive = m.id === activeModuleId;
                    const done = progress.completedModules.includes(m.id);
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setActiveModuleId(m.id)}
                        className={`w-full text-left px-2.5 py-2 rounded-lg text-xs transition-colors flex items-center justify-between gap-2 ${
                          isActive
                            ? 'bg-sky-50 text-sky-900 font-semibold'
                            : 'text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        <span className="truncate">
                          <span className="font-mono tabular-nums text-slate-400 mr-1.5">
                            {String(m.id).padStart(2, '0')}
                          </span>
                          {m.shortTitle}
                        </span>
                        {done && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />}
                      </button>
                    );
                  })}
                </div>
              </aside>

              {/* Right Active Module Workspace */}
              <div className="lg:col-span-9 space-y-6">
                {/* Module Header */}
                <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                    <span>
                      Module {String(activeModule.id).padStart(2, '0')} · {activeModule.part}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleToggleComplete(activeModule.id)}
                      className={`inline-flex items-center gap-1.5 font-medium ${
                        isCompleted ? 'text-emerald-700' : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>{isCompleted ? 'Completed' : 'Mark Complete'}</span>
                    </button>
                  </div>

                  <div className="space-y-2">
                    <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 [text-wrap:balance]">
                      {activeModule.title}
                    </h1>
                    <p className="text-sm text-slate-600 leading-relaxed max-w-3xl">
                      {activeModule.summary}
                    </p>
                  </div>

                  {/* Mode Switcher Tabs */}
                  <div className="pt-2 flex flex-wrap items-center justify-between gap-4 border-t border-slate-100">
                    <div className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
                      <button
                        type="button"
                        onClick={() => setView('theory')}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                          view === 'theory'
                            ? 'bg-white text-slate-900 shadow-sm'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        <BookOpen className="w-3.5 h-3.5" />
                        <span>Theory</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setView('lab')}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                          view === 'lab'
                            ? 'bg-white text-slate-900 shadow-sm'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        <Sliders className="w-3.5 h-3.5" />
                        <span>Interactive Lab</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setView('practice')}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                          view === 'practice'
                            ? 'bg-white text-slate-900 shadow-sm'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        <ClipboardCheck className="w-3.5 h-3.5" />
                        <span>Practice ({activeModule.practice.length})</span>
                      </button>
                    </div>

                    {/* Prev / Next Module Controls */}
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        disabled={activeModule.id === 1}
                        onClick={() => setActiveModuleId((id) => Math.max(1, id - 1))}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-md bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 disabled:opacity-40"
                      >
                        <ChevronLeft className="w-3.5 h-3.5" />
                        <span>Prev</span>
                      </button>
                      <button
                        type="button"
                        disabled={activeModule.id === COURSE_MODULES.length}
                        onClick={() =>
                          setActiveModuleId((id) => Math.min(COURSE_MODULES.length, id + 1))
                        }
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-md bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 disabled:opacity-40"
                      >
                        <span>Next</span>
                        <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>

                {/* Active Workspace Body */}
                <div className="bg-white border border-slate-200 rounded-xl p-6">
                  {view === 'theory' && (
                    <TheoryView
                      module={activeModule}
                      onOpenLab={() => setView('lab')}
                      onOpenPractice={() => setView('practice')}
                    />
                  )}

                  {view === 'lab' && (
                    <div className="space-y-4">
                      <div className="pb-3 border-b border-slate-100">
                        <h2 className="text-lg font-bold text-slate-900">
                          {activeModule.simulatorTitle}
                        </h2>
                        <p className="mt-1 text-sm text-slate-600">
                          {activeModule.simulatorCaption}
                        </p>
                      </div>
                      <SimulatorHost simulatorId={activeModule.simulatorId} />
                    </div>
                  )}

                  {view === 'practice' && (
                    <PracticeView
                      module={activeModule}
                      savedAnswers={progress.quizScores[activeModule.id] ?? {}}
                      isCompleted={isCompleted}
                      onSelectAnswer={handleSelectAnswer}
                      onResetModuleQuiz={handleResetModuleQuiz}
                      onToggleComplete={() => handleToggleComplete(activeModule.id)}
                    />
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Clean Editorial Footer */}
      <footer className="border-t border-slate-200 bg-white mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-500">
          <span>ENCUR (Engineering Curriculum) · Digital Control Engineering Coursework</span>
          <span>12 Curriculum Modules · Interactive Z-Plane, Bode & State-Space Simulators</span>
        </div>
      </footer>
    </div>
  );
}
