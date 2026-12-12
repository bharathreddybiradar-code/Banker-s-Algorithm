import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import {
  AlertCircle,
  Calculator,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  FileSpreadsheet,
  Play,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import { formatVector, runBankerSafetyAlgorithm } from '../algorithms/bankerSafety';
import {
  MAX_PROCESSES,
  MAX_RESOURCES,
  MIN_PROCESSES,
  MIN_RESOURCES,
  validateSystemConfig,
} from '../algorithms/matrixValidation';
import { createDefaultConfig, resizeSystemConfig } from '../algorithms/simulationEngine';
import { SafetySimulationResult, SystemConfig } from '../algorithms/simulationTypes';
import { MatrixTable } from '../components/MatrixTable';
import { ProcessFlowDiagram } from '../components/ProcessFlowDiagram';
import { SAMPLE_CONFIG, UNSAFE_SAMPLE_CONFIG } from '../data/sampleData';

type NavAction =
  | 'load-sample'
  | 'calculate-need'
  | 'start-simulation'
  | 'focus-processes'
  | 'focus-resources';

export const SimulationPage: React.FC = () => {
  const location = useLocation();
  const processInputRef = useRef<HTMLInputElement | null>(null);
  const resourceInputRef = useRef<HTMLInputElement | null>(null);
  const simulationSectionRef = useRef<HTMLElement | null>(null);

  const [config, setConfig] = useState<SystemConfig>(() => ({
    ...SAMPLE_CONFIG,
    processNames: [...SAMPLE_CONFIG.processNames],
    resourceNames: [...SAMPLE_CONFIG.resourceNames],
    allocation: SAMPLE_CONFIG.allocation.map((r) => [...r]),
    max: SAMPLE_CONFIG.max.map((r) => [...r]),
    available: [...SAMPLE_CONFIG.available],
  }));

  const [needNotice, setNeedNotice] = useState<string | null>(null);
  const [simResult, setSimResult] = useState<SafetySimulationResult | null>(null);
  const [stepIndex, setStepIndex] = useState(0);

  const validation = useMemo(() => validateSystemConfig(config), [config]);

  useEffect(() => {
    const action = (location.state as { action?: NavAction } | null)?.action;
    if (!action) return;

    if (action === 'load-sample') {
      setConfig({
        ...SAMPLE_CONFIG,
        processNames: [...SAMPLE_CONFIG.processNames],
        resourceNames: [...SAMPLE_CONFIG.resourceNames],
        allocation: SAMPLE_CONFIG.allocation.map((r) => [...r]),
        max: SAMPLE_CONFIG.max.map((r) => [...r]),
        available: [...SAMPLE_CONFIG.available],
      });
      setNeedNotice('Loaded the standard 5-process, 3-resource sample dataset.');
      setSimResult(null);
      setStepIndex(0);
    } else if (action === 'calculate-need') {
      const val = validateSystemConfig(config);
      if (val.valid) {
        setNeedNotice(
          `Need calculated using Need = Maximum - Allocation (e.g., ${config.processNames[0]} Resource ${config.resourceNames[0]}: ${config.max[0][0]} - ${config.allocation[0][0]} = ${val.computedNeed[0][0]}).`
        );
      }
    } else if (action === 'start-simulation') {
      const targetConfig = validateSystemConfig(config).valid ? config : SAMPLE_CONFIG;
      setSimResult(runBankerSafetyAlgorithm(targetConfig));
      setStepIndex(0);
    } else if (action === 'focus-processes') {
      processInputRef.current?.focus();
    } else if (action === 'focus-resources') {
      resourceInputRef.current?.focus();
    }
    // Only trigger when location.key changes from navigation
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.key]);

  const pCount = config.processNames.length;
  const rCount = config.resourceNames.length;

  const clearSimulation = () => {
    setSimResult(null);
    setStepIndex(0);
  };

  const handleProcessCountChange = (nextCount: number) => {
    const clamped = Math.max(MIN_PROCESSES, Math.min(MAX_PROCESSES, nextCount));
    if (clamped === pCount) return;
    setConfig((prev) => resizeSystemConfig(prev, clamped, prev.resourceNames.length));
    setNeedNotice(null);
    clearSimulation();
  };

  const handleResourceCountChange = (nextCount: number) => {
    const clamped = Math.max(MIN_RESOURCES, Math.min(MAX_RESOURCES, nextCount));
    if (clamped === rCount) return;
    setConfig((prev) => resizeSystemConfig(prev, prev.processNames.length, clamped));
    setNeedNotice(null);
    clearSimulation();
  };

  const handleLoadSampleData = () => {
    setConfig({
      ...SAMPLE_CONFIG,
      processNames: [...SAMPLE_CONFIG.processNames],
      resourceNames: [...SAMPLE_CONFIG.resourceNames],
      allocation: SAMPLE_CONFIG.allocation.map((r) => [...r]),
      max: SAMPLE_CONFIG.max.map((r) => [...r]),
      available: [...SAMPLE_CONFIG.available],
    });
    setNeedNotice('Loaded the standard 5-process, 3-resource sample dataset.');
    clearSimulation();
  };

  const handleLoadUnsafeData = () => {
    setConfig({
      ...UNSAFE_SAMPLE_CONFIG,
      processNames: [...UNSAFE_SAMPLE_CONFIG.processNames],
      resourceNames: [...UNSAFE_SAMPLE_CONFIG.resourceNames],
      allocation: UNSAFE_SAMPLE_CONFIG.allocation.map((r) => [...r]),
      max: UNSAFE_SAMPLE_CONFIG.max.map((r) => [...r]),
      available: [...UNSAFE_SAMPLE_CONFIG.available],
    });
    setNeedNotice('Loaded the 2-process Unsafe State example (Available = [0, 0]).');
    clearSimulation();
  };

  const handleClearInputs = () => {
    setConfig(createDefaultConfig(pCount, rCount));
    setNeedNotice(null);
    clearSimulation();
  };

  const handleCalculateNeed = () => {
    if (!validation.valid) {
      setNeedNotice(null);
      return;
    }
    const p0 = config.processNames[0];
    const r0 = config.resourceNames[0];
    const max0 = config.max[0][0];
    const alloc0 = config.allocation[0][0];
    const need0 = validation.computedNeed[0][0];
    setNeedNotice(
      `Need calculated using Need = Maximum - Allocation (e.g., ${p0} Resource ${r0}: ${max0} - ${alloc0} = ${need0}).`
    );
  };

  const handleStartSimulation = () => {
    if (!validation.valid) return;
    const result = runBankerSafetyAlgorithm(config);
    setSimResult(result);
    setStepIndex(0);
  };

  const updateAllocation = (pIdx: number, rIdx: number, val: number) => {
    setConfig((prev) => ({
      ...prev,
      allocation: prev.allocation.map((row, i) =>
        i === pIdx ? row.map((c, j) => (j === rIdx ? val : c)) : row
      ),
    }));
    setNeedNotice(null);
    clearSimulation();
  };

  const updateMax = (pIdx: number, rIdx: number, val: number) => {
    setConfig((prev) => ({
      ...prev,
      max: prev.max.map((row, i) =>
        i === pIdx ? row.map((c, j) => (j === rIdx ? val : c)) : row
      ),
    }));
    setNeedNotice(null);
    clearSimulation();
  };

  const updateAvailable = (rIdx: number, val: number) => {
    setConfig((prev) => ({
      ...prev,
      available: prev.available.map((v, j) => (j === rIdx ? val : v)),
    }));
    clearSimulation();
  };

  const currentSnapshot = simResult ? simResult.steps[stepIndex] : null;
  const isFinalStep = simResult ? stepIndex === simResult.steps.length - 1 : false;

  return (
    <div className="space-y-6">
      {/* Page Title & Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Banker&apos;s Algorithm Simulation
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Configure matrices, inspect Need = Maximum − Allocation, and step through the safety
            check visually.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleLoadSampleData}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-2xs hover:bg-slate-50 transition-colors"
          >
            <FileSpreadsheet className="h-4 w-4 text-[#0A36FF]" />
            Load Sample Data
          </button>

          <button
            type="button"
            onClick={handleLoadUnsafeData}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-2xs hover:bg-slate-50 transition-colors"
          >
            <ShieldAlert className="h-4 w-4 text-red-500" />
            Load Unsafe Sample
          </button>

          <button
            type="button"
            onClick={handleCalculateNeed}
            disabled={!validation.valid}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-2xs hover:bg-slate-50 disabled:opacity-40 transition-colors"
          >
            <Calculator className="h-4 w-4 text-[#0A36FF]" />
            Calculate Need
          </button>

          <button
            type="button"
            onClick={handleClearInputs}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-2xs hover:bg-slate-50 transition-colors"
          >
            <RotateCcw className="h-3.5 w-3.5 text-slate-500" />
            Clear Matrices
          </button>

          <button
            type="button"
            onClick={handleStartSimulation}
            disabled={!validation.valid}
            className="inline-flex items-center gap-2 rounded-xl bg-[#0A36FF] px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-blue-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          >
            <Play className="h-3.5 w-3.5" />
            Start Simulation
          </button>
        </div>
      </div>

      {/* System Configuration Bar */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div>
            <label
              htmlFor="num-processes"
              className="block text-xs font-semibold text-slate-600 mb-1.5"
            >
              Number of Processes ({MIN_PROCESSES}–{MAX_PROCESSES})
            </label>
            <input
              ref={processInputRef}
              id="num-processes"
              type="number"
              min={MIN_PROCESSES}
              max={MAX_PROCESSES}
              value={pCount}
              onChange={(e) => {
                const n = parseInt(e.target.value, 10);
                if (!Number.isNaN(n)) handleProcessCountChange(n);
              }}
              className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3 py-2 font-mono text-sm text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-blue-100"
            />
          </div>

          <div>
            <label
              htmlFor="num-resources"
              className="block text-xs font-semibold text-slate-600 mb-1.5"
            >
              Number of Resource Types ({MIN_RESOURCES}–{MAX_RESOURCES})
            </label>
            <input
              ref={resourceInputRef}
              id="num-resources"
              type="number"
              min={MIN_RESOURCES}
              max={MAX_RESOURCES}
              value={rCount}
              onChange={(e) => {
                const n = parseInt(e.target.value, 10);
                if (!Number.isNaN(n)) handleResourceCountChange(n);
              }}
              className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3 py-2 font-mono text-sm text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-blue-100"
            />
          </div>

          <div>
            <span className="block text-xs font-semibold text-slate-600 mb-1.5">
              Available Resources
            </span>
            <div className="flex flex-wrap gap-2">
              {config.resourceNames.map((rName, j) => {
                const val = config.available[j];
                const err = validation.errors.find(
                  (e) => e.scope === 'available' && e.resourceIndex === j
                );
                return (
                  <div
                    key={`av-${j}`}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50/60 px-2.5 py-1"
                  >
                    <label
                      htmlFor={`avail-input-${j}`}
                      className="text-xs font-mono font-semibold text-slate-600"
                    >
                      {rName}
                    </label>
                    <input
                      id={`avail-input-${j}`}
                      type="number"
                      min={0}
                      step={1}
                      value={Number.isNaN(val) || val === undefined ? '' : val}
                      onChange={(e) => {
                        const raw = e.target.value;
                        updateAvailable(j, raw.trim() === '' ? NaN : Number(raw));
                      }}
                      aria-label={`Available ${rName}`}
                      className={`h-7 w-12 rounded-lg border text-center font-mono text-sm focus:outline-hidden ${
                        err
                          ? 'border-red-400 bg-red-50 text-red-700'
                          : 'border-slate-200 bg-white text-slate-900 focus:border-blue-600'
                      }`}
                    />
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Three Separate Data Tables */}
      <section className="space-y-4">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <MatrixTable
            title="Allocation Matrix"
            subtitle="Currently allocated resources"
            processNames={config.processNames}
            resourceNames={config.resourceNames}
            matrix={config.allocation}
            errors={validation.errors}
            errorScope="allocation"
            onCellChange={updateAllocation}
          />

          <MatrixTable
            title="Maximum Matrix"
            subtitle="Maximum resource demand"
            processNames={config.processNames}
            resourceNames={config.resourceNames}
            matrix={config.max}
            errors={validation.errors}
            errorScope="max"
            onCellChange={updateMax}
          />

          <MatrixTable
            title="Need Matrix"
            subtitle="Need = Maximum − Allocation"
            processNames={config.processNames}
            resourceNames={config.resourceNames}
            matrix={validation.computedNeed}
            readOnly
          />
        </div>

        {/* Formula Explanation Card */}
        <div className="rounded-2xl border border-slate-200 bg-white px-5 py-3.5 shadow-2xs text-xs text-slate-600 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <strong className="text-slate-900">Example:</strong> Maximum = 7, Allocation = 0 →{' '}
            <code className="font-mono font-semibold text-[#0A36FF]">Need = 7 - 0 = 7</code>
          </div>
          {needNotice && (
            <div className="font-medium text-[#0A36FF] flex items-center gap-1.5">
              <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
              {needNotice}
            </div>
          )}
        </div>

        {/* Validation Alerts */}
        {!validation.valid && (
          <div
            role="alert"
            className="rounded-2xl border border-red-200 bg-red-50 p-4 space-y-1.5"
          >
            <div className="flex items-center gap-2 text-sm font-semibold text-red-700">
              <AlertCircle className="h-4 w-4 shrink-0" />
              Please fix the following input issue{validation.errors.length > 1 ? 's' : ''}:
            </div>
            <ul className="list-disc pl-5 text-xs text-red-700 space-y-0.5">
              {validation.errors.map((err) => (
                <li key={err.id}>{err.message}</li>
              ))}
            </ul>
          </div>
        )}
      </section>

      {/* Simulation & Flowchart Section */}
      {simResult && currentSnapshot && (
        <section ref={simulationSectionRef} className="space-y-5">
          {/* Controls Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-5 py-3.5 shadow-xs">
            <div className="flex items-center gap-3">
              <span className="rounded-lg bg-blue-50 border border-blue-200 px-2.5 py-1 font-mono text-xs font-bold text-[#0A36FF]">
                Step {stepIndex + 1} of {simResult.steps.length}
              </span>
              <span className="text-xs text-slate-500 hidden sm:inline">
                {currentSnapshot.explanation.title}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setStepIndex((i) => Math.max(0, i - 1))}
                disabled={stepIndex === 0}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40 transition-colors"
              >
                <ChevronLeft className="h-4 w-4" />
                Previous Step
              </button>

              <button
                type="button"
                onClick={() =>
                  setStepIndex((i) => Math.min(simResult.steps.length - 1, i + 1))
                }
                disabled={isFinalStep}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#0A36FF] px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-40 transition-colors"
              >
                Next Step
                <ChevronRight className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={() => setStepIndex(0)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset
              </button>
            </div>
          </div>

          {/* Visual Flowchart + Step Breakdown */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            <div className="lg:col-span-7">
              <ProcessFlowDiagram
                processNames={config.processNames}
                resourceNames={config.resourceNames}
                snapshot={currentSnapshot}
                allSteps={simResult.steps}
                currentStepIndex={stepIndex}
                onJumpToStep={(idx) => setStepIndex(idx)}
              />
            </div>

            <div className="lg:col-span-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <h3 className="text-sm font-bold text-slate-900">
                  {currentSnapshot.explanation.title}
                </h3>
                <span className="font-mono text-xs font-semibold text-[#0A36FF]">
                  Work = {formatVector(currentSnapshot.work)}
                </span>
              </div>

              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                {currentSnapshot.explanation.summary}
              </p>

              {currentSnapshot.currentProcessIndex !== null && (
                <div className="grid grid-cols-2 gap-2.5 text-xs">
                  <div className="rounded-xl border border-slate-100 bg-slate-50 p-3">
                    <span className="text-slate-500 block">Process</span>
                    <span className="font-mono text-sm font-bold text-slate-900">
                      {config.processNames[currentSnapshot.currentProcessIndex]}
                    </span>
                  </div>
                  <div className="rounded-xl border border-slate-100 bg-slate-50 p-3">
                    <span className="text-slate-500 block">Need</span>
                    <span className="font-mono text-sm font-bold text-[#0A36FF]">
                      {formatVector(simResult.needMatrix[currentSnapshot.currentProcessIndex])}
                    </span>
                  </div>
                  <div className="rounded-xl border border-slate-100 bg-slate-50 p-3">
                    <span className="text-slate-500 block">Available / Work</span>
                    <span className="font-mono text-sm font-bold text-slate-900">
                      {formatVector(currentSnapshot.previousWork)}
                    </span>
                  </div>
                  <div className="rounded-xl border border-slate-100 bg-slate-50 p-3">
                    <span className="text-slate-500 block">Can Execute?</span>
                    <span
                      className={`font-semibold text-sm ${
                        currentSnapshot.phase === 'cannot_execute'
                          ? 'text-red-600'
                          : 'text-emerald-600'
                      }`}
                    >
                      {currentSnapshot.phase === 'cannot_execute' ? 'No (Wait)' : 'Yes'}
                    </span>
                  </div>
                </div>
              )}

              {currentSnapshot.explanation.comparisons.length > 0 && (
                <div className="space-y-1.5">
                  {currentSnapshot.explanation.comparisons.map((cmp) => (
                    <div
                      key={`cmp-${cmp.resourceIndex}`}
                      className={`flex items-center justify-between rounded-xl border px-3 py-2 font-mono text-xs ${
                        cmp.satisfied
                          ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                          : 'border-red-200 bg-red-50 text-red-800'
                      }`}
                    >
                      <span>
                        {cmp.resourceName}: {cmp.need} &lt;= {cmp.work}
                      </span>
                      <span className="inline-flex items-center gap-1 font-sans font-semibold">
                        {cmp.satisfied ? (
                          <>
                            <CheckCircle2 className="h-3.5 w-3.5" /> Yes
                          </>
                        ) : (
                          <>
                            <XCircle className="h-3.5 w-3.5" /> No
                          </>
                        )}
                      </span>
                    </div>
                  ))}
                </div>
              )}

              {currentSnapshot.explanation.oldWork &&
                currentSnapshot.explanation.releasedAllocation &&
                currentSnapshot.explanation.newWork && (
                  <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs space-y-1">
                    <div className="font-semibold text-emerald-900">
                      Resources Released &amp; Updated Work:
                    </div>
                    <div className="font-mono text-emerald-800">
                      {formatVector(currentSnapshot.explanation.oldWork)} +{' '}
                      {formatVector(currentSnapshot.explanation.releasedAllocation)} ={' '}
                      <strong>{formatVector(currentSnapshot.explanation.newWork)}</strong>
                    </div>
                  </div>
                )}

              <div className="pt-2 border-t border-slate-100 text-xs text-slate-600 flex flex-wrap items-center gap-2">
                <span className="font-semibold text-slate-700">Safe Sequence:</span>
                {currentSnapshot.safeSequence.length === 0 ? (
                  <span className="italic text-slate-400">None yet</span>
                ) : (
                  <span className="font-mono font-semibold text-[#0A36FF]">
                    {currentSnapshot.safeSequence
                      .map((idx) => config.processNames[idx])
                      .join(' → ')}
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Final Result Banner */}
          {isFinalStep && (
            <div
              className={`rounded-2xl border p-6 shadow-xs ${
                simResult.isSafe
                  ? 'border-emerald-300 bg-emerald-50'
                  : 'border-red-300 bg-red-50'
              }`}
            >
              <div className="flex items-start gap-3.5">
                <div
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                    simResult.isSafe
                      ? 'bg-emerald-100 text-emerald-700'
                      : 'bg-red-100 text-red-700'
                  }`}
                >
                  {simResult.isSafe ? (
                    <ShieldCheck className="h-6 w-6" />
                  ) : (
                    <ShieldAlert className="h-6 w-6" />
                  )}
                </div>

                <div className="space-y-1.5">
                  <span
                    className={`inline-block rounded-md px-2.5 py-0.5 text-xs font-bold tracking-wide ${
                      simResult.isSafe
                        ? 'bg-emerald-600 text-white'
                        : 'bg-red-600 text-white'
                    }`}
                  >
                    {simResult.isSafe ? 'SAFE STATE' : 'UNSAFE STATE'}
                  </span>

                  {simResult.isSafe ? (
                    <>
                      <p className="text-sm text-emerald-900">
                        All {config.processNames.length} processes completed safely! Valid safe
                        sequence:{' '}
                        <strong className="font-mono">
                          {simResult.safeSequenceNames.join(' → ')}
                        </strong>
                      </p>
                      <p className="text-xs text-emerald-800">
                        Completed processes: {simResult.safeSequenceNames.join(', ')}.
                      </p>
                    </>
                  ) : (
                    <>
                      <p className="text-sm text-red-900">
                        No safe sequence exists. Unfinished process
                        {simResult.unfinishedProcessNames.length > 1 ? 'es' : ''}:{' '}
                        <strong className="font-mono">
                          {simResult.unfinishedProcessNames.join(', ')}
                        </strong>
                        .
                      </p>
                      <p className="text-xs text-red-800">
                        With Available / Work ={' '}
                        <code className="font-mono font-semibold">
                          {formatVector(simResult.finalWork)}
                        </code>
                        , none of the remaining processes satisfy{' '}
                        <code className="font-mono">Need &lt;= Work</code> for all resource types.
                      </p>
                    </>
                  )}
                </div>
              </div>
            </div>
          )}
        </section>
      )}
    </div>
  );
};
