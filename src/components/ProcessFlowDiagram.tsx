import React, { useState } from 'react';
import { ArrowDown, ArrowRight, Check, GitBranch, ListOrdered } from 'lucide-react';
import { formatVector } from '../algorithms/bankerSafety';
import { SimulationStepSnapshot } from '../algorithms/simulationTypes';

interface ProcessFlowDiagramProps {
  processNames: string[];
  resourceNames: string[];
  snapshot: SimulationStepSnapshot;
  allSteps: SimulationStepSnapshot[];
  currentStepIndex: number;
  onJumpToStep?: (stepIdx: number) => void;
}

export const ProcessFlowDiagram: React.FC<ProcessFlowDiagramProps> = ({
  processNames,
  resourceNames,
  snapshot,
  allSteps,
  currentStepIndex,
  onJumpToStep,
}) => {
  const [view, setView] = useState<'flowchart' | 'trace'>('flowchart');

  return (
    <div className="rounded-2xl border border-slate-200 bg-white shadow-xs overflow-hidden">
      {/* Header matching bottom-right inspiration card */}
      <div className="border-b border-slate-100 px-5 py-3.5 flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5">
          <button
            type="button"
            onClick={() => setView('flowchart')}
            className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1 text-xs font-semibold transition-colors ${
              view === 'flowchart'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <GitBranch className="h-3.5 w-3.5 text-blue-600" />
            Visual Flowchart
          </button>
          <button
            type="button"
            onClick={() => setView('trace')}
            className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1 text-xs font-semibold transition-colors ${
              view === 'trace'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <ListOrdered className="h-3.5 w-3.5 text-blue-600" />
            Execution Trace
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-blue-600" />
            Checking / Executing
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-600" />
            Completed
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-slate-300" />
            Waiting
          </span>
        </div>
      </div>

      {/* Canvas Area */}
      <div className="p-5 bg-[#F4F7F6]/70 space-y-4">
        {view === 'flowchart' ? (
          <>
            {/* Horizontal Rounded Process Chain: P0 -> P1 -> P2 -> P3 -> P4 */}
            <div className="flex flex-wrap items-center justify-center gap-2 rounded-xl border border-slate-200/80 bg-white p-5 shadow-2xs">
              {processNames.map((pName, idx) => {
                const isCompleted = snapshot.finish[idx];
                const isCurrent = snapshot.currentProcessIndex === idx;
                const isUnable = snapshot.processStatuses[idx] === 'unable';

                let boxClasses = 'border-slate-300 bg-white text-slate-700';
                let subText = 'Waiting';

                if (isCurrent && snapshot.phase !== 'execute_process') {
                  if (isUnable) {
                    boxClasses = 'border-red-400 bg-red-50 text-red-700 ring-2 ring-red-100';
                    subText = 'Wait';
                  } else {
                    boxClasses = 'border-blue-600 bg-blue-50 text-blue-700 ring-2 ring-blue-100';
                    subText = 'Checking';
                  }
                } else if (isCompleted) {
                  if (isCurrent && snapshot.phase === 'execute_process') {
                    boxClasses = 'border-blue-600 bg-blue-600 text-white shadow-sm';
                    subText = 'Executing';
                  } else {
                    boxClasses = 'border-emerald-500 bg-emerald-50 text-emerald-700';
                    subText = 'Completed';
                  }
                } else if (isUnable) {
                  boxClasses = 'border-red-300 bg-red-50/60 text-red-700';
                  subText = 'Blocked';
                }

                return (
                  <React.Fragment key={`pbox-${idx}`}>
                    <div
                      className={`flex flex-col items-center rounded-xl border px-4 py-2.5 min-w-20 transition-all duration-200 ${boxClasses}`}
                    >
                      <div className="flex items-center gap-1 font-mono text-sm font-bold">
                        {isCompleted && !(isCurrent && snapshot.phase === 'execute_process') && (
                          <Check className="h-3.5 w-3.5 text-emerald-600" />
                        )}
                        <span>{pName}</span>
                      </div>
                      <span className="text-[10px] font-medium opacity-80 mt-0.5">{subText}</span>
                    </div>
                    {idx < processNames.length - 1 && (
                      <ArrowRight className="h-4 w-4 text-slate-400 shrink-0" />
                    )}
                  </React.Fragment>
                );
              })}
            </div>

            {/* Vertical Flowchart Snapshot of Current Decision */}
            <div className="flex flex-col items-center gap-2 py-2">
              <div className="rounded-full border border-slate-300 bg-white px-4 py-1 text-xs font-semibold text-slate-700 shadow-2xs">
                Work = {formatVector(snapshot.previousWork)}
              </div>
              <ArrowDown className="h-3.5 w-3.5 text-slate-400" />
              <div className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-medium text-slate-800 shadow-2xs text-center max-w-md">
                {snapshot.explanation.title}
              </div>
              <ArrowDown className="h-3.5 w-3.5 text-slate-400" />
              <div className="rounded-full border border-blue-200 bg-blue-50 px-4 py-1 text-xs font-mono font-semibold text-blue-700 shadow-2xs">
                Updated Available / Work = {formatVector(snapshot.work)}
              </div>
            </div>
          </>
        ) : (
          <div className="max-h-64 overflow-y-auto rounded-xl border border-slate-200 bg-white divide-y divide-slate-100">
            {allSteps.slice(0, currentStepIndex + 1).map((step) => (
              <button
                key={`trace-${step.stepIndex}`}
                type="button"
                onClick={() => onJumpToStep?.(step.stepIndex)}
                className={`w-full text-left px-4 py-2.5 text-xs flex items-center justify-between gap-3 hover:bg-blue-50/50 transition-colors ${
                  step.stepIndex === currentStepIndex ? 'bg-blue-50/70' : ''
                }`}
              >
                <div className="min-w-0">
                  <span className="font-mono font-semibold text-blue-700 mr-2">
                    S{step.stepIndex + 1}
                  </span>
                  <span className="font-medium text-slate-800">{step.explanation.title}</span>
                </div>
                <span className="font-mono text-slate-500 shrink-0">
                  Work {formatVector(step.work)}
                </span>
              </button>
            ))}
          </div>
        )}

        {/* Live Resource Availability Pills */}
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs">
          <span className="font-semibold text-slate-600">
            Available / Work Resources:
          </span>
          <div className="flex flex-wrap items-center gap-2">
            {resourceNames.map((rName, j) => (
              <span
                key={`work-pill-${j}`}
                className="rounded-md border border-blue-200 bg-blue-50 px-2.5 py-0.5 font-mono font-semibold text-blue-700"
              >
                {rName}: {snapshot.work[j]}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
