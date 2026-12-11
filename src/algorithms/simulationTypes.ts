export type ResourceInputMode = 'available' | 'total';

export type ProcessStatus =
  | 'waiting'
  | 'evaluating'
  | 'eligible'
  | 'executing'
  | 'completed'
  | 'unable';

export interface SystemConfig {
  id: string;
  name: string;
  processNames: string[];
  resourceNames: string[];
  allocation: number[][];
  max: number[][];
  available: number[];
  totalResources?: number[];
  resourceInputMode: ResourceInputMode;
}

export interface ValidationError {
  id: string;
  scope: 'dimension' | 'allocation' | 'max' | 'available' | 'total' | 'system';
  processIndex?: number;
  resourceIndex?: number;
  message: string;
}

export interface ValidationResult {
  valid: boolean;
  errors: ValidationError[];
  computedNeed: number[][];
  computedAvailable: number[];
  computedTotal: number[];
  totalAllocated: number[];
}

export interface ResourceComparisonItem {
  resourceIndex: number;
  resourceName: string;
  need: number;
  work: number;
  satisfied: boolean;
}

export type StepPhase =
  | 'init'
  | 'evaluate_process'
  | 'execute_process'
  | 'cannot_execute'
  | 'final_safe'
  | 'final_unsafe';

export interface StepExplanation {
  title: string;
  summary: string;
  comparisons: ResourceComparisonItem[];
  allSatisfied?: boolean;
  oldWork?: number[];
  releasedAllocation?: number[];
  newWork?: number[];
  detailLines: string[];
  note?: string;
}

export interface SimulationStepSnapshot {
  stepIndex: number;
  phase: StepPhase;
  currentProcessIndex: number | null;
  work: number[];
  previousWork: number[];
  finish: boolean[];
  processStatuses: ProcessStatus[];
  safeSequence: number[];
  eligibleProcesses: number[];
  explanation: StepExplanation;
}

export interface SafetySimulationResult {
  isSafe: boolean;
  safeSequence: number[];
  safeSequenceNames: string[];
  unfinishedProcesses: number[];
  unfinishedProcessNames: string[];
  hasMultipleSequencesNote: boolean;
  needMatrix: number[][];
  initialAvailable: number[];
  totalResources: number[];
  steps: SimulationStepSnapshot[];
  finalWork: number[];
}

export type RequestOutcomeStatus =
  | 'GRANTED'
  | 'WAITING_INSUFFICIENT_AVAILABLE'
  | 'INVALID_EXCEEDS_NEED'
  | 'NOT_GRANTED_UNSAFE';

export interface ResourceRequestEvaluation {
  status: RequestOutcomeStatus;
  title: string;
  summary: string;
  processIndex: number;
  processName: string;
  request: number[];
  condition1NeedCheck: {
    passed: boolean;
    comparisons: Array<{
      resourceName: string;
      requestVal: number;
      needVal: number;
      passed: boolean;
    }>;
    explanation: string;
  };
  condition2AvailableCheck?: {
    passed: boolean;
    comparisons: Array<{
      resourceName: string;
      requestVal: number;
      availableVal: number;
      passed: boolean;
    }>;
    explanation: string;
  };
  beforeMatrices: {
    available: number[];
    allocation: number[][];
    need: number[][];
    processAllocation: number[];
    processNeed: number[];
  };
  temporaryMatrices?: {
    available: number[];
    allocation: number[][];
    need: number[][];
    processAllocation: number[];
    processNeed: number[];
  };
  committedMatrices: {
    available: number[];
    allocation: number[][];
    need: number[][];
  };
  safetyCheck?: SafetySimulationResult;
  rolledBack: boolean;
}

export interface PresetExample {
  id: string;
  title: string;
  badge: string;
  category: 'safe' | 'unsafe' | 'request_granted' | 'request_denied';
  description: string;
  config: SystemConfig;
  sampleRequest?: {
    processIndex: number;
    vector: number[];
  };
}

export interface SimulationHistoryRecord {
  id: string;
  timestamp: string;
  name: string;
  processCount: number;
  resourceCount: number;
  isSafe: boolean;
  safeSequenceNames: string[];
  config: SystemConfig;
}

export interface RequestHistoryRecord {
  id: string;
  timestamp: string;
  configName: string;
  processName: string;
  request: number[];
  status: RequestOutcomeStatus;
  title: string;
}

export type QuizCategory =
  | 'Basic Definitions'
  | 'Calculate Need Matrix'
  | 'Compare Need and Work'
  | 'Next Executable Process'
  | 'Find Safe Sequence'
  | 'Safe vs Unsafe State'
  | 'Resource Request Decisions'
  | 'Deadlock Avoidance Concepts';

export type QuizFormat = 'mcq' | 'true_false' | 'numerical' | 'matrix';
export type QuizDifficulty = 'Beginner' | 'Intermediate' | 'Advanced';

export interface QuizQuestion {
  id: string;
  category: QuizCategory;
  format: QuizFormat;
  difficulty: QuizDifficulty;
  prompt: string;
  matrixData?: {
    processNames: string[];
    resourceNames: string[];
    allocation?: number[][];
    max?: number[][];
    need?: number[][];
    available?: number[];
    work?: number[];
    request?: { process: string; vector: number[] };
  };
  options?: string[];
  correctAnswer: string;
  acceptableAnswers?: string[];
  explanation: string;
}
