import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Edit3,
  Gauge,
  Pause,
  Play,
  RotateCcw,
} from 'lucide-react';
import { runBankerSafetyAlgorithm } from '../../algorithms/bankerSafety';
import { useSimulator } from '../../context/SimulatorContext';
import { AnalyticsPanel } from './AnalyticsPanel';
import { ResourceUniverse } from './ResourceUniverse';
import { SafeSequencePanel } from './SafeSequencePanel';
import { StepExplanationPanel } from './StepExplanationPanel';

interface SimulationRunnerProps {
  onEditConfig: () => void;
  onExitToEntry: () => void;
}

const SPEED_OPTIONS: Array<{ label: string; value: number; ms: number }> = [
  { label: '0.5x', value: 0.5, ms: 1800 },
  { label: '1x', value: 1, ms: 1100 },
  { label: '1.5x', value: 1.5, ms: 750 },
  { label: '2x', value: 2, ms: 450 },
];

export const SimulationRunner: React.FC<SimulationRunnerProps> = ({
  onEditConfig,
  onExitToEntry,
}) => {
  const { config, recordSimulationRun } = useSimulator();
  const [chosenOrder, setChosenOrder] = useState<number[]>([]);
  const [stepIndex, setStepIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const recordedRunRef = useRef<string | null>(null);

  const result = useMemo(
    () => runBankerSafetyAlgorithm(config, { chosenOrder }),
    [config, chosenOrder]
  );

  const totalSteps = result.steps.length;
  const clampedStepIndex = Math.min(stepIndex, totalSteps - 1);
  const snapshot = result.steps[clampedStepIndex];
  const isFinalStep = clampedStepIndex === totalSteps - 1;

  // Record simulation once when user reaches final step
  useEffect(() => {
    const runSignature = `${config.id}-${result.safeSequence.join(',')}-${result.isSafe}`;
    if (isFinalStep && recordedRunRef.current !== runSignature) {
      recordedRunRef.current = runSignature;
      recordSimulationRun(result);
    }
  }, [config.id, isFinalStep, recordSimulationRun, result]);

  const handleNext = useCallback(() => {
    setStepIndex((prev) => Math.min(prev + 1, totalSteps - 1));
  }, [totalSteps]);

  const handlePrev = useCallback(() => {
    setIsPlaying(false);
    setStepIndex((prev) => Math.max(prev - 1, 0));
  }, []);

  const handleRestart = useCallback(() => {
    setIsPlaying(false);
    setChosenOrder([]);
    setStepIndex(0);
    recordedRunRef.current = null;
  }, []);

  const handleSelectEligible = useCallback(
    (processIndex: number) => {
      setIsPlaying(false);
      const executedSoFarCount = snapshot.safeSequence.length;
      const nextChosen = [...chosenOrder.slice(0, executedSoFarCount), processIndex];
      const nextResult = runBankerSafetyAlgorithm(config, { chosenOrder: nextChosen });
      // Find the execute_process snapshot where this process just completed at slot executedSoFarCount
      const targetStep = nextResult.steps.findIndex(
        (s) =>
          s.phase === 'execute_process' &&
          s.currentProcessIndex === processIndex &&
          s.safeSequence.length === executedSoFarCount + 1
      );
      setChosenOrder(nextChosen);
      if (targetStep !== -1) {
        setStepIndex(targetStep);
      }
    },
    [chosenOrder, config, snapshot.safeSequence.length]
  );

  // Auto-play timer
  useEffect(() => {
    if (!isPlaying) return;
    if (clampedStepIndex >= totalSteps - 1) {
      setIsPlaying(false);
      return;
    }
    const intervalMs = SPEED_OPTIONS.find((s) => s.value === speed)?.ms ?? 1100;
    const timer = window.setTimeout(() => {
      setStepIndex((prev) => Math.min(prev + 1, totalSteps - 1));
    }, intervalMs);
    return () => window.clearTimeout(timer);
  }, [clampedStepIndex, isPlaying, speed, totalSteps]);

  // Keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT')
      ) {
        return;
      }
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        setIsPlaying(false);
        handleNext();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        handlePrev();
      } else if (e.key === ' ') {
        e.preventDefault();
        if (clampedStepIndex >= totalSteps - 1) {
          setStepIndex(0);
          setIsPlaying(true);
        } else {
          setIsPlaying((p) => !p);
        }
      } else if (e.key.toLowerCase() === 'r') {
        e.preventDefault();
        handleRestart();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [clampedStepIndex, handleNext, handlePrev, handleRestart, totalSteps]);

  return (
    <div className="space-y-6">
      {/* Control Toolbar */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1424] p-4 shadow-xs space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onExitToEntry}
              className="rounded-xl border border-slate-300 dark:border-slate-700 p-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
              aria-label="Exit simulation"
              title="Exit simulation"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                {config.name || 'Custom Simulation'}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Step {clampedStepIndex + 1} of {totalSteps} ·{' '}
                {isPlaying ? 'Automatic Playback Running' : 'Manual Inspection Mode'}
              </p>
            </div>
          </div>

          {/* Playback & Step Buttons */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handlePrev}
              disabled={clampedStepIndex === 0}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 dark:border-slate-700 px-3 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40 transition-colors"
            >
              <ChevronLeft className="h-4 w-4" />
              Previous Step
            </button>

            <button
              type="button"
              onClick={() => {
                setIsPlaying(false);
                handleNext();
              }}
              disabled={clampedStepIndex >= totalSteps - 1}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 dark:border-slate-700 px-3 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40 transition-colors"
            >
              Next Step
              <ChevronRight className="h-4 w-4" />
            </button>

            {isPlaying ? (
              <button
                type="button"
                onClick={() => setIsPlaying(false)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-amber-600 px-4 py-2 text-xs font-semibold text-white hover:bg-amber-500 transition-colors"
              >
                <Pause className="h-4 w-4" />
                Pause
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  if (clampedStepIndex >= totalSteps - 1) {
                    setStepIndex(0);
                  }
                  setIsPlaying(true);
                }}
                className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-500 transition-colors"
              >
                <Play className="h-4 w-4" />
                {clampedStepIndex > 0 && clampedStepIndex < totalSteps - 1
                  ? 'Resume Auto'
                  : 'Auto Play'}
              </button>
            )}

            <button
              type="button"
              onClick={handleRestart}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 dark:border-slate-700 px-3 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              <RotateCcw className="h-4 w-4" />
              Restart
            </button>

            <button
              type="button"
              onClick={onEditConfig}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 dark:border-slate-700 px-3 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              <Edit3 className="h-4 w-4 text-violet-500" />
              Edit Matrices
            </button>
          </div>
        </div>

        {/* Speed Selector & Visual Timeline */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pt-3 border-t border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {result.steps.map((s, idx) => {
              const isCompleted = idx < clampedStepIndex;
              const isCurrent = idx === clampedStepIndex;
              const label =
                idx === 0
                  ? 'Init'
                  : s.phase === 'final_safe' || s.phase === 'final_unsafe'
                    ? 'Final'
                    : `S${idx}`;
              return (
                <button
                  key={`tl-${idx}`}
                  type="button"
                  onClick={() => {
                    setIsPlaying(false);
                    setStepIndex(idx);
                  }}
                  title={`Step ${idx}: ${s.explanation.title}`}
                  className={`shrink-0 rounded-lg px-2.5 py-1 text-[11px] font-mono font-semibold border transition-all ${
                    isCurrent
                      ? 'border-blue-500 bg-blue-600 text-white shadow-xs'
                      : isCompleted
                        ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-600 dark:text-emerald-300'
                        : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-500 dark:text-slate-400 hover:border-slate-400'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <Gauge className="h-3.5 w-3.5 text-slate-400" />
            <span className="text-xs text-slate-500 dark:text-slate-400 mr-1">Speed:</span>
            {SPEED_OPTIONS.map((opt) => (
              <button
                key={opt.label}
                type="button"
                onClick={() => setSpeed(opt.value)}
                className={`rounded-lg px-2 py-1 text-xs font-mono font-semibold transition-colors ${
                  speed === opt.value
                    ? 'bg-blue-600 text-white'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Split: Visualization + Step Reasoning */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <div className="xl:col-span-7">
          <ResourceUniverse
            config={config}
            needMatrix={result.needMatrix}
            totalResources={result.totalResources}
            snapshot={snapshot}
            canChooseEligible={!isPlaying && !isFinalStep}
            onSelectEligibleProcess={handleSelectEligible}
          />
        </div>
        <div className="xl:col-span-5 space-y-6">
          <StepExplanationPanel
            config={config}
            needMatrix={result.needMatrix}
            snapshot={snapshot}
          />
        </div>
      </div>

      {/* Safe Sequence & Final Result */}
      <SafeSequencePanel
        config={config}
        result={result}
        snapshot={snapshot}
        isFinalStep={isFinalStep}
      />

      {/* Analytics Chart */}
      <AnalyticsPanel config={config} result={result} snapshot={snapshot} />
    </div>
  );
};
