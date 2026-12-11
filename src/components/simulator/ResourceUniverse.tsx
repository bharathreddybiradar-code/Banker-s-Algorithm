import React from 'react';
import { motion } from 'framer-motion';
import {
  ArrowUpRight,
  CheckCircle2,
  Clock,
  Cpu,
  Layers,
  PlayCircle,
  Search,
  XCircle,
} from 'lucide-react';
import {
  ProcessStatus,
  SimulationStepSnapshot,
  SystemConfig,
} from '../../algorithms/simulationTypes';

interface ResourceUniverseProps {
  config: SystemConfig;
  needMatrix: number[][];
  totalResources: number[];
  snapshot: SimulationStepSnapshot;
  canChooseEligible?: boolean;
  onSelectEligibleProcess?: (processIndex: number) => void;
}

const RESOURCE_COLORS = [
  { bg: 'bg-blue-500', soft: 'bg-blue-500/15 text-blue-400 border-blue-500/30' },
  { bg: 'bg-violet-500', soft: 'bg-violet-500/15 text-violet-400 border-violet-500/30' },
  { bg: 'bg-cyan-500', soft: 'bg-cyan-500/15 text-cyan-400 border-cyan-500/30' },
  { bg: 'bg-emerald-500', soft: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30' },
  { bg: 'bg-amber-500', soft: 'bg-amber-500/15 text-amber-400 border-amber-500/30' },
];

const STATUS_BADGE: Record<
  ProcessStatus,
  { label: string; classes: string; icon: React.ReactNode }
> = {
  waiting: {
    label: 'Waiting',
    classes: 'bg-amber-500/15 text-amber-600 dark:text-amber-300 border-amber-500/30',
    icon: <Clock className="h-3 w-3" />,
  },
  evaluating: {
    label: 'Evaluating',
    classes: 'bg-blue-500/15 text-blue-600 dark:text-blue-300 border-blue-500/30',
    icon: <Search className="h-3 w-3" />,
  },
  eligible: {
    label: 'Eligible',
    classes: 'bg-cyan-500/15 text-cyan-600 dark:text-cyan-300 border-cyan-500/30',
    icon: <PlayCircle className="h-3 w-3" />,
  },
  executing: {
    label: 'Executing',
    classes: 'bg-blue-600/20 text-blue-600 dark:text-blue-300 border-blue-500/40',
    icon: <Cpu className="h-3 w-3" />,
  },
  completed: {
    label: 'Completed',
    classes: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-300 border-emerald-500/30',
    icon: <CheckCircle2 className="h-3 w-3" />,
  },
  unable: {
    label: 'Unable to execute',
    classes: 'bg-red-500/15 text-red-600 dark:text-red-300 border-red-500/30',
    icon: <XCircle className="h-3 w-3" />,
  },
};

export const ResourceUniverse: React.FC<ResourceUniverseProps> = ({
  config,
  needMatrix,
  totalResources,
  snapshot,
  canChooseEligible = false,
  onSelectEligibleProcess,
}) => {
  const released = snapshot.explanation.releasedAllocation;

  return (
    <div className="space-y-6">
      {/* Resource Pools */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1424] p-5 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Layers className="h-4.5 w-4.5 text-blue-500" />
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
              Resource Universe &amp; Available Work Pool
            </h3>
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400">
            Work = Available Pool (updates as completed processes temporarily return resources)
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {config.resourceNames.map((rName, j) => {
            const total = totalResources[j] ?? 0;
            const availWork = snapshot.work[j] ?? 0;
            const heldByRemaining = Math.max(0, total - availWork);
            const returnedNow =
              snapshot.phase === 'execute_process' && released ? (released[j] ?? 0) : 0;
            const color = RESOURCE_COLORS[j % RESOURCE_COLORS.length];

            // Visual blocks capped at 24 to keep UI crisp for large numbers
            const maxBlocks = Math.min(total, 24);
            const workBlocks =
              total > 0 ? Math.round((availWork / total) * maxBlocks) : 0;

            return (
              <div
                key={`pool-${j}`}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/60 p-4 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span
                      className={`inline-flex h-7 w-7 items-center justify-center rounded-lg border font-mono text-xs font-bold ${color.soft}`}
                    >
                      {rName}
                    </span>
                    <div>
                      <div className="text-xs font-semibold text-slate-900 dark:text-white">
                        Resource {rName}
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">
                        Total: <span className="font-mono font-semibold">{total}</span>
                      </div>
                    </div>
                  </div>

                  {returnedNow > 0 && (
                    <motion.span
                      initial={{ opacity: 0, y: 6, scale: 0.9 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 px-2 py-0.5 text-[11px] font-mono font-semibold text-emerald-500"
                    >
                      <ArrowUpRight className="h-3 w-3" />+{returnedNow} returned
                    </motion.span>
                  )}
                </div>

                {/* Visual unit blocks */}
                <div className="flex flex-wrap gap-1.5 min-h-5" aria-hidden="true">
                  {total === 0 ? (
                    <span className="text-[11px] text-slate-500 italic">0 total units</span>
                  ) : (
                    Array.from({ length: maxBlocks }, (_, unitIdx) => {
                      const isAvailableUnit = unitIdx < workBlocks;
                      return (
                        <motion.span
                          key={unitIdx}
                          layout
                          transition={{ duration: 0.25 }}
                          className={`h-3 w-3 rounded-sm ${
                            isAvailableUnit
                              ? `${color.bg} shadow-xs`
                              : 'bg-slate-300 dark:bg-slate-700'
                          }`}
                          title={isAvailableUnit ? 'Available in Work pool' : 'Held by unfinished process'}
                        />
                      );
                    })
                  )}
                  {total > 24 && (
                    <span className="text-[10px] font-mono text-slate-400 self-center">
                      ({total} units)
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-2 pt-1 border-t border-slate-200 dark:border-slate-800 text-xs">
                  <div>
                    <span className="text-slate-500 dark:text-slate-400 block text-[11px]">
                      Available (Work)
                    </span>
                    <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400">
                      {availWork}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-500 dark:text-slate-400 block text-[11px]">
                      Allocated (Active)
                    </span>
                    <span className="font-mono font-bold text-slate-700 dark:text-slate-300">
                      {heldByRemaining}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Process Nodes */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1424] p-5 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
            Process Execution Nodes
          </h3>
          {canChooseEligible && snapshot.eligibleProcesses.length > 0 && (
            <span className="text-xs text-cyan-600 dark:text-cyan-400 font-medium">
              Tip: Click any highlighted eligible process to execute it next.
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {config.processNames.map((pName, i) => {
            const status = snapshot.processStatuses[i] ?? 'waiting';
            const badge = STATUS_BADGE[status];
            const isCurrent = snapshot.currentProcessIndex === i;
            const isEligibleNow =
              !snapshot.finish[i] && snapshot.eligibleProcesses.includes(i);
            const justExecuted =
              snapshot.phase === 'execute_process' && isCurrent;

            return (
              <motion.div
                key={`pnode-${i}`}
                layout
                animate={{
                  scale: isCurrent ? 1.02 : 1,
                }}
                transition={{ duration: 0.2 }}
                className={`rounded-xl border p-4 transition-all ${
                  isCurrent
                    ? status === 'unable'
                      ? 'border-red-500 bg-red-500/5 ring-2 ring-red-500/20'
                      : status === 'completed'
                        ? 'border-emerald-500 bg-emerald-500/5 ring-2 ring-emerald-500/20'
                        : 'border-blue-500 bg-blue-500/5 ring-2 ring-blue-500/25'
                    : status === 'completed'
                      ? 'border-emerald-500/30 bg-emerald-500/5'
                      : isEligibleNow
                        ? 'border-cyan-500/40 bg-cyan-500/5'
                        : 'border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-3">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-sm font-bold text-slate-900 dark:text-white">
                      {pName}
                    </span>
                    {justExecuted && (
                      <span className="text-[10px] font-semibold uppercase tracking-wider text-emerald-500">
                        Released!
                      </span>
                    )}
                  </div>
                  <span
                    className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${badge.classes}`}
                  >
                    {badge.icon}
                    {badge.label}
                  </span>
                </div>

                <div className="space-y-1.5 text-xs font-mono">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500 dark:text-slate-400 font-sans">Allocation</span>
                    <span className="text-blue-600 dark:text-blue-400 font-semibold">
                      [{config.allocation[i].join(', ')}]
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500 dark:text-slate-400 font-sans">Maximum</span>
                    <span className="text-violet-600 dark:text-violet-400 font-semibold">
                      [{config.max[i].join(', ')}]
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500 dark:text-slate-400 font-sans">Need</span>
                    <span className="text-emerald-600 dark:text-emerald-400 font-semibold">
                      [{needMatrix[i].join(', ')}]
                    </span>
                  </div>
                </div>

                {canChooseEligible && isEligibleNow && onSelectEligibleProcess && (
                  <button
                    type="button"
                    onClick={() => onSelectEligibleProcess(i)}
                    className="mt-3 w-full rounded-lg border border-cyan-500/40 bg-cyan-500/10 px-3 py-1.5 text-xs font-semibold text-cyan-600 dark:text-cyan-300 hover:bg-cyan-500/20 transition-colors"
                  >
                    Execute {pName} Next
                  </button>
                )}
              </motion.div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
