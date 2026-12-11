import React from 'react';
import { ArrowRight, CheckCircle2, Info, XCircle } from 'lucide-react';
import { formatVector } from '../../algorithms/bankerSafety';
import { SimulationStepSnapshot, SystemConfig } from '../../algorithms/simulationTypes';

interface StepExplanationPanelProps {
  config: SystemConfig;
  needMatrix: number[][];
  snapshot: SimulationStepSnapshot;
}

export const StepExplanationPanel: React.FC<StepExplanationPanelProps> = ({
  config,
  needMatrix,
  snapshot,
}) => {
  const { explanation, currentProcessIndex, work, finish } = snapshot;
  const pName =
    currentProcessIndex !== null ? config.processNames[currentProcessIndex] : null;
  const pNeed =
    currentProcessIndex !== null ? needMatrix[currentProcessIndex] : null;
  const pAlloc =
    currentProcessIndex !== null ? config.allocation[currentProcessIndex] : null;

  return (
    <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1424] p-5 shadow-xs space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 dark:border-slate-800 pb-3">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-blue-600 dark:text-blue-400">
            Step {snapshot.stepIndex} Reasoning
          </span>
          <h3 className="text-base font-bold text-slate-900 dark:text-white mt-0.5">
            {explanation.title}
          </h3>
        </div>
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 px-3 py-1.5 text-xs font-mono">
          <span className="text-slate-500 dark:text-slate-400">Work = </span>
          <span className="font-bold text-emerald-600 dark:text-emerald-400">
            {formatVector(work)}
          </span>
        </div>
      </div>

      {/* Main Beginner-Friendly Explanation */}
      <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
        {explanation.summary}
      </p>

      {/* Selected Process Snapshot */}
      {pName && pNeed && pAlloc && currentProcessIndex !== null && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 p-2.5">
            <span className="text-slate-500 dark:text-slate-400 block">Process</span>
            <span className="font-mono font-bold text-slate-900 dark:text-white">{pName}</span>
          </div>
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 p-2.5">
            <span className="text-slate-500 dark:text-slate-400 block">Need</span>
            <span className="font-mono font-bold text-emerald-500">{formatVector(pNeed)}</span>
          </div>
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 p-2.5">
            <span className="text-slate-500 dark:text-slate-400 block">Allocation</span>
            <span className="font-mono font-bold text-blue-500">{formatVector(pAlloc)}</span>
          </div>
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 p-2.5">
            <span className="text-slate-500 dark:text-slate-400 block">Finish[{pName}]</span>
            <span className="font-mono font-bold text-violet-500">
              {finish[currentProcessIndex] ? 'true' : 'false'}
            </span>
          </div>
        </div>
      )}

      {/* Element-wise Need <= Work comparison */}
      {explanation.comparisons.length > 0 && (
        <div className="space-y-2">
          <div className="text-xs font-semibold text-slate-600 dark:text-slate-300">
            Element-wise Check (Need &lt;= Work):
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            {explanation.comparisons.map((cmp) => (
              <div
                key={`cmp-${cmp.resourceIndex}`}
                className={`flex items-center justify-between rounded-xl border px-3 py-2 text-xs font-mono ${
                  cmp.satisfied
                    ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                    : 'border-red-500/30 bg-red-500/10 text-red-700 dark:text-red-300'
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
        </div>
      )}

      {/* Resource Release Arithmetic */}
      {explanation.oldWork && explanation.releasedAllocation && explanation.newWork && (
        <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3.5 space-y-1.5">
          <div className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
            New Work = Old Work + {pName} Allocation
          </div>
          <div className="flex flex-wrap items-center gap-2 font-mono text-xs text-slate-800 dark:text-slate-100">
            <span>{formatVector(explanation.oldWork)}</span>
            <span>+</span>
            <span className="text-blue-500 font-semibold">
              {formatVector(explanation.releasedAllocation)}
            </span>
            <ArrowRight className="h-3.5 w-3.5 text-emerald-500" />
            <span className="font-bold text-emerald-600 dark:text-emerald-400">
              {formatVector(explanation.newWork)}
            </span>
          </div>
        </div>
      )}

      {/* Detailed Trace Lines */}
      <ul className="space-y-1 text-xs text-slate-600 dark:text-slate-400 list-disc pl-4">
        {explanation.detailLines.map((line, idx) => (
          <li key={`dline-${idx}`} className="leading-relaxed">
            {line}
          </li>
        ))}
      </ul>

      {/* Finish Array */}
      <div className="pt-2 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center gap-2 text-xs">
        <span className="font-semibold text-slate-500 dark:text-slate-400">Finish Array:</span>
        {config.processNames.map((name, i) => (
          <span
            key={`fin-${i}`}
            className={`rounded-md px-2 py-0.5 font-mono text-[11px] font-semibold border ${
              finish[i]
                ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                : 'border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800/70 text-slate-500 dark:text-slate-400'
            }`}
          >
            {name}:{finish[i] ? 'T' : 'F'}
          </span>
        ))}
      </div>

      {explanation.note && (
        <div className="rounded-xl border border-blue-500/20 bg-blue-500/5 px-3 py-2 flex items-start gap-2 text-xs text-blue-600 dark:text-blue-300">
          <Info className="h-4 w-4 shrink-0 mt-0.5" />
          <span>{explanation.note}</span>
        </div>
      )}
    </div>
  );
};
