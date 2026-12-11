import React from 'react';
import { ValidationError } from '../../algorithms/simulationTypes';

export interface SelectedCell {
  processIndex: number;
  resourceIndex: number;
}

interface MatrixTableProps {
  title: string;
  subtitle: string;
  accentColor: 'blue' | 'violet' | 'emerald';
  processNames: string[];
  resourceNames: string[];
  matrix: number[][];
  readOnly?: boolean;
  errors?: ValidationError[];
  errorScope?: 'allocation' | 'max';
  selectedCell?: SelectedCell | null;
  onSelectCell?: (cell: SelectedCell) => void;
  onCellChange?: (processIndex: number, resourceIndex: number, value: number) => void;
  onRenameProcess?: (processIndex: number, newName: string) => void;
  onRenameResource?: (resourceIndex: number, newName: string) => void;
  allowRename?: boolean;
}

const ACCENT_MAP = {
  blue: {
    badge: 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20',
    header: 'border-blue-500/30',
    highlight: 'ring-2 ring-blue-500 bg-blue-500/10',
  },
  violet: {
    badge: 'bg-violet-500/10 text-violet-600 dark:text-violet-400 border-violet-500/20',
    header: 'border-violet-500/30',
    highlight: 'ring-2 ring-violet-500 bg-violet-500/10',
  },
  emerald: {
    badge: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20',
    header: 'border-emerald-500/30',
    highlight: 'ring-2 ring-emerald-500 bg-emerald-500/15',
  },
};

export const MatrixTable: React.FC<MatrixTableProps> = ({
  title,
  subtitle,
  accentColor,
  processNames,
  resourceNames,
  matrix,
  readOnly = false,
  errors = [],
  errorScope,
  selectedCell,
  onSelectCell,
  onCellChange,
  onRenameProcess,
  onRenameResource,
  allowRename = false,
}) => {
  const styles = ACCENT_MAP[accentColor];

  const getCellError = (pIdx: number, rIdx: number) =>
    errors.find(
      (e) =>
        (!errorScope || e.scope === errorScope) &&
        e.processIndex === pIdx &&
        e.resourceIndex === rIdx
    );

  return (
    <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1424] shadow-xs overflow-hidden">
      <div className={`px-4 py-3 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3`}>
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">{title}</h3>
            <span
              className={`rounded-md border px-2 py-0.5 text-[11px] font-medium ${styles.badge}`}
            >
              {readOnly ? 'Auto-Calculated' : 'Editable'}
            </span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{subtitle}</p>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm border-collapse">
          <thead>
            <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60">
              <th className="px-3 py-2.5 text-left text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 min-w-24">
                Process
              </th>
              {resourceNames.map((rName, rIdx) => (
                <th
                  key={`col-${rIdx}`}
                  className="px-2 py-2 text-center text-xs font-semibold text-slate-600 dark:text-slate-300 min-w-16"
                >
                  {allowRename && onRenameResource ? (
                    <input
                      type="text"
                      value={rName}
                      onChange={(e) => onRenameResource(rIdx, e.target.value)}
                      aria-label={`Resource ${rIdx + 1} name`}
                      className="w-14 rounded-md border border-transparent hover:border-slate-300 dark:hover:border-slate-700 focus:border-blue-500 bg-transparent px-1.5 py-0.5 text-center font-mono text-xs font-semibold focus:outline-hidden"
                    />
                  ) : (
                    <span className="font-mono">{rName}</span>
                  )}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
            {processNames.map((pName, pIdx) => (
              <tr
                key={`row-${pIdx}`}
                className="hover:bg-slate-50/80 dark:hover:bg-slate-900/40 transition-colors"
              >
                <td className="px-3 py-2 font-mono text-xs font-semibold text-slate-700 dark:text-slate-200">
                  {allowRename && onRenameProcess ? (
                    <input
                      type="text"
                      value={pName}
                      onChange={(e) => onRenameProcess(pIdx, e.target.value)}
                      aria-label={`Process ${pIdx + 1} name`}
                      className="w-20 rounded-md border border-transparent hover:border-slate-300 dark:hover:border-slate-700 focus:border-blue-500 bg-transparent px-1.5 py-0.5 font-mono text-xs font-semibold focus:outline-hidden"
                    />
                  ) : (
                    pName
                  )}
                </td>

                {resourceNames.map((rName, rIdx) => {
                  const val = matrix[pIdx]?.[rIdx];
                  const cellErr = getCellError(pIdx, rIdx);
                  const isSelected =
                    selectedCell?.processIndex === pIdx && selectedCell?.resourceIndex === rIdx;

                  if (readOnly) {
                    const isValidNum = typeof val === 'number' && Number.isFinite(val);
                    const isNegative = isValidNum && val < 0;
                    return (
                      <td key={`cell-${pIdx}-${rIdx}`} className="px-2 py-2 text-center">
                        <button
                          type="button"
                          onClick={() => onSelectCell?.({ processIndex: pIdx, resourceIndex: rIdx })}
                          aria-label={`${title} ${pName} ${rName}: ${isValidNum ? val : 'invalid'}`}
                          className={`w-14 h-9 rounded-lg font-mono text-sm font-semibold transition-all border ${
                            isNegative
                              ? 'border-red-500/60 bg-red-500/10 text-red-500'
                              : isSelected
                                ? `${styles.highlight} border-emerald-500 text-emerald-600 dark:text-emerald-300`
                                : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/70 text-slate-800 dark:text-slate-200 hover:border-emerald-500/50'
                          }`}
                        >
                          {isValidNum ? val : '—'}
                        </button>
                      </td>
                    );
                  }

                  return (
                    <td key={`cell-${pIdx}-${rIdx}`} className="px-2 py-2 text-center">
                      <input
                        type="number"
                        min={0}
                        step={1}
                        value={Number.isNaN(val) || val === undefined ? '' : val}
                        onFocus={() => onSelectCell?.({ processIndex: pIdx, resourceIndex: rIdx })}
                        onClick={() => onSelectCell?.({ processIndex: pIdx, resourceIndex: rIdx })}
                        onChange={(e) => {
                          const raw = e.target.value;
                          if (raw.trim() === '') {
                            onCellChange?.(pIdx, rIdx, NaN);
                          } else {
                            const parsed = Number(raw);
                            onCellChange?.(pIdx, rIdx, parsed);
                          }
                        }}
                        aria-label={`${title} ${pName} Resource ${rName}`}
                        title={cellErr?.message}
                        className={`w-14 h-9 rounded-lg border text-center font-mono text-sm transition-all focus:outline-hidden ${
                          cellErr
                            ? 'border-red-500 bg-red-500/10 text-red-600 dark:text-red-300 focus:ring-2 focus:ring-red-500/40'
                            : isSelected
                              ? `${styles.highlight} border-blue-500 text-slate-900 dark:text-white`
                              : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950/70 text-slate-900 dark:text-slate-100 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/30'
                        }`}
                      />
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
