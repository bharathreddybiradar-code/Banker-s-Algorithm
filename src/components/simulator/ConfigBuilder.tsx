import React, { useState } from 'react';
import {
  AlertCircle,
  BookmarkPlus,
  Calculator,
  CheckCircle2,
  FolderOpen,
  Minus,
  Play,
  Plus,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import {
  MAX_PROCESSES,
  MAX_RESOURCES,
  MIN_PROCESSES,
  MIN_RESOURCES,
} from '../../algorithms/matrixValidation';
import {
  hasNonZeroDataInRemovedProcess,
  hasNonZeroDataInRemovedResource,
  resizeSystemConfig,
  switchResourceInputMode,
} from '../../algorithms/simulationEngine';
import { useSimulator } from '../../context/SimulatorContext';
import { ConfirmDialog } from '../ui/ConfirmDialog';
import { TooltipBadge } from '../ui/TooltipBadge';
import { MatrixTable, SelectedCell } from './MatrixEditor';

interface ConfigBuilderProps {
  onRunSimulation: () => void;
}

export const ConfigBuilder: React.FC<ConfigBuilderProps> = ({ onRunSimulation }) => {
  const {
    config,
    setConfig,
    validation,
    resetToBlankCustom,
    saveCurrentConfig,
    savedConfigs,
    loadSavedConfig,
  } = useSimulator();

  const [selectedCell, setSelectedCell] = useState<SelectedCell | null>({
    processIndex: 0,
    resourceIndex: 0,
  });
  const [saveName, setSaveName] = useState('');
  const [saveNotice, setSaveNotice] = useState<string | null>(null);
  const [validatedBanner, setValidatedBanner] = useState<string | null>(null);
  const [pendingDimensionChange, setPendingDimensionChange] = useState<{
    type: 'process' | 'resource';
    targetCount: number;
    message: string;
  } | null>(null);

  const pCount = config.processNames.length;
  const rCount = config.resourceNames.length;

  const handleProcessCountChange = (target: number) => {
    const clamped = Math.max(MIN_PROCESSES, Math.min(MAX_PROCESSES, target));
    if (clamped === pCount) return;

    if (clamped < pCount) {
      let hasData = false;
      for (let i = clamped; i < pCount; i++) {
        if (hasNonZeroDataInRemovedProcess(config, i)) {
          hasData = true;
          break;
        }
      }
      if (hasData) {
        setPendingDimensionChange({
          type: 'process',
          targetCount: clamped,
          message: `Reducing processes from ${pCount} to ${clamped} will remove entered Allocation/Maximum values for ${config.processNames.slice(clamped).join(', ')}. Do you want to continue?`,
        });
        return;
      }
    }
    setConfig((prev) => resizeSystemConfig(prev, clamped, prev.resourceNames.length));
    setValidatedBanner(null);
  };

  const handleResourceCountChange = (target: number) => {
    const clamped = Math.max(MIN_RESOURCES, Math.min(MAX_RESOURCES, target));
    if (clamped === rCount) return;

    if (clamped < rCount) {
      let hasData = false;
      for (let j = clamped; j < rCount; j++) {
        if (hasNonZeroDataInRemovedResource(config, j)) {
          hasData = true;
          break;
        }
      }
      if (hasData) {
        setPendingDimensionChange({
          type: 'resource',
          targetCount: clamped,
          message: `Reducing resource types from ${rCount} to ${clamped} will remove entered data for ${config.resourceNames.slice(clamped).join(', ')}. Do you want to continue?`,
        });
        return;
      }
    }
    setConfig((prev) => resizeSystemConfig(prev, prev.processNames.length, clamped));
    setValidatedBanner(null);
  };

  const updateAllocationCell = (pIdx: number, rIdx: number, val: number) => {
    setConfig((prev) => {
      const nextAlloc = prev.allocation.map((row, i) =>
        i === pIdx ? row.map((cell, j) => (j === rIdx ? val : cell)) : row
      );
      return { ...prev, allocation: nextAlloc };
    });
    setValidatedBanner(null);
  };

  const updateMaxCell = (pIdx: number, rIdx: number, val: number) => {
    setConfig((prev) => {
      const nextMax = prev.max.map((row, i) =>
        i === pIdx ? row.map((cell, j) => (j === rIdx ? val : cell)) : row
      );
      return { ...prev, max: nextMax };
    });
    setValidatedBanner(null);
  };

  const updateAvailableVal = (rIdx: number, val: number) => {
    setConfig((prev) => ({
      ...prev,
      available: prev.available.map((v, j) => (j === rIdx ? val : v)),
    }));
    setValidatedBanner(null);
  };

  const updateTotalVal = (rIdx: number, val: number) => {
    setConfig((prev) => {
      const base = prev.totalResources ?? new Array(prev.resourceNames.length).fill(0);
      return {
        ...prev,
        totalResources: base.map((v, j) => (j === rIdx ? val : v)),
      };
    });
    setValidatedBanner(null);
  };

  const renameProcess = (pIdx: number, newName: string) => {
    setConfig((prev) => ({
      ...prev,
      processNames: prev.processNames.map((n, i) => (i === pIdx ? newName : n)),
    }));
  };

  const renameResource = (rIdx: number, newName: string) => {
    setConfig((prev) => ({
      ...prev,
      resourceNames: prev.resourceNames.map((n, j) => (j === rIdx ? newName : n)),
    }));
  };

  const handleSave = () => {
    const saved = saveCurrentConfig(saveName || config.name);
    setSaveName('');
    setSaveNotice(`Saved "${saved.name}" to LocalStorage.`);
    setTimeout(() => setSaveNotice(null), 3000);
  };

  const handleValidateClick = () => {
    if (validation.valid) {
      setValidatedBanner('Configuration is mathematically valid and ready to simulate.');
    } else {
      setValidatedBanner(null);
    }
  };

  const activeCell =
    selectedCell &&
    selectedCell.processIndex < pCount &&
    selectedCell.resourceIndex < rCount
      ? selectedCell
      : { processIndex: 0, resourceIndex: 0 };

  const activeMax = config.max[activeCell.processIndex]?.[activeCell.resourceIndex];
  const activeAlloc = config.allocation[activeCell.processIndex]?.[activeCell.resourceIndex];
  const activeNeed = validation.computedNeed[activeCell.processIndex]?.[activeCell.resourceIndex];

  return (
    <div className="space-y-6">
      {/* Step 1: System Dimensions & Naming */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1424] p-5 shadow-xs space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-blue-600 dark:text-blue-400">
              Step 1 · System Configuration
            </span>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white mt-0.5">
              Define Processes &amp; Resource Types
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <label htmlFor="scenario-name" className="sr-only">
              Scenario Name
            </label>
            <input
              id="scenario-name"
              type="text"
              value={config.name}
              onChange={(e) => setConfig((prev) => ({ ...prev, name: e.target.value }))}
              placeholder="Scenario name..."
              className="rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/70 px-3 py-2 text-sm font-medium text-slate-900 dark:text-slate-100 focus:border-blue-500 focus:outline-hidden w-64"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Process count */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 p-4 flex items-center justify-between gap-4">
            <div>
              <label
                htmlFor="process-count-input"
                className="text-sm font-semibold text-slate-900 dark:text-white block"
              >
                Number of Processes
              </label>
              <span className="text-xs text-slate-500 dark:text-slate-400">
                Supported range: {MIN_PROCESSES} to {MAX_PROCESSES} (click labels in table to rename)
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => handleProcessCountChange(pCount - 1)}
                disabled={pCount <= MIN_PROCESSES}
                className="rounded-lg border border-slate-300 dark:border-slate-700 p-2 text-slate-700 dark:text-slate-200 hover:bg-slate-200/60 dark:hover:bg-slate-800 disabled:opacity-40"
                aria-label="Remove process"
              >
                <Minus className="h-4 w-4" />
              </button>
              <input
                id="process-count-input"
                type="number"
                min={MIN_PROCESSES}
                max={MAX_PROCESSES}
                value={pCount}
                onChange={(e) => {
                  const val = parseInt(e.target.value, 10);
                  if (!Number.isNaN(val)) handleProcessCountChange(val);
                }}
                className="w-16 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 py-1.5 text-center font-mono text-sm font-semibold"
              />
              <button
                type="button"
                onClick={() => handleProcessCountChange(pCount + 1)}
                disabled={pCount >= MAX_PROCESSES}
                className="rounded-lg border border-slate-300 dark:border-slate-700 p-2 text-slate-700 dark:text-slate-200 hover:bg-slate-200/60 dark:hover:bg-slate-800 disabled:opacity-40"
                aria-label="Add process"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Resource count */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 p-4 flex items-center justify-between gap-4">
            <div>
              <label
                htmlFor="resource-count-input"
                className="text-sm font-semibold text-slate-900 dark:text-white block"
              >
                Number of Resource Types
              </label>
              <span className="text-xs text-slate-500 dark:text-slate-400">
                Supported range: {MIN_RESOURCES} to {MAX_RESOURCES} (defaults: A, B, C...)
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => handleResourceCountChange(rCount - 1)}
                disabled={rCount <= MIN_RESOURCES}
                className="rounded-lg border border-slate-300 dark:border-slate-700 p-2 text-slate-700 dark:text-slate-200 hover:bg-slate-200/60 dark:hover:bg-slate-800 disabled:opacity-40"
                aria-label="Remove resource type"
              >
                <Minus className="h-4 w-4" />
              </button>
              <input
                id="resource-count-input"
                type="number"
                min={MIN_RESOURCES}
                max={MAX_RESOURCES}
                value={rCount}
                onChange={(e) => {
                  const val = parseInt(e.target.value, 10);
                  if (!Number.isNaN(val)) handleResourceCountChange(val);
                }}
                className="w-16 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 py-1.5 text-center font-mono text-sm font-semibold"
              />
              <button
                type="button"
                onClick={() => handleResourceCountChange(rCount + 1)}
                disabled={rCount >= MAX_RESOURCES}
                className="rounded-lg border border-slate-300 dark:border-slate-700 p-2 text-slate-700 dark:text-slate-200 hover:bg-slate-200/60 dark:hover:bg-slate-800 disabled:opacity-40"
                aria-label="Add resource type"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Step 2: Resource Vector Configuration (Available vs Total) */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1424] p-5 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-blue-600 dark:text-blue-400">
              Step 2 · Resource Instances
            </span>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white mt-0.5">
              Configure Available or Total Resources
            </h2>
          </div>

          <div
            className="inline-flex rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-900 p-1"
            role="group"
            aria-label="Resource input mode"
          >
            <button
              type="button"
              onClick={() => setConfig((prev) => switchResourceInputMode(prev, 'available'))}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
                config.resourceInputMode === 'available'
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Enter Available Resources
            </button>
            <button
              type="button"
              onClick={() => setConfig((prev) => switchResourceInputMode(prev, 'total'))}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
                config.resourceInputMode === 'total'
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Enter Total Resources
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60">
                <th className="px-3 py-2 text-left text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 min-w-44">
                  Vector
                </th>
                {config.resourceNames.map((rName, j) => (
                  <th
                    key={`rv-h-${j}`}
                    className="px-2 py-2 text-center font-mono text-xs font-semibold text-slate-600 dark:text-slate-300 min-w-16"
                  >
                    {rName}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
              {config.resourceInputMode === 'available' ? (
                <>
                  <tr>
                    <td className="px-3 py-2.5 font-medium text-slate-900 dark:text-white">
                      <TooltipBadge
                        term="Available (Input)"
                        definition="Currently free instances of each resource type ready to allocate."
                      />
                    </td>
                    {config.resourceNames.map((rName, j) => {
                      const val = config.available[j];
                      const err = validation.errors.find(
                        (e) => e.scope === 'available' && e.resourceIndex === j
                      );
                      return (
                        <td key={`avail-in-${j}`} className="px-2 py-2 text-center">
                          <input
                            type="number"
                            min={0}
                            step={1}
                            value={Number.isNaN(val) || val === undefined ? '' : val}
                            onChange={(e) => {
                              const raw = e.target.value;
                              updateAvailableVal(j, raw.trim() === '' ? NaN : Number(raw));
                            }}
                            aria-label={`Available ${rName}`}
                            className={`w-16 h-9 rounded-lg border text-center font-mono text-sm focus:outline-hidden ${
                              err
                                ? 'border-red-500 bg-red-500/10 text-red-500'
                                : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950/70 focus:border-blue-500'
                            }`}
                          />
                        </td>
                      );
                    })}
                  </tr>
                  <tr className="bg-slate-50/50 dark:bg-slate-900/30">
                    <td className="px-3 py-2 text-xs text-slate-500 dark:text-slate-400">
                      Sum of Allocated (Reference)
                    </td>
                    {validation.totalAllocated.map((tot, j) => (
                      <td
                        key={`alloc-sum-${j}`}
                        className="px-2 py-2 text-center font-mono text-xs text-slate-600 dark:text-slate-300"
                      >
                        {tot}
                      </td>
                    ))}
                  </tr>
                  <tr className="bg-slate-50/50 dark:bg-slate-900/30">
                    <td className="px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-300">
                      Implied Total Resources (Allocated + Available)
                    </td>
                    {validation.computedTotal.map((tot, j) => (
                      <td
                        key={`imp-tot-${j}`}
                        className="px-2 py-2 text-center font-mono text-xs font-semibold text-blue-600 dark:text-blue-400"
                      >
                        {Number.isFinite(tot) ? tot : '—'}
                      </td>
                    ))}
                  </tr>
                </>
              ) : (
                <>
                  <tr>
                    <td className="px-3 py-2.5 font-medium text-slate-900 dark:text-white">
                      <TooltipBadge
                        term="Total Resources (Input)"
                        definition="Total physical/logical instances of each resource type in the entire OS."
                      />
                    </td>
                    {config.resourceNames.map((rName, j) => {
                      const val = config.totalResources?.[j];
                      const err = validation.errors.find(
                        (e) => e.scope === 'total' && e.resourceIndex === j
                      );
                      return (
                        <td key={`tot-in-${j}`} className="px-2 py-2 text-center">
                          <input
                            type="number"
                            min={0}
                            step={1}
                            value={Number.isNaN(val) || val === undefined ? '' : val}
                            onChange={(e) => {
                              const raw = e.target.value;
                              updateTotalVal(j, raw.trim() === '' ? NaN : Number(raw));
                            }}
                            aria-label={`Total ${rName}`}
                            className={`w-16 h-9 rounded-lg border text-center font-mono text-sm focus:outline-hidden ${
                              err
                                ? 'border-red-500 bg-red-500/10 text-red-500'
                                : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950/70 focus:border-blue-500'
                            }`}
                          />
                        </td>
                      );
                    })}
                  </tr>
                  <tr className="bg-slate-50/50 dark:bg-slate-900/30">
                    <td className="px-3 py-2 text-xs text-slate-500 dark:text-slate-400">
                      Sum of Allocated
                    </td>
                    {validation.totalAllocated.map((tot, j) => (
                      <td
                        key={`alloc-sum2-${j}`}
                        className="px-2 py-2 text-center font-mono text-xs text-slate-600 dark:text-slate-300"
                      >
                        {tot}
                      </td>
                    ))}
                  </tr>
                  <tr className="bg-slate-50/50 dark:bg-slate-900/30">
                    <td className="px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-300">
                      Calculated Available (Total − Allocated)
                    </td>
                    {validation.computedAvailable.map((av, j) => (
                      <td
                        key={`calc-av-${j}`}
                        className={`px-2 py-2 text-center font-mono text-xs font-semibold ${
                          Number.isFinite(av) && av < 0
                            ? 'text-red-500'
                            : 'text-emerald-600 dark:text-emerald-400'
                        }`}
                      >
                        {Number.isFinite(av) ? av : '—'}
                      </td>
                    ))}
                  </tr>
                </>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Step 3, 4, 5: Matrices + Need Matrix Explorer */}
      <section className="space-y-4">
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
          <MatrixTable
            title="Allocation Matrix"
            subtitle="Resources currently held by each process"
            accentColor="blue"
            processNames={config.processNames}
            resourceNames={config.resourceNames}
            matrix={config.allocation}
            errors={validation.errors}
            errorScope="allocation"
            selectedCell={activeCell}
            onSelectCell={setSelectedCell}
            onCellChange={updateAllocationCell}
            allowRename
            onRenameProcess={renameProcess}
            onRenameResource={renameResource}
          />

          <MatrixTable
            title="Maximum Demand Matrix"
            subtitle="Maximum resources each process may ever request"
            accentColor="violet"
            processNames={config.processNames}
            resourceNames={config.resourceNames}
            matrix={config.max}
            errors={validation.errors}
            errorScope="max"
            selectedCell={activeCell}
            onSelectCell={setSelectedCell}
            onCellChange={updateMaxCell}
          />

          <MatrixTable
            title="Need Matrix"
            subtitle="Remaining Need = Maximum − Allocation"
            accentColor="emerald"
            processNames={config.processNames}
            resourceNames={config.resourceNames}
            matrix={validation.computedNeed}
            readOnly
            selectedCell={activeCell}
            onSelectCell={setSelectedCell}
          />
        </div>

        {/* Need Matrix Explorer Panel */}
        <div className="rounded-2xl border border-emerald-500/25 bg-emerald-500/5 dark:bg-emerald-500/5 p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-500">
              <Calculator className="h-4.5 w-4.5" />
            </div>
            <div>
              <div className="text-xs font-semibold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                Need Matrix Explorer (Click any cell to inspect)
              </div>
              <p className="text-sm text-slate-700 dark:text-slate-200 mt-0.5">
                Formula: <code className="font-mono font-semibold">Need[i][j] = Maximum[i][j] − Allocation[i][j]</code>. This tells the OS how many more units each process still needs to finish.
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1424] px-4 py-2.5 text-xs font-mono shrink-0">
            <span className="text-slate-500 dark:text-slate-400">
              {config.processNames[activeCell.processIndex]}, Resource{' '}
              {config.resourceNames[activeCell.resourceIndex]}:
            </span>{' '}
            <span className="text-violet-500 font-semibold">
              Max ({Number.isFinite(activeMax) ? activeMax : '?'})
            </span>{' '}
            −{' '}
            <span className="text-blue-500 font-semibold">
              Alloc ({Number.isFinite(activeAlloc) ? activeAlloc : '?'})
            </span>{' '}
            ={' '}
            <span className="text-emerald-500 font-bold">
              Need ({Number.isFinite(activeNeed) ? activeNeed : '?'})
            </span>
          </div>
        </div>
      </section>

      {/* Step 6: Validation Errors / Success */}
      {!validation.valid && (
        <div
          role="alert"
          className="rounded-2xl border border-red-500/30 bg-red-500/10 p-4 space-y-2"
        >
          <div className="flex items-center gap-2 text-sm font-semibold text-red-600 dark:text-red-400">
            <AlertCircle className="h-4.5 w-4.5 shrink-0" />
            <span>
              Configuration has {validation.errors.length} validation error
              {validation.errors.length === 1 ? '' : 's'} — fix before running simulation:
            </span>
          </div>
          <ul className="list-disc pl-5 text-xs text-red-700 dark:text-red-300 space-y-1 max-h-40 overflow-y-auto">
            {validation.errors.map((err) => (
              <li key={err.id}>{err.message}</li>
            ))}
          </ul>
        </div>
      )}

      {validation.valid && validatedBanner && (
        <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-4 flex items-center gap-2.5 text-sm font-medium text-emerald-700 dark:text-emerald-300">
          <CheckCircle2 className="h-4.5 w-4.5 shrink-0" />
          <span>{validatedBanner}</span>
        </div>
      )}

      {saveNotice && (
        <div className="rounded-2xl border border-blue-500/30 bg-blue-500/10 p-3 flex items-center gap-2 text-xs font-medium text-blue-600 dark:text-blue-300">
          <Sparkles className="h-4 w-4 shrink-0" />
          <span>{saveNotice}</span>
        </div>
      )}

      {/* Step 7: Configuration Actions */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1424] p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => {
              setSelectedCell({ processIndex: 0, resourceIndex: 0 });
              setValidatedBanner(
                `Need Matrix calculated automatically using Need = Maximum − Allocation for ${pCount} processes × ${rCount} resources.`
              );
            }}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-300 dark:border-slate-700 px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <Calculator className="h-4 w-4 text-emerald-500" />
            Calculate Need
          </button>

          <button
            type="button"
            onClick={handleValidateClick}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-300 dark:border-slate-700 px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <CheckCircle2 className="h-4 w-4 text-emerald-500" />
            Validate Configuration
          </button>

          <button
            type="button"
            onClick={() => {
              resetToBlankCustom(pCount, rCount);
              setValidatedBanner(null);
            }}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-300 dark:border-slate-700 px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <RotateCcw className="h-4 w-4 text-slate-400" />
            Reset Matrices
          </button>

          <div className="flex items-center gap-1.5">
            <input
              type="text"
              value={saveName}
              onChange={(e) => setSaveName(e.target.value)}
              placeholder="Save as name..."
              aria-label="Save configuration name"
              className="rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-2.5 py-2 text-xs w-36 focus:border-blue-500 focus:outline-hidden"
            />
            <button
              type="button"
              onClick={handleSave}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 dark:border-slate-700 px-3 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              <BookmarkPlus className="h-4 w-4 text-blue-500" />
              Save
            </button>
          </div>

          {savedConfigs.length > 0 && (
            <div className="inline-flex items-center gap-1.5">
              <FolderOpen className="h-4 w-4 text-slate-400" />
              <select
                aria-label="Load saved configuration"
                defaultValue=""
                onChange={(e) => {
                  if (e.target.value) {
                    loadSavedConfig(e.target.value);
                    e.target.value = '';
                  }
                }}
                className="rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-2.5 py-2 text-xs font-medium focus:border-blue-500 focus:outline-hidden"
              >
                <option value="" disabled>
                  Load Saved ({savedConfigs.length})...
                </option>
                {savedConfigs.map((sc) => (
                  <option key={sc.id} value={sc.id}>
                    {sc.name} ({sc.processNames.length}P × {sc.resourceNames.length}R)
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={onRunSimulation}
          disabled={!validation.valid}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-blue-500/20 hover:from-blue-500 hover:to-violet-500 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
        >
          <Play className="h-4 w-4" />
          Run Safety Simulation
        </button>
      </section>

      <ConfirmDialog
        open={Boolean(pendingDimensionChange)}
        title="Confirm Matrix Resize"
        description={pendingDimensionChange?.message ?? ''}
        confirmLabel="Remove & Resize"
        variant="warning"
        onCancel={() => setPendingDimensionChange(null)}
        onConfirm={() => {
          if (!pendingDimensionChange) return;
          if (pendingDimensionChange.type === 'process') {
            setConfig((prev) =>
              resizeSystemConfig(prev, pendingDimensionChange.targetCount, prev.resourceNames.length)
            );
          } else {
            setConfig((prev) =>
              resizeSystemConfig(prev, prev.processNames.length, pendingDimensionChange.targetCount)
            );
          }
          setPendingDimensionChange(null);
          setValidatedBanner(null);
        }}
      />
    </div>
  );
};
