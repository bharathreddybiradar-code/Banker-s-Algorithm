import React, { useMemo, useState } from 'react';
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
import { SAMPLE_CONFIG } from '../data/sampleData';

export const SimulationPage: React.FC = () => {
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
    <div className="space-y-8 py-4">
      {/* Page Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Banker&apos;s Algorithm Simulation
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Configure your processes and resources, inspect the Need matrix, and step through the
            Safety Algorithm.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleLoadSampleData}
            className="inline-flex items-center gap-2 rounded-lg border border-blue-200 bg-blue-50 px-3.5 py-2 text-xs font-semibold text-blue-700 hover:bg-blue-100 transition-colors"
          >
            <FileSpreadsheet className="h-4 w-4" />
            Load Sample Data
          </button>

          <button
            type="button"
            onClick={handleClearInputs}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Clear Matrices
          </button>
        </div>
      </div>

      {/* Section 3: Input Section */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs space-y-5">
        <h2 className="text-base font-semibold text-slate-900">1. System Configuration</h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div>
            <label
              htmlFor="num-processes"
              className="block text-xs font-semibold text-slate-700 mb-1.5"
            >
              Number of Processes ({MIN_PROCESSES}–{MAX_PROCESSES})
            </label>
            <input
              id="num-processes"
              type="number"
              min={MIN_PROCESSES}
              max={MAX_PROCESSES}
              value={pCount}
              onChange={(e) => {
                const n = parseInt(e.target.value, 10);
                if (!Number.isNaN(n)) handleProcessCountChange(n);
              }}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm text-slate-900 focus:border-blue-500 focus:outline-hidden focus:ring-2 focus:ring-blue-100"
            />
          </div>

          <div>
            <label
              htmlFor="num-resources"
              className="block text-xs font-semibold text-slate-700 mb-1.5"
            >
              Number of Resource Types ({MIN_RESOURCES}–{MAX_RESOURCES})
            </label>
            <input
              id="num-resources"
              type="number"
              min={MIN_RESOURCES}
              max={MAX_RESOURCES}
              value={rCount}
              onChange={(e) => {
                const n = parseInt(e.target.value, 10);
                if (!Number.isNaN(n)) handleResourceCountChange(n);
              }}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm text-slate-900 focus:border-blue-500 focus:outline-hidden focus:ring-2 focus:ring-blue-100"
            />
          </div>

          <div>
            <span className="block text-xs font-semibold text-slate-700 mb-1.5">
              Available Resources
            </span>
            <div className="flex flex-wrap gap-2">
              {config.resourceNames.map((rName, j) => {
                const val = config.available[j];
                const err = validation.errors.find(
                  (e) => e.scope === 'available' && e.resourceIndex === j
                );
                return (
                  <div key={`av-${j}`} className="flex items-center gap-1">
                    <label
                      htmlFor={`avail-input-${j}`}
                      className="text-xs font-mono font-semibold text-slate-600"
                    >
                      {rName}:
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
                      className={`h-9 w-14 rounded-lg border text-center font-mono text-sm focus:outline-hidden ${
                        err
                          ? 'border-red-400 bg-red-50 text-red-700'
                          : 'border-slate-300 bg-white text-slate-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-100'
                      }`}
                    />
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Section 4: Allocation, Maximum, and Need Matrices */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              2. Allocation, Maximum &amp; Need Matrices
            </h2>
            <p className="text-xs text-slate-500">
              Formula: <code className="font-mono font-semibold text-blue-700">Need = Maximum - Allocation</code>
            </p>
          </div>

          <button
            type="button"
            onClick={handleCalculateNeed}
            disabled={!validation.valid}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40 transition-colors self-start sm:self-auto"
          >
            <Calculator className="h-4 w-4 text-blue-600" />
            Calculate Need
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <MatrixTable
            title="Allocation Matrix"
            subtitle="Currently allocated resources per process"
            processNames={config.processNames}
            resourceNames={config.resourceNames}
            matrix={config.allocation}
            errors={validation.errors}
            errorScope="allocation"
            onCellChange={updateAllocation}
          />

          <MatrixTable
            title="Maximum Matrix"
            subtitle="Maximum resource demand per process"
            processNames={config.processNames}
            resourceNames={config.resourceNames}
            matrix={config.max}
            errors={validation.errors}
            errorScope="max"
            onCellChange={updateMax}
          />

          <MatrixTable
            title="Need Matrix"
            subtitle="Remaining Need = Maximum − Allocation"
            processNames={config.processNames}
            resourceNames={config.resourceNames}
            matrix={validation.computedNeed}
            readOnly
          />
        </div>

        {/* Simple Need Calculation Explanation */}
        <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 text-xs text-slate-700 space-y-1">
          <div className="font-semibold text-slate-900">
            How Need is Calculated (Example):
          </div>
          <p>
            If a process has <strong>Maximum = 7</strong> and <strong>Allocation = 0</strong>, then{' '}
            <code className="font-mono font-semibold text-blue-700">Need = 7 - 0 = 7</code>. This
            means the process still needs 7 more instances to finish.
          </p>
          {needNotice && (
            <p className="pt-1 font-medium text-blue-700 flex items-center gap-1.5">
              <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
              {needNotice}
            </p>
          )}
        </div>

        {/* Validation Alerts */}
        {!validation.valid && (
          <div
            role="alert"
            className="rounded-xl border border-red-200 bg-red-50 p-4 space-y-1.5"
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

      {/* Section 5: Simulation Section */}
      <section className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              3. Safety Algorithm Simulation
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Run Banker&apos;s Safety Algorithm to step through each process evaluation and verify
              whether the system is safe.
            </p>
          </div>

          <button
            type="button"
            onClick={handleStartSimulation}
            disabled={!validation.valid}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-2.5 text-sm font-semibold text-white shadow-xs hover:bg-blue-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          >
            <Play className="h-4 w-4" />
            Start Simulation
          </button>
        </div>

        {simResult && currentSnapshot && (
          <div className="space-y-5">
            {/* Simple Controls */}
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-5 py-3.5 shadow-xs">
              <div className="text-sm font-semibold text-slate-900">
                Step {stepIndex + 1} of {simResult.steps.length}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setStepIndex((i) => Math.max(0, i - 1))}
                  disabled={stepIndex === 0}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40 transition-colors"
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
                  className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-40 transition-colors"
                >
                  Next Step
                  <ChevronRight className="h-4 w-4" />
                </button>

                <button
                  type="button"
                  onClick={() => setStepIndex(0)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Reset
                </button>
              </div>
            </div>

            {/* Section 7: Simple Visual Representation */}
            <ProcessFlowDiagram
              processNames={config.processNames}
              resourceNames={config.resourceNames}
              snapshot={currentSnapshot}
            />

            {/* Step Breakdown Card */}
            <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                <h3 className="text-base font-semibold text-slate-900">
                  {currentSnapshot.explanation.title}
                </h3>
                <span className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 font-mono text-xs font-semibold text-slate-700">
                  Work = {formatVector(currentSnapshot.work)}
                </span>
              </div>

              <p className="text-sm text-slate-700 leading-relaxed">
                {currentSnapshot.explanation.summary}
              </p>

              {/* Process Details Grid */}
              {currentSnapshot.currentProcessIndex !== null && (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                  <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
                    <span className="text-slate-500 block">Process Checked</span>
                    <span className="font-mono text-sm font-bold text-slate-900">
                      {config.processNames[currentSnapshot.currentProcessIndex]}
                    </span>
                  </div>
                  <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
                    <span className="text-slate-500 block">Process Need</span>
                    <span className="font-mono text-sm font-bold text-blue-700">
                      {formatVector(simResult.needMatrix[currentSnapshot.currentProcessIndex])}
                    </span>
                  </div>
                  <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
                    <span className="text-slate-500 block">Available / Work</span>
                    <span className="font-mono text-sm font-bold text-slate-900">
                      {formatVector(currentSnapshot.previousWork)}
                    </span>
                  </div>
                  <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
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

              {/* Element-wise Need <= Work check */}
              {currentSnapshot.explanation.comparisons.length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {currentSnapshot.explanation.comparisons.map((cmp) => (
                    <div
                      key={`cmp-${cmp.resourceIndex}`}
                      className={`flex items-center justify-between rounded-lg border px-3 py-2 font-mono text-xs ${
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

              {/* Released Resources & Updated Work */}
              {currentSnapshot.explanation.oldWork &&
                currentSnapshot.explanation.releasedAllocation &&
                currentSnapshot.explanation.newWork && (
                  <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-3.5 text-xs space-y-1">
                    <div className="font-semibold text-emerald-900">
                      Resources Released &amp; Updated Available / Work:
                    </div>
                    <div className="font-mono text-emerald-800">
                      Old Work {formatVector(currentSnapshot.explanation.oldWork)} + Released{' '}
                      {formatVector(currentSnapshot.explanation.releasedAllocation)} = Updated Work{' '}
                      <strong>{formatVector(currentSnapshot.explanation.newWork)}</strong>
                    </div>
                  </div>
                )}

              {/* Safe Sequence Progress */}
              <div className="pt-2 border-t border-slate-100 text-xs text-slate-600 flex flex-wrap items-center gap-2">
                <span className="font-semibold text-slate-700">Safe Sequence so far:</span>
                {currentSnapshot.safeSequence.length === 0 ? (
                  <span className="italic text-slate-500">None yet</span>
                ) : (
                  <span className="font-mono font-semibold text-blue-700">
                    {currentSnapshot.safeSequence
                      .map((idx) => config.processNames[idx])
                      .join(' → ')}
                  </span>
                )}
              </div>
            </div>

            {/* Section 6: Final Result Section */}
            {isFinalStep && (
              <div
                className={`rounded-xl border p-6 shadow-xs ${
                  simResult.isSafe
                    ? 'border-emerald-300 bg-emerald-50'
                    : 'border-red-300 bg-red-50'
                }`}
              >
                <div className="flex items-start gap-3.5">
                  <div
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${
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
                          , none of the remaining processes have{' '}
                          <code className="font-mono">Need &lt;= Work</code> for all resource types.
                        </p>
                      </>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </section>
    </div>
  );
};
