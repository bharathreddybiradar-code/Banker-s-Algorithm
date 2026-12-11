import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Bookmark,
  Check,
  Edit2,
  History,
  Play,
  ShieldAlert,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { useSimulator } from '../context/SimulatorContext';

export const HistoryPage: React.FC = () => {
  const navigate = useNavigate();
  const {
    simHistory,
    savedConfigs,
    requestHistory,
    setConfig,
    loadSavedConfig,
    deleteSavedConfig,
    renameSavedConfig,
    deleteHistoryRecord,
    renameHistoryRecord,
    clearAllHistory,
    resetAllLocalData,
  } = useSimulator();

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editValue, setEditValue] = useState('');
  const [confirmAction, setConfirmAction] = useState<{
    title: string;
    description: string;
    onConfirm: () => void;
  } | null>(null);

  const handleOpenConfig = (cfg: (typeof simHistory)[number]['config'], runImmediately = false) => {
    setConfig({
      ...cfg,
      processNames: [...cfg.processNames],
      resourceNames: [...cfg.resourceNames],
      allocation: cfg.allocation.map((r) => [...r]),
      max: cfg.max.map((r) => [...r]),
      available: [...cfg.available],
      totalResources: cfg.totalResources ? [...cfg.totalResources] : undefined,
    });
    navigate('/simulator', { state: { mode: runImmediately ? 'run' : 'configure' } });
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-blue-500/30 bg-blue-500/10 px-3 py-1 text-xs font-semibold text-blue-600 dark:text-blue-400">
            <History className="h-3.5 w-3.5" />
            LocalStorage Persistence
          </div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white mt-2">
            Simulation History &amp; Saved Scenarios
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            Stored locally in your browser (not synced across devices). Re-open, rename, or re-run
            any configuration.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {(simHistory.length > 0 || requestHistory.length > 0) && (
            <button
              type="button"
              onClick={() =>
                setConfirmAction({
                  title: 'Clear Simulation History',
                  description:
                    'This will permanently delete all recorded simulation runs and resource request logs from LocalStorage.',
                  onConfirm: () => {
                    clearAllHistory();
                    setConfirmAction(null);
                  },
                })
              }
              className="inline-flex items-center gap-1.5 rounded-xl border border-red-500/30 bg-red-500/10 px-3.5 py-2 text-xs font-semibold text-red-600 dark:text-red-400 hover:bg-red-500/20"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Clear History
            </button>
          )}
          <button
            type="button"
            onClick={() =>
              setConfirmAction({
                title: 'Reset All Local Data',
                description:
                  'This will erase all saved configurations, simulation history, request logs, and quiz statistics stored in your browser.',
                onConfirm: () => {
                  resetAllLocalData();
                  setConfirmAction(null);
                },
              })
            }
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 dark:border-slate-700 px-3.5 py-2 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            Reset All Data
          </button>
        </div>
      </div>

      {/* Saved Configurations */}
      <section className="space-y-3">
        <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <Bookmark className="h-4 w-4 text-blue-500" />
          Saved Configurations ({savedConfigs.length})
        </h2>

        {savedConfigs.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 p-6 text-center text-xs text-slate-500 dark:text-slate-400">
            No saved configurations yet. Create a custom scenario in the Simulator and click{' '}
            <strong>Save</strong>.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {savedConfigs.map((sc) => (
              <div
                key={sc.id}
                className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1424] p-4 flex flex-col justify-between gap-3"
              >
                <div className="flex items-start justify-between gap-2">
                  {editingId === sc.id ? (
                    <div className="flex items-center gap-1.5 flex-1">
                      <input
                        type="text"
                        value={editValue}
                        onChange={(e) => setEditValue(e.target.value)}
                        className="flex-1 rounded-lg border border-blue-500 bg-transparent px-2 py-1 text-sm"
                        aria-label="Rename saved configuration"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          renameSavedConfig(sc.id, editValue);
                          setEditingId(null);
                        }}
                        className="rounded-lg bg-blue-600 p-1.5 text-white"
                        aria-label="Confirm rename"
                      >
                        <Check className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ) : (
                    <div>
                      <h3 className="text-sm font-bold text-slate-900 dark:text-white">{sc.name}</h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400 font-mono mt-0.5">
                        {sc.processNames.length} Processes · {sc.resourceNames.length} Resources ·
                        Avail: [{sc.available.join(', ')}]
                      </p>
                    </div>
                  )}

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingId(sc.id);
                        setEditValue(sc.name);
                      }}
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                      aria-label="Rename configuration"
                    >
                      <Edit2 className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setConfirmAction({
                          title: 'Delete Saved Configuration',
                          description: `Are you sure you want to delete "${sc.name}"?`,
                          onConfirm: () => {
                            deleteSavedConfig(sc.id);
                            setConfirmAction(null);
                          },
                        })
                      }
                      className="rounded-lg p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-500/10"
                      aria-label="Delete configuration"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                <div className="flex items-center gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                  <button
                    type="button"
                    onClick={() => {
                      loadSavedConfig(sc.id);
                      navigate('/simulator', { state: { mode: 'configure' } });
                    }}
                    className="rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-1.5 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800"
                  >
                    Open in Builder
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      loadSavedConfig(sc.id);
                      navigate('/simulator', { state: { mode: 'run' } });
                    }}
                    className="inline-flex items-center gap-1 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-500"
                  >
                    <Play className="h-3 w-3" /> Run
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Simulation Runs */}
      <section className="space-y-3">
        <h2 className="text-base font-bold text-slate-900 dark:text-white">
          Completed Safety Simulations ({simHistory.length})
        </h2>

        {simHistory.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 p-6 text-center text-xs text-slate-500 dark:text-slate-400">
            No completed simulation runs recorded yet.
          </div>
        ) : (
          <div className="space-y-3">
            {simHistory.map((rec) => (
              <div
                key={rec.id}
                className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1424] p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
              >
                <div className="space-y-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    {editingId === rec.id ? (
                      <div className="flex items-center gap-1.5">
                        <input
                          type="text"
                          value={editValue}
                          onChange={(e) => setEditValue(e.target.value)}
                          className="rounded-lg border border-blue-500 bg-transparent px-2 py-0.5 text-sm"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            renameHistoryRecord(rec.id, editValue);
                            setEditingId(null);
                          }}
                          className="rounded-lg bg-blue-600 p-1 text-white"
                        >
                          <Check className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ) : (
                      <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                        {rec.name}
                      </h3>
                    )}

                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                        rec.isSafe
                          ? 'bg-emerald-500/15 text-emerald-500'
                          : 'bg-red-500/15 text-red-500'
                      }`}
                    >
                      {rec.isSafe ? (
                        <ShieldCheck className="h-3 w-3" />
                      ) : (
                        <ShieldAlert className="h-3 w-3" />
                      )}
                      {rec.isSafe ? 'Safe State' : 'Unsafe State'}
                    </span>
                  </div>

                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    {new Date(rec.timestamp).toLocaleString()} · {rec.processCount} Processes ·{' '}
                    {rec.resourceCount} Resources
                  </div>

                  {rec.isSafe && (
                    <div className="text-xs font-mono text-emerald-600 dark:text-emerald-400">
                      Safe Sequence: {rec.safeSequenceNames.join(' → ')}
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleOpenConfig(rec.config, false)}
                    className="rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-1.5 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800"
                  >
                    Open Config
                  </button>
                  <button
                    type="button"
                    onClick={() => handleOpenConfig(rec.config, true)}
                    className="inline-flex items-center gap-1 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-500"
                  >
                    <Play className="h-3 w-3" /> Re-run
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingId(rec.id);
                      setEditValue(rec.name);
                    }}
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                    aria-label="Rename history item"
                  >
                    <Edit2 className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setConfirmAction({
                        title: 'Delete Simulation Record',
                        description: `Delete "${rec.name}" from simulation history?`,
                        onConfirm: () => {
                          deleteHistoryRecord(rec.id);
                          setConfirmAction(null);
                        },
                      })
                    }
                    className="rounded-lg p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-500/10"
                    aria-label="Delete history item"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Request History */}
      {requestHistory.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            Resource Request Log ({requestHistory.length})
          </h2>
          <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1424]">
            <table className="w-full text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60">
                  <th className="px-4 py-2.5 text-left font-semibold text-slate-500">Time</th>
                  <th className="px-4 py-2.5 text-left font-semibold text-slate-500">Process</th>
                  <th className="px-4 py-2.5 text-left font-semibold text-slate-500">Request</th>
                  <th className="px-4 py-2.5 text-left font-semibold text-slate-500">Decision</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
                {requestHistory.map((rh) => (
                  <tr key={rh.id}>
                    <td className="px-4 py-2.5 text-slate-500">
                      {new Date(rh.timestamp).toLocaleTimeString()}
                    </td>
                    <td className="px-4 py-2.5 font-mono font-bold">{rh.processName}</td>
                    <td className="px-4 py-2.5 font-mono">[{rh.request.join(', ')}]</td>
                    <td className="px-4 py-2.5 font-medium">{rh.title}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      <ConfirmDialog
        open={Boolean(confirmAction)}
        title={confirmAction?.title ?? ''}
        description={confirmAction?.description ?? ''}
        confirmLabel="Delete"
        variant="danger"
        onCancel={() => setConfirmAction(null)}
        onConfirm={() => confirmAction?.onConfirm()}
      />
    </div>
  );
};
