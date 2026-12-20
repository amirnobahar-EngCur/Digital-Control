export type ModulePart =
  | 'Foundations & Transforms'
  | 'Transfer Functions & Stability'
  | 'Frequency & Root Locus Design'
  | 'State-Space & Observers';

export type SimulatorId =
  | 'signals-systems'
  | 'sampling-ztransform'
  | 'realization-zoh'
  | 'pulse-transfer'
  | 's-to-z-jury'
  | 'steady-state-disturbance'
  | 'root-locus'
  | 'frequency-margins'
  | 'dt-state-space'
  | 'ct-discretization-stability'
  | 'controllability-pole-placement'
  | 'observer-state-feedback';

export interface TheorySection {
  heading: string;
  body: string;
  equations?: { label: string; tex: string }[];
  keyTakeaway?: string;
}

export interface PracticeQuestion {
  id: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  difficulty: 'Foundational' | 'Intermediate' | 'Design';
}

export interface CourseModule {
  id: number;
  slug: string;
  title: string;
  shortTitle: string;
  part: ModulePart;
  summary: string;
  learningObjectives: string[];
  simulatorId: SimulatorId;
  simulatorTitle: string;
  simulatorCaption: string;
  diagramType:
    | 'sampling-loop'
    | 'zoh-hold'
    | 'direct-form-ii'
    | 'closed-loop-pulse'
    | 's-z-mapping'
    | 'disturbance-loop'
    | 'root-locus-loop'
    | 'bode-margins'
    | 'dt-state-space'
    | 'discretization-bridge'
    | 'state-feedback'
    | 'observer-feedback';
  theory: TheorySection[];
  practice: PracticeQuestion[];
}

export interface CourseProgress {
  completedModules: number[];
  quizScores: Record<number, Record<string, number>>; // moduleId -> questionId -> selectedOptionIndex
}
