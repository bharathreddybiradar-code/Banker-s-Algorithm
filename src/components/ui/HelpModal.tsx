import React from 'react';
import { BookOpen, Cpu, Keyboard, Play, ShieldCheck, X } from 'lucide-react';
import { useSimulator } from '../../context/SimulatorContext';

export const HelpModal: React.FC = () => {
  const { helpOpen, setHelpOpen } = useSimulator();

  if (!helpOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="help-modal-title"
    >
      <div className="max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1424] p-6 shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-500/15 text-blue-500">
              <BookOpen className="h-5 w-5" />
            </div>
            <div>
              <h2 id="help-modal-title" className="text-lg font-bold text-slate-900 dark:text-white">
                BankerX Quick Help &amp; Guide
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Interactive Deadlock Avoidance Simulator Reference
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setHelpOpen(false)}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
            aria-label="Close help modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-5 space-y-5 text-sm text-slate-600 dark:text-slate-300">
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 p-4">
            <h3 className="flex items-center gap-2 font-semibold text-slate-900 dark:text-white mb-2">
              <Cpu className="h-4 w-4 text-blue-500" /> 1. Build Your Custom Scenario
            </h3>
            <p className="leading-relaxed">
              Open <strong>Interactive Simulator → Create My Own Simulation</strong>. Choose 1–20
              processes and 1–10 resource types, rename them if desired, and enter{' '}
              <code className="text-blue-400">Allocation</code> and{' '}
              <code className="text-blue-400">Maximum</code>. The{' '}
              <code className="text-emerald-400">Need = Maximum - Allocation</code> matrix updates
              automatically.
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 p-4">
            <h3 className="flex items-center gap-2 font-semibold text-slate-900 dark:text-white mb-2">
              <Play className="h-4 w-4 text-emerald-500" /> 2. Manual &amp; Automatic Execution
            </h3>
            <p className="leading-relaxed">
              Use <strong>Manual Mode</strong> to step forward and backward through every{' '}
              <code>Need &lt;= Work</code> comparison, or click any eligible process node to pick
              your own next completion order. Use <strong>Auto Play</strong> with 0.5x–2x speed to
              watch resources flow back into the available pool.
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 p-4">
            <h3 className="flex items-center gap-2 font-semibold text-slate-900 dark:text-white mb-2">
              <ShieldCheck className="h-4 w-4 text-violet-500" /> 3. Resource Request Lab
            </h3>
            <p className="leading-relaxed">
              Test live process requests against <code>Request &lt;= Need</code> and{' '}
              <code>Request &lt;= Available</code>, perform temporary allocation, and run the Safety
              Algorithm. Unsafe requests automatically roll back to protect the system.
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 p-4">
            <h3 className="flex items-center gap-2 font-semibold text-slate-900 dark:text-white mb-2">
              <Keyboard className="h-4 w-4 text-amber-500" /> Keyboard Shortcuts in Simulator
            </h3>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
              <li>
                <kbd className="rounded bg-slate-200 dark:bg-slate-800 px-1.5 py-0.5 font-mono">
                  →
                </kbd>{' '}
                Next Simulation Step
              </li>
              <li>
                <kbd className="rounded bg-slate-200 dark:bg-slate-800 px-1.5 py-0.5 font-mono">
                  ←
                </kbd>{' '}
                Previous Simulation Step
              </li>
              <li>
                <kbd className="rounded bg-slate-200 dark:bg-slate-800 px-1.5 py-0.5 font-mono">
                  Space
                </kbd>{' '}
                Play / Pause Auto Simulation
              </li>
              <li>
                <kbd className="rounded bg-slate-200 dark:bg-slate-800 px-1.5 py-0.5 font-mono">
                  R
                </kbd>{' '}
                Restart Simulation
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};
