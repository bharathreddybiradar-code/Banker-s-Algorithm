import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  FlaskConical,
  GitPullRequest,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import { formatVector } from '../algorithms/bankerSafety';
import { evaluateResourceRequest } from '../algorithms/resourceRequest';
import { ResourceRequestEvaluation } from '../algorithms/simulationTypes';
import { useSimulator } from '../context/SimulatorContext';

export const ResourceRequestPage: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const {
    config,
    setConfig,
    validation,
    loadPreset,
    recordRequestEvaluation,
  } = useSimulator();

  const sampleFromState = (
    location.state as { sampleRequest?: { processIndex: number; vector: number[] } } | null
  )?.sampleRequest;

  const [selectedProcess, setSelectedProcess] = useState<number>(
    sampleFromState?.processIndex ?? 0
  );
  const [requestVec, setRequestVec] = useState<number[]>(() => {
    if (sampleFromState?.vector && sampleFromState.vector.length === config.resourceNames.length) {
      return [...sampleFromState.vector];
    }
    return new Array<number>(config.resourceNames.length).fill(0);
  });
  const [evaluation, setEvaluation] = useState<ResourceRequestEvaluation | null>(null);
  const [inputError, setInputError] = useState<string | null>(null);

  // Sync request vector length when resource count changes
  useEffect(() => {
    setRequestVec((prev) =>
      Array.from({ length: config.resourceNames.length }, (_, j) => prev[j] ?? 0)
    );
    if (selectedProcess >= config.processNames.length) {
      setSelectedProcess(0);
    }
  }, [config.processNames.length, config.resourceNames.length, selectedProcess]);

  useEffect(() => {
    if (sampleFromState) {
      setSelectedProcess(sampleFromState.processIndex);
      setRequestVec([...sampleFromState.vector]);
      setEvaluation(null);
    }
  }, [sampleFromState]);

  const handleEvaluate = () => {
    setInputError(null);
    if (!validation.valid) {
      setInputError('Base system configuration has validation errors. Fix matrices first.');
      return;
    }

    for (let j = 0; j < config.resourceNames.length; j++) {
      const val = requestVec[j];
      if (!Number.isInteger(val) || val < 0) {
        setInputError(
          `Request for Resource ${config.resourceNames[j]} must be a non-negative integer.`
        );
        return;
      }
    }

    try {
      const result = evaluateResourceRequest(config, selectedProcess, requestVec);
      setEvaluation(result);
      recordRequestEvaluation(result);

      if (result.status === 'GRANTED') {
        setConfig((prev) => ({
          ...prev,
          resourceInputMode: 'available',
          available: [...result.committedMatrices.available],
          allocation: result.committedMatrices.allocation.map((r) => [...r]),
        }));
      }
    } catch (err) {
      setInputError(err instanceof Error ? err.message : 'Failed to evaluate request.');
    }
  };

  const loadSampleGranted = () => {
    loadPreset('classic-safe');
    setSelectedProcess(1);
    setRequestVec([1, 0, 2]);
    setEvaluation(null);
    setInputError(null);
  };

  const loadSampleDenied = () => {
    loadPreset('classic-safe');
    setSelectedProcess(0);
    setRequestVec([0, 0, 2]);
    setEvaluation(null);
    setInputError(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-3 py-1 text-xs font-semibold text-cyan-600 dark:text-cyan-400">
            <GitPullRequest className="h-3.5 w-3.5" />
            Resource Request Lab
          </div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white mt-2">
            Banker&apos;s Resource Request Simulator
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            Test whether a live resource request can be safely granted, must wait, exceeds declared
            need, or causes an unsafe rollback.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={loadSampleGranted}
            className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/20"
          >
            <FlaskConical className="h-3.5 w-3.5" />
            Load Granted Example (P1: [1,0,2])
          </button>
          <button
            type="button"
            onClick={loadSampleDenied}
            className="inline-flex items-center gap-1.5 rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs font-semibold text-red-600 dark:text-red-400 hover:bg-red-500/20"
          >
            <FlaskConical className="h-3.5 w-3.5" />
            Load Unsafe Rollback (P0: [0,0,2])
          </button>
        </div>
      </div>

      {!validation.valid && (
        <div className="rounded-2xl border border-red-500/30 bg-red-500/10 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-sm text-red-600 dark:text-red-300">
            <AlertCircle className="h-5 w-5 shrink-0" />
            <span>Your active configuration has validation errors. Fix it before testing requests.</span>
          </div>
          <button
            type="button"
            onClick={() => navigate('/simulator', { state: { mode: 'configure' } })}
            className="rounded-xl bg-red-600 px-4 py-2 text-xs font-semibold text-white hover:bg-red-500 shrink-0"
          >
            Edit Matrices
          </button>
        </div>
      )}

      {/* Request Form + Current System Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1424] p-5 shadow-xs space-y-4">
          <h2 className="text-sm font-bold text-slate-900 dark:text-white">
            Submit New Resource Request
          </h2>

          <div>
            <label
              htmlFor="req-process-select"
              className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5"
            >
              Requesting Process
            </label>
            <select
              id="req-process-select"
              value={selectedProcess}
              onChange={(e) => setSelectedProcess(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 text-sm font-semibold focus:border-blue-500 focus:outline-hidden"
            >
              {config.processNames.map((name, idx) => (
                <option key={`req-p-${idx}`} value={idx}>
                  {name} (Alloc: [{config.allocation[idx].join(', ')}], Need: [
                  {validation.computedNeed[idx]?.join(', ') ?? ''}])
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <span className="block text-xs font-semibold text-slate-600 dark:text-slate-300">
              Request Vector
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {config.resourceNames.map((rName, j) => (
                <div
                  key={`req-r-${j}`}
                  className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 p-2.5"
                >
                  <label
                    htmlFor={`req-input-${j}`}
                    className="block text-[11px] font-mono font-semibold text-slate-500 dark:text-slate-400 mb-1"
                  >
                    Resource {rName}
                  </label>
                  <input
                    id={`req-input-${j}`}
                    type="number"
                    min={0}
                    step={1}
                    value={Number.isNaN(requestVec[j]) ? '' : (requestVec[j] ?? 0)}
                    onChange={(e) => {
                      const raw = e.target.value;
                      const parsed = raw.trim() === '' ? NaN : Number(raw);
                      setRequestVec((prev) => prev.map((v, idx) => (idx === j ? parsed : v)));
                    }}
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-1.5 font-mono text-sm font-semibold focus:border-blue-500 focus:outline-hidden"
                  />
                </div>
              ))}
            </div>
          </div>

          {inputError && (
            <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-500">
              {inputError}
            </div>
          )}

          <div className="flex items-center gap-2 pt-2">
            <button
              type="button"
              onClick={handleEvaluate}
              disabled={!validation.valid}
              className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 px-4 py-2.5 text-sm font-semibold text-white shadow-md hover:from-blue-500 hover:to-violet-500 disabled:opacity-40 transition-all"
            >
              <GitPullRequest className="h-4 w-4" />
              Evaluate Request
            </button>
            <button
              type="button"
              onClick={() => {
                setRequestVec(new Array(config.resourceNames.length).fill(0));
                setEvaluation(null);
                setInputError(null);
              }}
              className="rounded-xl border border-slate-300 dark:border-slate-700 p-2.5 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
              aria-label="Reset request vector"
              title="Reset request vector"
            >
              <RotateCcw className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Live State Snapshot Table */}
        <div className="lg:col-span-7 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1424] p-5 shadow-xs space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">
              Current Committed System State
            </h2>
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 px-3 py-1 text-xs font-mono">
              Available:{' '}
              <span className="font-bold text-emerald-500">
                {formatVector(validation.computedAvailable)}
              </span>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60">
                  <th className="px-3 py-2 text-left font-semibold text-slate-500">Process</th>
                  <th className="px-3 py-2 text-left font-semibold text-blue-500">Allocation</th>
                  <th className="px-3 py-2 text-left font-semibold text-violet-500">Maximum</th>
                  <th className="px-3 py-2 text-left font-semibold text-emerald-500">Need</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70 font-mono">
                {config.processNames.map((pName, i) => (
                  <tr
                    key={`cur-${i}`}
                    className={
                      i === selectedProcess
                        ? 'bg-blue-500/10'
                        : 'hover:bg-slate-50 dark:hover:bg-slate-900/40'
                    }
                  >
                    <td className="px-3 py-2 font-bold text-slate-900 dark:text-white">{pName}</td>
                    <td className="px-3 py-2">[{config.allocation[i].join(', ')}]</td>
                    <td className="px-3 py-2">[{config.max[i].join(', ')}]</td>
                    <td className="px-3 py-2 text-emerald-600 dark:text-emerald-400 font-semibold">
                      [{validation.computedNeed[i]?.join(', ') ?? ''}]
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Detailed Request Evaluation Result */}
      {evaluation && (
        <div className="space-y-6">
          {/* Outcome Banner */}
          <div
            className={`rounded-2xl border p-5 ${
              evaluation.status === 'GRANTED'
                ? 'border-emerald-500/40 bg-emerald-500/10'
                : evaluation.status === 'WAITING_INSUFFICIENT_AVAILABLE'
                  ? 'border-amber-500/40 bg-amber-500/10'
                  : 'border-red-500/40 bg-red-500/10'
            }`}
          >
            <div className="flex items-start gap-3.5">
              <div
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                  evaluation.status === 'GRANTED'
                    ? 'bg-emerald-500/20 text-emerald-500'
                    : evaluation.status === 'WAITING_INSUFFICIENT_AVAILABLE'
                      ? 'bg-amber-500/20 text-amber-500'
                      : 'bg-red-500/20 text-red-500'
                }`}
              >
                {evaluation.status === 'GRANTED' ? (
                  <ShieldCheck className="h-6 w-6" />
                ) : evaluation.status === 'WAITING_INSUFFICIENT_AVAILABLE' ? (
                  <Clock className="h-6 w-6" />
                ) : (
                  <ShieldAlert className="h-6 w-6" />
                )}
              </div>
              <div className="space-y-1">
                <h3
                  className={`text-base font-bold ${
                    evaluation.status === 'GRANTED'
                      ? 'text-emerald-700 dark:text-emerald-300'
                      : evaluation.status === 'WAITING_INSUFFICIENT_AVAILABLE'
                        ? 'text-amber-700 dark:text-amber-300'
                        : 'text-red-700 dark:text-red-300'
                  }`}
                >
                  {evaluation.title}
                </h3>
                <p className="text-sm text-slate-700 dark:text-slate-200">{evaluation.summary}</p>
                {evaluation.rolledBack && (
                  <p className="text-xs font-semibold text-red-600 dark:text-red-300 pt-1">
                    Rollback Complete: Original Allocation, Need, and Available matrices were
                    preserved without corruption.
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Condition Checks */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1424] p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                  Condition 1: Request &lt;= Need[{evaluation.processName}]
                </h4>
                {evaluation.condition1NeedCheck.passed ? (
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-500">
                    <CheckCircle2 className="h-4 w-4" /> Passed
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-red-500">
                    <XCircle className="h-4 w-4" /> Failed
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                {evaluation.condition1NeedCheck.explanation}
              </p>
              <div className="flex flex-wrap gap-2 font-mono text-xs">
                {evaluation.condition1NeedCheck.comparisons.map((c) => (
                  <span
                    key={`c1-${c.resourceName}`}
                    className={`rounded-lg border px-2.5 py-1 ${
                      c.passed
                        ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-500'
                        : 'border-red-500/30 bg-red-500/10 text-red-500'
                    }`}
                  >
                    {c.resourceName}: {c.requestVal} &lt;= {c.needVal}
                  </span>
                ))}
              </div>
            </div>

            {evaluation.condition2AvailableCheck && (
              <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1424] p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                    Condition 2: Request &lt;= Available
                  </h4>
                  {evaluation.condition2AvailableCheck.passed ? (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-500">
                      <CheckCircle2 className="h-4 w-4" /> Passed
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-500">
                      <Clock className="h-4 w-4" /> Wait
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  {evaluation.condition2AvailableCheck.explanation}
                </p>
                <div className="flex flex-wrap gap-2 font-mono text-xs">
                  {evaluation.condition2AvailableCheck.comparisons.map((c) => (
                    <span
                      key={`c2-${c.resourceName}`}
                      className={`rounded-lg border px-2.5 py-1 ${
                        c.passed
                          ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-500'
                          : 'border-amber-500/30 bg-amber-500/10 text-amber-500'
                      }`}
                    >
                      {c.resourceName}: {c.requestVal} &lt;= {c.availableVal}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Before vs After / Temporary Comparison */}
          {evaluation.temporaryMatrices && (
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1424] p-5 space-y-4">
              <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                Before Request vs. Temporary (Pretend) Allocation
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 font-mono text-xs">
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 p-4 space-y-2">
                  <div className="font-sans font-semibold text-slate-500 dark:text-slate-400">
                    Original State (Before Request)
                  </div>
                  <div>
                    Available:{' '}
                    <span className="font-bold">{formatVector(evaluation.beforeMatrices.available)}</span>
                  </div>
                  <div>
                    {evaluation.processName} Allocation:{' '}
                    <span className="font-bold">
                      {formatVector(evaluation.beforeMatrices.processAllocation)}
                    </span>
                  </div>
                  <div>
                    {evaluation.processName} Need:{' '}
                    <span className="font-bold">
                      {formatVector(evaluation.beforeMatrices.processNeed)}
                    </span>
                  </div>
                </div>

                <div className="rounded-xl border border-blue-500/30 bg-blue-500/10 p-4 space-y-2">
                  <div className="font-sans font-semibold text-blue-600 dark:text-blue-300">
                    Temporary State {evaluation.rolledBack ? '(Rolled Back)' : '(Committed)'}
                  </div>
                  <div>
                    Available&apos;:{' '}
                    <span className="font-bold text-blue-500">
                      {formatVector(evaluation.temporaryMatrices.available)}
                    </span>
                  </div>
                  <div>
                    {evaluation.processName} Allocation&apos;:{' '}
                    <span className="font-bold text-blue-500">
                      {formatVector(evaluation.temporaryMatrices.processAllocation)}
                    </span>
                  </div>
                  <div>
                    {evaluation.processName} Need&apos;:{' '}
                    <span className="font-bold text-blue-500">
                      {formatVector(evaluation.temporaryMatrices.processNeed)}
                    </span>
                  </div>
                </div>
              </div>

              {evaluation.safetyCheck && (
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 p-4 text-xs space-y-1">
                  <div className="font-semibold text-slate-900 dark:text-white">
                    Safety Algorithm Result on Temporary State:{' '}
                    <span
                      className={
                        evaluation.safetyCheck.isSafe ? 'text-emerald-500' : 'text-red-500'
                      }
                    >
                      {evaluation.safetyCheck.isSafe
                        ? `SAFE (${evaluation.safetyCheck.safeSequenceNames.join(' → ')})`
                        : `UNSAFE (Unfinished: ${evaluation.safetyCheck.unfinishedProcessNames.join(', ')})`}
                    </span>
                  </div>
                  <p className="text-slate-600 dark:text-slate-400">
                    {evaluation.safetyCheck.isSafe
                      ? 'Because a safe sequence exists after temporary allocation, the request is permanently committed. You can submit another consecutive request now.'
                      : 'Because no safe sequence exists in the temporary state, the allocation is unsafe and rolled back.'}
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
