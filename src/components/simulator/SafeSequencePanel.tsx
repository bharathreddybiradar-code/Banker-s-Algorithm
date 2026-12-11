import React from 'react';
import { motion } from 'framer-motion';
import { AlertTriangle, ArrowRight, CheckCircle2, Download, ShieldAlert, ShieldCheck } from 'lucide-react';
import { formatVector } from '../../algorithms/bankerSafety';
import { generateSimulationReportMarkdown } from '../../algorithms/simulationEngine';
import {
  SafetySimulationResult,
  SimulationStepSnapshot,
  SystemConfig,
} from '../../algorithms/simulationTypes';

interface SafeSequencePanelProps {
  config: SystemConfig;
  result: SafetySimulationResult;
  snapshot: SimulationStepSnapshot;
  isFinalStep: boolean;
}

export const SafeSequencePanel: React.FC<SafeSequencePanelProps> = ({
  config,
  result,
  snapshot,
  isFinalStep,
}) => {
  const sequenceNames = snapshot.safeSequence.map((idx) => config.processNames[idx]);

  const handleDownloadReport = () => {
    const md = generateSimulationReportMarkdown(config, result);
    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${(config.name || 'bankerx-simulation').toLowerCase().replace(/[^a-z0-9]+/g, '-')}-report.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1424] p-5 shadow-xs space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
            Safe Sequence Construction
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {sequenceNames.length} of {config.processNames.length} processes completed in sequence
          </p>
        </div>
        <button
          type="button"
          onClick={handleDownloadReport}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-300 dark:border-slate-700 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
        >
          <Download className="h-3.5 w-3.5 text-blue-500" />
          Download Simulation Report
        </button>
      </div>

      {/* Animated Sequence Chain */}
      <div className="flex flex-wrap items-center gap-2 min-h-12 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 p-3">
        {sequenceNames.length === 0 ? (
          <span className="text-xs text-slate-500 dark:text-slate-400 italic">
            No processes executed yet. Step forward to build the safe sequence...
          </span>
        ) : (
          sequenceNames.map((name, idx) => {
            const isLatest = idx === sequenceNames.length - 1;
            return (
              <React.Fragment key={`seq-${name}-${idx}`}>
                <motion.div
                  initial={{ opacity: 0, scale: 0.85 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 font-mono text-sm font-bold ${
                    isLatest
                      ? 'border-emerald-500 bg-emerald-500/15 text-emerald-600 dark:text-emerald-300 shadow-xs'
                      : 'border-blue-500/30 bg-blue-500/10 text-blue-600 dark:text-blue-300'
                  }`}
                >
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                  {name}
                </motion.div>
                {idx < sequenceNames.length - 1 && (
                  <ArrowRight className="h-4 w-4 text-slate-400" />
                )}
              </React.Fragment>
            );
          })
        )}
      </div>

      {/* Prominent Final Status Banner */}
      {isFinalStep && (
        <motion.div
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          className={`rounded-2xl border p-5 ${
            result.isSafe
              ? 'border-emerald-500/40 bg-emerald-500/10'
              : 'border-red-500/40 bg-red-500/10'
          }`}
        >
          <div className="flex items-start gap-3.5">
            <div
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                result.isSafe
                  ? 'bg-emerald-500/20 text-emerald-500'
                  : 'bg-red-500/20 text-red-500'
              }`}
            >
              {result.isSafe ? (
                <ShieldCheck className="h-6 w-6" />
              ) : (
                <ShieldAlert className="h-6 w-6" />
              )}
            </div>
            <div className="space-y-1.5">
              <h4
                className={`text-base font-bold ${
                  result.isSafe
                    ? 'text-emerald-700 dark:text-emerald-300'
                    : 'text-red-700 dark:text-red-300'
                }`}
              >
                {result.isSafe ? 'SAFE STATE CONFIRMED' : 'UNSAFE STATE DETECTED'}
              </h4>
              {result.isSafe ? (
                <>
                  <p className="text-sm text-emerald-800 dark:text-emerald-200">
                    All processes can complete successfully in the identified sequence:{' '}
                    <span className="font-mono font-bold">
                      {result.safeSequenceNames.join(' → ')}
                    </span>
                    .
                  </p>
                  {result.hasMultipleSequencesNote && (
                    <p className="text-xs text-emerald-700/90 dark:text-emerald-300/80">
                      Multiple valid safe sequences exist for this configuration. The sequence shown
                      is one valid completion order.
                    </p>
                  )}
                </>
              ) : (
                <>
                  <p className="text-sm text-red-800 dark:text-red-200">
                    No safe completion sequence was found with the current resource configuration.
                    Available Work stalled at{' '}
                    <span className="font-mono font-bold">{formatVector(result.finalWork)}</span>.
                    Unfinished process{result.unfinishedProcessNames.length > 1 ? 'es' : ''}:{' '}
                    <span className="font-mono font-bold">
                      {result.unfinishedProcessNames.join(', ')}
                    </span>
                    .
                  </p>
                  <div className="flex items-start gap-2 rounded-xl bg-red-500/10 border border-red-500/20 p-2.5 text-xs text-red-700 dark:text-red-200 mt-2">
                    <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
                    <span>
                      <strong>Key Concept:</strong> An unsafe state does not necessarily mean a
                      deadlock has already occurred—it means the OS cannot guarantee deadlock
                      avoidance if all remaining processes request their maximum remaining need.
                    </span>
                  </div>
                </>
              )}
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
};
