import React from 'react';
import { ArrowRight, Check } from 'lucide-react';
import { SimulationStepSnapshot } from '../algorithms/simulationTypes';

interface ProcessFlowDiagramProps {
  processNames: string[];
  resourceNames: string[];
  snapshot: SimulationStepSnapshot;
}

export const ProcessFlowDiagram: React.FC<ProcessFlowDiagramProps> = ({
  processNames,
  resourceNames,
  snapshot,
}) => {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <h3 className="text-sm font-semibold text-slate-900">
          Process Execution Diagram
        </h3>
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

      {/* Rounded Boxes: P0 -> P1 -> P2 -> ... */}
      <div className="flex flex-wrap items-center gap-2 rounded-lg border border-slate-100 bg-slate-50/70 p-4">
        {processNames.map((pName, idx) => {
          const isCompleted = snapshot.finish[idx];
          const isCurrent = snapshot.currentProcessIndex === idx;
          const isUnable = snapshot.processStatuses[idx] === 'unable';

          let boxClasses =
            'border-slate-300 bg-white text-slate-700';
          if (isCurrent && snapshot.phase !== 'execute_process') {
            boxClasses = isUnable
              ? 'border-red-400 bg-red-50 text-red-700 ring-2 ring-red-100'
              : 'border-blue-500 bg-blue-50 text-blue-700 ring-2 ring-blue-100';
          } else if (isCompleted) {
            boxClasses =
              isCurrent && snapshot.phase === 'execute_process'
                ? 'border-blue-600 bg-blue-600 text-white shadow-xs'
                : 'border-emerald-500 bg-emerald-50 text-emerald-700';
          } else if (isUnable) {
            boxClasses = 'border-red-300 bg-red-50/70 text-red-700';
          }

          return (
            <React.Fragment key={`pbox-${idx}`}>
              <div
                className={`inline-flex items-center gap-1.5 rounded-xl border px-4 py-2 font-mono text-sm font-semibold transition-all duration-200 ${boxClasses}`}
              >
                {isCompleted && !(isCurrent && snapshot.phase === 'execute_process') && (
                  <Check className="h-3.5 w-3.5 text-emerald-600" />
                )}
                <span>{pName}</span>
              </div>
              {idx < processNames.length - 1 && (
                <ArrowRight className="h-4 w-4 text-slate-400 shrink-0" />
              )}
            </React.Fragment>
          );
        })}
      </div>

      {/* Resource Availability Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-1 text-xs">
        <span className="font-medium text-slate-600">
          Current Available / Work Resources:
        </span>
        <div className="flex flex-wrap items-center gap-2">
          {resourceNames.map((rName, j) => (
            <span
              key={`work-pill-${j}`}
              className="rounded-lg border border-blue-200 bg-blue-50 px-2.5 py-1 font-mono font-semibold text-blue-800"
            >
              {rName}: {snapshot.work[j]}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
};
